import { openHistoryReader, runQuery, type SqlValue } from '../history/historyDb';

/** One read-only query in a process of its own (utilityProcess): nothing else can stop SQLite while it works, a thread can't. */
process.parentPort.once('message', ({ data }) => {
	const [sql, limit, values] = data as [string, number, SqlValue[]?];
	try {
		process.parentPort.postMessage({ result: runQuery(openHistoryReader(process.argv[2], process.argv[3]), sql, limit, values) });
	} catch (e) {
		process.parentPort.postMessage({ error: String((e as Error)?.message ?? e) });
	}
});
