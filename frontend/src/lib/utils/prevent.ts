/** A handler that does this instead of what the browser would do (sending a form, opening a menu). */
export const prevent =
	<E extends Event>(then: (e: E) => unknown) =>
	(e: E) => {
		e.preventDefault();
		then(e);
	};
