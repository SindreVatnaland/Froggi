// The header's GitHub link shows how many stars Froggi has. No answer from GitHub: only the link.
fetch('https://api.github.com/repos/SindreVatnaland/Froggi')
	.then((r) => (r.ok ? r.json() : null))
	.then((repo) => {
		const box = document.querySelector('.topbar .stars');
		if (!box || !repo?.stargazers_count) return;
		box.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z" /></svg>';
		box.append(repo.stargazers_count.toLocaleString('en'));
		box.title = 'Stars on GitHub';
		box.hidden = false;
	})
	.catch(() => {});
