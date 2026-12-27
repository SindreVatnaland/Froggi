// Draws what electron/update/updateWindow.ts says and tells it which button was pressed. No decisions here.
// view: { title, note, full: 0 to 100 (how much of the frog is green), works: something is going on, buttons: [{ id, says, look }], close: whether there is a cross }
function draw(root, view, press) {
	const same = JSON.stringify([view.title, view.works, view.buttons, view.close]);
	// Only the download went on: its button stays, or a click that was just being made would be lost.
	if (root.dataset.same === same) {
		root.querySelector('p').textContent = view.note;
		root.querySelector('.frog').style.setProperty('--full', (view.full ?? 100) + '%');
		return;
	}
	root.dataset.same = same;
	const make = (tag, look, text) => Object.assign(document.createElement(tag), { className: look ?? '', textContent: text ?? '' });
	const button = (id, says, look) => { const b = make('button', look, says); b.onclick = () => press(id); return b; };
	const frog = make('div', 'frog');
	for (let i = 0; i < 2; i++) frog.append(Object.assign(make('img'), { src: 'icon.png', alt: '' }));
	frog.style.setProperty('--full', (view.full ?? 100) + '%');
	const words = make('div'), says = make('div', 'says'), buttons = make('div', 'buttons');
	words.append(make('h1', '', view.title), make('p', '', view.note));
	says.append(frog, words);
	buttons.append(...(view.buttons ?? []).map((b) => button(b.id, b.says, b.look)));
	root.className = 'window' + (view.works ? ' works' : '');
	root.replaceChildren(says, buttons);
	if (view.close) { const cross = button('close', '×', 'close'); cross.setAttribute('aria-label', view.close); root.append(cross); }
}
