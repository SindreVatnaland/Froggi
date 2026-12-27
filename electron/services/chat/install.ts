import type { ChatAi } from '../../../frontend/src/lib/models/types/chat';
import { cleanEnvironment, run, searchPath, WINDOWS } from './program';

/** The makers' own installers, as their own pages give them. They install for this user only, without an administrator. Without one there is a download page. */
const INSTALLERS: Partial<Record<ChatAi, { unix: string; windows?: string }>> = {
	claude: { unix: 'curl -fsSL https://claude.ai/install.sh | bash', windows: 'irm https://claude.ai/install.ps1 | iex' },
	chatgpt: { unix: 'curl -fsSL https://chatgpt.com/codex/install.sh | sh', windows: 'irm https://chatgpt.com/codex/install.ps1 | iex' },
	opencode: { unix: 'curl -fsSL https://opencode.ai/v2/install | bash' },
};
export const installCommand = (ai: ChatAi, windows = WINDOWS): string => INSTALLERS[ai]?.[windows ? 'windows' : 'unix'] ?? '';

/** Runs a command from above, exactly as the person sees it beside the button. Gives why it didn't work, '' = installed. */
export async function install(command: string, cwd: string, longest = 15 * 60_000): Promise<string> {
	const path = searchPath();
	// PowerShell writes ten lines about one error: only its sentence. And a shell counts a failed download as done: `pipefail`.
	const [file, args] = WINDOWS
		? ['powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', `try { ${command} } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }`]]
		: ['/bin/bash', ['-c', `set -o pipefail; ${command}`]];
	const { done, stop } = run({ file: file as string, before: [], path }, args as string[], { cwd, env: cleanEnvironment({ path }, { CODEX_NON_INTERACTIVE: '1' }) });
	// What a shell started goes on without it and keeps its output open, so this doesn't wait for the end.
	let slow: NodeJS.Timeout;
	const late = new Promise<Awaited<typeof done>>((resolve) => (slow = setTimeout(() => (stop(), resolve({ code: null, problem: 'it took too long' })), longest)));
	const { code, problem } = await Promise.race([done, late]);
	clearTimeout(slow!);
	return code === 0 ? '' : problem.split('\n').at(-1)?.trim() || 'the installer stopped';
}
