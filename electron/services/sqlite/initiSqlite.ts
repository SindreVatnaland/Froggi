import { inject, singleton } from "tsyringe";
import type { DataSource, EntityTarget, ObjectLiteral, Repository } from "typeorm";
import { utilityProcess, type UtilityProcess } from "electron";
import path from 'path';
import fs from 'fs';
import { ElectronLog } from "electron-log";
import { createDataSource } from "./dataSource";

/**
 * Bridge to the SQLite host (dbHost.ts) running in a utilityProcess. Keeps the same role the
 * old on-main-thread DataSource had — services still call `getRepository(X).find(...)` etc. and
 * await the result — but every op now runs in a separate Node process, so a synchronous
 * better-sqlite3 query can never freeze the UI.
 *
 * Under jest (plain Node, no Electron) `utilityProcess` is undefined; there we fall back to an
 * in-process DataSource so the test harness keeps working exactly as before.
 */
type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void };

// The repo methods our sqlite services actually use (the tests get the same ones). Kept in sync with the call sites.
const REPO_METHODS = ['find', 'findOne', 'findOneBy', 'save', 'upsert', 'remove', 'update', 'delete', 'count'] as const;

@singleton()
export class SqliteOrm {
  initializing: Promise<void>;
  private child: UtilityProcess | null = null;
  private localDs: DataSource | null = null;
  private seq = 0;
  private pending = new Map<number, Pending>();
  private restartCount = 0;
  private lastRestart = 0;
  // Debug ring buffer of recent DB ops + last crash, surfaced via getDebugInfo() / the MCP debug tool.
  private recentOps: { t: string; kind: string; entity?: string; method?: string; ms?: number }[] = [];
  private lastExit: { t: string; code: number | null } | null = null;
  private totalCrashes = 0;

  /** Snapshot for the MCP get_sqlite_debug tool: host liveness, crash history, and the last DB ops. */
  getDebugInfo() {
    return {
      mode: this.localDs ? 'in-process' : 'utilityProcess',
      hostAlive: !!this.child,
      restartCount: this.restartCount,
      totalCrashes: this.totalCrashes,
      lastExit: this.lastExit,
      pendingCalls: this.pending.size,
      recentOps: this.recentOps.slice(-40),
    };
  }

  constructor(
    @inject('AppDir') private appDir: string,
    @inject('Dev') private isDev: boolean,
    @inject('ElectronLog') private log: ElectronLog,
  ) {
    this.initializing = this.boot();
  }

  private getDbPath(): string {
    const dbPath = path.join(this.appDir, "database.sqlite");
    const directory = path.dirname(dbPath);
    if (!fs.existsSync(directory)) {
      this.log.info(`Creating directory ${directory}`);
      fs.mkdirSync(directory, { recursive: true });
    }
    return dbPath;
  }

  private async boot(): Promise<void> {
    const dbPath = this.getDbPath();

    // No Electron (jest): run the DataSource in-process, same as before the utilityProcess split.
    if (!utilityProcess?.fork) {
      this.log.info("Initializing SqliteOrm (in-process — no utilityProcess)");
      this.localDs = createDataSource(dbPath);
      await this.localDs.initialize();
      return;
    }

    this.log.info("Initializing SqliteOrm (utilityProcess host)");
    const workerPath = path.join(__dirname, 'dbHost.js');
    // stdio: 'pipe' so we can capture the host's stdout/stderr — a native better-sqlite3 abort prints
    // its reason there and then exits (code 6), which is otherwise invisible in a packaged app.
    this.child = utilityProcess.fork(workerPath, [], { serviceName: 'froggi-sqlite', stdio: 'pipe' });

    this.child.stdout?.on('data', (d: Buffer) => this.log.info('[dbHost stdout]', d.toString().trim()));
    this.child.stderr?.on('data', (d: Buffer) => {
      const text = d.toString().trim();
      if (text) this.log.error('[dbHost stderr]', text);
    });

    this.child.on('message', (msg: { id: number; ok: boolean; result?: unknown; error?: string }) => {
      const p = this.pending.get(msg.id);
      if (!p) return;
      this.pending.delete(msg.id);
      if (msg.ok) p.resolve(msg.result);
      else p.reject(new Error(msg.error ?? 'DB host error'));
    });

    this.child.on('exit', (code) => {
      this.totalCrashes++;
      this.lastExit = { t: new Date().toISOString(), code };
      const lastOp = this.recentOps[this.recentOps.length - 1];
      this.log.error(`SQLite host exited (code ${code}). Last DB op before exit:`, lastOp ?? '(none)');
      this.child = null;
      for (const [, p] of this.pending) p.reject(new Error('SQLite host exited'));
      this.pending.clear();

      // Self-heal: a native better-sqlite3 abort kills the host process — respawn it so DB-backed
      // features (stats, overlays, history) keep working instead of failing forever. Guard against a
      // crash loop: at most a few restarts per minute.
      const now = Date.now();
      if (now - this.lastRestart > 60_000) this.restartCount = 0;
      if (this.restartCount >= 5) {
        this.log.error('SQLite host is crash-looping — not restarting again this minute.');
        return;
      }
      this.restartCount++;
      this.lastRestart = now;
      this.log.info(`Restarting SQLite host (attempt ${this.restartCount})`);
      // Swallow so `await initializing` never throws unhandled; request() surfaces failures catchably.
      this.initializing = this.boot().catch((e) => this.log.error('SQLite host restart failed:', e));
    });

    return new Promise<void>((resolve, reject) => {
      this.child!.once('spawn', async () => {
        try {
          await this.request({ kind: 'init', dbPath });
          this.log.info("SqliteOrm host ready.");
          resolve();
        } catch (error) {
          this.log.error("Error initializing SQLite host:", error);
          reject(error as Error);
        }
      });
    });
  }

  private async request(payload: Record<string, unknown>): Promise<unknown> {
    // If the host died between calls, wait for the in-flight restart to bring it back before sending.
    if (!this.child) await this.initializing;
    // Debug trail: the last op recorded before a crash is the prime suspect for the native abort.
    this.recentOps.push({
      t: new Date().toISOString(),
      kind: String(payload.kind),
      entity: payload.entity as string | undefined,
      method: payload.method as string | undefined,
    });
    if (this.recentOps.length > 60) this.recentOps.shift();
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      if (!this.child) return reject(new Error('SQLite host unavailable'));
      this.pending.set(id, { resolve, reject });
      this.child.postMessage({ id, ...payload });
    });
  }

  /**
   * Returns a proxy that mimics a TypeORM Repository for the methods the services use. In-process
   * (test) mode returns the real repository. In host mode each call forwards to the utilityProcess;
   * `create` and `merge` are synchronous, in-memory TypeORM helpers (no DB access), so they run
   * locally instead of round-tripping — the host's `save` normalizes the plain object and applies
   * column defaults. `create` passes the object through; `merge` assigns the sources onto the target.
   */
  getRepository<T extends ObjectLiteral>(entityClass: EntityTarget<T>): Repository<T> {
    const local = {
      create: (obj: unknown) => obj,
      merge: (target: Record<string, unknown>, ...sources: unknown[]) => Object.assign(target ?? {}, ...sources),
    };
    if (this.localDs) {
      // Only what the app's own bridge below has, and as it does it, so a test fails on what would fail in the app.
      const repo = this.localDs.getRepository(entityClass) as unknown as Record<string, (...args: unknown[]) => unknown>;
      return { ...local, ...Object.fromEntries(REPO_METHODS.map((method) => [method, repo[method].bind(repo)])) } as unknown as Repository<T>;
    }

    const entity = typeof entityClass === 'function' ? entityClass.name : String((entityClass as { name?: string }).name ?? entityClass);
    const proxy: Record<string, unknown> = { ...local };
    for (const method of REPO_METHODS) {
      proxy[method] = (...args: unknown[]) => this.request({ kind: 'repo', entity, method, args });
    }
    return proxy as unknown as Repository<T>;
  }

  /**
   * SQLite leaves overwritten text in the file until its place is used again. Called once, after tokens that were typed into
   * flows and webhooks became secrets: rewriting the file (about a second per 100 MB) leaves nothing of them.
   */
  async forgetOldText(): Promise<void> {
    await this.initializing;
    for (let tries = 1; ; tries++) {
      try {
        await (this.localDs ? this.localDs.query('VACUUM') : this.request({ kind: 'vacuum' }));
        return;
      } catch (err) {
        // SQLite refuses it in the middle of a save.
        if (tries === 5) return this.log.warn('Could not tidy up the database:', err);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  /** Dev/test only — wipe every table. Used by the test harness between runs. */
  async clearAllTables(): Promise<void> {
    if (!this.isDev) return;
    await this.initializing;
    if (this.localDs) {
      const runner = this.localDs.createQueryRunner();
      await runner.connect();
      await runner.query('PRAGMA foreign_keys = OFF;');
      for (const table of await runner.getTables()) await runner.clearTable(table.name);
      await runner.query('PRAGMA foreign_keys = ON;');
      await runner.release();
    } else {
      await this.request({ kind: 'clear' });
    }
    this.log.info("All tables cleared.");
  }
}
