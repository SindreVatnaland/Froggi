import fs from 'fs';
import ts from 'typescript';

/** What the page of a flow does when somebody leaves it with unsaved edits, as it stands in the file. */
it('"Leave without saving": Confirm goes where the person wanted to go', async () => {
	const page = fs.readFileSync('frontend/src/routes/obs/flows/[id]/+page.svelte', 'utf8');
	const part = [page.match(/^\tlet leaveFor[\s\S]*?(?=^\t\/\/ What it does while it runs)/m)![0], ...(page.match(/^\twatch\([\s\S]*?^\t\}\);$/gm) ?? []).filter((lines) => /asksToLeave|leaveFor/.test(lines))].join('\n');
	const confirm = page.match(/bind:open=\{asksToLeave\} onconfirm=\{(.*?)\}>/)![1];
	const seen: string[] = [];
	let leaves!: (navigation: object) => void, changed = () => undefined as void;
	const go = (address: string, type: string) => {
		let stays = false;
		leaves({ to: { url: new URL(address, 'http://froggi') }, type, cancel: () => (stays = true) });
		seen.push(`${type} ${address} ${stays ? 'asks' : 'leaves'}`);
	};
	const page$ = {
		$state: (value: unknown) => value, snap: String, draft: 'edited', baseline: 'saved', $isElectron: false, // Froggi's own window keeps the edits
		beforeNavigate: (ask: typeof leaves) => (leaves = ask),
		goto: async (address: string) => (await null, go(address, 'goto')), // SvelteKit asks the page again, and only when the click is over
		watch: (_: unknown, run: (now: unknown) => void) => (changed = () => run(false)), // the question closes with the click
	};
	const code = ts.transpileModule(`${part}; return ${confirm};`, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
	const answer = new Function(...Object.keys(page$), code)(...Object.values(page$));
	go('/obs/flows/gone?a=1#b', 'link');
	answer();
	changed();
	await new Promise((done) => setTimeout(done));
	expect(seen).toEqual(['link /obs/flows/gone?a=1#b asks', 'goto /obs/flows/gone?a=1#b leaves']);
});
