// node_modules/svelte/src/internal/shared/utils.js
var fe = Array.isArray, ft = Array.prototype.indexOf, cf = Array.prototype.includes, uf = Array.from, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyDescriptors, s = Object.prototype, c = Array.prototype, l = Object.getPrototypeOf, u = Object.isExtensible, d = Object.prototype.hasOwnProperty, f = () => {};
function p(e, t) {
	if (Array.isArray(e)) return e;
	if (t === void 0) return Array.from(e);
	if (!(Symbol.iterator in Object(e))) {
		let n = Math.min(t, e.length);
		return Array.from({ length: n }, (t, n) => e[n]);
	}
	let n = [];
	for (let r of e) if (n.push(r), n.length === t) break;
	return n;
}
var m = 2048, h = 4096, g = 8192, _ = 16384, v = 32768, y = 1 << 25, b = 65536, ee = 1 << 19, te = 1 << 28, ne = 1 << 21, x = 1 << 22, S = 1 << 23, re = 1 << 26, ie = Symbol("$state"), ae = Symbol("component"), oe = Symbol("legacy props"), se = Symbol("attributes"), ce = Symbol("class"), le = Symbol("style"), ue = Symbol("text"), de = Symbol("form reset"), e = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), 
// node_modules/svelte/src/constants.js
pe = {}, me = Symbol("uninitialized");
function he(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var C = !1;
function ge(e) {
	C = e;
}
var _e = !1;
function et(e) {
	_e = e;
}
var w;
function tt(e) {
	if (e === null) throw he(), pe;
	return w = e;
}
function nt() {
	return tt(/* @__PURE__ */ eo(w));
}
function rt(e) {
	if (C) {
		if (/* @__PURE__ */ eo(w) !== null) throw he(), pe;
		w = e;
	}
}
function it(e = 1) {
	if (C) {
		for (var t = e, n = w; t--;) n = /* @__PURE__ */ eo(n);
		w = n;
	}
}
function at(e = !0) {
	for (var t = 0, n = w;;) {
		if (lo(n) === 8) {
			var r = _o(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ eo(n);
		e && go(n), n = i;
	}
}
function ot(e) {
	if (!e || lo(e) !== 8) throw he(), pe;
	return _o(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function st(e) {
	return e === this.v;
}
function ct(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function lt(e) {
	return !ct(e, this.v);
}
// node_modules/svelte/src/internal/shared/errors.js
function ut(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function dt(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function t(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
// node_modules/svelte/src/internal/client/dom/task.js
var pt = [];
function mt() {
	var e = pt;
	pt = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function ht(e) {
	if (pt.length === 0 && !dr) {
		var t = pt;
		queueMicrotask(() => {
			t === pt && mt();
		});
	}
	pt.push(e);
}
function gt() {
	for (; pt.length > 0;) mt();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var _t = ~(m | h);
function en(e, t) {
	e.f = e.f & _t | t;
}
function tn(e) {
	e.f & 512 || e.edges === null ? en(e, 0) : en(e, h);
}
// node_modules/svelte/src/internal/client/context.js
var nn = null;
function rn(e) {
	nn = e;
}
function an(e, t = !1, n) {
	nn = {
		p: nn,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: P,
		l: null
	};
}
function on(e) {
	var t = nn, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ds(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, nn = t.p, sn(e);
}
function sn(e = {}) {
	return i(e, ae, { value: !0 }), e;
}
function cn() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var ln = null;
function un(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function dn(e) {
	var t = 2 | m;
	return P !== null && (P.f |= ee), {
		ctx: nn,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: st,
		f: t,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: me,
		wv: 0,
		parent: P,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function T(e) {
	let t = /* @__PURE__ */ dn(e);
	return F(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function fn(e) {
	let t = /* @__PURE__ */ dn(e);
	return t.equals = lt, t;
}
function pn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) rc(t[n]);
	}
}
function mn(e) {
	var t = P, n = e.parent;
	if (!mc && n !== null && e.v !== me && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), tn(e), e.v;
	nl(n);
	try {
		return pn(e), pu(e);
	} finally {
		nl(t);
	}
}
function hn(e) {
	if (uu(e)) {
		var t = lr?.records, n = t?.get(e), r = n === void 0 ? null : cu(e);
		if (n !== void 0 && au(n.deps, n.dv, r)) {
			if (lu(r)) return;
			t.delete(e), ed(e, n);
		} else mn(e);
	}
}
function gn(e) {
	return e;
}
function _n(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && od(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var er = null, tr = null, E = null, nr = null, rr = null;
function D(e) {
	rr = e;
}
function ir(e) {
	var t = rr = {
		reverted_values: new Map(rr?.reverted_values),
		derived_cache: null,
		parent: rr
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function ar(e, t) {
	for (var n = rr; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === sr(e)) continue;
			r.set(t, {
				v: t.v,
				wv: ru(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var or = null;
function sr(e) {
	return (or?.get(e) ?? e).v;
}
var cr = null, lr = null, ur = null, dr = !1, fr = null, pr = null, mr = 0, hr = 0;
function gr() {
	return ++hr;
}
var _r = 1, ei = null, ti = 0, ni = [], ri = [], ii = class e {
	id = _r++;
	started = !1;
	linked = !0;
	prev = null;
	next = null;
	async_deriveds = null;
	current = /* @__PURE__ */ new Map();
	previous = /* @__PURE__ */ new Map();
	records = null;
	folded = [];
	#e = null;
	#t = null;
	#n = null;
	#r = [];
	#i = null;
	#a = null;
	#o = [];
	#s = null;
	#c = null;
	is_fork = !1;
	merged = null;
	merge_requests = null;
	constructor() {
		tr === null ? er = tr = this : (tr.next = this, this.prev = tr), tr = this;
	}
	#l() {
		return !1;
	}
	#u(e) {
		if (this.#s?.has(e)) return !0;
		if (this.#c?.has(e)) return !1;
		if (e.f & 268435456) return !0;
		for (var t = this.folded.length - 1; t >= 0; t--) {
			var n = this.folded[t];
			if (n.#s?.has(e)) return !0;
			if (n.#c?.has(e)) return !1;
		}
		return !1;
	}
	is_skipped(e) {
		for (var t = e; t !== null; t = t.parent) if (this.#u(t)) return !0;
		return !1;
	}
	is_blocked_by(e, t = null) {
		return !1;
	}
	is_boundary_ready(e) {
		return !0;
	}
	skip_effect(e) {
		(this.#s ??= /* @__PURE__ */ new Set()).add(e), this.#c?.delete(e);
	}
	unskip_effect(e) {
		(this.#s?.delete(e) || !this.#c?.has(e) && e.f & 268435456) && this.revalidate_branch(e), (this.#c ??= /* @__PURE__ */ new Set()).add(e);
	}
	get has_skipped_branches() {
		return this.#s !== null && this.#s.size > 0;
	}
	unskip_new_effect(e) {
		(this.#c ??= /* @__PURE__ */ new Set()).add(e);
	}
	revalidate_branch(e) {
		for (var t = e.first; t !== null; t = t.next) {
			var n = t.f;
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, h), this.revalidate_branch(t));
		}
	}
	#d(e) {
		var t = [];
		for (let i of this.#o) if (!(i.f & 24576 || !(i.f & 6144))) {
			for (var n = i, r = !1; n.parent !== null;) if ((n = n.parent).f & 96) {
				if (n.wv === e) {
					r = !0;
					break;
				}
				n.wv = e;
			}
			r || t.push(n);
		}
		return this.#o = [], t;
	}
	#f() {
		for (var e = this; e !== null;) e = e.#p();
	}
	#p() {
		if (E = nr = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (rr?.derived_cache?.clear(), this.started = !0, ei = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = fr = [], r = [], i = pr = [];
		for (ti + 1; this.#o.length > 0;) {
			mr++ > 1e3 && (this.#C(), si());
			var a = ++ti, o = this.#d(a);
			ni.push(o), ri.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) en(e, 0);
					for (let e of i) en(e, 0);
				}
				this.#o = [];
				for (let e of o) _i(e, 0);
				throw t || this.discard(), e;
			} finally {
				ni.pop(), ri.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (E = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, h);
		}
		if (pr = fr = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, un).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
			if (this.merge_requests.clear(), e.length > 0) {
				this.#y(r), this.#y(n);
				for (var l = this, u = e.length; u--;) {
					var d = e[u];
					d !== l && (d.#_(l), l = d);
				}
				return l;
			}
		}
		let f = this.#h();
		if (f) return this.#y(r), this.#y(n), f.#_(this), f;
		this.#S(!0), this.#b(this.#e);
		var p = ci, m = li;
		try {
			ci = !0, pi(n, pi(r));
		} finally {
			ci = p, li = m;
		}
		this.#i?.resolve();
		var g = E;
		if (this.#n?.size || this.#o.length !== 0 && g === null || this.#C(), g !== null && rr !== null) for (let [e, t] of rr.reverted_values) g.previous.get(e)?.wv !== t.wv && rr.reverted_values.delete(e);
		return g;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : uu(i) && od(i);
				var s = i.first;
				if (s !== null) {
					i = s;
					continue;
				}
			}
			for (; i !== null;) {
				var c = i.next;
				if (c !== null) {
					i = c;
					break;
				}
				i = i.parent;
			}
		}
	}
	#h() {
		for (var e = this.prev; e !== null; e = e.prev) if (!e.is_fork && this.#g(e)) return e;
		return null;
	}
	#g(e) {
		for (let t of this.current.keys()) if (e.current.has(t)) return !0;
		return !1;
	}
	#_(e) {
		if (e.merge_requests !== null) {
			for (let t of e.merge_requests) (this.merge_requests ??= /* @__PURE__ */ new Set()).add(t);
			e.merge_requests.clear();
		}
		for (let [t, n] of e.current) {
			if (!this.previous.has(t)) {
				let n = e.previous.get(t);
				n && this.previous.set(t, n);
			}
			this.current.set(t, n);
		}
		for (let [t, n] of e.records ?? []) t.f & 16 || (this.records?.get(t), (this.records ??= /* @__PURE__ */ new Map()).set(t, n), e.records?.delete(t));
		if (e.#r.length > 0) {
			for (let t of e.#r) this.#r.push(t);
			e.#r.length = 0;
		}
		if (e.#a !== null) {
			for (let [t, n] of e.#a) this.#v(t, n);
			e.#a.clear();
		}
		let t = () => e.discard();
		this.oncommit(t), this.ondiscard(t), e.merged = this, e.#C();
	}
	#v(e, t) {
		(t === 2048 || this.#a?.get(e) !== 2048) && (this.#a ??= /* @__PURE__ */ new Map()).set(e, t);
	}
	#y(e) {
		for (var t = 0; t < e.length; t += 1) {
			var n = e[t], r = n.f & (m | h);
			r !== 0 && (this.#v(n, n.dv === null ? h : r), en(n, 0));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = function(e, t) {
			for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
			return n;
		}(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === me && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & S) !== 0,
			assigned: (e.f & re) !== 0
		}), a !== void 0 && this.previous.set(e, a)), mc ? ar(e) : a !== void 0 && (rr?.reverted_values.set(e, a), rr?.derived_cache?.clear());
		var s = {
			v: t,
			wv: n ? e.wv : ru(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & x) !== 0
		};
		this.current.set(e, s), ci && (li ??= /* @__PURE__ */ new Set()).add(e), or?.set(e, s), n && tu(), cr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && function(e, t) {
			tu(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | S : e.f & ~S, e.f & 2 && (e.f |= re, tn(e));
		}(e, s), n || (hr++, this.mark(e, m, i));
	}
	deactivate() {
		E = nr = lr = null;
	}
	flush() {
		var e = ir(this.previous);
		try {
			this.#f();
		} finally {
			mr = 0, pr = fr = ur = null, rr = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, di?.size ? di : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, di?.size ? di : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (dd(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = ir();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					rr = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= function() {
			var e, t;
			return {
				promise: new Promise((n, r) => {
					e = n, t = r;
				}),
				resolve: e,
				reject: t
			};
		}()).promise;
	}
	static ensure() {
		if (E === null) {
			let t = E = new e();
			nr === null && !dr && ht(() => {
				t.started || t.flush();
			});
		}
		return E;
	}
	activate() {
		E = this, lr = this, ei !== this.id && (ei = null);
	}
	with_view(e) {
		return lr === this ? e() : function(e) {
			var t = lr;
			lr = null;
			try {
				return e();
			} finally {
				lr = t;
			}
		}(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = cn(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== P) {
				var l = (c & m) === 0;
				if (fs && c & 131072) {
					if (!this.is_fork) {
						l && en(s, t);
						var u = s;
						mi.size === 0 && ht(hi), mi.set(u, this);
					}
				} else if (c & 2) {
					l && en(s, t);
					var d = s;
					cr?.delete(d), d.mv !== hr && (d.mv = hr, this.mark(d, h, n));
				} else if (l) {
					var f = s;
					c & 16 && ui !== null && (en(f, t), ui.add(f)), n === null ? this.schedule(f, t) : (en(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		ur = e, nr === this || !this.started && !this.is_fork && e === M || !this.started && !this.is_fork && this.prev === null && this.next === null && lr === null ? this.#x(e, t) : (e.f & 2097152 || (t = h), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || en(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && ed(n, r), nd(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? er = t : e.next = t, t === null ? tr = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ai(e) {
	return oi(e);
}
function oi(e) {
	var t = dr, n = lr === E ? null : lr;
	dr = !0;
	try {
		var r;
		for (e && (oi(), r = e());;) {
			if (gt(), E === null) return r;
			E.flush();
		}
	} finally {
		dr = t, lr = n;
	}
}
function si() {
	try {
		dt();
	} catch (e) {
		cs(e, ur);
	}
}
var ci = !1, li = null, ui = null, di = null;
function fi(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function pi(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !E?.is_skipped(i) && !fi(i) && uu(i)) {
			ui = /* @__PURE__ */ new Set();
			var a = sl;
			if (od(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ic(i), ui?.size > 0) {
				var o = rr;
				t !== null && ir(t);
				var s = di;
				di = new Map(t);
				try {
					for (let e of ui) {
						if (e.f & 24576 || E?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ui.has(n) && (ui.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || E?.is_skipped(n) || od(n);
						}
					}
				} finally {
					di = s, ui?.clear(), rr = o;
				}
			}
			if (sl !== a && E !== null && li !== null) for (let e of li) {
				var c = E.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		li?.clear();
	}
	return ui = null, t;
}
var mi = /* @__PURE__ */ new Map();
function hi() {
	ai(() => {
		let e = mi;
		mi = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = gi.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || en(t, h), uu(t) === !1) || ca(e);
		}
	});
}
var gi = /* @__PURE__ */ new WeakMap();
function _i(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		en(e, 0);
		for (var n = e.first; n !== null;) _i(n, t), n = n.next;
	}
}
function ea(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: st,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ta(e, t) {
	let n = ea(e, t);
	return F(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function na(e, t = !1, n = !0) {
	let r = ea(e);
	return t || (r.equals = lt), r;
}
function ra(e) {
	if (M !== null) {
		var t = M.f;
		(t & 131072 || !tl && t & 4194322) && cn() && (rl === null || !rl.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function O(e, t, n = !1) {
	return ra(e), ia(e, t, n);
}
function ia(e, t, n = !1) {
	return oa(e, n ? da(t) : t, pr);
}
function aa(e, t) {
	return ra(e), oa(e, t, pr);
}
function oa(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = or?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = ii.ensure();
		(e.f & 67110914) == 2050 && mn(e), a.capture(e, t, r, !1, n), cn() && P !== null && !(P.f & 6240) && function(e) {
			el !== null && (ol ??= []).push(e);
		}(e);
	} else mc && ar(e);
	return t;
}
function sa(e, t = 1) {
	var n = I(e), r = t === 1 ? n++ : n--;
	return aa(e, n), r;
}
function ca(e) {
	aa(e, e.v + 1);
}
function la(e) {
	ia(e, e.v + 1);
}
function ua(e) {
	return ((mc && e.wv <= hc ? rr?.reverted_values.get(e) : void 0) ?? or?.get(e) ?? e).v;
}
function da(e) {
	if (typeof e != "object" || !e || ie in e || ae in e) return e;
	let t = l(e);
	if (t !== s && t !== c) return e;
	var n = /* @__PURE__ */ new Map(), r = fe(e), i = /* @__PURE__ */ ta(0), o = null, f = pl, p = (e) => {
		if (pl === f) return e();
		var t = M, n = pl;
		N(null), ml(f);
		var r = e();
		return N(t), ml(n), r;
	};
	r && n.set("length", /* @__PURE__ */ ta(e.length, o));
	var m = (e, t) => p(() => {
		var e = t?.writable ? t.value : me, n = /* @__PURE__ */ ta(e, o);
		try {
			n.v = da(e);
		} catch {}
		return n;
	});
	return new Proxy(e, {
		defineProperty(e, t, r) {
			"value" in r && r.configurable !== !1 && r.enumerable !== !1 && r.writable !== !1 || function(e) {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), ra(i);
			var a = n.get(t);
			return a === void 0 ? p(() => {
				var e = /* @__PURE__ */ ta(r.value, o);
				return n.set(t, e), e;
			}) : ia(a, r.value, !0), !0;
		},
		deleteProperty(e, t) {
			ra(i);
			var r = n.get(t);
			if (r === void 0) {
				var o = a(e, t);
				if (o === void 0) return !0;
				r = m(t, o), n.set(t, r);
			} else if (sr(r) === me) return mc && ar(r, i), !0;
			return ia(r, me), la(i), !0;
		},
		get(r, i, s) {
			if (i === ie) return e;
			var c = n.get(i);
			if (c === void 0) {
				var l = i in r, u = l ? a(r, i) : void 0;
				(!l || u?.writable || !u && M !== null) && (c = p(() => /* @__PURE__ */ ta(u ? da(r[i]) : me, o)), n.set(i, c));
			}
			if (c !== void 0) {
				var d = I(c);
				return d === me ? Reflect.get(t, i, s) : d;
			}
			return Reflect.get(r, i, s);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i === void 0 && r === void 0 && M !== null && (i = m(t, r), n.set(t, i)), i !== void 0) {
				var a = I(i);
				if (a === me) return;
				if (r && "value" in r) r.value = a;
				else return {
					enumerable: !0,
					configurable: !0,
					value: a,
					writable: !0
				};
			}
			return r;
		},
		has(e, r) {
			if (r === ie) return !0;
			var i = n.get(r), s = i === void 0 && Reflect.has(e, r);
			return i !== void 0 || (P !== null || M !== null) && (!s || a(e, r)?.writable) ? (i === void 0 && (i = p(() => /* @__PURE__ */ ta(s ? da(e[r]) : me, o)), n.set(r, i)), I(i) !== me || r in t) : s;
		},
		set(e, o, c, l) {
			ra(i);
			var d = n.get(o), f = a(e, o), h = d === void 0 ? f !== void 0 : sr(d) !== me;
			if (!h && f === void 0 && o in e && (!(a(t, o) ?? a(s, o))?.writable || !u(e))) return !0;
			if (r && o === "length") for (var g = c; g < sr(d); g += 1) {
				var _ = n.get(g + "");
				_ === void 0 && g in e && (_ = m(g + "", a(e, g)), n.set(g + "", _)), _ !== void 0 && ia(_, me);
			}
			if (d === void 0) (!h || f?.writable) && (d = m(o, f), ia(d, da(c)), n.set(o, d));
			else {
				var v = p(() => da(c));
				ia(d, v);
			}
			if (f?.set && f.set.call(l, c), !h) {
				if (r && typeof o == "string") {
					var y = n.get("length"), b = Number(o);
					Number.isInteger(b) && b >= sr(y) && ia(y, b + 1);
				}
				la(i);
			}
			return !0;
		},
		ownKeys(e) {
			I(i);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = n.get(e);
				return t === void 0 || ua(t) !== me;
			});
			for (var [r, a] of n) ua(a) !== me && !d.call(e, r) && t.push(r);
			return t;
		},
		setPrototypeOf() {
			(function(e) {
				throw Error("https://svelte.dev/e/state_prototype_fixed");
			})();
		}
	});
}
// node_modules/svelte/src/internal/client/dom/operations.js
var fa, pa = t, ma = t;
function ha() {
	return document.createTextNode("");
}
function ga() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function _a(e) {
	return pa.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function eo(e) {
	return ma.call(e);
}
function k(e, t) {
	if (!C) return /* @__PURE__ */ _a(e);
	var n = /* @__PURE__ */ _a(w);
	if (n === null) n = mo(w, ha());
	else if (t && lo(n) !== 3) {
		var r = ha();
		return ho(n, r), tt(r), r;
	}
	return t && co(n), tt(n), n;
}
function to(e, t = !1) {
	if (!C) {
		var n = /* @__PURE__ */ _a(e);
		return n instanceof Comment && _o(n) === "" ? /* @__PURE__ */ eo(n) : n;
	}
	if (t) {
		if (lo(w) !== 3) {
			var r = ha();
			return w && ho(w, r), tt(r), r;
		}
		co(w);
	}
	return w;
}
function no(e, t = !1) {
	if (!C) return /* @__PURE__ */ _a(e);
	var n = k(e, t);
	return rt(e), n;
}
function A(e, t = 1, n = !1) {
	let r = C ? w : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ eo(r);
	if (!C) return r;
	if (n) {
		if (lo(r) !== 3) {
			var a = ha();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : ho(r, a), tt(a), a;
		}
		co(r);
	}
	return tt(r), r;
}
function ro() {
	return di !== null && (P.f & v) !== 0;
}
function io(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function ao() {
	return document.createDocumentFragment();
}
function oo(e = "") {
	return document.createComment(e);
}
function so(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function co(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && lo(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function lo(e) {
	if (e != null) return e.nodeType;
}
function uo(e) {
	return e.nodeName;
}
function fo(e) {
	return e.lastChild;
}
function po(e) {
	return e.parentNode;
}
function mo(e, t) {
	return e.appendChild(t);
}
function ho(e, t) {
	e.before(t);
}
function go(e) {
	e.remove();
}
function _o(e) {
	return e.nodeValue;
}
function es(e, t) {
	return e.getAttribute(t);
}
function ts(e, t) {
	e.removeAttribute(t);
}
function ns(e, t) {
	return e.hasAttribute(t);
}
function rs(e, t) {
	return document.importNode(e, t);
}
function is(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function as(e, t) {
	e.style.removeProperty(t);
}
function os(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function ss(e) {
	var t = P;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	cs(e, t);
}
function cs(e, t) {
	if (e === pe) throw e;
	if (!(t !== null && t.f & 16384)) {
		for (; t !== null;) {
			if (t.f & 128 && !(t.f & 33570816)) {
				if (!(t.f & 32768)) throw e;
				try {
					t.b.error(e);
					return;
				} catch (t) {
					e = t;
				}
			}
			t = t.parent;
		}
		throw e;
	}
}
// node_modules/svelte/src/internal/client/reactivity/effects.js
function ls(e) {
	P === null && (M === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}({ rune: e }), function(e) {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), mc && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}({ rune: e });
}
function us(e, t) {
	var n = P;
	n !== null && n.f & 8192 && (e |= g);
	var r = {
		ctx: nn,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | m | 512,
		first: null,
		fn: t,
		last: null,
		next: null,
		parent: n,
		b: n && n.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null,
		r: ln
	}, i = r;
	if (e & 4) fr === null ? ii.ensure().schedule(r, m) : fr.push(r);
	else if (t !== null) {
		try {
			od(r);
		} catch (e) {
			throw rc(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= b));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), M !== null && M.f & 2 && !(e & 64))) {
		var a = M;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ds(e) {
	return us(4, e);
}
var fs = !1;
function ps(e) {
	return us(4, e);
}
function ms(e, t = 0) {
	return us(t, e);
}
function j(e, t = [], n = [], r = []) {
	(
	// node_modules/svelte/src/internal/client/reactivity/async.js
	function(e, t, n, r) {
		r(t.map(cn() ? dn : fn));
	})(r, t, n, (t) => {
		us(0, () => {
			e(...t.map(I));
		});
	});
}
function hs(e, t = 0) {
	return us(16 | t, e);
}
function gs(e) {
	return us(32 | ee, e);
}
function _s(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = mc, r = hc, i = rr, a = M;
		gc(!0), N(null);
		try {
			t.call(null);
		} catch (t) {
			cs(t, e.parent);
		} finally {
			gc(n, r), D(i), N(a);
		}
	}
}
function ec(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && ic(r), nc(r)) : rc(r, t), r = i;
	}
}
function tc(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (ic(t), nc(t)) : t.f & 32 || rc(t), t = n;
	}
}
function nc(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = ri.length - 1; t >= 0; t--) e.wv >= ri[t] && ni[t].push(e);
	}(e);
}
function rc(e, t = !0) {
	var n = !1;
	t && e.nodes !== null && e.nodes.end !== null && (function(e, t) {
		for (; e !== null;) {
			var n = e === t ? null : /* @__PURE__ */ eo(e);
			go(e), e = n;
		}
	}(e.nodes.start, e.nodes.end), n = !0), e.f |= y, ec(e, t && !n), ad(e);
	var r = e.nodes && e.nodes.t;
	if (r !== null) for (let e of r) e.stop();
	_s(e), e.f ^= y, e.f |= _;
	var i = e.parent;
	i !== null && i.first !== null && ic(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function ic(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function ac(e, t, n = !0) {
	var r = [];
	e.f |= 256, oc(e, r, !0);
	var i = () => {
		n && rc(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = rr, s = () => {
			if (!--a) {
				var e = rr;
				try {
					o && (o.derived_cache?.clear(), D(o)), i();
				} finally {
					o && D(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function oc(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= g;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				oc(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function sc(e) {
	if (e.f & 8448) {
		var t = (e.f & te) === 0;
		t && (e.f &= -257), cc(e, !0, t);
	}
}
function cc(e, t, n) {
	e.f &= ~g, e.f & 6144 && ii.ensure().schedule(e, h);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || cc(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function lc(e, t) {
	if (e.nodes) for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
		var i = n === r ? null : /* @__PURE__ */ eo(n);
		mo(t, n), n = i;
	}
}
// node_modules/svelte/src/internal/client/legacy.js
var uc = null, 
// node_modules/svelte/src/internal/client/dom/elements/misc.js
dc = !1;
function fc() {
	dc || (dc = !0, function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(document, "reset", (e) => {
		if (!(e.target instanceof HTMLFormElement)) return;
		let t = e.target;
		Promise.resolve().then(function n() {
			if (e.eventPhase !== Event.NONE) setTimeout(n);
			else if (!e.defaultPrevented) {
				var r = Reflect.get(HTMLFormElement.prototype, "elements", t);
				for (let e of r) e[de]?.();
			}
		});
	}, { capture: !0 }));
}
function pc(e, t, n, r = n) {
	e.addEventListener(t, () => (
	// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
	function(e) {
		var t = M, n = P;
		N(null), nl(null);
		try {
			return e();
		} finally {
			N(t), nl(n);
		}
	})(n));
	let i = e[de];
	e[de] = i ? () => {
		i(), r(!0);
	} : () => r(!0), fc();
}
// node_modules/svelte/src/internal/client/runtime.js
var mc = !1, hc = 0;
function gc(e, t = sl) {
	mc = e, hc = t;
}
var _c = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, M = null, el = null, tl = !1;
function N(e) {
	M = e;
}
var P = null;
function nl(e) {
	P = e;
}
var rl = null;
function F(e) {
	M !== null && (M.f & 2097152 || M.f & 2) && (rl ??= /* @__PURE__ */ new Set()).add(e);
}
var il = null, al = null, ol = null, sl = 1, cl = [], ll = 1, ul = 1;
function dl() {
	return ul - ll - (il === null ? 0 : il.length);
}
var fl = 0, pl = 0;
function ml(e) {
	pl = e;
}
var hl = 0, gl = null, _l = 0, eu = 0;
function tu() {
	(hl !== 0 || or !== null) && (gl?.clear(), eu++, _l = gr());
}
function nu() {
	hl = 0, gl = null;
}
function ru(e = !1) {
	return e || tu(), ++sl;
}
function iu(e) {
	return or === null ? (hn(e), e.wv) : e.f & 2 ? gn(e).wv : (or.get(e) ?? e).wv;
}
function au(e, t, n = null) {
	if (e !== null) {
		hl !== 0 && or !== null && (hl += t.length) > 1e5 && (gl ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = iu(e[r]);
			if (lu(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function ou(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (lu(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (or === null ? hn(a) : o = gn(a), lu(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (ou(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (iu(a) > t) return !0;
	}
	return !1;
}
function su(e) {
	return !!(e.f & 4194320) && lr?.get_record(e) || e;
}
function cu(e) {
	var t = e.f & 2 ? e.parent : e;
	return lu(t) ? null : t;
}
function lu(e) {
	return e !== null && !!(e.f & 16384);
}
function uu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = cu(e);
	if (t & 67108864) {
		if (ou(e.deps, e.wv, n)) return !0;
	} else {
		var r = su(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (hl !== 0 && (t & 514) == 2 && or === null) {
			var o = e, s = _l;
			if (o.mv === s) return !1;
			if (!au(i, a, n)) return !0;
			s === _l && !lu(n) && (o.mv = s);
		} else if (!au(i, a, n)) return !0;
	}
	return lu(n) || t & 512 && en(e, 0), !1;
}
function du(e, t, n, r = m) {
	var i = e.reactions;
	if (i !== null && !(rl !== null && rl.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, du(s, t, n, h);
		} else t === o && ii.ensure().schedule(t, r);
	}
}
var fu = null;
function pu(e) {
	var t = il, n = ll, r = al, i = ol, a = M, o = el, s = rl, c = nn, l = tl, u = pl, d = e.f, f = e.deps;
	ll = ul, ol = al = il = null, M = d & 96 ? null : e, rl = null, el = e, rn(e.ctx), tl = !1, pl = ++fl;
	var p = fu;
	fu = null;
	try {
		e.f |= ne;
		var m = (0, e.fn)();
		if (e.f |= v, hu(e, d, m, !1), ol !== null && cn() && !tl && ul > ll && !(e.f & 6146)) for (var h = gr(), g = 0; g < ol.length; g++) du(ol[g], e, h);
		return ol !== null && a !== null && a === o && a !== e && (i === null ? i = ol : i.push(...ol)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = ss(t);
		} finally {
			hu(e, d, _, _ === t);
		}
		return _;
	} finally {
		fu?.signal, il !== null && mu(il, il.length), f !== null && mu(f, dl()), e.f ^= ne, ul = ll, ll = n, il = t, al = r, ol = i, M = a, el = o, rl = s, rn(c), tl = l, pl = u, fu = p;
	}
}
function mu(e, t) {
	if (ll === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = cl.pop();
}
function hu(e, t, n, r) {
	var i = e.deps, a = ul - ll, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && mc) (function(e, t, n, r, i) {
			for (var a = 0, o = dl(), s = 0; s < t; s++) {
				var c = s < o ? e[s] : il[s - o];
				a = Math.max(a, ud(c));
			}
			_c = {
				v: r,
				wv: a,
				e: i,
				assigned: (n & re) !== 0
			};
		})(i, a, t, n, r);
		else if (t & 2 && or === null && er !== null && er.next !== null && _u(e, t), il === null && or === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && gu(e, n, r);
		} else (function(e, t, n, r, i) {
			var a = !(t & 4194304) && (t & 32784) != 32784 ? !1 : lr !== null && lr === E, o = e.deps, s = o, c = dl();
			(il !== null || c !== o?.length) && (s = c === 0 ? il : o.slice(0, c).concat(il ?? []));
			var l = (!a && or === null ? e.dv : al) ?? [];
			if (or === null) for (var u = 0; u < n; u++) l[u] = s[u].wv;
			else for (u = 0; u < n; u++) {
				var d = s[u];
				d.f & 2 ? l[u] ??= -1 : l[u] = (or.get(d) ?? d).wv;
			}
			if (or !== null && t & 2) {
				var f = e, p = or.get(f);
				for (a = p !== void 0 && p.wv !== f.wv, u = 0; !a && u < n; u++) d = s[u], a = l[u] !== d.wv || !!(d.f & 6144);
				a || _u(f, t);
			}
			l.length !== n && (l.length = n);
			var m = a || td(e), h = M !== null && !tl && !!(e.f & 512), g = e.edges;
			if (a && g !== null) {
				if (il !== null) {
					e.edges = g = g.slice();
					for (d of il) cf.call(g, d) || (g.push(d), h && (d.reactions ??= []).push(e));
				}
			} else if (!m && g === o) {
				if (g !== null) for (u = c; u < g.length; u++) id(e, g[u]);
				if (h && il !== null) for (d of il) (d.reactions ??= []).push(e);
				e.edges = s;
			} else {
				var _ = new Set(s);
				if (m) for (var v = er; v !== null; v = v.next) for (d of v.records?.get(e)?.deps ?? []) _.add(d);
				var y = m ? Array.from(_) : s;
				for (d of g ?? []) _.delete(d) || id(e, d);
				if (h) for (d of _) (d.reactions ??= []).push(e);
				e.edges = y;
			}
			if (a) {
				var b = lr;
				(b.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
					deps: s,
					dv: l,
					v: r,
					e: i,
					wv: function(e, t, n, r) {
						return e.wv;
					}(e, b, r, i),
					ac: fu
				} : {
					deps: s,
					dv: l,
					ac: fu
				});
			} else e.deps = s, e.dv = l, t & 2 && (gu(e, r, i), lr?.records?.delete(e));
		})(e, t, a, n, r);
	}
}
function gu(e, t, n) {
	var r = e.f & ~re;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ru(!0), r = n ? r | S : r & ~S), e.f = r, tn(e);
}
function _u(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = er; i !== null; i = i.next) i !== lr && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & S) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function ed(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | S : n.f & ~S) & ~re, tn(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function td(e) {
	for (var t = er; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function nd(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || td(e))) {
		for (var r of t) n !== null && cf.call(n, r) || id(e, r);
		e.edges = n;
	}
}
function rd(e, t) {
	var n = e.reactions ??= [];
	cf.call(n, t) || n.push(t);
}
function id(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = ft.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (il === null || !cf.call(il, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512, cr?.delete(a)), a.v !== me && tn(a), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = f), ad(t), ec(t));
		}(a), ad(a);
	}
}
function ad(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) id(e, t[n]);
}
function od(e) {
	var t = e.f;
	if (!(t & 16384)) {
		en(e, 0);
		var n = P;
		P = e;
		try {
			if (t & 16777232 ? tc(e) : ec(e), _s(e), e.f & 16384) return;
			var r = pu(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = sl);
		} finally {
			P = n;
		}
	}
}
async function sd() {
	await Promise.resolve(), ai();
}
function I(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	uc?.add(e);
	var i = null, a = !1;
	if (M !== null && !tl && !(P !== null && P.f & 16384) && (rl === null || !rl.has(e))) {
		r = n && !(e.f & 512) && !!(M.f & 512);
		var o = M.deps;
		if (M.f & 2097152) e.rv < ll && (ll !== 1 && cl.push(e.rv), e.rv = ul++, il === null ? (o === null || o[e.rv - ll] !== e) && (il = [e]) : il.push(e)), a = !0;
		else {
			i = M;
			var s = M.edges;
			s !== null && cf.call(s, e) || (M.edges = s === null ? [e] : [...s, e]), rd(e, M);
		}
	}
	if (mc) {
		var c = ld(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (n) {
		var u = e, d = !(t & 32768) && u.edges === null;
		if (r && (u.f |= 512), !(t & 512) && !d) {
			var f = hl === 0;
			f && (hl = 1, _l = gr());
			try {
				or === null ? hn(u) : l = gn(u);
			} finally {
				f && nu(), r && (_n(u), cd(u));
			}
		} else or === null ? hn(u) : l = gn(u);
		if (l !== void 0 && a) {
			var p = e.rv - ll, m = al ??= Array(p + 1), h = m[p];
			h === void 0 ? m[p] = l.wv : h !== l.wv && (m[p] = -1);
		}
	} else or !== null && (l = or.get(e));
	if (i !== null && function(e, t, n) {
		var r = su(e), i = r.deps;
		r.dv === null || i !== null && cf.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
	}(i, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function cd(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) rd(t, e), t.f & 2 && !(t.f & 512) && (_n(t), cd(t));
}
function ld(e) {
	var t = e.wv > hc ? void 0 : rr?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = (rr ?? ir()).derived_cache ??= /* @__PURE__ */ new Map(), r = n.get(e);
	if (r !== void 0) return r;
	var i = t ?? or?.get(e), a = i === void 0 ? (e.f & re) !== 0 : i.assigned, o = i === void 0 && !a ? e.dv : null, s = e.deps ?? [], c = a || o !== null, l = o?.length ?? s.length;
	i ??= {
		v: e.v,
		wv: e.wv,
		e: (e.f & S) !== 0,
		assigned: (e.f & re) !== 0
	};
	for (var u = 0; c && u < l; u++) {
		var d = ud(s[u]);
		c = o === null ? d <= i.wv : d === o[u];
	}
	return c ? r = i : (mn(e), r = _c, i.wv < r.wv && !i.e && !r.e && e.equals.call(i, r.v) && (r.wv = i.wv)), n.set(e, r), r;
}
function ud(e) {
	return (ld(e) ?? or?.get(e) ?? e).wv;
}
function dd(e) {
	var t = tl;
	try {
		return tl = !0, e();
	} finally {
		tl = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var fd = ["touchstart", "touchmove"];
function pd(e) {
	return fd.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var md = Symbol("events"), hd = Symbol("propagation stopped at"), gd = /* @__PURE__ */ new Set(), _d = /* @__PURE__ */ new Set();
function ef(e, t, n) {
	(t[md] ??= {})[e] = n;
}
var tf = /* @__PURE__ */ new Map(), nf = null, rf = !1;
function af(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[hd] === t)) {
		n || delete e[hd];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		nf = e, rf || (rf = !0, setTimeout(() => {
			rf = !1, nf = null;
		}));
		var c = 0, l = nf === e && e[md];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[md] = t;
				return;
			}
			var d = o.indexOf(t);
			if (d === -1) return;
			u <= d && (c = u);
		}
		if ((s = o[c] || e.target) !== t) {
			i(e, "currentTarget", {
				configurable: !0,
				get() {
					return s || r;
				}
			});
			var f = M, p = P;
			N(null), nl(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[md]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[hd] = t);
						break;
					}
					c++, s = c < o.length ? o[c] : null;
				}
				if (m) {
					for (let e of h) queueMicrotask(() => {
						throw e;
					});
					throw m;
				}
			} finally {
				s = null, e[md] = t, delete e.currentTarget, N(f), nl(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var L = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function of(e) {
	var t, n = io("template");
	return n.innerHTML = (t = e.replaceAll("<!>", "<!---->"), L?.createHTML(t) ?? t), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function sf(e, t) {
	var n = P;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function n(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (C) return sf(w, null), w;
		r === void 0 && (r = of(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ _a(r)));
		var t = rs(r, !0);
		return n ? sf(/* @__PURE__ */ _a(t), fo(t)) : sf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function lf(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (C) return sf(w, null), w;
		if (!o) {
			var e = /* @__PURE__ */ _a(of(a));
			if (i) for (o = ao(); /* @__PURE__ */ _a(e);) mo(o, /* @__PURE__ */ _a(e));
			else o = /* @__PURE__ */ _a(e);
		}
		var t = rs(o, !0);
		return i ? sf(/* @__PURE__ */ _a(t), fo(t)) : sf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function r(e, t) {
	return /* @__PURE__ */ lf(e, t, "svg");
}
function df() {
	if (C) return sf(w, null), w;
	var e = ao(), t = oo(""), n = ga();
	return mo(e, t), mo(e, n), sf(t, n), e;
}
function R(e, t) {
	if (C) {
		var n = P;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = w), nt();
	} else e !== null && ho(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var ff = b | ee, pf = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = C ? w : null;
	#n;
	#r;
	#i;
	#a = null;
	#o = null;
	#s = null;
	#c = null;
	local_pending_count = 0;
	#l = [];
	effect_pending = null;
	effect_pending_subscriber = null;
	constructor(e, t, n, r) {
		this.#e = e, this.#n = t, this.#r = (e) => {
			var t = P;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = P.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = hs(() => {
			if (C) {
				let e = ot(this.#t);
				if (nt(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, ff), C && (this.#e = w);
	}
	#u() {
		var e = C;
		try {
			this.#a = gs(() => this.#r(this.#e));
		} catch (t) {
			e && ge(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		ht(r), t && (this.#s = gs(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? console.warn("https://svelte.dev/e/svelte_boundary_reset_noop") : (t = !0, n && function(e) {
				throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
			}(), this.#s !== null && ac(this.#s, () => {
				this.#s = null;
			}), this.#h(() => {
				this.#m();
			})));
		};
		return {
			reset: r,
			invoke_onerror: () => {
				if (!this.#p()) try {
					n = !0, this.#n.onerror?.(e, r), n = !1;
				} catch (e) {
					cs(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (_ | y)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = gs(() => {
				this.#r(this.#e);
			}), ii.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = P, n = M, r = nn;
		nl(this.#i), N(this.#i), rn(this.#i.ctx);
		try {
			return ii.ensure().with_view(e);
		} finally {
			nl(t), N(n), rn(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		this.is_pending = !1, this.#o && ac(this.#o, () => {
			this.#o = null;
		}), this.#c &&= (ho(this.#e, this.#c), null);
	}
	queue_effects(e) {
		for (let t of this.#l) en(t, m), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function mf(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ue] ??= _o(e)) && (e[ue] = n, e.nodeValue = `${n}`);
}
function hf(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = function(e) {
		ii.ensure();
		let t = us(64 | ee, e);
		return (e = {}) => new Promise((n) => {
			e.outro ? ac(t, () => {
				rc(t), n(void 0);
			}) : (rc(t), n(void 0));
		});
	}(() => {
		var o = n ?? mo(t, ga());
		new pf(o, { pending: () => {} }, (t) => {
			an({});
			var n = nn;
			if (a && (n.c = a), i && (r.$$events = i), C && sf(t, null), l = e(t, r) || sn(), C && (P.nodes.end = w, w === null || lo(w) !== 8 || _o(w) !== "]")) throw he(), pe;
			on();
		}, s);
		var u = c ? null : function(e) {
			var t = /* @__PURE__ */ new Set(), n = (n) => {
				for (var r = 0; r < n.length; r++) {
					var i = n[r];
					if (!t.has(i)) {
						t.add(i);
						var a = pd(i);
						for (let t of [e, document]) {
							var o = tf.get(t);
							o === void 0 && (o = /* @__PURE__ */ new Map(), tf.set(t, o));
							var s = o.get(i);
							s === void 0 ? (t.addEventListener(i, af, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
						}
					}
				}
			};
			return n(uf(gd)), _d.add(n), () => {
				for (var r of t) for (let t of [e, document]) {
					var i = tf.get(t), a = i.get(r);
					--a == 0 ? (t.removeEventListener(r, af), i.delete(r), i.size === 0 && tf.delete(t)) : i.set(r, a);
				}
				_d.delete(n);
			};
		}(t);
		return () => {
			if (u?.(), o !== n) {
				var e = po(o);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return gf.set(l, u), l;
}
var gf = /* @__PURE__ */ new WeakMap(), 
// node_modules/svelte/src/internal/client/dom/blocks/branches.js
_f = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = ln;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) en(e, m), this.#c(t);
			else {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) sc(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), go(fo(i.fragment)), ho(this.anchor, i.fragment), r = i.effect, r.f &= ~te, sc(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = ao();
							lc(t, n), t.f |= te, sc(t), mo(n, ga()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else rc(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), ac(t, i, !1)) : i();
				}
			}
		}
	}
	#c = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (rc(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = E, r = ro();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = ao(), a = ga();
				mo(i, a);
				var o = gs(() => t(a));
				o.f |= te, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, gs(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), C && (this.anchor = w), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, P), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function ep(e, t, n = !1) {
	var r;
	C && (r = w, nt());
	var i = new _f(e);
	function a(e, t) {
		if (C) {
			var n = ot(r);
			if (e !== parseInt(n.substring(1))) {
				var a = at();
				tt(a), i.anchor = a, ge(!1), i.ensure(e, t), ge(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	hs(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? b : 0);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var tp = Symbol("NaN");
function np(e, t, n) {
	C && nt();
	var r = new _f(e), i = !cn();
	hs(() => {
		var e = t();
		e !== e && (e = tp), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/svelte/src/internal/shared/attributes.js
var rp = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function ip(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || rp.test(e[n - 1])) && (r === e.length || rp.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function ap(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function op(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function sp(e, t) {
	return t;
}
function cp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function lp(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? cp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= te, lc(a, ao()), sc(a), a !== e.effect.last && (em(e, a.prev, a.next), em(e, e.effect.last, a), em(e, a, null))) : rc(t[i], n);
	}
}
function up(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var dp = /* @__PURE__ */ new WeakMap(), fp = {};
function pp() {
	var e = dp.get(ln ?? fp);
	if (e) return e;
	var t = ga();
	return dp.set(ln ?? fp, t), t;
}
function mp(e, t, n, r, i, a = null) {
	var o = e, s = /* @__PURE__ */ new Map();
	if (t & 4) {
		var c = e;
		o = C ? tt(/* @__PURE__ */ _a(c)) : mo(c, ga());
	}
	C && nt();
	var l = null, u = /* @__PURE__ */ fn(() => {
		var e = n();
		return fe(e) ? e : e == null ? [] : uf(e);
	}), d = /* @__PURE__ */ new Map(), f = 0;
	function p(e) {
		if (!(g.effect.f & 16384)) {
			if (g.pending.delete(e), f === 1) return;
			var n = I(u);
			g.fallback = l, function(e, t, n, r, i) {
				var a = !!(r & 8), o = t.length, s = e.items, c = hp(e.effect.first), l, u = null, d, f = [], p = [], m, h, g, _;
				if (a) for (_ = 0; _ < o; _ += 1) m = t[_], h = i(m, _), (g = s.get(h).e).f & 268435456 || (g.nodes?.a?.measure(), (d ??= /* @__PURE__ */ new Set()).add(g));
				for (_ = 0; _ < o; _ += 1) {
					if (m = t[_], h = i(m, _), g = s.get(h).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(g), t.done.delete(g);
					if (g.f & 8192 && (sc(g), a && (g.nodes?.a?.unfix(), (d ??= /* @__PURE__ */ new Set()).delete(g))), g.f & 268435456) {
						if (g.f ^= te, a && g.nodes?.a?.unfix(), g === c) _p(g, null, n), sc(g);
						else {
							var v = u ? u.next : c;
							g === e.effect.last && (e.effect.last = g.prev), g.prev && (g.prev.next = g.next), g.next && (g.next.prev = g.prev), em(e, u, g), em(e, g, v), _p(g, v, n), sc(g), u = g, f = [], p = [], c = hp(u.next);
							continue;
						}
					}
					if (g !== c) {
						if (l !== void 0 && l.has(g)) {
							if (f.length < p.length) {
								var y = p[0], b;
								u = y.prev;
								var ee = f[0], ne = f[f.length - 1];
								for (b = 0; b < f.length; b += 1) _p(f[b], y, n);
								for (b = 0; b < p.length; b += 1) l.delete(p[b]);
								em(e, ee.prev, ne.next), em(e, u, ee), em(e, ne, y), c = y, u = ne, --_, f = [], p = [];
							} else l.delete(g), _p(g, c, n), em(e, g.prev, g.next), em(e, g, u === null ? e.effect.first : u.next), em(e, u, g), u = g;
							continue;
						}
						for (f = [], p = []; c !== null && c !== g;) (l ??= /* @__PURE__ */ new Set()).add(c), p.push(c), c = hp(c.next);
						if (c === null) continue;
					}
					g.f & 268435456 || f.push(g), u = g, c = hp(g.next);
				}
				if (e.outrogroups !== null) {
					for (let t of e.outrogroups) t.pending.size === 0 && (lp(e, uf(t.done)), e.outrogroups?.delete(t));
					e.outrogroups.size === 0 && (e.outrogroups = null);
				}
				if (c !== null || l !== void 0) {
					var x = [];
					if (l !== void 0) for (g of l) g.f & 8192 || x.push(g);
					for (; c !== null;) !(c.f & 268443648) && c !== e.fallback && x.push(c), c = hp(c.next);
					var S = x.length;
					if (S > 0) {
						var re = r & 4 && o === 0 ? n : null;
						if (a) {
							for (_ = 0; _ < S; _ += 1) {
								var ie = x[_].nodes?.a;
								ie?.measure(), ie?.capture_size();
							}
							for (_ = 0; _ < S; _ += 1) x[_].nodes?.a?.set_position();
							for (_ = 0; _ < S; _ += 1) x[_].nodes?.a?.set_transform();
						}
						(function(e, t, n) {
							for (var r = [], i = t.length, a, o = 0; o < i; o++) {
								let n = t[o];
								ac(n, () => {
									if (a) {
										if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
											var t = e.outrogroups;
											lp(e, uf(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
										}
									} else r.push(n);
								}, !1);
							}
							if (r.length === i) {
								var s = n !== null && e.pending.size === 0;
								if (s) {
									var c = n, l = po(c);
									(function(e) {
										e.textContent = "";
									})(l), mo(l, c), e.items.clear();
								}
								lp(e, t, !s);
							} else {
								a = {
									pending: new Set(t),
									done: new Set(r)
								};
								for (let e of r) a.pending.delete(e);
								(e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
							}
						})(e, x, re);
					}
				}
				a && ht(() => {
					if (d !== void 0) for (g of d) g.nodes?.a?.apply();
				});
			}(g, n, o, t, r), l !== null && (n.length === 0 ? l.f & 268435456 ? (l.f ^= te, _p(l, null, o)) : sc(l) : ac(l, () => {
				l = null;
			})), h();
		}
	}
	function m(e) {
		g.pending.delete(e), g.effect.f & 16384 || h();
	}
	function h() {
		for (var e, t = g.effect.last; t !== null;) {
			var n = t.prev;
			if (t.f & 32 && t !== l) {
				if (!(t.f & 268435456)) break;
				!(e ??= cp(g)).has(t) && !up(g, t) && rc(t);
			}
			t = n;
		}
	}
	var g = {
		effect: hs(() => {
			var e = ++f === 1, c = I(u), h = c.length;
			let g = !1;
			C && ot(o) === "[!" != (h === 0) && (o = at(), tt(o), ge(!1), g = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = E, y = ro() || !1, b = 0; b < h; b += 1) {
				C && lo(w) === 8 && _o(w) === "]" && (o = w, g = !0, ge(!1));
				var ee = c[b], ne = r(ee, b), x = e ? null : s.get(ne);
				x ? (x.v && oa(x.v, ee), x.i && oa(x.i, b), y && v.unskip_effect(x.e)) : (x = gp(s, e ? o : pp(), ee, ne, b, i, t, n), e || (x.e.f |= te), y && v.unskip_new_effect(x.e), s.set(ne, x)), _.add(ne);
			}
			if (h === 0 && a && !l && (e ? l = gs(() => a(o)) : (l = gs(() => a(pp())), l.f |= te, y && v.unskip_new_effect(l))), y && l !== null && (h === 0 ? v.unskip_effect(l) : v.skip_effect(l)), h > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), C && h > 0 && tt(at()), !e || y) {
				if (d.set(v, _), y) {
					if (s.size !== _.size) for (let [e, t] of s) _.has(e) || v.skip_effect(t.e);
					v.oncommit(p), v.ondiscard(m);
				} else if (p(v), v !== null && v.has_skipped_branches) {
					for (let e of _) {
						var S = s.get(e);
						S !== void 0 && v.unskip_effect(S.e);
					}
					h === 0 && l !== null && v.unskip_effect(l);
				}
			}
			g && ge(!0), I(u);
		}),
		flags: t,
		items: s,
		pending: d,
		outrogroups: null,
		fallback: l
	};
	C && (o = w);
}
function hp(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function gp(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? ea(n) : /* @__PURE__ */ na(n, !1, !1) : null, l = o & 2 ? ea(i) : null;
	return {
		v: c,
		i: l,
		e: gs(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function _p(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ eo(r);
		if (ho(a, r), r === i) return;
		r = o;
	}
}
function em(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/css.js
function tm(e, t) {
	ps(() => {
		e = P?.parent?.nodes?.start ?? e;
		var n = e.getRootNode(), r = n.host ? n : n.head ?? n.ownerDocument.head;
		if (!r.querySelector("#" + t.hash)) {
			let e = io("style");
			e.id = t.hash, e.textContent = t.code, mo(r, e);
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function nm(e, t, n, r, i, a) {
	var o = e[ce];
	if (C || o !== n || o === void 0) {
		var s = function(e, t, n) {
			var r = e == null ? "" : "" + e;
			if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = ip(r, i));
			return r === "" ? null : r;
		}(n, r, a);
		C && s === es(e, "class") || (s == null ? ts(e, "class") : t ? e.className = s : so(e, "class", s)), e[ce] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && os(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function rm(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? as(e, i) : is(e, i, a, r));
	}
}
function im(e, t, n, r) {
	var i = e[le];
	if (C || i !== t) {
		var a = function(e, t) {
			if (t) {
				var n = "", r, i;
				if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
					e = String(e).trim();
					var a = !1, o = 0, s = [];
					r && s.push(...Object.keys(r).map(op)), i && s.push(...Object.keys(i).map(op));
					var c = 0, l = "", u = null;
					let t = e.length;
					for (var d = 0; d <= t; d++) {
						var f = e[d];
						if (a) a === f && (a = !1);
						else if (f === "/" && e[d + 1] === "*") {
							var p = e.indexOf("*/", d + 2);
							if (p === -1) break;
							l += e.slice(c, d), d = p + 1, c = d + 1;
						} else f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" ? o-- : o === 0 && (f === ":" && u === null ? u = op((l + e.slice(c, d)).trim()) : (f === ";" || d === t) && (u !== null && !s.includes(u) && (l += e.slice(c, d), n += " " + l.trim() + ";"), c = d + 1, l = "", u = null));
					}
				}
				return r && (n += ap(r)), i && (n += ap(i, !0)), (n = n.trim()) === "" ? null : n;
			}
			return e == null ? null : String(e);
		}(t, r);
		C && a === es(e, "style") || (a == null ? ts(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[le] = t;
	} else r && (Array.isArray(r) ? (rm(e, n?.[0], r[0]), rm(e, n?.[1], r[1], "important")) : rm(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var am = Symbol("is custom element"), om = Symbol("is html"), sm = e ? "link" : "LINK";
function z(e, t, n, r) {
	var i = e[se] ??= {
		[am]: uo(e).includes("-"),
		[om]: ln == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
	if (!(C && (i[t] = es(e, t), t === "src" || t === "srcset" || t === "href" && uo(e) === sm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? ts(e, t) : typeof n != "string" && function(e) {
			var t = es(e, "is"), n = t || uo(e), r = cm.get(n);
			if (r) return r;
			r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || cm.set(n, r);
			for (var i, a = e, s = Element.prototype; s !== a;) {
				for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
				a = l(a);
			}
			return r;
		}(e).has(t) ? e[t] = n : (!C || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && so(e, t, n));
	}
}
var cm = /* @__PURE__ */ new Map();
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function lm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	pc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = um(e) ? dm(a) : a, n(a), E !== null && r.add(E), await sd(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (C && e.defaultValue !== e.value || dd(t) == null && e.value) && (n(um(e) ? dm(e.value) : e.value), E !== null && r.add(E)), ms(() => {
		var n = t();
		e === document.activeElement && r.has(lr) || um(e) && n === dm(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
function um(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function dm(e) {
	return e === "" ? null : +e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function fm(e, t) {
	return e === t || e?.[ie] === t;
}
function pm(e = sn(), t, n, r) {
	var i = nn.r, a = P;
	return ps(() => {
		var o, s;
		return ms(() => {
			o = s, s = r?.() || [], dd(() => {
				fm(n(...s), e) || (t(e, ...s), o && fm(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && fm(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/store/utils.js
function mm(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), f;
	let r = dd(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/svelte/src/store/shared/index.js
var hm = [], 
// node_modules/svelte/src/internal/client/reactivity/store.js
gm = !1, _m = Symbol("unmounted");
// node_modules/svelte/src/internal/client/reactivity/props.js
function B(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ dn(r), I(l)) : (c && (c = !1, s = o ? dd(r) : r), s);
	let d;
	if (i) {
		var f = ie in e || oe in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = function(e) {
		var t = gm;
		try {
			return gm = !1, [e(), gm];
		} finally {
			gm = t;
		}
	}(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
		throw Error("https://svelte.dev/e/props_invalid_value");
	}({ key: t }), d(p)));
	var h = () => {
		var n = e[t];
		return n === void 0 ? u() : (c = !0, n);
	};
	if (!(n & 4)) return h;
	if (d) {
		var g = e.$$legacy;
		return (function(e, t) {
			return arguments.length > 0 ? ((!t || g || m) && d(t ? h() : e), e) : h();
		});
	}
	var _ = (n & 1 ? dn : fn)(h);
	i && I(_);
	var v = P;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? I(_) : i ? da(e) : e;
			return O(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : I(_);
	});
}
// node_modules/svelte/src/index-client.js
function eh(e) {
	nn === null && ut({ name: "onMount" }), function(e) {
		ls("$effect");
		var t = P.f;
		if (!M && t & 32 && nn !== null && !nn.i) {
			var n = nn;
			(n.e ??= []).push(e);
		} else return ds(e);
	}(() => {
		let t = dd(e);
		if (typeof t == "function") return t;
	});
}
function th(e) {
	nn === null && ut({ name: "onDestroy" }), eh(() => () => dd(e));
}
// node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (fa === void 0) {
		fa = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		pa = a(t, "firstChild").get, ma = a(t, "nextSibling").get, u(e) && (e[ce] = void 0, e[se] = null, e[le] = void 0, e.__e = void 0), u(n) && (n[ue] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// src/lib/models/constants/stageData.ts
var nh = {
	2: {
		name: "Fountain of Dreams",
		leftXBoundary: -198.75,
		rightXBoundary: 198.75,
		upperYBoundary: 202.5,
		lowerYBoundary: -146.25,
		mainPlatformHeight: 0,
		sidePlatformHeight: 27.375,
		topPlatformHeight: 42.75,
		leftLedgeX: -63.35,
		rightLedgeX: 63.35,
		viewbox: "-250 -250 500 435",
		platforms: [
			["-49.5, 16.125", "-21, 16.125"],
			["21, 22.125", "49.5, 22.125"],
			["-14.25, 42.75", "14.25, 42.75"]
		],
		mainStage: /* @__PURE__ */ "-63.33, 0.62(-53.5, 0.62(-51, 0(51, 0(53.5, 0.62(63.33, 0.62(63.35, 0.62(63.35, -4.5(59.33, -15(56.9, -19.5(55, -27(52, -32(48, -38(41, -42(19, -49.5(13, -54.5(10, -62(8.8, -72(8.8, -150(-8.8, -150(-8.8, -72(-10, -62(-13, -54.5(-19, -49.5(-41, -42(-48, -38(-52, -32(-55, -27(-56.9, -19.5(-59.33, -15(-63.35, -4.5(-63.35, 0.62(-63.35, -4.5(-63.33, 0.62".split("("),
		blastZones: [[-198.75, -146.25], [198.75, 202.5]],
		getRandallPosition: void 0
	},
	3: {
		name: "Pokemon Stadium",
		leftXBoundary: -230,
		rightXBoundary: 230,
		upperYBoundary: 180,
		lowerYBoundary: -111,
		mainPlatformHeight: 0,
		sidePlatformHeight: 25,
		leftLedgeX: -87.75,
		rightLedgeX: 87.75,
		viewbox: "-280 -220 560 360",
		mainStage: [
			"87.75, 0",
			"87.75, -4",
			"73.75, -15",
			"73.75, -17.75",
			"60, -17.75",
			"60, -38",
			"15, -60",
			"15, -112",
			"-15, -112",
			"-15, -60",
			"-60, -38",
			"-60, -17.75",
			"-73.75, -17.75",
			"-73.75, -15",
			"-87.75, -4",
			"-87.75, 0",
			"87.75, 0"
		],
		platforms: [["-55, 25", "-25, 25"], ["25, 25", "55, 25"]],
		blastZones: [[-230, -111], [230, 180]],
		getRandallPosition: void 0
	},
	8: {
		name: "Yoshi's Story",
		leftXBoundary: -175.7,
		rightXBoundary: 173.6,
		upperYBoundary: 168,
		lowerYBoundary: -91,
		mainPlatformHeight: 0,
		sidePlatformHeight: 23.45,
		topPlatformHeight: 42,
		leftLedgeX: -56,
		rightLedgeX: 56,
		viewbox: "-220 -210 435 330",
		mainStage: /* @__PURE__ */ "-54, -91(-54, -47(-53, -46(-53, -31(-54, -30(-54, -28(-53, -27(-53, -12(-53, -12(-54, -11(-55, -8(-56, -7(-56, -3.5(-39, 0(39, 0(56, -3.5(56, -7(55, -8(54, -11(53, -12(53, -27(54, -28(54, -30(53, -31(53, -46(54, -47(54, -91(-54, -91".split("("),
		platforms: [
			["-59.5, 23.45", "-28, 23.45"],
			["28, 23.45", "59.5, 23.45"],
			["-15.75, 42", "15.75, 42"]
		],
		blastZones: [[-175.7, -91], [173.6, 169]],
		getRandallPosition: (e) => {
			let t = (e + 1200) % 1200;
			if (t > 476 && t < 1016) {
				let e = t - 477;
				return [[89.335443115234 + -.35484 * e, -13.64989], [101.235443115234 + -.35484 * e, -13.64989]];
			}
			if (t > 1022 && t < 1069) {
				let e = -15.2778692245483 + -.354839325 * (t - 1023);
				return [[-103.6, e], [-91.7, e]];
			}
			if (t > 1075 || t < 416) {
				let e = t + (t < 416 ? 125 : -1076);
				return [[-101.850006103516 + .35484 * e, -33.2489], [-89.95000610351599 + .35484 * e, -33.2489]];
			}
			if (t > 423 && t < 469) {
				let e = -31.16023254394531 + .354839325 * (t - 424);
				return [[91.35, e], [103.25, e]];
			}
			let n = {
				416: [-33.184478759765625, 89.75263977050781],
				417: [-33.04470443725586, 90.07878112792969],
				418: [-32.904930114746094, 90.40492248535156],
				419: [-32.76515197753906, 90.73107147216797],
				420: [-32.49260711669922, 90.92455291748047],
				421: [-32.16635513305664, 91.06437683105469],
				422: [-31.84010314941406, 91.20419311523438],
				423: [-31.513851165771484, 91.3440170288086],
				469: [-15.1948881149292, 91.3371353149414],
				470: [-14.868742942810059, 91.1973648071289],
				471: [-14.542601585388184, 91.05758666992188],
				472: [-14.216456413269043, 90.91781616210938],
				473: [-13.967143058776855, 90.71036529541016],
				474: [-13.869664192199707, 90.36917877197266],
				475: [-13.772183418273926, 90.02799224853516],
				476: [-13.674698829650879, 89.68680572509766],
				1069: [-31.59004211425781, -103.554931640625],
				1070: [-31.907413482666016, -103.39625549316406],
				1071: [-32.22478485107422, -103.23756408691406],
				1072: [-32.54215621948242, -103.07887268066406],
				1073: [-32.7216796875, -102.77439880371094],
				1074: [-32.89775085449219, -102.46626281738281],
				1075: [-33.07382583618164, -102.15814208984375],
				1016: [-13.679760932922363, -101.919677734375],
				1017: [-13.819535255432129, -102.24581909179688],
				1018: [-13.959305763244629, -102.57196044921875],
				1019: [-14.099089622497559, -102.8981018066406],
				1020: [-14.320136070251465, -103.1476135253906],
				1021: [-14.6375150680542, -103.3063049316406],
				1022: [-14.954894065856934, -103.4649963378906]
			}[t];
			if (!n) return;
			let r = n[0];
			return [[n[1], r], [n[1] + 11.9, r]];
		}
	},
	28: {
		name: "Dream Land N64",
		leftXBoundary: -255,
		rightXBoundary: 255,
		upperYBoundary: 250,
		lowerYBoundary: -123,
		mainPlatformHeight: .01,
		sidePlatformHeight: 30.2425,
		topPlatformHeight: 51.4264,
		leftLedgeX: -77.27,
		rightLedgeX: 77.27,
		viewbox: "-310 -310 620 470",
		platforms: [
			["-61.393, 30.142", "-31.725, 30.142"],
			["31.704, 30.243", "63.075, 30.243"],
			["-19.018, 51.425", "19.017, 51.425"]
		],
		mainStage: [
			"-76.5, -11",
			"-77.25, 0",
			"77.25, 0",
			"76.5, -11",
			"76.5, -11",
			"65.75, -36",
			"-65.75, -36",
			"-76.5, -11"
		],
		blastZones: [[-255, -123], [255, 250]],
		getRandallPosition: void 0
	},
	31: {
		name: "Battlefield",
		leftXBoundary: -224,
		rightXBoundary: 224,
		upperYBoundary: 200,
		lowerYBoundary: -108.8,
		mainPlatformHeight: 0,
		sidePlatformHeight: 27.2,
		topPlatformHeight: 54.4,
		leftLedgeX: -68.4,
		rightLedgeX: 68.4,
		viewbox: "-280 -245 560 385",
		mainStage: [
			"-68.4, 0",
			" 68.4, 0",
			"65, -6",
			"36, -19",
			"39, -21",
			"33, -25",
			"30, -29",
			"29, -35",
			"10, -40",
			"10, -30",
			"-10, -30",
			"-10, -40",
			"-29, -35",
			"-30, -29",
			"-33, -25",
			"-39, -21",
			"-36, -19",
			"-65, -6",
			"-68.4, 0"
		],
		platforms: [
			["-57.6, 27.2", "-20, 27.2"],
			["20, 27.2", "57.6, 27.2"],
			["-18.8, 54.4", "18.8, 54.4"]
		],
		blastZones: [[-224, -108.8], [224, 200]],
		getRandallPosition: void 0
	},
	32: {
		name: "Final Destination",
		leftXBoundary: -246,
		rightXBoundary: 246,
		upperYBoundary: 188,
		lowerYBoundary: -140,
		mainPlatformHeight: 0,
		leftLedgeX: -85.5606,
		rightLedgeX: 85.5606,
		viewbox: "-300 -230 600 405",
		platforms: [],
		mainStage: [
			"-85.6, 0",
			"85.6, 0",
			"85.6, -10",
			"65, -20",
			"65, -30",
			"60, -47",
			"50, -55",
			"45, -56",
			"-45, -56",
			"-50, -55",
			"-60, -47",
			"-65, -30",
			"-65, -20",
			"-85.6, -10",
			"-85.6, 0"
		],
		blastZones: [[-246, -140], [246, 188]],
		getRandallPosition: void 0
	}
}, 
// src/lib/utils/gamePredicates.ts
rh = (/* @__PURE__ */ ((e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports))(((e, t, n) => {
	var r;
	(function() {
		var n, i = "Expected a function", a = "__lodash_hash_undefined__", o = "__lodash_placeholder__", s = 1 / 0, c = 0x1fffffffffffff, l = NaN, u = 0xffffffff, d = [
			["ary", 128],
			["bind", 1],
			["bindKey", 2],
			["curry", 8],
			["curryRight", 16],
			["flip", 512],
			["partial", 32],
			["partialRight", 64],
			["rearg", 256]
		], f = "[object Arguments]", p = "[object Array]", m = "[object Boolean]", h = "[object Date]", g = "[object Error]", _ = "[object Function]", v = "[object GeneratorFunction]", y = "[object Map]", b = "[object Number]", ee = "[object Object]", te = "[object Promise]", ne = "[object RegExp]", x = "[object Set]", S = "[object String]", re = "[object Symbol]", ie = "[object WeakMap]", ae = "[object ArrayBuffer]", oe = "[object DataView]", se = "[object Float32Array]", ce = "[object Float64Array]", le = "[object Int8Array]", ue = "[object Int16Array]", de = "[object Int32Array]", fe = "[object Uint8Array]", pe = "[object Uint8ClampedArray]", me = "[object Uint16Array]", he = "[object Uint32Array]", C = /\b__p \+= '';/g, ge = /\b(__p \+=) '' \+/g, _e = /(__e\(.*?\)|\b__t\)) \+\n'';/g, et = /&(?:amp|lt|gt|quot|#39);/g, w = /[&<>"']/g, tt = RegExp(et.source), nt = RegExp(w.source), rt = /<%-([\s\S]+?)%>/g, it = /<%([\s\S]+?)%>/g, at = /<%=([\s\S]+?)%>/g, ot = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, st = /^\w*$/, ct = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, lt = /[\\^$.*+?()[\]{}|]/g, ut = RegExp(lt.source), dt = /^\s+/, ft = /\s/, pt = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, mt = /\{\n\/\* \[wrapped with (.+)\] \*/, ht = /,? & /, gt = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, _t = /[()=,{}\[\]\/\s]/, en = /\\(\\)?/g, tn = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, nn = /\w*$/, rn = /^[-+]0x[0-9a-f]+$/i, an = /^0b[01]+$/i, on = /^\[object .+?Constructor\]$/, sn = /^0o[0-7]+$/i, cn = /^(?:0|[1-9]\d*)$/, ln = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, un = /($^)/, dn = /['\n\r\u2028\u2029\\]/g, T = "\\ud800-\\udfff", fn = "\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff", pn = "\\u2700-\\u27bf", mn = "a-z\\xdf-\\xf6\\xf8-\\xff", hn = "A-Z\\xc0-\\xd6\\xd8-\\xde", gn = "\\ufe0e\\ufe0f", _n = "\\xac\\xb1\\xd7\\xf7\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf\\u2000-\\u206f \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", er = "['’]", tr = "[" + T + "]", E = "[" + _n + "]", nr = "[" + fn + "]", rr = "[" + pn + "]", D = "[" + mn + "]", ir = "[^" + T + _n + "\\d+" + pn + mn + hn + "]", ar = "\\ud83c[\\udffb-\\udfff]", or = "(?:" + nr + "|" + ar + ")", sr = "[^" + T + "]", cr = "(?:\\ud83c[\\udde6-\\uddff]){2}", lr = "[\\ud800-\\udbff][\\udc00-\\udfff]", ur = "[" + hn + "]", dr = "\\u200d", fr = "(?:" + D + "|" + ir + ")", pr = "(?:" + ur + "|" + ir + ")", mr = "(?:" + er + "(?:d|ll|m|re|s|t|ve))?", hr = "(?:" + er + "(?:D|LL|M|RE|S|T|VE))?", gr = or + "?", _r = "[" + gn + "]?", ei = "(?:" + dr + "(?:" + [
			sr,
			cr,
			lr
		].join("|") + ")" + _r + gr + ")*", ti = _r + gr + ei, ni = "(?:" + [
			rr,
			cr,
			lr
		].join("|") + ")" + ti, ri = "(?:" + [
			sr + nr + "?",
			nr,
			cr,
			lr,
			tr
		].join("|") + ")", ii = RegExp(er, "g"), ai = RegExp(nr, "g"), oi = RegExp(ar + "(?=" + ar + ")|" + ri + ti, "g"), si = RegExp([
			ur + "?" + D + "+" + mr + "(?=" + [
				E,
				ur,
				"$"
			].join("|") + ")",
			pr + "+" + hr + "(?=" + [
				E,
				ur + fr,
				"$"
			].join("|") + ")",
			ur + "?" + fr + "+" + mr,
			ur + "+" + hr,
			"\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])",
			"\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])",
			"\\d+",
			ni
		].join("|"), "g"), ci = RegExp("[" + dr + T + fn + gn + "]"), li = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, ui = /* @__PURE__ */ "Array.Buffer.DataView.Date.Error.Float32Array.Float64Array.Function.Int8Array.Int16Array.Int32Array.Map.Math.Object.Promise.RegExp.Set.String.Symbol.TypeError.Uint8Array.Uint8ClampedArray.Uint16Array.Uint32Array.WeakMap._.clearTimeout.isFinite.parseInt.setTimeout".split("."), di = -1, fi = {};
		fi[se] = fi[ce] = fi[le] = fi[ue] = fi[de] = fi[fe] = fi[pe] = fi[me] = fi[he] = !0, fi[f] = fi[p] = fi[ae] = fi[m] = fi[oe] = fi[h] = fi[g] = fi[_] = fi[y] = fi[b] = fi[ee] = fi[ne] = fi[x] = fi[S] = fi[ie] = !1;
		var pi = {};
		pi[f] = pi[p] = pi[ae] = pi[oe] = pi[m] = pi[h] = pi[se] = pi[ce] = pi[le] = pi[ue] = pi[de] = pi[y] = pi[b] = pi[ee] = pi[ne] = pi[x] = pi[S] = pi[re] = pi[fe] = pi[pe] = pi[me] = pi[he] = !0, pi[g] = pi[_] = pi[ie] = !1;
		var mi = {
			À: "A",
			Á: "A",
			Â: "A",
			Ã: "A",
			Ä: "A",
			Å: "A",
			à: "a",
			á: "a",
			â: "a",
			ã: "a",
			ä: "a",
			å: "a",
			Ç: "C",
			ç: "c",
			Ð: "D",
			ð: "d",
			È: "E",
			É: "E",
			Ê: "E",
			Ë: "E",
			è: "e",
			é: "e",
			ê: "e",
			ë: "e",
			Ì: "I",
			Í: "I",
			Î: "I",
			Ï: "I",
			ì: "i",
			í: "i",
			î: "i",
			ï: "i",
			Ñ: "N",
			ñ: "n",
			Ò: "O",
			Ó: "O",
			Ô: "O",
			Õ: "O",
			Ö: "O",
			Ø: "O",
			ò: "o",
			ó: "o",
			ô: "o",
			õ: "o",
			ö: "o",
			ø: "o",
			Ù: "U",
			Ú: "U",
			Û: "U",
			Ü: "U",
			ù: "u",
			ú: "u",
			û: "u",
			ü: "u",
			Ý: "Y",
			ý: "y",
			ÿ: "y",
			Æ: "Ae",
			æ: "ae",
			Þ: "Th",
			þ: "th",
			ß: "ss",
			Ā: "A",
			Ă: "A",
			Ą: "A",
			ā: "a",
			ă: "a",
			ą: "a",
			Ć: "C",
			Ĉ: "C",
			Ċ: "C",
			Č: "C",
			ć: "c",
			ĉ: "c",
			ċ: "c",
			č: "c",
			Ď: "D",
			Đ: "D",
			ď: "d",
			đ: "d",
			Ē: "E",
			Ĕ: "E",
			Ė: "E",
			Ę: "E",
			Ě: "E",
			ē: "e",
			ĕ: "e",
			ė: "e",
			ę: "e",
			ě: "e",
			Ĝ: "G",
			Ğ: "G",
			Ġ: "G",
			Ģ: "G",
			ĝ: "g",
			ğ: "g",
			ġ: "g",
			ģ: "g",
			Ĥ: "H",
			Ħ: "H",
			ĥ: "h",
			ħ: "h",
			Ĩ: "I",
			Ī: "I",
			Ĭ: "I",
			Į: "I",
			İ: "I",
			ĩ: "i",
			ī: "i",
			ĭ: "i",
			į: "i",
			ı: "i",
			Ĵ: "J",
			ĵ: "j",
			Ķ: "K",
			ķ: "k",
			ĸ: "k",
			Ĺ: "L",
			Ļ: "L",
			Ľ: "L",
			Ŀ: "L",
			Ł: "L",
			ĺ: "l",
			ļ: "l",
			ľ: "l",
			ŀ: "l",
			ł: "l",
			Ń: "N",
			Ņ: "N",
			Ň: "N",
			Ŋ: "N",
			ń: "n",
			ņ: "n",
			ň: "n",
			ŋ: "n",
			Ō: "O",
			Ŏ: "O",
			Ő: "O",
			ō: "o",
			ŏ: "o",
			ő: "o",
			Ŕ: "R",
			Ŗ: "R",
			Ř: "R",
			ŕ: "r",
			ŗ: "r",
			ř: "r",
			Ś: "S",
			Ŝ: "S",
			Ş: "S",
			Š: "S",
			ś: "s",
			ŝ: "s",
			ş: "s",
			š: "s",
			Ţ: "T",
			Ť: "T",
			Ŧ: "T",
			ţ: "t",
			ť: "t",
			ŧ: "t",
			Ũ: "U",
			Ū: "U",
			Ŭ: "U",
			Ů: "U",
			Ű: "U",
			Ų: "U",
			ũ: "u",
			ū: "u",
			ŭ: "u",
			ů: "u",
			ű: "u",
			ų: "u",
			Ŵ: "W",
			ŵ: "w",
			Ŷ: "Y",
			ŷ: "y",
			Ÿ: "Y",
			Ź: "Z",
			Ż: "Z",
			Ž: "Z",
			ź: "z",
			ż: "z",
			ž: "z",
			Ĳ: "IJ",
			ĳ: "ij",
			Œ: "Oe",
			œ: "oe",
			ŉ: "'n",
			ſ: "s"
		}, hi = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			"\"": "&quot;",
			"'": "&#39;"
		}, gi = {
			"&amp;": "&",
			"&lt;": "<",
			"&gt;": ">",
			"&quot;": "\"",
			"&#39;": "'"
		}, _i = {
			"\\": "\\",
			"'": "'",
			"\n": "n",
			"\r": "r",
			"\u2028": "u2028",
			"\u2029": "u2029"
		}, ea = parseFloat, ta = parseInt, na = typeof global == "object" && global && global.Object === Object && global, ra = typeof self == "object" && self && self.Object === Object && self, O = na || ra || Function("return this")(), ia = typeof e == "object" && e && !e.nodeType && e, aa = ia && typeof t == "object" && t && !t.nodeType && t, oa = aa && aa.exports === ia, sa = oa && na.process, ca = function() {
			try {
				return aa && aa.require && aa.require("util").types || sa && sa.binding && sa.binding("util");
			} catch {}
		}(), la = ca && ca.isArrayBuffer, ua = ca && ca.isDate, da = ca && ca.isMap, fa = ca && ca.isRegExp, pa = ca && ca.isSet, ma = ca && ca.isTypedArray;
		function ha(e, t, n) {
			switch (n.length) {
				case 0: return e.call(t);
				case 1: return e.call(t, n[0]);
				case 2: return e.call(t, n[0], n[1]);
				case 3: return e.call(t, n[0], n[1], n[2]);
			}
			return e.apply(t, n);
		}
		function ga(e, t, n, r) {
			for (var i = -1, a = e == null ? 0 : e.length; ++i < a;) {
				var o = e[i];
				t(r, o, n(o), e);
			}
			return r;
		}
		function _a(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r && t(e[n], n, e) !== !1;);
			return e;
		}
		function eo(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r;) if (!t(e[n], n, e)) return !1;
			return !0;
		}
		function k(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length, i = 0, a = []; ++n < r;) {
				var o = e[n];
				t(o, n, e) && (a[i++] = o);
			}
			return a;
		}
		function to(e, t) {
			return !!(e != null && e.length) && uo(e, t, 0) > -1;
		}
		function no(e, t, n) {
			for (var r = -1, i = e == null ? 0 : e.length; ++r < i;) if (n(t, e[r])) return !0;
			return !1;
		}
		function A(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length, i = Array(r); ++n < r;) i[n] = t(e[n], n, e);
			return i;
		}
		function ro(e, t) {
			for (var n = -1, r = t.length, i = e.length; ++n < r;) e[i + n] = t[n];
			return e;
		}
		function io(e, t, n, r) {
			var i = -1, a = e == null ? 0 : e.length;
			for (r && a && (n = e[++i]); ++i < a;) n = t(n, e[i], i, e);
			return n;
		}
		function ao(e, t, n, r) {
			var i = e == null ? 0 : e.length;
			for (r && i && (n = e[--i]); i--;) n = t(n, e[i], i, e);
			return n;
		}
		function oo(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r;) if (t(e[n], n, e)) return !0;
			return !1;
		}
		var so = ho("length");
		function co(e, t, n) {
			var r;
			return n(e, function(e, n, i) {
				if (t(e, n, i)) return r = n, !1;
			}), r;
		}
		function lo(e, t, n, r) {
			for (var i = e.length, a = n + (r ? 1 : -1); r ? a-- : ++a < i;) if (t(e[a], a, e)) return a;
			return -1;
		}
		function uo(e, t, n) {
			return t === t ? function(e, t, n) {
				for (var r = n - 1, i = e.length; ++r < i;) if (e[r] === t) return r;
				return -1;
			}(e, t, n) : lo(e, po, n);
		}
		function fo(e, t, n, r) {
			for (var i = n - 1, a = e.length; ++i < a;) if (r(e[i], t)) return i;
			return -1;
		}
		function po(e) {
			return e !== e;
		}
		function mo(e, t) {
			var n = e == null ? 0 : e.length;
			return n ? es(e, t) / n : l;
		}
		function ho(e) {
			return function(t) {
				return t == null ? n : t[e];
			};
		}
		function go(e) {
			return function(t) {
				return e == null ? n : e[t];
			};
		}
		function _o(e, t, n, r, i) {
			return i(e, function(e, i, a) {
				n = r ? (r = !1, e) : t(n, e, i, a);
			}), n;
		}
		function es(e, t) {
			for (var r, i = -1, a = e.length; ++i < a;) {
				var o = t(e[i]);
				o !== n && (r = r === n ? o : r + o);
			}
			return r;
		}
		function ts(e, t) {
			for (var n = -1, r = Array(e); ++n < e;) r[n] = t(n);
			return r;
		}
		function ns(e) {
			return e && e.slice(0, ec(e) + 1).replace(dt, "");
		}
		function rs(e) {
			return function(t) {
				return e(t);
			};
		}
		function is(e, t) {
			return A(t, function(t) {
				return e[t];
			});
		}
		function as(e, t) {
			return e.has(t);
		}
		function os(e, t) {
			for (var n = -1, r = e.length; ++n < r && uo(t, e[n], 0) > -1;);
			return n;
		}
		function ss(e, t) {
			for (var n = e.length; n-- && uo(t, e[n], 0) > -1;);
			return n;
		}
		var cs = go(mi), ls = go(hi);
		function us(e) {
			return "\\" + _i[e];
		}
		function ds(e) {
			return ci.test(e);
		}
		function fs(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e, r) {
				n[++t] = [r, e];
			}), n;
		}
		function ps(e, t) {
			return function(n) {
				return e(t(n));
			};
		}
		function ms(e, t) {
			for (var n = -1, r = e.length, i = 0, a = []; ++n < r;) {
				var s = e[n];
				(s === t || s === o) && (e[n] = o, a[i++] = n);
			}
			return a;
		}
		function j(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e) {
				n[++t] = e;
			}), n;
		}
		function hs(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e) {
				n[++t] = [e, e];
			}), n;
		}
		function gs(e) {
			return ds(e) ? function(e) {
				for (var t = oi.lastIndex = 0; oi.test(e);) ++t;
				return t;
			}(e) : so(e);
		}
		function _s(e) {
			return ds(e) ? e.match(oi) || [] : e.split("");
		}
		function ec(e) {
			for (var t = e.length; t-- && ft.test(e.charAt(t)););
			return t;
		}
		var tc = go(gi), nc = (function e(t) {
			t = t == null ? O : nc.defaults(O.Object(), t, nc.pick(O, ui));
			var r = t.Array, ft = t.Date, T = t.Error, fn = t.Function, pn = t.Math, mn = t.Object, hn = t.RegExp, gn = t.String, _n = t.TypeError, er = r.prototype, tr = fn.prototype, E = mn.prototype, nr = t["__core-js_shared__"], rr = tr.toString, D = E.hasOwnProperty, ir = 0, ar = function() {
				var e = /[^.]+$/.exec(nr && nr.keys && nr.keys.IE_PROTO || "");
				return e ? "Symbol(src)_1." + e : "";
			}(), or = E.toString, sr = rr.call(mn), cr = O._, lr = hn("^" + rr.call(D).replace(lt, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"), ur = oa ? t.Buffer : n, dr = t.Symbol, fr = t.Uint8Array, pr = ur ? ur.allocUnsafe : n, mr = ps(mn.getPrototypeOf, mn), hr = mn.create, gr = E.propertyIsEnumerable, _r = er.splice, ei = dr ? dr.isConcatSpreadable : n, ti = dr ? dr.iterator : n, ni = dr ? dr.toStringTag : n, ri = function() {
				try {
					var e = U(mn, "defineProperty");
					return e({}, "", {}), e;
				} catch {}
			}(), oi = t.clearTimeout !== O.clearTimeout && t.clearTimeout, ci = ft && ft.now !== O.Date.now && ft.now, mi = t.setTimeout !== O.setTimeout && t.setTimeout, hi = pn.ceil, gi = pn.floor, _i = mn.getOwnPropertySymbols, na = ur ? ur.isBuffer : n, ra = t.isFinite, ia = er.join, aa = ps(mn.keys, mn), sa = pn.max, ca = pn.min, so = ft.now, go = t.parseInt, rc = pn.random, ic = er.reverse, ac = U(t, "DataView"), oc = U(t, "Map"), sc = U(t, "Promise"), cc = U(t, "Set"), lc = U(t, "WeakMap"), uc = U(mn, "create"), dc = lc && new lc(), fc = {}, pc = mg(ac), mc = mg(oc), hc = mg(sc), gc = mg(cc), _c = mg(lc), M = dr ? dr.prototype : n, el = M ? M.valueOf : n, tl = M ? M.toString : n;
			function N(e) {
				if (mv(e) && !Z(e) && !(e instanceof F)) {
					if (e instanceof rl) return e;
					if (D.call(e, "__wrapped__")) return hg(e);
				}
				return new rl(e);
			}
			var P = function() {
				function e() {}
				return function(t) {
					if (!pv(t)) return {};
					if (hr) return hr(t);
					e.prototype = t;
					var r = new e();
					return e.prototype = n, r;
				};
			}();
			function nl() {}
			function rl(e, t) {
				this.__wrapped__ = e, this.__actions__ = [], this.__chain__ = !!t, this.__index__ = 0, this.__values__ = n;
			}
			function F(e) {
				this.__wrapped__ = e, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, this.__iteratees__ = [], this.__takeCount__ = u, this.__views__ = [];
			}
			function il(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.clear(); ++t < n;) {
					var r = e[t];
					this.set(r[0], r[1]);
				}
			}
			function al(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.clear(); ++t < n;) {
					var r = e[t];
					this.set(r[0], r[1]);
				}
			}
			function ol(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.clear(); ++t < n;) {
					var r = e[t];
					this.set(r[0], r[1]);
				}
			}
			function sl(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.__data__ = new ol(); ++t < n;) this.add(e[t]);
			}
			function cl(e) {
				var t = this.__data__ = new al(e);
				this.size = t.size;
			}
			N.templateSettings = {
				escape: rt,
				evaluate: it,
				interpolate: at,
				variable: "",
				imports: { _: N }
			}, N.prototype = nl.prototype, N.prototype.constructor = N, rl.prototype = P(nl.prototype), rl.prototype.constructor = rl, F.prototype = P(nl.prototype), F.prototype.constructor = F, il.prototype.clear = function() {
				this.__data__ = uc ? uc(null) : {}, this.size = 0;
			}, il.prototype.delete = function(e) {
				var t = this.has(e) && delete this.__data__[e];
				return this.size -= +!!t, t;
			}, il.prototype.get = function(e) {
				var t = this.__data__;
				if (uc) {
					var r = t[e];
					return r === a ? n : r;
				}
				return D.call(t, e) ? t[e] : n;
			}, il.prototype.has = function(e) {
				var t = this.__data__;
				return uc ? t[e] !== n : D.call(t, e);
			}, il.prototype.set = function(e, t) {
				var r = this.__data__;
				return this.size += +!this.has(e), r[e] = uc && t === n ? a : t, this;
			}, al.prototype.clear = function() {
				this.__data__ = [], this.size = 0;
			}, al.prototype.delete = function(e) {
				var t = this.__data__, n = pl(t, e);
				return n < 0 ? !1 : (n == t.length - 1 ? t.pop() : _r.call(t, n, 1), --this.size, !0);
			}, al.prototype.get = function(e) {
				var t = this.__data__, r = pl(t, e);
				return r < 0 ? n : t[r][1];
			}, al.prototype.has = function(e) {
				return pl(this.__data__, e) > -1;
			}, al.prototype.set = function(e, t) {
				var n = this.__data__, r = pl(n, e);
				return r < 0 ? (++this.size, n.push([e, t])) : n[r][1] = t, this;
			}, ol.prototype.clear = function() {
				this.size = 0, this.__data__ = {
					hash: new il(),
					map: new (oc || al)(),
					string: new il()
				};
			}, ol.prototype.delete = function(e) {
				var t = H(this, e).delete(e);
				return this.size -= +!!t, t;
			}, ol.prototype.get = function(e) {
				return H(this, e).get(e);
			}, ol.prototype.has = function(e) {
				return H(this, e).has(e);
			}, ol.prototype.set = function(e, t) {
				var n = H(this, e), r = n.size;
				return n.set(e, t), this.size += n.size == r ? 0 : 1, this;
			}, sl.prototype.add = sl.prototype.push = function(e) {
				return this.__data__.set(e, a), this;
			}, sl.prototype.has = function(e) {
				return this.__data__.has(e);
			}, cl.prototype.clear = function() {
				this.__data__ = new al(), this.size = 0;
			}, cl.prototype.delete = function(e) {
				var t = this.__data__, n = t.delete(e);
				return this.size = t.size, n;
			}, cl.prototype.get = function(e) {
				return this.__data__.get(e);
			}, cl.prototype.has = function(e) {
				return this.__data__.has(e);
			}, cl.prototype.set = function(e, t) {
				var n = this.__data__;
				if (n instanceof al) {
					var r = n.__data__;
					if (!oc || r.length < 199) return r.push([e, t]), this.size = ++n.size, this;
					n = this.__data__ = new ol(r);
				}
				return n.set(e, t), this.size = n.size, this;
			};
			function ll(e, t) {
				var n = Z(e), r = !n && rv(e), i = !n && !r && sv(e), a = !n && !r && !i && iy(e), o = n || r || i || a, s = o ? ts(e.length, gn) : [], c = s.length;
				for (var l in e) (t || D.call(e, l)) && !(o && (l == "length" || i && (l == "offset" || l == "parent") || a && (l == "buffer" || l == "byteLength" || l == "byteOffset") || tg(l, c))) && s.push(l);
				return s;
			}
			function ul(e) {
				var t = e.length;
				return t ? e[rf(0, t - 1)] : n;
			}
			function dl(e, t, r) {
				(r !== n && !ev(e[t], r) || r === n && !(t in e)) && gl(e, t, r);
			}
			function fl(e, t, r) {
				var i = e[t];
				(!(D.call(e, t) && ev(i, r)) || r === n && !(t in e)) && gl(e, t, r);
			}
			function pl(e, t) {
				for (var n = e.length; n--;) if (ev(e[n][0], t)) return n;
				return -1;
			}
			function ml(e, t, n, r) {
				return au(e, function(e, i, a) {
					t(r, e, n(e), a);
				}), r;
			}
			function hl(e, t) {
				return e && tm(t, o2(t), e);
			}
			function gl(e, t, n) {
				t == "__proto__" && ri ? ri(e, t, {
					configurable: !0,
					enumerable: !0,
					value: n,
					writable: !0
				}) : e[t] = n;
			}
			function _l(e, t) {
				for (var i = -1, a = t.length, o = r(a), s = e == null; ++i < a;) o[i] = s ? n : t2(e, t[i]);
				return o;
			}
			function eu(e, t, r) {
				return e === e && (r !== n && (e = e <= r ? e : r), t !== n && (e = e >= t ? e : t)), e;
			}
			function tu(e, t, r, i, a, o) {
				var s, c = t & 1, l = t & 2, u = t & 4;
				if (r && (s = a ? r(e, i, a, o) : r(e)), s !== n) return s;
				if (!pv(e)) return e;
				var d = Z(e);
				if (d) {
					if (s = function(e) {
						var t = e.length, n = new e.constructor(t);
						return t && typeof e[0] == "string" && D.call(e, "index") && (n.index = e.index, n.input = e.input), n;
					}(e), !c) return em(e, s);
				} else {
					var p = hh(e), g = p == _ || p == v;
					if (sv(e)) return lp(e, c);
					if (p == ee || p == f || g && !a) {
						if (s = l || g ? {} : _h(e), !c) return l ? function(e, t) {
							return tm(e, mh(e), t);
						}(e, function(e, t) {
							return e && tm(t, s2(t), e);
						}(s, e)) : function(e, t) {
							return tm(e, W(e), t);
						}(e, hl(s, e));
					} else {
						if (!pi[p]) return a ? e : {};
						s = function(e, t, n) {
							var r = e.constructor;
							switch (t) {
								case ae: return up(e);
								case m:
								case h: return new r(+e);
								case oe: return dp(e, n);
								case se:
								case ce:
								case le:
								case ue:
								case de:
								case fe:
								case pe:
								case me:
								case he: return mp(e, n);
								case y: return new r();
								case b:
								case S: return new r(e);
								case ne: return fp(e);
								case x: return new r();
								case re: return pp(e);
							}
						}(e, p, c);
					}
				}
				o ||= new cl();
				var te = o.get(e);
				if (te) return te;
				o.set(e, s), ty(e) ? e.forEach(function(n) {
					s.add(tu(n, t, r, n, e, o));
				}) : hv(e) && e.forEach(function(n, i) {
					s.set(i, tu(n, t, r, i, e, o));
				});
				var ie = d ? n : (u ? l ? lh : ch : l ? s2 : o2)(e);
				return _a(ie || e, function(n, i) {
					ie && (i = n, n = e[i]), fl(s, i, tu(n, t, r, i, e, o));
				}), s;
			}
			function nu(e, t, r) {
				var i = r.length;
				if (e == null) return !i;
				for (e = mn(e); i--;) {
					var a = r[i], o = t[a], s = e[a];
					if (s === n && !(a in e) || !o(s)) return !1;
				}
				return !0;
			}
			function ru(e, t, r) {
				if (typeof e != "function") throw new _n(i);
				return cg(function() {
					e.apply(n, r);
				}, t);
			}
			function iu(e, t, n, r) {
				var i = -1, a = to, o = !0, s = e.length, c = [], l = t.length;
				if (!s) return c;
				n && (t = A(t, rs(n))), r ? (a = no, o = !1) : t.length >= 200 && (a = as, o = !1, t = new sl(t));
				e: for (; ++i < s;) {
					var u = e[i], d = n == null ? u : n(u);
					if (u = r || u !== 0 ? u : 0, o && d === d) {
						for (var f = l; f--;) if (t[f] === d) continue e;
						c.push(u);
					} else a(t, d, r) || c.push(u);
				}
				return c;
			}
			var au = im(pu), ou = im(mu, !0);
			function su(e, t) {
				var n = !0;
				return au(e, function(e, r, i) {
					return n = !!t(e, r, i);
				}), n;
			}
			function cu(e, t, r) {
				for (var i = -1, a = e.length; ++i < a;) {
					var o = e[i], s = t(o);
					if (s != null && (c === n ? s === s && !ry(s) : r(s, c))) var c = s, l = o;
				}
				return l;
			}
			function lu(e, t) {
				var n = [];
				return au(e, function(e, r, i) {
					t(e, r, i) && n.push(e);
				}), n;
			}
			function uu(e, t, n, r, i) {
				var a = -1, o = e.length;
				for (n ||= eg, i ||= []; ++a < o;) {
					var s = e[a];
					t > 0 && n(s) ? t > 1 ? uu(s, t - 1, n, r, i) : ro(i, s) : r || (i[i.length] = s);
				}
				return i;
			}
			var du = am(), fu = am(!0);
			function pu(e, t) {
				return e && du(e, t, o2);
			}
			function mu(e, t) {
				return e && fu(e, t, o2);
			}
			function hu(e, t) {
				return k(t, function(t) {
					return uv(e[t]);
				});
			}
			function gu(e, t) {
				t = op(t, e);
				for (var r = 0, i = t.length; e != null && r < i;) e = e[pg(t[r++])];
				return r && r == i ? e : n;
			}
			function _u(e, t, n) {
				var r = t(e);
				return Z(e) ? r : ro(r, n(e));
			}
			function ed(e) {
				return e == null ? e === n ? "[object Undefined]" : "[object Null]" : ni && ni in mn(e) ? function(e) {
					var t = D.call(e, ni), r = e[ni];
					try {
						e[ni] = n;
						var i = !0;
					} catch {}
					var a = or.call(e);
					return i && (t ? e[ni] = r : delete e[ni]), a;
				}(e) : function(e) {
					return or.call(e);
				}(e);
			}
			function td(e, t) {
				return e > t;
			}
			function nd(e, t) {
				return e != null && D.call(e, t);
			}
			function rd(e, t) {
				return e != null && t in mn(e);
			}
			function id(e, t, i) {
				for (var a = i ? no : to, o = e[0].length, s = e.length, c = s, l = r(s), u = 1e400, d = []; c--;) {
					var f = e[c];
					c && t && (f = A(f, rs(t))), u = ca(f.length, u), l[c] = !i && (t || o >= 120 && f.length >= 120) ? new sl(c && f) : n;
				}
				f = e[0];
				var p = -1, m = l[0];
				e: for (; ++p < o && d.length < u;) {
					var h = f[p], g = t ? t(h) : h;
					if (h = i || h !== 0 ? h : 0, !(m ? as(m, g) : a(d, g, i))) {
						for (c = s; --c;) {
							var _ = l[c];
							if (!(_ ? as(_, g) : a(e[c], g, i))) continue e;
						}
						m && m.push(g), d.push(h);
					}
				}
				return d;
			}
			function ad(e, t, r) {
				t = op(t, e), e = sg(e, t);
				var i = e == null ? e : e[pg(c_(t))];
				return i == null ? n : ha(i, e, r);
			}
			function od(e) {
				return mv(e) && ed(e) == f;
			}
			function sd(e, t, r, i, a) {
				return e === t ? !0 : e == null || t == null || !mv(e) && !mv(t) ? e !== e && t !== t : function(e, t, r, i, a, o) {
					var s = Z(e), c = Z(t), l = s ? p : hh(e), u = c ? p : hh(t);
					l = l == f ? ee : l, u = u == f ? ee : u;
					var d = l == ee, _ = u == ee, v = l == u;
					if (v && sv(e)) {
						if (!sv(t)) return !1;
						s = !0, d = !1;
					}
					if (v && !d) return o ||= new cl(), s || iy(e) ? oh(e, t, r, i, a, o) : function(e, t, n, r, i, a, o) {
						switch (n) {
							case oe:
								if (e.byteLength != t.byteLength || e.byteOffset != t.byteOffset) return !1;
								e = e.buffer, t = t.buffer;
							case ae: return !(e.byteLength != t.byteLength || !a(new fr(e), new fr(t)));
							case m:
							case h:
							case b: return ev(+e, +t);
							case g: return e.name == t.name && e.message == t.message;
							case ne:
							case S: return e == t + "";
							case y: var s = fs;
							case x:
								var c = r & 1;
								if (s ||= j, e.size != t.size && !c) return !1;
								var l = o.get(e);
								if (l) return l == t;
								r |= 2, o.set(e, t);
								var u = oh(s(e), s(t), r, i, a, o);
								return o.delete(e), u;
							case re: if (el) return el.call(e) == el.call(t);
						}
						return !1;
					}(e, t, l, r, i, a, o);
					if (!(r & 1)) {
						var te = d && D.call(e, "__wrapped__"), ie = _ && D.call(t, "__wrapped__");
						if (te || ie) {
							var se = te ? e.value() : e, ce = ie ? t.value() : t;
							return o ||= new cl(), a(se, ce, r, i, o);
						}
					}
					return v ? (o ||= new cl(), function(e, t, r, i, a, o) {
						var s = r & 1, c = ch(e), l = c.length;
						if (l != ch(t).length && !s) return !1;
						for (var u = l; u--;) {
							var d = c[u];
							if (!(s ? d in t : D.call(t, d))) return !1;
						}
						var f = o.get(e), p = o.get(t);
						if (f && p) return f == t && p == e;
						var m = !0;
						o.set(e, t), o.set(t, e);
						for (var h = s; ++u < l;) {
							d = c[u];
							var g = e[d], _ = t[d];
							if (i) var v = s ? i(_, g, d, t, e, o) : i(g, _, d, e, t, o);
							if (!(v === n ? g === _ || a(g, _, r, i, o) : v)) {
								m = !1;
								break;
							}
							h ||= d == "constructor";
						}
						if (m && !h) {
							var y = e.constructor, b = t.constructor;
							y != b && "constructor" in e && "constructor" in t && !(typeof y == "function" && y instanceof y && typeof b == "function" && b instanceof b) && (m = !1);
						}
						return o.delete(e), o.delete(t), m;
					}(e, t, r, i, a, o)) : !1;
				}(e, t, r, i, sd, a);
			}
			function I(e, t, r, i) {
				var a = r.length, o = a, s = !i;
				if (e == null) return !o;
				for (e = mn(e); a--;) {
					var c = r[a];
					if (s && c[2] ? c[1] !== e[c[0]] : !(c[0] in e)) return !1;
				}
				for (; ++a < o;) {
					c = r[a];
					var l = c[0], u = e[l], d = c[1];
					if (s && c[2]) {
						if (u === n && !(l in e)) return !1;
					} else {
						var f = new cl();
						if (i) var p = i(u, d, l, e, t, f);
						if (!(p === n ? sd(d, u, 3, i, f) : p)) return !1;
					}
				}
				return !0;
			}
			function cd(e) {
				return !pv(e) || function(e) {
					return !!ar && ar in e;
				}(e) ? !1 : (uv(e) ? lr : on).test(mg(e));
			}
			function ld(e) {
				return typeof e == "function" ? e : e == null ? m4 : typeof e == "object" ? Z(e) ? md(e[0], e[1]) : pd(e) : a3(e);
			}
			function ud(e) {
				if (!K(e)) return aa(e);
				var t = [];
				for (var n in mn(e)) D.call(e, n) && n != "constructor" && t.push(n);
				return t;
			}
			function dd(e, t) {
				return e < t;
			}
			function fd(e, t) {
				var n = -1, i = av(e) ? r(e.length) : [];
				return au(e, function(e, r, a) {
					i[++n] = t(e, r, a);
				}), i;
			}
			function pd(e) {
				var t = ph(e);
				return t.length == 1 && t[0][2] ? ag(t[0][0], t[0][1]) : function(n) {
					return n === e || I(n, e, t);
				};
			}
			function md(e, t) {
				return rg(e) && q(t) ? ag(pg(e), t) : function(r) {
					var i = t2(r, e);
					return i === n && i === t ? n2(r, e) : sd(t, i, 3);
				};
			}
			function hd(e, t, r, i, a) {
				e !== t && du(t, function(o, s) {
					if (a ||= new cl(), pv(o)) (function(e, t, r, i, a, o, s) {
						var c = J(e, r), l = J(t, r), u = s.get(l);
						if (u) dl(e, r, u);
						else {
							var d = o ? o(c, l, r + "", e, t, s) : n, f = d === n;
							if (f) {
								var p = Z(l), m = !p && sv(l), h = !p && !m && iy(l);
								d = l, p || m || h ? Z(c) ? d = c : ov(c) ? d = em(c) : m ? (f = !1, d = lp(l, !0)) : h ? (f = !1, d = mp(l, !0)) : d = [] : _v(l) || rv(l) ? (d = c, rv(c) ? d = dy(c) : (!pv(c) || uv(c)) && (d = _h(l))) : f = !1;
							}
							f && (s.set(l, d), a(d, l, i, o, s), s.delete(l)), dl(e, r, d);
						}
					})(e, t, s, r, hd, i, a);
					else {
						var c = i ? i(J(e, s), o, s + "", e, t, a) : n;
						c === n && (c = o), dl(e, s, c);
					}
				}, s2);
			}
			function gd(e, t) {
				var r = e.length;
				if (r) return t += t < 0 ? r : 0, tg(t, r) ? e[t] : n;
			}
			function _d(e, t, n) {
				t = t.length ? A(t, function(e) {
					return Z(e) ? function(t) {
						return gu(t, e.length === 1 ? e[0] : e);
					} : e;
				}) : [m4];
				var r = -1;
				return t = A(t, rs(V())), function(e, t) {
					var n = e.length;
					for (e.sort(t); n--;) e[n] = e[n].value;
					return e;
				}(fd(e, function(e, n, i) {
					return {
						criteria: A(t, function(t) {
							return t(e);
						}),
						index: ++r,
						value: e
					};
				}), function(e, t) {
					return function(e, t, n) {
						for (var r = -1, i = e.criteria, a = t.criteria, o = i.length, s = n.length; ++r < o;) {
							var c = hp(i[r], a[r]);
							if (c) return r >= s ? c : c * (n[r] == "desc" ? -1 : 1);
						}
						return e.index - t.index;
					}(e, t, n);
				});
			}
			function ef(e, t, n) {
				for (var r = -1, i = t.length, a = {}; ++r < i;) {
					var o = t[r], s = gu(e, o);
					n(s, o) && of(a, op(o, e), s);
				}
				return a;
			}
			function tf(e, t, n, r) {
				var i = r ? fo : uo, a = -1, o = t.length, s = e;
				for (e === t && (t = em(t)), n && (s = A(e, rs(n))); ++a < o;) for (var c = 0, l = t[a], u = n ? n(l) : l; (c = i(s, u, c, r)) > -1;) s !== e && _r.call(s, c, 1), _r.call(e, c, 1);
				return e;
			}
			function nf(e, t) {
				for (var n = e ? t.length : 0, r = n - 1; n--;) {
					var i = t[n];
					if (n == r || i !== a) {
						var a = i;
						tg(i) ? _r.call(e, i, 1) : gf(e, i);
					}
				}
				return e;
			}
			function rf(e, t) {
				return e + gi(rc() * (t - e + 1));
			}
			function af(e, t) {
				var n = "";
				if (!e || t < 1 || t > c) return n;
				do
					t % 2 && (n += e), (t = gi(t / 2)) && (e += e);
				while (t);
				return n;
			}
			function L(e, t) {
				return X(og(e, t, m4), e + "");
			}
			function of(e, t, r, i) {
				if (!pv(e)) return e;
				t = op(t, e);
				for (var a = -1, o = t.length, s = o - 1, c = e; c != null && ++a < o;) {
					var l = pg(t[a]), u = r;
					if (l === "__proto__" || l === "constructor" || l === "prototype") return e;
					if (a != s) {
						var d = c[l];
						(u = i ? i(d, l, c) : n) === n && (u = pv(d) ? d : tg(t[a + 1]) ? [] : {});
					}
					fl(c, l, u), c = c[l];
				}
				return e;
			}
			var sf = dc ? function(e, t) {
				return dc.set(e, t), e;
			} : m4, cf = ri ? function(e, t) {
				return ri(e, "toString", {
					configurable: !0,
					enumerable: !1,
					value: d4(t),
					writable: !0
				});
			} : m4;
			function lf(e, t, n) {
				var i = -1, a = e.length;
				t < 0 && (t = -t > a ? 0 : a + t), (n = n > a ? a : n) < 0 && (n += a), a = t > n ? 0 : n - t >>> 0, t >>>= 0;
				for (var o = r(a); ++i < a;) o[i] = e[i + t];
				return o;
			}
			function uf(e, t) {
				var n;
				return au(e, function(e, r, i) {
					return !(n = t(e, r, i));
				}), !!n;
			}
			function df(e, t, n) {
				var r = 0, i = e == null ? r : e.length;
				if (typeof t == "number" && t === t && i <= u >>> 1) {
					for (; r < i;) {
						var a = r + i >>> 1, o = e[a];
						o !== null && !ry(o) && (n ? o <= t : o < t) ? r = a + 1 : i = a;
					}
					return i;
				}
				return R(e, t, m4, n);
			}
			function R(e, t, r, i) {
				var a = 0, o = e == null ? 0 : e.length;
				if (o === 0) return 0;
				t = r(t);
				for (var s = t !== t, c = t === null, l = ry(t), d = t === n; a < o;) {
					var f = gi((a + o) / 2), p = r(e[f]), m = p !== n, h = p === null, g = p === p, _ = ry(p);
					(s ? i || g : d ? g && (i || m) : c ? g && m && (i || !h) : l ? g && m && !h && (i || !_) : !(h || _) && (i ? p <= t : p < t)) ? a = f + 1 : o = f;
				}
				return ca(o, u - 1);
			}
			function ff(e, t) {
				for (var n = -1, r = e.length, i = 0, a = []; ++n < r;) {
					var o = e[n], s = t ? t(o) : o;
					if (!n || !ev(s, c)) {
						var c = s;
						a[i++] = o === 0 ? 0 : o;
					}
				}
				return a;
			}
			function pf(e) {
				return typeof e == "number" ? e : ry(e) ? l : +e;
			}
			function mf(e) {
				if (typeof e == "string") return e;
				if (Z(e)) return A(e, mf) + "";
				if (ry(e)) return tl ? tl.call(e) : "";
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function hf(e, t, n) {
				var r = -1, i = to, a = e.length, o = !0, s = [], c = s;
				if (n) o = !1, i = no;
				else if (a >= 200) {
					var l = t ? null : eh(e);
					if (l) return j(l);
					o = !1, i = as, c = new sl();
				} else c = t ? [] : s;
				e: for (; ++r < a;) {
					var u = e[r], d = t ? t(u) : u;
					if (u = n || u !== 0 ? u : 0, o && d === d) {
						for (var f = c.length; f--;) if (c[f] === d) continue e;
						t && c.push(d), s.push(u);
					} else i(c, d, n) || (c !== s && c.push(d), s.push(u));
				}
				return s;
			}
			function gf(e, t) {
				return t = op(t, e), (e = sg(e, t)) == null || delete e[pg(c_(t))];
			}
			function _f(e, t, n, r) {
				return of(e, t, n(gu(e, t)), r);
			}
			function ep(e, t, n, r) {
				for (var i = e.length, a = r ? i : -1; (r ? a-- : ++a < i) && t(e[a], a, e););
				return n ? lf(e, r ? 0 : a, r ? a + 1 : i) : lf(e, r ? a + 1 : 0, r ? i : a);
			}
			function tp(e, t) {
				var n = e;
				return n instanceof F && (n = n.value()), io(t, function(e, t) {
					return t.func.apply(t.thisArg, ro([e], t.args));
				}, n);
			}
			function np(e, t, n) {
				var i = e.length;
				if (i < 2) return i ? hf(e[0]) : [];
				for (var a = -1, o = r(i); ++a < i;) for (var s = e[a], c = -1; ++c < i;) c != a && (o[a] = iu(o[a] || s, e[c], t, n));
				return hf(uu(o, 1), t, n);
			}
			function rp(e, t, r) {
				for (var i = -1, a = e.length, o = t.length, s = {}; ++i < a;) {
					var c = i < o ? t[i] : n;
					r(s, e[i], c);
				}
				return s;
			}
			function ip(e) {
				return ov(e) ? e : [];
			}
			function ap(e) {
				return typeof e == "function" ? e : m4;
			}
			function op(e, t) {
				return Z(e) ? e : rg(e, t) ? [e] : fg($(e));
			}
			function sp(e, t, r) {
				var i = e.length;
				return r = r === n ? i : r, !t && r >= i ? e : lf(e, t, r);
			}
			var cp = oi || function(e) {
				return O.clearTimeout(e);
			};
			function lp(e, t) {
				if (t) return e.slice();
				var n = e.length, r = pr ? pr(n) : new e.constructor(n);
				return e.copy(r), r;
			}
			function up(e) {
				var t = new e.constructor(e.byteLength);
				return new fr(t).set(new fr(e)), t;
			}
			function dp(e, t) {
				var n = t ? up(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.byteLength);
			}
			function fp(e) {
				var t = new e.constructor(e.source, nn.exec(e));
				return t.lastIndex = e.lastIndex, t;
			}
			function pp(e) {
				return el ? mn(el.call(e)) : {};
			}
			function mp(e, t) {
				var n = t ? up(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.length);
			}
			function hp(e, t) {
				if (e !== t) {
					var r = e !== n, i = e === null, a = e === e, o = ry(e), s = t !== n, c = t === null, l = t === t, u = ry(t);
					if (!c && !u && !o && e > t || o && s && l && !c && !u || i && s && l || !r && l || !a) return 1;
					if (!i && !o && !u && e < t || u && r && a && !i && !o || c && r && a || !s && a || !l) return -1;
				}
				return 0;
			}
			function gp(e, t, n, i) {
				for (var a = -1, o = e.length, s = n.length, c = -1, l = t.length, u = sa(o - s, 0), d = r(l + u), f = !i; ++c < l;) d[c] = t[c];
				for (; ++a < s;) (f || a < o) && (d[n[a]] = e[a]);
				for (; u--;) d[c++] = e[a++];
				return d;
			}
			function _p(e, t, n, i) {
				for (var a = -1, o = e.length, s = -1, c = n.length, l = -1, u = t.length, d = sa(o - c, 0), f = r(d + u), p = !i; ++a < d;) f[a] = e[a];
				for (var m = a; ++l < u;) f[m + l] = t[l];
				for (; ++s < c;) (p || a < o) && (f[m + n[s]] = e[a++]);
				return f;
			}
			function em(e, t) {
				var n = -1, i = e.length;
				for (t ||= r(i); ++n < i;) t[n] = e[n];
				return t;
			}
			function tm(e, t, r, i) {
				var a = !r;
				r ||= {};
				for (var o = -1, s = t.length; ++o < s;) {
					var c = t[o], l = i ? i(r[c], e[c], c, r, e) : n;
					l === n && (l = e[c]), a ? gl(r, c, l) : fl(r, c, l);
				}
				return r;
			}
			function nm(e, t) {
				return function(n, r) {
					var i = Z(n) ? ga : ml, a = t ? t() : {};
					return i(n, e, V(r, 2), a);
				};
			}
			function rm(e) {
				return L(function(t, r) {
					var i = -1, a = r.length, o = a > 1 ? r[a - 1] : n, s = a > 2 ? r[2] : n;
					for (o = e.length > 3 && typeof o == "function" ? (a--, o) : n, s && ng(r[0], r[1], s) && (o = a < 3 ? n : o, a = 1), t = mn(t); ++i < a;) {
						var c = r[i];
						c && e(t, c, i, o);
					}
					return t;
				});
			}
			function im(e, t) {
				return function(n, r) {
					if (n == null) return n;
					if (!av(n)) return e(n, r);
					for (var i = n.length, a = t ? i : -1, o = mn(n); (t ? a-- : ++a < i) && r(o[a], a, o) !== !1;);
					return n;
				};
			}
			function am(e) {
				return function(t, n, r) {
					for (var i = -1, a = mn(t), o = r(t), s = o.length; s--;) {
						var c = o[e ? s : ++i];
						if (n(a[c], c, a) === !1) break;
					}
					return t;
				};
			}
			function om(e) {
				return function(t) {
					t = $(t);
					var r = ds(t) ? _s(t) : n, i = r ? r[0] : t.charAt(0), a = r ? sp(r, 1).join("") : t.slice(1);
					return i[e]() + a;
				};
			}
			function sm(e) {
				return function(t) {
					return io(c4(e4(t).replace(ii, "")), e, "");
				};
			}
			function z(e) {
				return function() {
					var t = arguments;
					switch (t.length) {
						case 0: return new e();
						case 1: return new e(t[0]);
						case 2: return new e(t[0], t[1]);
						case 3: return new e(t[0], t[1], t[2]);
						case 4: return new e(t[0], t[1], t[2], t[3]);
						case 5: return new e(t[0], t[1], t[2], t[3], t[4]);
						case 6: return new e(t[0], t[1], t[2], t[3], t[4], t[5]);
						case 7: return new e(t[0], t[1], t[2], t[3], t[4], t[5], t[6]);
					}
					var n = P(e.prototype), r = e.apply(n, t);
					return pv(r) ? r : n;
				};
			}
			function cm(e) {
				return function(t, r, i) {
					var a = mn(t);
					if (!av(t)) {
						var o = V(r, 3);
						t = o2(t), r = function(e) {
							return o(a[e], e, a);
						};
					}
					var s = e(t, r, i);
					return s > -1 ? a[o ? t[s] : s] : n;
				};
			}
			function lm(e) {
				return sh(function(t) {
					var r = t.length, a = r, o = rl.prototype.thru;
					for (e && t.reverse(); a--;) {
						var s = t[a];
						if (typeof s != "function") throw new _n(i);
						if (o && !c && dh(s) == "wrapper") var c = new rl([], !0);
					}
					for (a = c ? a : r; ++a < r;) {
						s = t[a];
						var l = dh(s), u = l == "wrapper" ? uh(s) : n;
						c = u && ig(u[0]) && u[1] == 424 && !u[4].length && u[9] == 1 ? c[dh(u[0])].apply(c, u[3]) : s.length == 1 && ig(s) ? c[l]() : c.thru(s);
					}
					return function() {
						var e = arguments, n = e[0];
						if (c && e.length == 1 && Z(n)) return c.plant(n).value();
						for (var i = 0, a = r ? t[i].apply(this, e) : n; ++i < r;) a = t[i].call(this, a);
						return a;
					};
				});
			}
			function um(e, t, i, a, o, s, c, l, u, d) {
				var f = t & 128, p = t & 1, m = t & 2, h = t & 24, g = t & 512, _ = m ? n : z(e);
				function v() {
					for (var y = arguments.length, b = r(y), ee = y; ee--;) b[ee] = arguments[ee];
					if (h) var te = fh(v), ne = function(e, t) {
						for (var n = e.length, r = 0; n--;) e[n] === t && ++r;
						return r;
					}(b, te);
					if (a && (b = gp(b, a, o, h)), s && (b = _p(b, s, c, h)), y -= ne, h && y < d) {
						var x = ms(b, te);
						return _m(e, t, um, v.placeholder, i, b, x, l, u, d - y);
					}
					var S = p ? i : this, re = m ? S[e] : e;
					return y = b.length, l ? b = function(e, t) {
						for (var r = e.length, i = ca(t.length, r), a = em(e); i--;) {
							var o = t[i];
							e[i] = tg(o, r) ? a[o] : n;
						}
						return e;
					}(b, l) : g && y > 1 && b.reverse(), f && u < y && (b.length = u), this && this !== O && this instanceof v && (re = _ || z(re)), re.apply(S, b);
				}
				return v;
			}
			function dm(e, t) {
				return function(n, r) {
					return function(e, t, n, r) {
						return pu(e, function(e, i, a) {
							t(r, n(e), i, a);
						}), r;
					}(n, e, t(r), {});
				};
			}
			function fm(e, t) {
				return function(r, i) {
					var a;
					if (r === n && i === n) return t;
					if (r !== n && (a = r), i !== n) {
						if (a === n) return i;
						typeof r == "string" || typeof i == "string" ? (r = mf(r), i = mf(i)) : (r = pf(r), i = pf(i)), a = e(r, i);
					}
					return a;
				};
			}
			function pm(e) {
				return sh(function(t) {
					return t = A(t, rs(V())), L(function(n) {
						var r = this;
						return e(t, function(e) {
							return ha(e, r, n);
						});
					});
				});
			}
			function mm(e, t) {
				t = t === n ? " " : mf(t);
				var r = t.length;
				if (r < 2) return r ? af(t, e) : t;
				var i = af(t, hi(e / gs(t)));
				return ds(t) ? sp(_s(i), 0, e).join("") : i.slice(0, e);
			}
			function hm(e) {
				return function(t, i, a) {
					return a && typeof a != "number" && ng(t, i, a) && (i = a = n), t = cy(t), i === n ? (i = t, t = 0) : i = cy(i), a = a === n ? t < i ? 1 : -1 : cy(a), function(e, t, n, i) {
						for (var a = -1, o = sa(hi((t - e) / (n || 1)), 0), s = r(o); o--;) s[i ? o : ++a] = e, e += n;
						return s;
					}(t, i, a, e);
				};
			}
			function gm(e) {
				return function(t, n) {
					return (typeof t != "string" || typeof n != "string") && (t = uy(t), n = uy(n)), e(t, n);
				};
			}
			function _m(e, t, r, i, a, o, s, c, l, u) {
				var d = t & 8, f = d ? s : n, p = d ? n : s, m = d ? o : n, h = d ? n : o;
				t |= d ? 32 : 64, (t &= ~(d ? 64 : 32)) & 4 || (t &= -4);
				var g = [
					e,
					t,
					a,
					m,
					f,
					h,
					p,
					c,
					l,
					u
				], _ = r.apply(n, g);
				return ig(e) && Y(_, g), _.placeholder = i, lg(_, e, t);
			}
			function B(e) {
				var t = pn[e];
				return function(e, n) {
					if (e = uy(e), (n = n == null ? 0 : ca(Q(n), 292)) && ra(e)) {
						var r = ($(e) + "e").split("e");
						return +((r = ($(t(r[0] + "e" + (+r[1] + n))) + "e").split("e"))[0] + "e" + (+r[1] - n));
					}
					return t(e);
				};
			}
			var eh = cc && 1 / j(new cc([, -0]))[1] == s ? function(e) {
				return new cc(e);
			} : t3;
			function th(e) {
				return function(t) {
					var n = hh(t);
					return n == y ? fs(t) : n == x ? hs(t) : function(e, t) {
						return A(t, function(t) {
							return [t, e[t]];
						});
					}(t, e(t));
				};
			}
			function nh(e, t, a, s, c, l, u, d) {
				var f = t & 2;
				if (!f && typeof e != "function") throw new _n(i);
				var p = s ? s.length : 0;
				if (p || (t &= -97, s = c = n), u = u === n ? u : sa(Q(u), 0), d = d === n ? d : Q(d), p -= c ? c.length : 0, t & 64) {
					var m = s, h = c;
					s = c = n;
				}
				var g = f ? n : uh(e), _ = [
					e,
					t,
					a,
					s,
					c,
					m,
					h,
					l,
					u,
					d
				];
				g && function(e, t) {
					var n = e[1], r = t[1], i = n | r, a = i < 131, s = r == 128 && n == 8 || r == 128 && n == 256 && e[7].length <= t[8] || r == 384 && t[7].length <= t[8] && n == 8;
					if (!(a || s)) return e;
					r & 1 && (e[2] = t[2], i |= n & 1 ? 0 : 4);
					var c = t[3];
					if (c) {
						var l = e[3];
						e[3] = l ? gp(l, c, t[4]) : c, e[4] = l ? ms(e[3], o) : t[4];
					}
					return (c = t[5]) && (l = e[5], e[5] = l ? _p(l, c, t[6]) : c, e[6] = l ? ms(e[5], o) : t[6]), (c = t[7]) && (e[7] = c), r & 128 && (e[8] = e[8] == null ? t[8] : ca(e[8], t[8])), e[9] ??= t[9], e[0] = t[0], e[1] = i, e;
				}(_, g), e = _[0], t = _[1], a = _[2], s = _[3], c = _[4], !(d = _[9] = _[9] === n ? f ? 0 : e.length : sa(_[9] - p, 0)) && t & 24 && (t &= -25);
				var v = !t || t == 1 ? function(e, t, n) {
					var r = t & 1, i = z(e);
					function a() {
						return (this && this !== O && this instanceof a ? i : e).apply(r ? n : this, arguments);
					}
					return a;
				}(e, t, a) : t == 8 || t == 16 ? function(e, t, i) {
					var a = z(e);
					function o() {
						for (var s = arguments.length, c = r(s), l = s, u = fh(o); l--;) c[l] = arguments[l];
						var d = s < 3 && c[0] !== u && c[s - 1] !== u ? [] : ms(c, u);
						return (s -= d.length) < i ? _m(e, t, um, o.placeholder, n, c, d, n, n, i - s) : ha(this && this !== O && this instanceof o ? a : e, this, c);
					}
					return o;
				}(e, t, d) : (t == 32 || t == 33) && !c.length ? function(e, t, n, i) {
					var a = t & 1, o = z(e);
					function s() {
						for (var t = -1, c = arguments.length, l = -1, u = i.length, d = r(u + c), f = this && this !== O && this instanceof s ? o : e; ++l < u;) d[l] = i[l];
						for (; c--;) d[l++] = arguments[++t];
						return ha(f, a ? n : this, d);
					}
					return s;
				}(e, t, a, s) : um.apply(n, _);
				return lg((g ? sf : Y)(v, _), e, t);
			}
			function rh(e, t, r, i) {
				return e === n || ev(e, E[r]) && !D.call(i, r) ? t : e;
			}
			function ih(e, t, r, i, a, o) {
				return pv(e) && pv(t) && (o.set(t, e), hd(e, t, n, ih, o), o.delete(t)), e;
			}
			function ah(e) {
				return _v(e) ? n : e;
			}
			function oh(e, t, r, i, a, o) {
				var s = r & 1, c = e.length, l = t.length;
				if (c != l && !(s && l > c)) return !1;
				var u = o.get(e), d = o.get(t);
				if (u && d) return u == t && d == e;
				var f = -1, p = !0, m = r & 2 ? new sl() : n;
				for (o.set(e, t), o.set(t, e); ++f < c;) {
					var h = e[f], g = t[f];
					if (i) var _ = s ? i(g, h, f, t, e, o) : i(h, g, f, e, t, o);
					if (_ !== n) {
						if (_) continue;
						p = !1;
						break;
					}
					if (m) {
						if (!oo(t, function(e, t) {
							if (!as(m, t) && (h === e || a(h, e, r, i, o))) return m.push(t);
						})) {
							p = !1;
							break;
						}
					} else if (!(h === g || a(h, g, r, i, o))) {
						p = !1;
						break;
					}
				}
				return o.delete(e), o.delete(t), p;
			}
			function sh(e) {
				return X(og(e, n, r_), e + "");
			}
			function ch(e) {
				return _u(e, o2, W);
			}
			function lh(e) {
				return _u(e, s2, mh);
			}
			var uh = dc ? function(e) {
				return dc.get(e);
			} : t3;
			function dh(e) {
				for (var t = e.name + "", n = fc[t], r = D.call(fc, t) ? n.length : 0; r--;) {
					var i = n[r], a = i.func;
					if (a == null || a == e) return i.name;
				}
				return t;
			}
			function fh(e) {
				return (D.call(N, "placeholder") ? N : e).placeholder;
			}
			function V() {
				var e = N.iteratee || h4;
				return e = e === h4 ? ld : e, arguments.length ? e(arguments[0], arguments[1]) : e;
			}
			function H(e, t) {
				var n = e.__data__;
				return function(e) {
					var t = typeof e;
					return t == "string" || t == "number" || t == "symbol" || t == "boolean" ? e !== "__proto__" : e === null;
				}(t) ? n[typeof t == "string" ? "string" : "hash"] : n.map;
			}
			function ph(e) {
				for (var t = o2(e), n = t.length; n--;) {
					var r = t[n], i = e[r];
					t[n] = [
						r,
						i,
						q(i)
					];
				}
				return t;
			}
			function U(e, t) {
				var r = e == null ? n : e[t];
				return cd(r) ? r : n;
			}
			var W = _i ? function(e) {
				return e == null ? [] : (e = mn(e), k(_i(e), function(t) {
					return gr.call(e, t);
				}));
			} : c3, mh = _i ? function(e) {
				for (var t = []; e;) ro(t, W(e)), e = mr(e);
				return t;
			} : c3, hh = ed;
			(ac && hh(new ac(/* @__PURE__ */ new ArrayBuffer(1))) != oe || oc && hh(new oc()) != y || sc && hh(sc.resolve()) != te || cc && hh(new cc()) != x || lc && hh(new lc()) != ie) && (hh = function(e) {
				var t = ed(e), r = t == ee ? e.constructor : n, i = r ? mg(r) : "";
				if (i) switch (i) {
					case pc: return oe;
					case mc: return y;
					case hc: return te;
					case gc: return x;
					case _c: return ie;
				}
				return t;
			});
			function gh(e, t, n) {
				t = op(t, e);
				for (var r = -1, i = t.length, a = !1; ++r < i;) {
					var o = pg(t[r]);
					if (!(a = e != null && n(e, o))) break;
					e = e[o];
				}
				return a || ++r != i ? a : !!(i = e == null ? 0 : e.length) && fv(i) && tg(o, i) && (Z(e) || rv(e));
			}
			function _h(e) {
				return typeof e.constructor == "function" && !K(e) ? P(mr(e)) : {};
			}
			function eg(e) {
				return Z(e) || rv(e) || !!(ei && e && e[ei]);
			}
			function tg(e, t) {
				var n = typeof e;
				return !!(t ??= c) && (n == "number" || n != "symbol" && cn.test(e)) && e > -1 && e % 1 == 0 && e < t;
			}
			function ng(e, t, n) {
				if (!pv(n)) return !1;
				var r = typeof t;
				return (r == "number" ? av(n) && tg(t, n.length) : r == "string" && t in n) ? ev(n[t], e) : !1;
			}
			function rg(e, t) {
				if (Z(e)) return !1;
				var n = typeof e;
				return n == "number" || n == "symbol" || n == "boolean" || e == null || ry(e) ? !0 : st.test(e) || !ot.test(e) || t != null && e in mn(t);
			}
			function ig(e) {
				var t = dh(e), n = N[t];
				if (typeof n != "function" || !(t in F.prototype)) return !1;
				if (e === n) return !0;
				var r = uh(n);
				return !!r && e === r[0];
			}
			var G = nr ? uv : l3;
			function K(e) {
				var t = e && e.constructor;
				return e === (typeof t == "function" && t.prototype || E);
			}
			function q(e) {
				return e === e && !pv(e);
			}
			function ag(e, t) {
				return function(r) {
					return r != null && r[e] === t && (t !== n || e in mn(r));
				};
			}
			function og(e, t, i) {
				return t = sa(t === n ? e.length - 1 : t, 0), function() {
					for (var n = arguments, a = -1, o = sa(n.length - t, 0), s = r(o); ++a < o;) s[a] = n[t + a];
					a = -1;
					for (var c = r(t + 1); ++a < t;) c[a] = n[a];
					return c[t] = i(s), ha(e, this, c);
				};
			}
			function sg(e, t) {
				return t.length < 2 ? e : gu(e, lf(t, 0, -1));
			}
			function J(e, t) {
				if ((t !== "constructor" || typeof e[t] != "function") && t != "__proto__") return e[t];
			}
			var Y = ug(sf), cg = mi || function(e, t) {
				return O.setTimeout(e, t);
			}, X = ug(cf);
			function lg(e, t, n) {
				var r = t + "";
				return X(e, function(e, t) {
					var n = t.length;
					if (!n) return e;
					var r = n - 1;
					return t[r] = (n > 1 ? "& " : "") + t[r], t = t.join(n > 2 ? ", " : " "), e.replace(pt, "{\n/* [wrapped with " + t + "] */\n");
				}(r, function(e, t) {
					return _a(d, function(n) {
						var r = "_." + n[0];
						t & n[1] && !to(e, r) && e.push(r);
					}), e.sort();
				}(function(e) {
					var t = e.match(mt);
					return t ? t[1].split(ht) : [];
				}(r), n)));
			}
			function ug(e) {
				var t = 0, r = 0;
				return function() {
					var i = so(), a = 16 - (i - r);
					if (r = i, a > 0) {
						if (++t >= 800) return arguments[0];
					} else t = 0;
					return e.apply(n, arguments);
				};
			}
			function dg(e, t) {
				var r = -1, i = e.length, a = i - 1;
				for (t = t === n ? i : t; ++r < t;) {
					var o = rf(r, a), s = e[o];
					e[o] = e[r], e[r] = s;
				}
				return e.length = t, e;
			}
			var fg = function(e) {
				var t = f0(e, function(e) {
					return n.size === 500 && n.clear(), e;
				}), n = t.cache;
				return t;
			}(function(e) {
				var t = [];
				return e.charCodeAt(0) === 46 && t.push(""), e.replace(ct, function(e, n, r, i) {
					t.push(r ? i.replace(en, "$1") : n || e);
				}), t;
			});
			function pg(e) {
				if (typeof e == "string" || ry(e)) return e;
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function mg(e) {
				if (e != null) {
					try {
						return rr.call(e);
					} catch {}
					try {
						return e + "";
					} catch {}
				}
				return "";
			}
			function hg(e) {
				if (e instanceof F) return e.clone();
				var t = new rl(e.__wrapped__, e.__chain__);
				return t.__actions__ = em(e.__actions__), t.__index__ = e.__index__, t.__values__ = e.__values__, t;
			}
			var gg = L(function(e, t) {
				return ov(e) ? iu(e, uu(t, 1, ov, !0)) : [];
			}), _g = L(function(e, t) {
				var r = c_(t);
				return ov(r) && (r = n), ov(e) ? iu(e, uu(t, 1, ov, !0), V(r, 2)) : [];
			}), e_ = L(function(e, t) {
				var r = c_(t);
				return ov(r) && (r = n), ov(e) ? iu(e, uu(t, 1, ov, !0), n, r) : [];
			});
			function t_(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : Q(n);
				return i < 0 && (i = sa(r + i, 0)), lo(e, V(t, 3), i);
			}
			function n_(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i - 1;
				return r !== n && (a = Q(r), a = r < 0 ? sa(i + a, 0) : ca(a, i - 1)), lo(e, V(t, 3), a, !0);
			}
			function r_(e) {
				return e != null && e.length ? uu(e, 1) : [];
			}
			function i_(e) {
				return e && e.length ? e[0] : n;
			}
			var a_ = L(function(e) {
				var t = A(e, ip);
				return t.length && t[0] === e[0] ? id(t) : [];
			}), o_ = L(function(e) {
				var t = c_(e), r = A(e, ip);
				return t === c_(r) ? t = n : r.pop(), r.length && r[0] === e[0] ? id(r, V(t, 2)) : [];
			}), s_ = L(function(e) {
				var t = c_(e), r = A(e, ip);
				return (t = typeof t == "function" ? t : n) && r.pop(), r.length && r[0] === e[0] ? id(r, n, t) : [];
			});
			function c_(e) {
				var t = e == null ? 0 : e.length;
				return t ? e[t - 1] : n;
			}
			var l_ = L(u_);
			function u_(e, t) {
				return e && e.length && t && t.length ? tf(e, t) : e;
			}
			var d_ = sh(function(e, t) {
				var n = e == null ? 0 : e.length, r = _l(e, t);
				return nf(e, A(t, function(e) {
					return tg(e, n) ? +e : e;
				}).sort(hp)), r;
			});
			function f_(e) {
				return e == null ? e : ic.call(e);
			}
			var p_ = L(function(e) {
				return hf(uu(e, 1, ov, !0));
			}), m_ = L(function(e) {
				var t = c_(e);
				return ov(t) && (t = n), hf(uu(e, 1, ov, !0), V(t, 2));
			}), h_ = L(function(e) {
				var t = c_(e);
				return t = typeof t == "function" ? t : n, hf(uu(e, 1, ov, !0), n, t);
			});
			function g_(e) {
				if (!(e && e.length)) return [];
				var t = 0;
				return e = k(e, function(e) {
					if (ov(e)) return t = sa(e.length, t), !0;
				}), ts(t, function(t) {
					return A(e, ho(t));
				});
			}
			function __(e, t) {
				if (!(e && e.length)) return [];
				var r = g_(e);
				return t == null ? r : A(r, function(e) {
					return ha(t, n, e);
				});
			}
			var e1 = L(function(e, t) {
				return ov(e) ? iu(e, t) : [];
			}), t1 = L(function(e) {
				return np(k(e, ov));
			}), n1 = L(function(e) {
				var t = c_(e);
				return ov(t) && (t = n), np(k(e, ov), V(t, 2));
			}), r1 = L(function(e) {
				var t = c_(e);
				return t = typeof t == "function" ? t : n, np(k(e, ov), n, t);
			}), i1 = L(g_), a1 = L(function(e) {
				var t = e.length, r = t > 1 ? e[t - 1] : n;
				return r = typeof r == "function" ? (e.pop(), r) : n, __(e, r);
			});
			function o1(e) {
				var t = N(e);
				return t.__chain__ = !0, t;
			}
			function s1(e, t) {
				return t(e);
			}
			var c1 = sh(function(e) {
				var t = e.length, r = t ? e[0] : 0, i = this.__wrapped__, a = function(t) {
					return _l(t, e);
				};
				return t > 1 || this.__actions__.length || !(i instanceof F) || !tg(r) ? this.thru(a) : ((i = i.slice(r, +r + +!!t)).__actions__.push({
					func: s1,
					args: [a],
					thisArg: n
				}), new rl(i, this.__chain__).thru(function(e) {
					return t && !e.length && e.push(n), e;
				}));
			}), l1 = nm(function(e, t, n) {
				D.call(e, n) ? ++e[n] : gl(e, n, 1);
			}), u1 = cm(t_), d1 = cm(n_);
			function f1(e, t) {
				return (Z(e) ? _a : au)(e, V(t, 3));
			}
			function p1(e, t) {
				return (Z(e) ? function(e, t) {
					for (var n = e == null ? 0 : e.length; n-- && t(e[n], n, e) !== !1;);
					return e;
				} : ou)(e, V(t, 3));
			}
			var m1 = nm(function(e, t, n) {
				D.call(e, n) ? e[n].push(t) : gl(e, n, [t]);
			}), h1 = L(function(e, t, n) {
				var i = -1, a = typeof t == "function", o = av(e) ? r(e.length) : [];
				return au(e, function(e) {
					o[++i] = a ? ha(t, e, n) : ad(e, t, n);
				}), o;
			}), g1 = nm(function(e, t, n) {
				gl(e, n, t);
			});
			function _1(e, t) {
				return (Z(e) ? A : fd)(e, V(t, 3));
			}
			var e0 = nm(function(e, t, n) {
				e[+!n].push(t);
			}, function() {
				return [[], []];
			}), t0 = L(function(e, t) {
				if (e == null) return [];
				var n = t.length;
				return n > 1 && ng(e, t[0], t[1]) ? t = [] : n > 2 && ng(t[0], t[1], t[2]) && (t = [t[0]]), _d(e, uu(t, 1), []);
			}), n0 = ci || function() {
				return O.Date.now();
			};
			function r0(e, t, r) {
				return t = r ? n : t, t = e && t == null ? e.length : t, nh(e, 128, n, n, n, n, t);
			}
			function i0(e, t) {
				var r;
				if (typeof t != "function") throw new _n(i);
				return e = Q(e), function() {
					return --e > 0 && (r = t.apply(this, arguments)), e <= 1 && (t = n), r;
				};
			}
			var a0 = L(function(e, t, n) {
				var r = 1;
				if (n.length) {
					var i = ms(n, fh(a0));
					r |= 32;
				}
				return nh(e, r, t, n, i);
			}), o0 = L(function(e, t, n) {
				var r = 3;
				if (n.length) {
					var i = ms(n, fh(o0));
					r |= 32;
				}
				return nh(t, r, e, n, i);
			});
			function s0(e, t, r) {
				t = r ? n : t;
				var i = nh(e, 8, n, n, n, n, n, t);
				return i.placeholder = s0.placeholder, i;
			}
			function c0(e, t, r) {
				t = r ? n : t;
				var i = nh(e, 16, n, n, n, n, n, t);
				return i.placeholder = c0.placeholder, i;
			}
			function l0(e, t, r) {
				var a, o, s, c, l, u, d = 0, f = !1, p = !1, m = !0;
				if (typeof e != "function") throw new _n(i);
				function h(t) {
					var r = a, i = o;
					return a = o = n, d = t, c = e.apply(i, r);
				}
				function g(e) {
					var r = e - u, i = e - d;
					return u === n || r >= t || r < 0 || p && i >= s;
				}
				function _() {
					var e = n0();
					if (g(e)) return v(e);
					l = cg(_, function(e) {
						var n = e - u, r = e - d, i = t - n;
						return p ? ca(i, s - r) : i;
					}(e));
				}
				function v(e) {
					return l = n, m && a ? h(e) : (a = o = n, c);
				}
				function y() {
					var e = n0(), r = g(e);
					if (a = arguments, o = this, u = e, r) {
						if (l === n) return function(e) {
							return d = e, l = cg(_, t), f ? h(e) : c;
						}(u);
						if (p) return cp(l), l = cg(_, t), h(u);
					}
					return l === n && (l = cg(_, t)), c;
				}
				return t = uy(t) || 0, pv(r) && (f = !!r.leading, p = "maxWait" in r, s = p ? sa(uy(r.maxWait) || 0, t) : s, m = "trailing" in r ? !!r.trailing : m), y.cancel = function() {
					l !== n && cp(l), d = 0, a = u = o = l = n;
				}, y.flush = function() {
					return l === n ? c : v(n0());
				}, y;
			}
			var u0 = L(function(e, t) {
				return ru(e, 1, t);
			}), d0 = L(function(e, t, n) {
				return ru(e, uy(t) || 0, n);
			});
			function f0(e, t) {
				if (typeof e != "function" || t != null && typeof t != "function") throw new _n(i);
				var n = function() {
					var r = arguments, i = t ? t.apply(this, r) : r[0], a = n.cache;
					if (a.has(i)) return a.get(i);
					var o = e.apply(this, r);
					return n.cache = a.set(i, o) || a, o;
				};
				return n.cache = new (f0.Cache || ol)(), n;
			}
			f0.Cache = ol;
			function p0(e) {
				if (typeof e != "function") throw new _n(i);
				return function() {
					var t = arguments;
					switch (t.length) {
						case 0: return !e.call(this);
						case 1: return !e.call(this, t[0]);
						case 2: return !e.call(this, t[0], t[1]);
						case 3: return !e.call(this, t[0], t[1], t[2]);
					}
					return !e.apply(this, t);
				};
			}
			var m0 = L(function(e, t) {
				t = t.length == 1 && Z(t[0]) ? A(t[0], rs(V())) : A(uu(t, 1), rs(V()));
				var n = t.length;
				return L(function(r) {
					for (var i = -1, a = ca(r.length, n); ++i < a;) r[i] = t[i].call(this, r[i]);
					return ha(e, this, r);
				});
			}), h0 = L(function(e, t) {
				return nh(e, 32, n, t, ms(t, fh(h0)));
			}), g0 = L(function(e, t) {
				return nh(e, 64, n, t, ms(t, fh(g0)));
			}), _0 = sh(function(e, t) {
				return nh(e, 256, n, n, n, t);
			});
			function ev(e, t) {
				return e === t || e !== e && t !== t;
			}
			var tv = gm(td), nv = gm(function(e, t) {
				return e >= t;
			}), rv = od(function() {
				return arguments;
			}()) ? od : function(e) {
				return mv(e) && D.call(e, "callee") && !gr.call(e, "callee");
			}, Z = r.isArray, iv = la ? rs(la) : function(e) {
				return mv(e) && ed(e) == ae;
			};
			function av(e) {
				return e != null && fv(e.length) && !uv(e);
			}
			function ov(e) {
				return mv(e) && av(e);
			}
			var sv = na || l3, cv = ua ? rs(ua) : function(e) {
				return mv(e) && ed(e) == h;
			};
			function lv(e) {
				if (!mv(e)) return !1;
				var t = ed(e);
				return t == g || t == "[object DOMException]" || typeof e.message == "string" && typeof e.name == "string" && !_v(e);
			}
			function uv(e) {
				if (!pv(e)) return !1;
				var t = ed(e);
				return t == _ || t == v || t == "[object AsyncFunction]" || t == "[object Proxy]";
			}
			function dv(e) {
				return typeof e == "number" && e == Q(e);
			}
			function fv(e) {
				return typeof e == "number" && e > -1 && e % 1 == 0 && e <= c;
			}
			function pv(e) {
				var t = typeof e;
				return e != null && (t == "object" || t == "function");
			}
			function mv(e) {
				return typeof e == "object" && !!e;
			}
			var hv = da ? rs(da) : function(e) {
				return mv(e) && hh(e) == y;
			};
			function gv(e) {
				return typeof e == "number" || mv(e) && ed(e) == b;
			}
			function _v(e) {
				if (!mv(e) || ed(e) != ee) return !1;
				var t = mr(e);
				if (t === null) return !0;
				var n = D.call(t, "constructor") && t.constructor;
				return typeof n == "function" && n instanceof n && rr.call(n) == sr;
			}
			var ey = fa ? rs(fa) : function(e) {
				return mv(e) && ed(e) == ne;
			}, ty = pa ? rs(pa) : function(e) {
				return mv(e) && hh(e) == x;
			};
			function ny(e) {
				return typeof e == "string" || !Z(e) && mv(e) && ed(e) == S;
			}
			function ry(e) {
				return typeof e == "symbol" || mv(e) && ed(e) == re;
			}
			var iy = ma ? rs(ma) : function(e) {
				return mv(e) && fv(e.length) && !!fi[ed(e)];
			}, ay = gm(dd), oy = gm(function(e, t) {
				return e <= t;
			});
			function sy(e) {
				if (!e) return [];
				if (av(e)) return ny(e) ? _s(e) : em(e);
				if (ti && e[ti]) return function(e) {
					for (var t, n = []; !(t = e.next()).done;) n.push(t.value);
					return n;
				}(e[ti]());
				var t = hh(e);
				return (t == y ? fs : t == x ? j : h2)(e);
			}
			function cy(e) {
				return e ? (e = uy(e)) === s || e === -s ? (e < 0 ? -1 : 1) * 17976931348623157e292 : e === e ? e : 0 : e === 0 ? e : 0;
			}
			function Q(e) {
				var t = cy(e), n = t % 1;
				return t === t ? n ? t - n : t : 0;
			}
			function ly(e) {
				return e ? eu(Q(e), 0, u) : 0;
			}
			function uy(e) {
				if (typeof e == "number") return e;
				if (ry(e)) return l;
				if (pv(e)) {
					var t = typeof e.valueOf == "function" ? e.valueOf() : e;
					e = pv(t) ? t + "" : t;
				}
				if (typeof e != "string") return e === 0 ? e : +e;
				e = ns(e);
				var n = an.test(e);
				return n || sn.test(e) ? ta(e.slice(2), n ? 2 : 8) : rn.test(e) ? l : +e;
			}
			function dy(e) {
				return tm(e, s2(e));
			}
			function $(e) {
				return e == null ? "" : mf(e);
			}
			var fy = rm(function(e, t) {
				if (K(t) || av(t)) tm(t, o2(t), e);
				else for (var n in t) D.call(t, n) && fl(e, n, t[n]);
			}), py = rm(function(e, t) {
				tm(t, s2(t), e);
			}), my = rm(function(e, t, n, r) {
				tm(t, s2(t), e, r);
			}), hy = rm(function(e, t, n, r) {
				tm(t, o2(t), e, r);
			}), gy = sh(_l), _y = L(function(e, t) {
				e = mn(e);
				var r = -1, i = t.length, a = i > 2 ? t[2] : n;
				for (a && ng(t[0], t[1], a) && (i = 1); ++r < i;) for (var o = t[r], s = s2(o), c = -1, l = s.length; ++c < l;) {
					var u = s[c], d = e[u];
					(d === n || ev(d, E[u]) && !D.call(e, u)) && (e[u] = o[u]);
				}
				return e;
			}), e2 = L(function(e) {
				return e.push(n, ih), ha(l2, n, e);
			});
			function t2(e, t, r) {
				var i = e == null ? n : gu(e, t);
				return i === n ? r : i;
			}
			function n2(e, t) {
				return e != null && gh(e, t, rd);
			}
			var r2 = dm(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = or.call(t)), e[t] = n;
			}, d4(m4)), i2 = dm(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = or.call(t)), D.call(e, t) ? e[t].push(n) : e[t] = [n];
			}, V), a2 = L(ad);
			function o2(e) {
				return av(e) ? ll(e) : ud(e);
			}
			function s2(e) {
				return av(e) ? ll(e, !0) : function(e) {
					if (!pv(e)) return function(e) {
						var t = [];
						if (e != null) for (var n in mn(e)) t.push(n);
						return t;
					}(e);
					var t = K(e), n = [];
					for (var r in e) (r != "constructor" || !t && D.call(e, r)) && n.push(r);
					return n;
				}(e);
			}
			var c2 = rm(function(e, t, n) {
				hd(e, t, n);
			}), l2 = rm(function(e, t, n, r) {
				hd(e, t, n, r);
			}), u2 = sh(function(e, t) {
				var n = {};
				if (e == null) return n;
				var r = !1;
				t = A(t, function(t) {
					return t = op(t, e), r ||= t.length > 1, t;
				}), tm(e, lh(e), n), r && (n = tu(n, 7, ah));
				for (var i = t.length; i--;) gf(n, t[i]);
				return n;
			}), d2 = sh(function(e, t) {
				return e == null ? {} : function(e, t) {
					return ef(e, t, function(t, n) {
						return n2(e, n);
					});
				}(e, t);
			});
			function f2(e, t) {
				if (e == null) return {};
				var n = A(lh(e), function(e) {
					return [e];
				});
				return t = V(t), ef(e, n, function(e, n) {
					return t(e, n[0]);
				});
			}
			var p2 = th(o2), m2 = th(s2);
			function h2(e) {
				return e == null ? [] : is(e, o2(e));
			}
			var g2 = sm(function(e, t, n) {
				return t = t.toLowerCase(), e + (n ? _2(t) : t);
			});
			function _2(e) {
				return s4($(e).toLowerCase());
			}
			function e4(e) {
				return (e = $(e)) && e.replace(ln, cs).replace(ai, "");
			}
			var t4 = sm(function(e, t, n) {
				return e + (n ? "-" : "") + t.toLowerCase();
			}), n4 = sm(function(e, t, n) {
				return e + (n ? " " : "") + t.toLowerCase();
			}), r4 = om("toLowerCase"), i4 = sm(function(e, t, n) {
				return e + (n ? "_" : "") + t.toLowerCase();
			}), a4 = sm(function(e, t, n) {
				return e + (n ? " " : "") + s4(t);
			}), o4 = sm(function(e, t, n) {
				return e + (n ? " " : "") + t.toUpperCase();
			}), s4 = om("toUpperCase");
			function c4(e, t, r) {
				return e = $(e), (t = r ? n : t) === n ? function(e) {
					return li.test(e);
				}(e) ? e.match(si) || [] : e.match(gt) || [] : e.match(t) || [];
			}
			var l4 = L(function(e, t) {
				try {
					return ha(e, n, t);
				} catch (e) {
					return lv(e) ? e : new T(e);
				}
			}), u4 = sh(function(e, t) {
				return _a(t, function(t) {
					t = pg(t), gl(e, t, a0(e[t], e));
				}), e;
			});
			function d4(e) {
				return function() {
					return e;
				};
			}
			var f4 = lm(), p4 = lm(!0);
			function m4(e) {
				return e;
			}
			function h4(e) {
				return ld(typeof e == "function" ? e : tu(e, 1));
			}
			var g4 = L(function(e, t) {
				return function(n) {
					return ad(n, e, t);
				};
			}), _4 = L(function(e, t) {
				return function(n) {
					return ad(e, n, t);
				};
			});
			function e3(e, t, n) {
				var r = o2(t), i = hu(t, r);
				n == null && (!pv(t) || !i.length && r.length) && (n = t, t = e, e = this, i = hu(t, o2(t)));
				var a = !(pv(n) && "chain" in n) || !!n.chain, o = uv(e);
				return _a(i, function(n) {
					var r = t[n];
					e[n] = r, o && (e.prototype[n] = function() {
						var t = this.__chain__;
						if (a || t) {
							var n = e(this.__wrapped__);
							return (n.__actions__ = em(this.__actions__)).push({
								func: r,
								args: arguments,
								thisArg: e
							}), n.__chain__ = t, n;
						}
						return r.apply(e, ro([this.value()], arguments));
					});
				}), e;
			}
			function t3() {}
			var n3 = pm(A), r3 = pm(eo), i3 = pm(oo);
			function a3(e) {
				return rg(e) ? ho(pg(e)) : function(e) {
					return function(t) {
						return gu(t, e);
					};
				}(e);
			}
			var o3 = hm(), s3 = hm(!0);
			function c3() {
				return [];
			}
			function l3() {
				return !1;
			}
			var u3 = fm(function(e, t) {
				return e + t;
			}, 0), d3 = B("ceil"), f3 = fm(function(e, t) {
				return e / t;
			}, 1), p3 = B("floor"), m3 = fm(function(e, t) {
				return e * t;
			}, 1), h3 = B("round"), g3 = fm(function(e, t) {
				return e - t;
			}, 0);
			return N.after = function(e, t) {
				if (typeof t != "function") throw new _n(i);
				return e = Q(e), function() {
					if (--e < 1) return t.apply(this, arguments);
				};
			}, N.ary = r0, N.assign = fy, N.assignIn = py, N.assignInWith = my, N.assignWith = hy, N.at = gy, N.before = i0, N.bind = a0, N.bindAll = u4, N.bindKey = o0, N.castArray = function() {
				if (!arguments.length) return [];
				var e = arguments[0];
				return Z(e) ? e : [e];
			}, N.chain = o1, N.chunk = function(e, t, i) {
				t = (i ? ng(e, t, i) : t === n) ? 1 : sa(Q(t), 0);
				var a = e == null ? 0 : e.length;
				if (!a || t < 1) return [];
				for (var o = 0, s = 0, c = r(hi(a / t)); o < a;) c[s++] = lf(e, o, o += t);
				return c;
			}, N.compact = function(e) {
				for (var t = -1, n = e == null ? 0 : e.length, r = 0, i = []; ++t < n;) {
					var a = e[t];
					a && (i[r++] = a);
				}
				return i;
			}, N.concat = function() {
				var e = arguments.length;
				if (!e) return [];
				for (var t = r(e - 1), n = arguments[0], i = e; i--;) t[i - 1] = arguments[i];
				return ro(Z(n) ? em(n) : [n], uu(t, 1));
			}, N.cond = function(e) {
				var t = e == null ? 0 : e.length, n = V();
				return e = t ? A(e, function(e) {
					if (typeof e[1] != "function") throw new _n(i);
					return [n(e[0]), e[1]];
				}) : [], L(function(n) {
					for (var r = -1; ++r < t;) {
						var i = e[r];
						if (ha(i[0], this, n)) return ha(i[1], this, n);
					}
				});
			}, N.conforms = function(e) {
				return function(e) {
					var t = o2(e);
					return function(n) {
						return nu(n, e, t);
					};
				}(tu(e, 1));
			}, N.constant = d4, N.countBy = l1, N.create = function(e, t) {
				var n = P(e);
				return t == null ? n : hl(n, t);
			}, N.curry = s0, N.curryRight = c0, N.debounce = l0, N.defaults = _y, N.defaultsDeep = e2, N.defer = u0, N.delay = d0, N.difference = gg, N.differenceBy = _g, N.differenceWith = e_, N.drop = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Q(t), lf(e, t < 0 ? 0 : t, i)) : [];
			}, N.dropRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Q(t), t = i - t, lf(e, 0, t < 0 ? 0 : t)) : [];
			}, N.dropRightWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3), !0, !0) : [];
			}, N.dropWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3), !0) : [];
			}, N.fill = function(e, t, r, i) {
				var a = e == null ? 0 : e.length;
				return a ? (r && typeof r != "number" && ng(e, t, r) && (r = 0, i = a), function(e, t, r, i) {
					var a = e.length;
					for ((r = Q(r)) < 0 && (r = -r > a ? 0 : a + r), (i = i === n || i > a ? a : Q(i)) < 0 && (i += a), i = r > i ? 0 : ly(i); r < i;) e[r++] = t;
					return e;
				}(e, t, r, i)) : [];
			}, N.filter = function(e, t) {
				return (Z(e) ? k : lu)(e, V(t, 3));
			}, N.flatMap = function(e, t) {
				return uu(_1(e, t), 1);
			}, N.flatMapDeep = function(e, t) {
				return uu(_1(e, t), s);
			}, N.flatMapDepth = function(e, t, r) {
				return r = r === n ? 1 : Q(r), uu(_1(e, t), r);
			}, N.flatten = r_, N.flattenDeep = function(e) {
				return e != null && e.length ? uu(e, s) : [];
			}, N.flattenDepth = function(e, t) {
				return e != null && e.length ? (t = t === n ? 1 : Q(t), uu(e, t)) : [];
			}, N.flip = function(e) {
				return nh(e, 512);
			}, N.flow = f4, N.flowRight = p4, N.fromPairs = function(e) {
				for (var t = -1, n = e == null ? 0 : e.length, r = {}; ++t < n;) {
					var i = e[t];
					r[i[0]] = i[1];
				}
				return r;
			}, N.functions = function(e) {
				return e == null ? [] : hu(e, o2(e));
			}, N.functionsIn = function(e) {
				return e == null ? [] : hu(e, s2(e));
			}, N.groupBy = m1, N.initial = function(e) {
				return e != null && e.length ? lf(e, 0, -1) : [];
			}, N.intersection = a_, N.intersectionBy = o_, N.intersectionWith = s_, N.invert = r2, N.invertBy = i2, N.invokeMap = h1, N.iteratee = h4, N.keyBy = g1, N.keys = o2, N.keysIn = s2, N.map = _1, N.mapKeys = function(e, t) {
				var n = {};
				return t = V(t, 3), pu(e, function(e, r, i) {
					gl(n, t(e, r, i), e);
				}), n;
			}, N.mapValues = function(e, t) {
				var n = {};
				return t = V(t, 3), pu(e, function(e, r, i) {
					gl(n, r, t(e, r, i));
				}), n;
			}, N.matches = function(e) {
				return pd(tu(e, 1));
			}, N.matchesProperty = function(e, t) {
				return md(e, tu(t, 1));
			}, N.memoize = f0, N.merge = c2, N.mergeWith = l2, N.method = g4, N.methodOf = _4, N.mixin = e3, N.negate = p0, N.nthArg = function(e) {
				return e = Q(e), L(function(t) {
					return gd(t, e);
				});
			}, N.omit = u2, N.omitBy = function(e, t) {
				return f2(e, p0(V(t)));
			}, N.once = function(e) {
				return i0(2, e);
			}, N.orderBy = function(e, t, r, i) {
				return e == null ? [] : (Z(t) || (t = t == null ? [] : [t]), r = i ? n : r, Z(r) || (r = r == null ? [] : [r]), _d(e, t, r));
			}, N.over = n3, N.overArgs = m0, N.overEvery = r3, N.overSome = i3, N.partial = h0, N.partialRight = g0, N.partition = e0, N.pick = d2, N.pickBy = f2, N.property = a3, N.propertyOf = function(e) {
				return function(t) {
					return e == null ? n : gu(e, t);
				};
			}, N.pull = l_, N.pullAll = u_, N.pullAllBy = function(e, t, n) {
				return e && e.length && t && t.length ? tf(e, t, V(n, 2)) : e;
			}, N.pullAllWith = function(e, t, r) {
				return e && e.length && t && t.length ? tf(e, t, n, r) : e;
			}, N.pullAt = d_, N.range = o3, N.rangeRight = s3, N.rearg = _0, N.reject = function(e, t) {
				return (Z(e) ? k : lu)(e, p0(V(t, 3)));
			}, N.remove = function(e, t) {
				var n = [];
				if (!(e && e.length)) return n;
				var r = -1, i = [], a = e.length;
				for (t = V(t, 3); ++r < a;) {
					var o = e[r];
					t(o, r, e) && (n.push(o), i.push(r));
				}
				return nf(e, i), n;
			}, N.rest = function(e, t) {
				if (typeof e != "function") throw new _n(i);
				return t = t === n ? t : Q(t), L(e, t);
			}, N.reverse = f_, N.sampleSize = function(e, t, r) {
				return t = (r ? ng(e, t, r) : t === n) ? 1 : Q(t), (Z(e) ? function(e, t) {
					return dg(em(e), eu(t, 0, e.length));
				} : function(e, t) {
					var n = h2(e);
					return dg(n, eu(t, 0, n.length));
				})(e, t);
			}, N.set = function(e, t, n) {
				return e == null ? e : of(e, t, n);
			}, N.setWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : of(e, t, r, i);
			}, N.shuffle = function(e) {
				return (Z(e) ? function(e) {
					return dg(em(e));
				} : function(e) {
					return dg(h2(e));
				})(e);
			}, N.slice = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (r && typeof r != "number" && ng(e, t, r) ? (t = 0, r = i) : (t = t == null ? 0 : Q(t), r = r === n ? i : Q(r)), lf(e, t, r)) : [];
			}, N.sortBy = t0, N.sortedUniq = function(e) {
				return e && e.length ? ff(e) : [];
			}, N.sortedUniqBy = function(e, t) {
				return e && e.length ? ff(e, V(t, 2)) : [];
			}, N.split = function(e, t, r) {
				return r && typeof r != "number" && ng(e, t, r) && (t = r = n), (r = r === n ? u : r >>> 0) ? (e = $(e)) && (typeof t == "string" || t != null && !ey(t)) && !(t = mf(t)) && ds(e) ? sp(_s(e), 0, r) : e.split(t, r) : [];
			}, N.spread = function(e, t) {
				if (typeof e != "function") throw new _n(i);
				return t = t == null ? 0 : sa(Q(t), 0), L(function(n) {
					var r = n[t], i = sp(n, 0, t);
					return r && ro(i, r), ha(e, this, i);
				});
			}, N.tail = function(e) {
				var t = e == null ? 0 : e.length;
				return t ? lf(e, 1, t) : [];
			}, N.take = function(e, t, r) {
				return e && e.length ? (t = r || t === n ? 1 : Q(t), lf(e, 0, t < 0 ? 0 : t)) : [];
			}, N.takeRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Q(t), t = i - t, lf(e, t < 0 ? 0 : t, i)) : [];
			}, N.takeRightWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3), !1, !0) : [];
			}, N.takeWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3)) : [];
			}, N.tap = function(e, t) {
				return t(e), e;
			}, N.throttle = function(e, t, n) {
				var r = !0, a = !0;
				if (typeof e != "function") throw new _n(i);
				return pv(n) && (r = "leading" in n ? !!n.leading : r, a = "trailing" in n ? !!n.trailing : a), l0(e, t, {
					leading: r,
					maxWait: t,
					trailing: a
				});
			}, N.thru = s1, N.toArray = sy, N.toPairs = p2, N.toPairsIn = m2, N.toPath = function(e) {
				return Z(e) ? A(e, pg) : ry(e) ? [e] : em(fg($(e)));
			}, N.toPlainObject = dy, N.transform = function(e, t, n) {
				var r = Z(e), i = r || sv(e) || iy(e);
				if (t = V(t, 4), n == null) {
					var a = e && e.constructor;
					n = i ? r ? new a() : [] : pv(e) && uv(a) ? P(mr(e)) : {};
				}
				return (i ? _a : pu)(e, function(e, r, i) {
					return t(n, e, r, i);
				}), n;
			}, N.unary = function(e) {
				return r0(e, 1);
			}, N.union = p_, N.unionBy = m_, N.unionWith = h_, N.uniq = function(e) {
				return e && e.length ? hf(e) : [];
			}, N.uniqBy = function(e, t) {
				return e && e.length ? hf(e, V(t, 2)) : [];
			}, N.uniqWith = function(e, t) {
				return t = typeof t == "function" ? t : n, e && e.length ? hf(e, n, t) : [];
			}, N.unset = function(e, t) {
				return e == null || gf(e, t);
			}, N.unzip = g_, N.unzipWith = __, N.update = function(e, t, n) {
				return e == null ? e : _f(e, t, ap(n));
			}, N.updateWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : _f(e, t, ap(r), i);
			}, N.values = h2, N.valuesIn = function(e) {
				return e == null ? [] : is(e, s2(e));
			}, N.without = e1, N.words = c4, N.wrap = function(e, t) {
				return h0(ap(t), e);
			}, N.xor = t1, N.xorBy = n1, N.xorWith = r1, N.zip = i1, N.zipObject = function(e, t) {
				return rp(e || [], t || [], fl);
			}, N.zipObjectDeep = function(e, t) {
				return rp(e || [], t || [], of);
			}, N.zipWith = a1, N.entries = p2, N.entriesIn = m2, N.extend = py, N.extendWith = my, e3(N, N), N.add = u3, N.attempt = l4, N.camelCase = g2, N.capitalize = _2, N.ceil = d3, N.clamp = function(e, t, r) {
				return r === n && (r = t, t = n), r !== n && (r = uy(r), r = r === r ? r : 0), t !== n && (t = uy(t), t = t === t ? t : 0), eu(uy(e), t, r);
			}, N.clone = function(e) {
				return tu(e, 4);
			}, N.cloneDeep = function(e) {
				return tu(e, 5);
			}, N.cloneDeepWith = function(e, t) {
				return t = typeof t == "function" ? t : n, tu(e, 5, t);
			}, N.cloneWith = function(e, t) {
				return t = typeof t == "function" ? t : n, tu(e, 4, t);
			}, N.conformsTo = function(e, t) {
				return t == null || nu(e, t, o2(t));
			}, N.deburr = e4, N.defaultTo = function(e, t) {
				return e == null || e !== e ? t : e;
			}, N.divide = f3, N.endsWith = function(e, t, r) {
				e = $(e), t = mf(t);
				var i = e.length;
				r = r === n ? i : eu(Q(r), 0, i);
				var a = r;
				return (r -= t.length) >= 0 && e.slice(r, a) == t;
			}, N.eq = ev, N.escape = function(e) {
				return (e = $(e)) && nt.test(e) ? e.replace(w, ls) : e;
			}, N.escapeRegExp = function(e) {
				return (e = $(e)) && ut.test(e) ? e.replace(lt, "\\$&") : e;
			}, N.every = function(e, t, r) {
				var i = Z(e) ? eo : su;
				return r && ng(e, t, r) && (t = n), i(e, V(t, 3));
			}, N.find = u1, N.findIndex = t_, N.findKey = function(e, t) {
				return co(e, V(t, 3), pu);
			}, N.findLast = d1, N.findLastIndex = n_, N.findLastKey = function(e, t) {
				return co(e, V(t, 3), mu);
			}, N.floor = p3, N.forEach = f1, N.forEachRight = p1, N.forIn = function(e, t) {
				return e == null ? e : du(e, V(t, 3), s2);
			}, N.forInRight = function(e, t) {
				return e == null ? e : fu(e, V(t, 3), s2);
			}, N.forOwn = function(e, t) {
				return e && pu(e, V(t, 3));
			}, N.forOwnRight = function(e, t) {
				return e && mu(e, V(t, 3));
			}, N.get = t2, N.gt = tv, N.gte = nv, N.has = function(e, t) {
				return e != null && gh(e, t, nd);
			}, N.hasIn = n2, N.head = i_, N.identity = m4, N.includes = function(e, t, n, r) {
				e = av(e) ? e : h2(e), n = n && !r ? Q(n) : 0;
				var i = e.length;
				return n < 0 && (n = sa(i + n, 0)), ny(e) ? n <= i && e.indexOf(t, n) > -1 : !!i && uo(e, t, n) > -1;
			}, N.indexOf = function(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : Q(n);
				return i < 0 && (i = sa(r + i, 0)), uo(e, t, i);
			}, N.inRange = function(e, t, r) {
				return t = cy(t), r === n ? (r = t, t = 0) : r = cy(r), e = uy(e), function(e, t, n) {
					return e >= ca(t, n) && e < sa(t, n);
				}(e, t, r);
			}, N.invoke = a2, N.isArguments = rv, N.isArray = Z, N.isArrayBuffer = iv, N.isArrayLike = av, N.isArrayLikeObject = ov, N.isBoolean = function(e) {
				return e === !0 || e === !1 || mv(e) && ed(e) == m;
			}, N.isBuffer = sv, N.isDate = cv, N.isElement = function(e) {
				return mv(e) && e.nodeType === 1 && !_v(e);
			}, N.isEmpty = function(e) {
				if (e == null) return !0;
				if (av(e) && (Z(e) || typeof e == "string" || typeof e.splice == "function" || sv(e) || iy(e) || rv(e))) return !e.length;
				var t = hh(e);
				if (t == y || t == x) return !e.size;
				if (K(e)) return !ud(e).length;
				for (var n in e) if (D.call(e, n)) return !1;
				return !0;
			}, N.isEqual = function(e, t) {
				return sd(e, t);
			}, N.isEqualWith = function(e, t, r) {
				r = typeof r == "function" ? r : n;
				var i = r ? r(e, t) : n;
				return i === n ? sd(e, t, n, r) : !!i;
			}, N.isError = lv, N.isFinite = function(e) {
				return typeof e == "number" && ra(e);
			}, N.isFunction = uv, N.isInteger = dv, N.isLength = fv, N.isMap = hv, N.isMatch = function(e, t) {
				return e === t || I(e, t, ph(t));
			}, N.isMatchWith = function(e, t, r) {
				return r = typeof r == "function" ? r : n, I(e, t, ph(t), r);
			}, N.isNaN = function(e) {
				return gv(e) && e != +e;
			}, N.isNative = function(e) {
				if (G(e)) throw new T("Unsupported core-js use. Try https://npms.io/search?q=ponyfill.");
				return cd(e);
			}, N.isNil = function(e) {
				return e == null;
			}, N.isNull = function(e) {
				return e === null;
			}, N.isNumber = gv, N.isObject = pv, N.isObjectLike = mv, N.isPlainObject = _v, N.isRegExp = ey, N.isSafeInteger = function(e) {
				return dv(e) && e >= -c && e <= c;
			}, N.isSet = ty, N.isString = ny, N.isSymbol = ry, N.isTypedArray = iy, N.isUndefined = function(e) {
				return e === n;
			}, N.isWeakMap = function(e) {
				return mv(e) && hh(e) == ie;
			}, N.isWeakSet = function(e) {
				return mv(e) && ed(e) == "[object WeakSet]";
			}, N.join = function(e, t) {
				return e == null ? "" : ia.call(e, t);
			}, N.kebabCase = t4, N.last = c_, N.lastIndexOf = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i;
				return r !== n && (a = Q(r), a = a < 0 ? sa(i + a, 0) : ca(a, i - 1)), t === t ? function(e, t, n) {
					for (var r = n + 1; r--;) if (e[r] === t) return r;
					return r;
				}(e, t, a) : lo(e, po, a, !0);
			}, N.lowerCase = n4, N.lowerFirst = r4, N.lt = ay, N.lte = oy, N.max = function(e) {
				return e && e.length ? cu(e, m4, td) : n;
			}, N.maxBy = function(e, t) {
				return e && e.length ? cu(e, V(t, 2), td) : n;
			}, N.mean = function(e) {
				return mo(e, m4);
			}, N.meanBy = function(e, t) {
				return mo(e, V(t, 2));
			}, N.min = function(e) {
				return e && e.length ? cu(e, m4, dd) : n;
			}, N.minBy = function(e, t) {
				return e && e.length ? cu(e, V(t, 2), dd) : n;
			}, N.stubArray = c3, N.stubFalse = l3, N.stubObject = function() {
				return {};
			}, N.stubString = function() {
				return "";
			}, N.stubTrue = function() {
				return !0;
			}, N.multiply = m3, N.nth = function(e, t) {
				return e && e.length ? gd(e, Q(t)) : n;
			}, N.noConflict = function() {
				return O._ === this && (O._ = cr), this;
			}, N.noop = t3, N.now = n0, N.pad = function(e, t, n) {
				e = $(e), t = Q(t);
				var r = t ? gs(e) : 0;
				if (!t || r >= t) return e;
				var i = (t - r) / 2;
				return mm(gi(i), n) + e + mm(hi(i), n);
			}, N.padEnd = function(e, t, n) {
				e = $(e), t = Q(t);
				var r = t ? gs(e) : 0;
				return t && r < t ? e + mm(t - r, n) : e;
			}, N.padStart = function(e, t, n) {
				e = $(e), t = Q(t);
				var r = t ? gs(e) : 0;
				return t && r < t ? mm(t - r, n) + e : e;
			}, N.parseInt = function(e, t, n) {
				return n || t == null ? t = 0 : t &&= +t, go($(e).replace(dt, ""), t || 0);
			}, N.random = function(e, t, r) {
				if (r && typeof r != "boolean" && ng(e, t, r) && (t = r = n), r === n && (typeof t == "boolean" ? (r = t, t = n) : typeof e == "boolean" && (r = e, e = n)), e === n && t === n ? (e = 0, t = 1) : (e = cy(e), t === n ? (t = e, e = 0) : t = cy(t)), e > t) {
					var i = e;
					e = t, t = i;
				}
				if (r || e % 1 || t % 1) {
					var a = rc();
					return ca(e + a * (t - e + ea("1e-" + ((a + "").length - 1))), t);
				}
				return rf(e, t);
			}, N.reduce = function(e, t, n) {
				var r = Z(e) ? io : _o, i = arguments.length < 3;
				return r(e, V(t, 4), n, i, au);
			}, N.reduceRight = function(e, t, n) {
				var r = Z(e) ? ao : _o, i = arguments.length < 3;
				return r(e, V(t, 4), n, i, ou);
			}, N.repeat = function(e, t, r) {
				return t = (r ? ng(e, t, r) : t === n) ? 1 : Q(t), af($(e), t);
			}, N.replace = function() {
				var e = arguments, t = $(e[0]);
				return e.length < 3 ? t : t.replace(e[1], e[2]);
			}, N.result = function(e, t, r) {
				t = op(t, e);
				var i = -1, a = t.length;
				for (a || (a = 1, e = n); ++i < a;) {
					var o = e == null ? n : e[pg(t[i])];
					o === n && (i = a, o = r), e = uv(o) ? o.call(e) : o;
				}
				return e;
			}, N.round = h3, N.runInContext = e, N.sample = function(e) {
				return (Z(e) ? ul : function(e) {
					return ul(h2(e));
				})(e);
			}, N.size = function(e) {
				if (e == null) return 0;
				if (av(e)) return ny(e) ? gs(e) : e.length;
				var t = hh(e);
				return t == y || t == x ? e.size : ud(e).length;
			}, N.snakeCase = i4, N.some = function(e, t, r) {
				var i = Z(e) ? oo : uf;
				return r && ng(e, t, r) && (t = n), i(e, V(t, 3));
			}, N.sortedIndex = function(e, t) {
				return df(e, t);
			}, N.sortedIndexBy = function(e, t, n) {
				return R(e, t, V(n, 2));
			}, N.sortedIndexOf = function(e, t) {
				var n = e == null ? 0 : e.length;
				if (n) {
					var r = df(e, t);
					if (r < n && ev(e[r], t)) return r;
				}
				return -1;
			}, N.sortedLastIndex = function(e, t) {
				return df(e, t, !0);
			}, N.sortedLastIndexBy = function(e, t, n) {
				return R(e, t, V(n, 2), !0);
			}, N.sortedLastIndexOf = function(e, t) {
				if (e != null && e.length) {
					var n = df(e, t, !0) - 1;
					if (ev(e[n], t)) return n;
				}
				return -1;
			}, N.startCase = a4, N.startsWith = function(e, t, n) {
				return e = $(e), n = n == null ? 0 : eu(Q(n), 0, e.length), t = mf(t), e.slice(n, n + t.length) == t;
			}, N.subtract = g3, N.sum = function(e) {
				return e && e.length ? es(e, m4) : 0;
			}, N.sumBy = function(e, t) {
				return e && e.length ? es(e, V(t, 2)) : 0;
			}, N.template = function(e, t, r) {
				var i = N.templateSettings;
				r && ng(e, t, r) && (t = n), e = $(e), t = my({}, t, i, rh);
				var a = my({}, t.imports, i.imports, rh), o = o2(a), s = is(a, o), c, l, u = 0, d = t.interpolate || un, f = "__p += '", p = hn((t.escape || un).source + "|" + d.source + "|" + (d === at ? tn : un).source + "|" + (t.evaluate || un).source + "|$", "g"), m = "//# sourceURL=" + (D.call(t, "sourceURL") ? (t.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++di + "]") + "\n";
				e.replace(p, function(t, n, r, i, a, o) {
					return r ||= i, f += e.slice(u, o).replace(dn, us), n && (c = !0, f += "' +\n__e(" + n + ") +\n'"), a && (l = !0, f += "';\n" + a + ";\n__p += '"), r && (f += "' +\n((__t = (" + r + ")) == null ? '' : __t) +\n'"), u = o + t.length, t;
				}), f += "';\n";
				var h = D.call(t, "variable") && t.variable;
				if (!h) f = "with (obj) {\n" + f + "\n}\n";
				else if (_t.test(h)) throw new T("Invalid `variable` option passed into `_.template`");
				f = (l ? f.replace(C, "") : f).replace(ge, "$1").replace(_e, "$1;"), f = "function(" + (h || "obj") + ") {\n" + (h ? "" : "obj || (obj = {});\n") + "var __t, __p = ''" + (c ? ", __e = _.escape" : "") + (l ? ", __j = Array.prototype.join;\nfunction print() { __p += __j.call(arguments, '') }\n" : ";\n") + f + "return __p\n}";
				var g = l4(function() {
					return fn(o, m + "return " + f).apply(n, s);
				});
				if (g.source = f, lv(g)) throw g;
				return g;
			}, N.times = function(e, t) {
				if ((e = Q(e)) < 1 || e > c) return [];
				var n = u, r = ca(e, u);
				t = V(t), e -= u;
				for (var i = ts(r, t); ++n < e;) t(n);
				return i;
			}, N.toFinite = cy, N.toInteger = Q, N.toLength = ly, N.toLower = function(e) {
				return $(e).toLowerCase();
			}, N.toNumber = uy, N.toSafeInteger = function(e) {
				return e ? eu(Q(e), -c, c) : e === 0 ? e : 0;
			}, N.toString = $, N.toUpper = function(e) {
				return $(e).toUpperCase();
			}, N.trim = function(e, t, r) {
				if ((e = $(e)) && (r || t === n)) return ns(e);
				if (!e || !(t = mf(t))) return e;
				var i = _s(e), a = _s(t);
				return sp(i, os(i, a), ss(i, a) + 1).join("");
			}, N.trimEnd = function(e, t, r) {
				if ((e = $(e)) && (r || t === n)) return e.slice(0, ec(e) + 1);
				if (!e || !(t = mf(t))) return e;
				var i = _s(e);
				return sp(i, 0, ss(i, _s(t)) + 1).join("");
			}, N.trimStart = function(e, t, r) {
				if ((e = $(e)) && (r || t === n)) return e.replace(dt, "");
				if (!e || !(t = mf(t))) return e;
				var i = _s(e);
				return sp(i, os(i, _s(t))).join("");
			}, N.truncate = function(e, t) {
				var r = 30, i = "...";
				if (pv(t)) {
					var a = "separator" in t ? t.separator : a;
					r = "length" in t ? Q(t.length) : r, i = "omission" in t ? mf(t.omission) : i;
				}
				e = $(e);
				var o = e.length;
				if (ds(e)) {
					var s = _s(e);
					o = s.length;
				}
				if (r >= o) return e;
				var c = r - gs(i);
				if (c < 1) return i;
				var l = s ? sp(s, 0, c).join("") : e.slice(0, c);
				if (a === n) return l + i;
				if (s && (c += l.length - c), ey(a)) {
					if (e.slice(c).search(a)) {
						var u, d = l;
						for (a.global || (a = hn(a.source, $(nn.exec(a)) + "g")), a.lastIndex = 0; u = a.exec(d);) var f = u.index;
						l = l.slice(0, f === n ? c : f);
					}
				} else if (e.indexOf(mf(a), c) != c) {
					var p = l.lastIndexOf(a);
					p > -1 && (l = l.slice(0, p));
				}
				return l + i;
			}, N.unescape = function(e) {
				return (e = $(e)) && tt.test(e) ? e.replace(et, tc) : e;
			}, N.uniqueId = function(e) {
				var t = ++ir;
				return $(e) + t;
			}, N.upperCase = o4, N.upperFirst = s4, N.each = f1, N.eachRight = p1, N.first = i_, e3(N, function() {
				var e = {};
				return pu(N, function(t, n) {
					D.call(N.prototype, n) || (e[n] = t);
				}), e;
			}(), { chain: !1 }), N.VERSION = "4.17.21", _a([
				"bind",
				"bindKey",
				"curry",
				"curryRight",
				"partial",
				"partialRight"
			], function(e) {
				N[e].placeholder = N;
			}), _a(["drop", "take"], function(e, t) {
				F.prototype[e] = function(r) {
					r = r === n ? 1 : sa(Q(r), 0);
					var i = this.__filtered__ && !t ? new F(this) : this.clone();
					return i.__filtered__ ? i.__takeCount__ = ca(r, i.__takeCount__) : i.__views__.push({
						size: ca(r, u),
						type: e + (i.__dir__ < 0 ? "Right" : "")
					}), i;
				}, F.prototype[e + "Right"] = function(t) {
					return this.reverse()[e](t).reverse();
				};
			}), _a([
				"filter",
				"map",
				"takeWhile"
			], function(e, t) {
				var n = t + 1, r = n == 1 || n == 3;
				F.prototype[e] = function(e) {
					var t = this.clone();
					return t.__iteratees__.push({
						iteratee: V(e, 3),
						type: n
					}), t.__filtered__ = t.__filtered__ || r, t;
				};
			}), _a(["head", "last"], function(e, t) {
				var n = "take" + (t ? "Right" : "");
				F.prototype[e] = function() {
					return this[n](1).value()[0];
				};
			}), _a(["initial", "tail"], function(e, t) {
				var n = "drop" + (t ? "" : "Right");
				F.prototype[e] = function() {
					return this.__filtered__ ? new F(this) : this[n](1);
				};
			}), F.prototype.compact = function() {
				return this.filter(m4);
			}, F.prototype.find = function(e) {
				return this.filter(e).head();
			}, F.prototype.findLast = function(e) {
				return this.reverse().find(e);
			}, F.prototype.invokeMap = L(function(e, t) {
				return typeof e == "function" ? new F(this) : this.map(function(n) {
					return ad(n, e, t);
				});
			}), F.prototype.reject = function(e) {
				return this.filter(p0(V(e)));
			}, F.prototype.slice = function(e, t) {
				e = Q(e);
				var r = this;
				return r.__filtered__ && (e > 0 || t < 0) ? new F(r) : (e < 0 ? r = r.takeRight(-e) : e && (r = r.drop(e)), t !== n && (t = Q(t), r = t < 0 ? r.dropRight(-t) : r.take(t - e)), r);
			}, F.prototype.takeRightWhile = function(e) {
				return this.reverse().takeWhile(e).reverse();
			}, F.prototype.toArray = function() {
				return this.take(u);
			}, pu(F.prototype, function(e, t) {
				var r = /^(?:filter|find|map|reject)|While$/.test(t), i = /^(?:head|last)$/.test(t), a = N[i ? "take" + (t == "last" ? "Right" : "") : t], o = i || /^find/.test(t);
				a && (N.prototype[t] = function() {
					var t = this.__wrapped__, s = i ? [1] : arguments, c = t instanceof F, l = s[0], u = c || Z(t), d = function(e) {
						var t = a.apply(N, ro([e], s));
						return i && f ? t[0] : t;
					};
					u && r && typeof l == "function" && l.length != 1 && (c = u = !1);
					var f = this.__chain__, p = !!this.__actions__.length, m = o && !f, h = c && !p;
					if (!o && u) {
						t = h ? t : new F(this);
						var g = e.apply(t, s);
						return g.__actions__.push({
							func: s1,
							args: [d],
							thisArg: n
						}), new rl(g, f);
					}
					return m && h ? e.apply(this, s) : (g = this.thru(d), m ? i ? g.value()[0] : g.value() : g);
				});
			}), _a([
				"pop",
				"push",
				"shift",
				"sort",
				"splice",
				"unshift"
			], function(e) {
				var t = er[e], n = /^(?:push|sort|unshift)$/.test(e) ? "tap" : "thru", r = /^(?:pop|shift)$/.test(e);
				N.prototype[e] = function() {
					var e = arguments;
					if (r && !this.__chain__) {
						var i = this.value();
						return t.apply(Z(i) ? i : [], e);
					}
					return this[n](function(n) {
						return t.apply(Z(n) ? n : [], e);
					});
				};
			}), pu(F.prototype, function(e, t) {
				var n = N[t];
				if (n) {
					var r = n.name + "";
					D.call(fc, r) || (fc[r] = []), fc[r].push({
						name: t,
						func: n
					});
				}
			}), fc[um(n, 2).name] = [{
				name: "wrapper",
				func: n
			}], F.prototype.clone = function() {
				var e = new F(this.__wrapped__);
				return e.__actions__ = em(this.__actions__), e.__dir__ = this.__dir__, e.__filtered__ = this.__filtered__, e.__iteratees__ = em(this.__iteratees__), e.__takeCount__ = this.__takeCount__, e.__views__ = em(this.__views__), e;
			}, F.prototype.reverse = function() {
				if (this.__filtered__) {
					var e = new F(this);
					e.__dir__ = -1, e.__filtered__ = !0;
				} else e = this.clone(), e.__dir__ *= -1;
				return e;
			}, F.prototype.value = function() {
				var e = this.__wrapped__.value(), t = this.__dir__, n = Z(e), r = t < 0, i = n ? e.length : 0, a = function(e, t, n) {
					for (var r = -1, i = n.length; ++r < i;) {
						var a = n[r], o = a.size;
						switch (a.type) {
							case "drop":
								e += o;
								break;
							case "dropRight":
								t -= o;
								break;
							case "take":
								t = ca(t, e + o);
								break;
							case "takeRight": e = sa(e, t - o);
						}
					}
					return {
						start: e,
						end: t
					};
				}(0, i, this.__views__), o = a.start, s = a.end, c = s - o, l = r ? s : o - 1, u = this.__iteratees__, d = u.length, f = 0, p = ca(c, this.__takeCount__);
				if (!n || !r && i == c && p == c) return tp(e, this.__actions__);
				var m = [];
				e: for (; c-- && f < p;) {
					l += t;
					for (var h = -1, g = e[l]; ++h < d;) {
						var _ = u[h], v = _.iteratee, y = _.type, b = v(g);
						if (y == 2) g = b;
						else if (!b) {
							if (y == 1) continue e;
							break e;
						}
					}
					m[f++] = g;
				}
				return m;
			}, N.prototype.at = c1, N.prototype.chain = function() {
				return o1(this);
			}, N.prototype.commit = function() {
				return new rl(this.value(), this.__chain__);
			}, N.prototype.next = function() {
				this.__values__ === n && (this.__values__ = sy(this.value()));
				var e = this.__index__ >= this.__values__.length;
				return {
					done: e,
					value: e ? n : this.__values__[this.__index__++]
				};
			}, N.prototype.plant = function(e) {
				for (var t, r = this; r instanceof nl;) {
					var i = hg(r);
					i.__index__ = 0, i.__values__ = n, t ? a.__wrapped__ = i : t = i;
					var a = i;
					r = r.__wrapped__;
				}
				return a.__wrapped__ = e, t;
			}, N.prototype.reverse = function() {
				var e = this.__wrapped__;
				if (e instanceof F) {
					var t = e;
					return this.__actions__.length && (t = new F(this)), (t = t.reverse()).__actions__.push({
						func: s1,
						args: [f_],
						thisArg: n
					}), new rl(t, this.__chain__);
				}
				return this.thru(f_);
			}, N.prototype.toJSON = N.prototype.valueOf = N.prototype.value = function() {
				return tp(this.__wrapped__, this.__actions__);
			}, N.prototype.first = N.prototype.head, ti && (N.prototype[ti] = function() {
				return this;
			}), N;
		})();
		typeof r == "function" && typeof r.amd == "object" && r.amd ? (O._ = nc, r(function() {
			return nc;
		})) : aa ? ((aa.exports = nc)._ = nc, ia._ = nc) : O._ = nc;
	}).call(n);
})))(), ih = (e) => {
	let t = nh[e];
	if (!t) return;
	let n = [[t.leftXBoundary, t.lowerYBoundary], [t.rightXBoundary, t.upperYBoundary]];
	return [[n[0][0], n[0][1]], [n[1][0], n[1][1]]];
}, ah = (e) => {
	let t = ih(e);
	if (!t) return;
	let n = t[1][0] - t[0][0], r = t[1][1] - t[0][1];
	return [[t[0][0] + n / 5, t[0][1] + r / 5], [t[1][0] - n / 5, t[1][1] - r / 5]];
}, 
// site-viewer/storeShim.ts
oh = function(e, t = f) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (ct(e, t) && (e = t, n)) {
			let t = !hm.length;
			for (let t of r) t[1](), hm.push(t, e);
			if (t) {
				for (let e = 0; e < hm.length; e += 2) hm[e][0](hm[e + 1]);
				hm.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	return {
		set: i,
		update: a,
		subscribe: function(o, s = f) {
			let c = [o, s];
			return r.add(c), r.size === 1 && (n = t(i, a) || f), o(e), () => {
				if (r.delete(c), r.size === 0 && n) {
					let e = n;
					n = null, e();
				}
			};
		}
	};
}(null);
// src/lib/utils/watch.svelte.ts
function sh(e, t) {
	let n = /* @__PURE__ */ T(() => e());
	(function(e) {
		return ls("$effect.pre"), us(0, e);
	})(() => {
		let e = I(n);
		return dd(() => t(e));
	});
}
// src/lib/components/obs/overlays/element/inGame/StageRender.svelte
var ch = /* @__PURE__ */ r("<rect></rect>"), lh = /* @__PURE__ */ r("<polyline></polyline>"), uh = /* @__PURE__ */ r("<rect class=\"opacity-50\"></rect>"), dh = /* @__PURE__ */ r("<!><polyline></polyline><!><!><!>", 1);
function fh(e, t) {
	an(t, !0);
	let [n, r] = function() {
		let e = {};
		return [e, function() {
			(function(e) {
				let t = us(0, null);
				return en(t, 0), t.teardown = e, t;
			})(() => {
				for (var t in e) e[t].unsubscribe();
				i(e, _m, {
					enumerable: !1,
					value: !0
				});
			});
		}];
	}(), a = B(t, "showBounds", 3, !0), o = B(t, "frame", 3, void 0), s = /* @__PURE__ */ T(() => nh[t.stageId]), c = /* @__PURE__ */ T(() => ah(t.stageId)), l = /* @__PURE__ */ T(() => o() ?? function(e, t, n) {
		let r = n[t] ??= {
			store: null,
			source: /* @__PURE__ */ na(void 0),
			unsubscribe: f
		};
		if (r.store !== e && !(_m in n)) {
			if (r.unsubscribe(), r.store = e ?? null, e == null) r.source.v = void 0, r.unsubscribe = f;
			else {
				var i = !0;
				r.unsubscribe = mm(e, (e) => {
					i ? r.source.v = e : O(r.source, e);
				}), i = !1;
			}
		}
		return e && _m in n ? function(e) {
			let t;
			return mm(e, (e) => t = e)(), t;
		}(e) : I(r.source);
	}(oh, "$gameFrame", n)), u = /* @__PURE__ */ ta(16.125), d = /* @__PURE__ */ ta(22.125), p = null;
	function m(e, t) {
		return e.map((e) => `${e.split(",")[0].trim()}, ${t}`);
	}
	let h = /* @__PURE__ */ T(() => (() => {
		if (!I(s)?.platforms) return [];
		if (t.stageId !== 2) return I(s).platforms;
		let e = I(s).platforms.map((e) => [...e]);
		return e[0] &&= m(I(s).platforms[0], I(u)), e[1] &&= m(I(s).platforms[1], I(d)), e;
	})());
	sh(() => [t.stageId, I(l)], () => {
		if (t.stageId !== 2 || !I(l)) return;
		let e = I(l).frame ?? 0;
		(p === null || e < p) && (O(u, 16.125), O(d, 22.125)), p = e;
		let n = I(l).stageEvents ?? [];
		for (let e of n) if (e && e.height != null && e.platform != null) {
			let t = e.height * .80625;
			e.platform === 1 ? O(u, t) : e.platform === 0 && O(d, t);
		}
	});
	var g = df(), _ = to(g), v = (e) => {
		var t = dh(), n = to(t), r = (e) => {
			var t = ch();
			j(() => {
				z(t, "x", I(s).blastZones[0][0]), z(t, "y", I(s).blastZones[0][1]), z(t, "width", I(s).blastZones[1][0] - I(s).blastZones[0][0]), z(t, "height", I(s).blastZones[1][1] - I(s).blastZones[0][1]);
			}), R(e, t);
		};
		ep(n, (e) => {
			a() && e(r);
		});
		var i = A(n), o = A(i);
		mp(o, 17, () => I(h), sp, (e, t) => {
			var n = lh();
			j((e) => z(n, "points", e), [() => I(t).join(" ")]), R(e, n);
		});
		var u = A(o), d = (e) => {
			var t = lh();
			j((e) => z(t, "points", e), [() => I(s)?.getRandallPosition(I(l)?.frame ?? 0)?.join(" ")]), R(e, t);
		};
		ep(u, (e) => {
			I(s).getRandallPosition && e(d);
		});
		var f = A(u), p = (e) => {
			var t = uh();
			j(() => {
				z(t, "x", I(c)[0][0]), z(t, "y", I(c)[0][1]), z(t, "width", I(c)[1][0] - I(c)[0][0]), z(t, "height", I(c)[1][1] - I(c)[0][1]);
			}), R(e, t);
		};
		ep(f, (e) => {
			I(c) && a() && e(p);
		}), j((e) => z(i, "points", e), [() => I(s).mainStage.join(" ")]), R(e, t);
	}, y = /* @__PURE__ */ T(() => !(0, rh.isNil)(I(s)));
	ep(_, (e) => {
		I(y) && e(v);
	}), R(e, g), on(), r();
}
// src/lib/utils/viewer/shapes.ts
var V = (e) => `translate(${H(e.x)} ${H(e.y)}) scale(${H(e.flip ? -e.size : e.size)} ${H(e.size)}) rotate(${H(e.turn)})`, H = (e) => Math.round(e * 100) / 100, ph = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)), U = (e, t, n = 0) => Math.sin((e / t + n) * 2 * Math.PI), W = (e, t, n) => ph((e - t) / (n - t)), mh = (e) => {
	let t = Math.sin(e * 127.1 + 11.7) * 43758.5453;
	return t - Math.floor(t);
}, hh = "#9ca3af", gh = (e) => [
	1,
	3,
	5
].map((t) => parseInt(e.slice(t, t + 2), 16)), _h = (e, t, n) => `#${gh(e).map((e) => Math.round(e + (t - e) * n).toString(16).padStart(2, "0")).join("")}`, eg = (e) => {
	let [t, n, r] = gh(e);
	return (.299 * t + .587 * n + .114 * r) / 255;
}, tg = /* @__PURE__ */ new Map(), ng = (e, t, n) => {
	let r = e + t + (n ?? "");
	return tg.has(r) || tg.set(r, {
		light: _h(t, 255, .72),
		color: t,
		dark: _h(t, 0, .72)
	}[n ?? (e === t ? "color" : eg(e) > .8 ? "light" : eg(e) < .25 ? "dark" : "color")]), tg.get(r);
}, rg = (e, t) => e.map(({ fill: e = "none", stroke: n, tone: r, ...i }) => ({
	...i,
	fill: e === "none" ? e : ng(e, t, r),
	stroke: n && ng(n, t, e === "none" ? r : void 0)
})), ig = "#141414", G = (e, t, n) => ({
	d: e,
	fill: t,
	stroke: ig,
	width: .3,
	opacity: n
}), K = (e, t, n) => ({
	d: e,
	fill: t,
	opacity: n
}), q = (e, t, n, r) => ({
	d: e,
	fill: "none",
	stroke: t,
	width: n,
	opacity: r
}), ag = (e, t) => ({
	...t,
	tone: e
}), og = (e, t) => [e * Math.cos(t * Math.PI / 180), e * Math.sin(t * Math.PI / 180)], sg = (e, t = !0) => `M${e.map(([e, t]) => `${H(e)} ${H(t)}`).join("L")}${t ? "Z" : ""}`, J = (e, t, n = 0, r = 0) => `M${H(n - e)} ${H(r)}a${H(e)} ${H(t)} 0 1 0 ${H(2 * e)} 0a${H(e)} ${H(t)} 0 1 0 ${H(-2 * e)} 0Z`, Y = (e, t = 0, n = 0) => J(e, e, t, n), cg = (e, t, n, r) => `M${H(e)} ${H(t)}h${H(n)}v${H(r)}h${H(-n)}Z`, X = (e, t, n, r = 90, i = 0, a = 0) => sg(Array.from({ length: e * 2 }, (i, a) => og(a % 2 ? t * n : t, r + a * 180 / e)).map(([e, t]) => [e + i, t + a])), lg = (e, t, n, r = 0) => {
	let i = e * .7 * U(n, 7), a = t * (1 + .18 * U(n, 5, .3));
	return `M${H(r)} ${H(-e)}A${H(e)} ${H(e)} 0 0 1 ${H(r)} ${H(e)}Q${H(r - a * .45)} ${H(e * .95 + i * .3)} ${H(r - a)} ${H(i)}Q${H(r - a * .45)} ${H(-e * .95 + i * .3)} ${H(r)} ${H(-e)}Z`;
}, ug = (e, t, n, [r, i]) => [G(lg(e, t, n), r), ag("light", K(lg(e * .58, t * .55, n + 2), i))], dg = (e, t, n, r, i = 0, a = 0) => {
	let o = e / n, s = (e) => t * (.55 + .45 * Math.sin(Math.PI * (e + .5) / n)) * (.82 + .18 * U(r, 9, mh(e))), c = (c) => {
		let l = i - e / 2 + c * o, u = l + o * (.5 + .22 * U(r, 11, mh(c + 9)));
		return `Q${H(l - o * .1)} ${H(a + s(c) * .55)} ${H(u)} ${H(a + s(c))}Q${H(l + o * 1.1)} ${H(a + s(c) * .5)} ${H(l + o)} ${H(a + (c === n - 1 ? 0 : t * .22))}`;
	};
	return `M${H(i - e / 2)} ${H(a)}${Array.from({ length: n }, (e, t) => c(t)).join("")}Z`;
}, fg = (e, t, n, r = 5) => {
	let i = Math.max(2, Math.round(e / r)), a = Math.floor(n / 2) * 31;
	return sg(Array.from({ length: i + 1 }, (n, r) => [e * r / i, r && r < i ? (mh(a + r) - .5) * 2 * t : 0]), !1);
}, pg = (e, t, n, r) => {
	let i = Math.floor(r / 2) * 17;
	return Array.from({ length: e }, (r, a) => {
		let o = 360 * (a + mh(i + a)) / e, s = (e) => t + (n - t) * e;
		return sg([
			og(s(0), o),
			og(s(.4), o + 13),
			og(s(.6), o - 9),
			og(s(1), o + 5)
		], !1);
	}).join("");
}, mg = (e, t, n, [r, i]) => {
	let a = e / t;
	if (a >= 1) return null;
	let o = n * (1 - .65 * (1 - ph(a)) ** 8), s = 1 - W(a, .3, .75);
	return {
		opacity: 1 - ph(a) ** 3,
		shapes: [...[
			0,
			1,
			2,
			3,
			4,
			5
		].map((e) => {
			let [t, n] = og(o * (.35 + .3 * a), e * 60 + 20);
			return K(Y(o * (.42 - .2 * a), t, n + a * 3), "#57534e", .55 * W(a, .1, .5));
		}), ...s > 0 ? [
			G(X(11, o, .68, e * 2), r, s),
			ag("light", K(X(9, o * .66, .7, -e * 3), i, s)),
			K(Y(o * .34 * s), "#ffffff", s)
		] : []]
	};
}, 
// src/lib/components/viewer/ViewerArt.svelte
hg = /* @__PURE__ */ r("<path stroke-linejoin=\"round\" stroke-linecap=\"round\"></path>"), gg = /* @__PURE__ */ r("<g></g>");
function _g(e, t) {
	an(t, !0);
	let n = B(t, "color", 3, null), r = /* @__PURE__ */ T(() => n() ? rg(t.art.shapes, n()) : t.art.shapes);
	var i = gg();
	mp(i, 21, () => I(r), sp, (e, t) => {
		var n = hg();
		j(() => {
			z(n, "d", I(t).d), z(n, "fill", I(t).fill ?? "none"), z(n, "stroke", I(t).stroke), z(n, "stroke-width", I(t).width), z(n, "opacity", I(t).opacity);
		}), R(e, n);
	}), rt(i), j((e) => {
		z(i, "transform", e), z(i, "opacity", t.art.opacity);
	}, [() => V(t.art)]), R(e, i), on();
}
// node_modules/fflate/esm/browser.js
var e_ = Uint8Array, t_ = Uint16Array, n_ = Int32Array, r_ = new e_([
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	1,
	1,
	1,
	1,
	2,
	2,
	2,
	2,
	3,
	3,
	3,
	3,
	4,
	4,
	4,
	4,
	5,
	5,
	5,
	5,
	0,
	0,
	0,
	0
]), i_ = new e_([
	0,
	0,
	0,
	0,
	1,
	1,
	2,
	2,
	3,
	3,
	4,
	4,
	5,
	5,
	6,
	6,
	7,
	7,
	8,
	8,
	9,
	9,
	10,
	10,
	11,
	11,
	12,
	12,
	13,
	13,
	0,
	0
]), a_ = new e_([
	16,
	17,
	18,
	0,
	8,
	7,
	9,
	6,
	10,
	5,
	11,
	4,
	12,
	3,
	13,
	2,
	14,
	1,
	15
]), o_ = function(e, t) {
	for (var n = new t_(31), r = 0; r < 31; ++r) n[r] = t += 1 << e[r - 1];
	for (var i = new n_(n[30]), r = 1; r < 30; ++r) for (var a = n[r]; a < n[r + 1]; ++a) i[a] = a - n[r] << 5 | r;
	return {
		b: n,
		r: i
	};
}, s_ = o_(r_, 2), c_ = s_.b, l_ = s_.r;
c_[28] = 258, l_[258] = 28;
var u_ = o_(i_, 0), d_ = u_.b;
u_.r;
for (var f_ = new t_(32768), p_ = 0; p_ < 32768; ++p_) {
	var m_ = (p_ & 43690) >> 1 | (p_ & 21845) << 1;
	m_ = (m_ & 52428) >> 2 | (m_ & 13107) << 2, m_ = (m_ & 61680) >> 4 | (m_ & 3855) << 4, f_[p_] = ((m_ & 65280) >> 8 | (m_ & 255) << 8) >> 1;
}
for (var h_ = (function(e, t, n) {
	for (var r = e.length, i = 0, a = new t_(t); i < r; ++i) e[i] && ++a[e[i] - 1];
	var o = new t_(t);
	for (i = 1; i < t; ++i) o[i] = o[i - 1] + a[i - 1] << 1;
	var s;
	if (n) {
		s = new t_(1 << t);
		var c = 15 - t;
		for (i = 0; i < r; ++i) if (e[i]) for (var l = i << 4 | e[i], u = t - e[i], d = o[e[i] - 1]++ << u, f = d | (1 << u) - 1; d <= f; ++d) s[f_[d] >> c] = l;
	} else for (s = new t_(r), i = 0; i < r; ++i) e[i] && (s[i] = f_[o[e[i] - 1]++] >> 15 - e[i]);
	return s;
}), g_ = new e_(288), p_ = 0; p_ < 144; ++p_) g_[p_] = 8;
for (var p_ = 144; p_ < 256; ++p_) g_[p_] = 9;
for (var p_ = 256; p_ < 280; ++p_) g_[p_] = 7;
for (var p_ = 280; p_ < 288; ++p_) g_[p_] = 8;
for (var __ = new e_(32), p_ = 0; p_ < 32; ++p_) __[p_] = 5;
var e1 = /*#__PURE__*/ h_(g_, 9, 1), t1 = /*#__PURE__*/ h_(__, 5, 1), n1 = function(e) {
	for (var t = e[0], n = 1; n < e.length; ++n) e[n] > t && (t = e[n]);
	return t;
}, r1 = function(e, t, n) {
	var r = t / 8 | 0;
	return (e[r] | e[r + 1] << 8) >> (t & 7) & n;
}, i1 = function(e, t) {
	var n = t / 8 | 0;
	return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, a1 = function(e) {
	return (e + 7) / 8 | 0;
}, o1 = function(e, t, n) {
	return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new e_(e.subarray(t, n));
}, s1 = [
	"unexpected EOF",
	"invalid block type",
	"invalid length/literal",
	"invalid distance",
	"stream finished",
	"no stream handler",
	,
	"no callback",
	"invalid UTF-8 data",
	"extra field too long",
	"date not in range 1980-2099",
	"filename too long",
	"stream finishing",
	"invalid zip data"
], c1 = function(e, t, n) {
	var r = Error(t || s1[e]);
	if (r.code = e, Error.captureStackTrace && Error.captureStackTrace(r, c1), !n) throw r;
	return r;
}, l1 = function(e, t, n, r) {
	var i = e.length, a = r ? r.length : 0;
	if (!i || t.f && !t.l) return n || new e_(0);
	var o = !n, s = o || t.i != 2, c = t.i;
	o && (n = new e_(i * 3));
	var l = function(e) {
		var t = n.length;
		if (e > t) {
			var r = new e_(Math.max(t * 2, e));
			r.set(n), n = r;
		}
	}, u = t.f || 0, d = t.p || 0, f = t.b || 0, p = t.l, m = t.d, h = t.m, g = t.n, _ = i * 8;
	do {
		if (!p) {
			u = r1(e, d, 1);
			var v = r1(e, d + 1, 3);
			if (d += 3, !v) {
				var y = a1(d) + 4, b = e[y - 4] | e[y - 3] << 8, ee = y + b;
				if (ee > i) {
					c && c1(0);
					break;
				}
				s && l(f + b), n.set(e.subarray(y, ee), f), t.b = f += b, t.p = d = ee * 8, t.f = u;
				continue;
			}
			if (v == 1) p = e1, m = t1, h = 9, g = 5;
			else if (v == 2) {
				var te = r1(e, d, 31) + 257, ne = r1(e, d + 10, 15) + 4, x = te + r1(e, d + 5, 31) + 1;
				d += 14;
				for (var S = new e_(x), re = new e_(19), ie = 0; ie < ne; ++ie) re[a_[ie]] = r1(e, d + ie * 3, 7);
				d += ne * 3;
				for (var ae = n1(re), oe = (1 << ae) - 1, se = h_(re, ae, 1), ie = 0; ie < x;) {
					var ce = se[r1(e, d, oe)];
					d += ce & 15;
					var y = ce >> 4;
					if (y < 16) S[ie++] = y;
					else {
						var le = 0, ue = 0;
						for (y == 16 ? (ue = 3 + r1(e, d, 3), d += 2, le = S[ie - 1]) : y == 17 ? (ue = 3 + r1(e, d, 7), d += 3) : y == 18 && (ue = 11 + r1(e, d, 127), d += 7); ue--;) S[ie++] = le;
					}
				}
				var de = S.subarray(0, te), fe = S.subarray(te);
				h = n1(de), g = n1(fe), p = h_(de, h, 1), m = h_(fe, g, 1);
			} else c1(1);
			if (d > _) {
				c && c1(0);
				break;
			}
		}
		s && l(f + 131072);
		for (var pe = (1 << h) - 1, me = (1 << g) - 1, he = d;; he = d) {
			var le = p[i1(e, d) & pe], C = le >> 4;
			if ((d += le & 15) > _) {
				c && c1(0);
				break;
			}
			if (le || c1(2), C < 256) n[f++] = C;
			else if (C == 256) {
				he = d, p = null;
				break;
			} else {
				var ge = C - 254;
				if (C > 264) {
					var ie = C - 257, _e = r_[ie];
					ge = r1(e, d, (1 << _e) - 1) + c_[ie], d += _e;
				}
				var et = m[i1(e, d) & me], w = et >> 4;
				et || c1(3), d += et & 15;
				var fe = d_[w];
				if (w > 3) {
					var _e = i_[w];
					fe += i1(e, d) & (1 << _e) - 1, d += _e;
				}
				if (d > _) {
					c && c1(0);
					break;
				}
				s && l(f + 131072);
				var tt = f + ge;
				if (f < fe) {
					var nt = a - fe, rt = Math.min(fe, tt);
					for (nt + f < 0 && c1(3); f < rt; ++f) n[f] = r[nt + f];
				}
				for (; f < tt; ++f) n[f] = n[f - fe];
			}
		}
		t.l = p, t.p = he, t.b = f, t.f = u, p && (u = 1, t.m = h, t.d = m, t.n = g);
	} while (!u);
	return f != n.length && o ? o1(n, 0, f) : n.subarray(0, f);
}, u1 = /*#__PURE__*/ new e_(0), d1 = function(e, t) {
	return e[t] | e[t + 1] << 8;
}, f1 = function(e, t) {
	return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, p1 = function(e, t) {
	return f1(e, t) + f1(e, t + 4) * 4294967296;
};
function m1(e, t) {
	return l1(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var h1 = typeof TextDecoder < "u" && /*#__PURE__*/ new TextDecoder();
try {
	h1.decode(u1, { stream: !0 });
} catch {}
var g1 = function(e) {
	for (var t = "", n = 0;;) {
		var r = e[n++], i = (r > 127) + (r > 223) + (r > 239);
		if (n + i > e.length) return {
			s: t,
			r: o1(e, n - 1)
		};
		i ? i == 3 ? (r = ((r & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | r >> 10, 56320 | r & 1023)) : i & 1 ? t += String.fromCharCode((r & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((r & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(r);
	}
};
function _1(e, t) {
	if (t) {
		for (var n = "", r = 0; r < e.length; r += 16384) n += String.fromCharCode.apply(null, e.subarray(r, r + 16384));
		return n;
	}
	if (h1) return h1.decode(e);
	var i = g1(e), a = i.s, n = i.r;
	return n.length && c1(8), a;
}
var e0 = function(e, t) {
	return t + 30 + d1(e, t + 26) + d1(e, t + 28);
}, t0 = function(e, t, n) {
	var r = d1(e, t + 28), i = d1(e, t + 30), a = _1(e.subarray(t + 46, t + 46 + r), !(d1(e, t + 8) & 2048)), o = t + 46 + r, s = n0(e, o, i, n, f1(e, t + 20), f1(e, t + 24), f1(e, t + 42)), c = s[0], l = s[1], u = s[2];
	return [
		d1(e, t + 10),
		c,
		l,
		a,
		o + i + d1(e, t + 32),
		u
	];
}, n0 = function(e, t, n, r, i, a, o) {
	var s = i == 0xffffffff, c = a == 0xffffffff, l = o == 0xffffffff, u = t + n, d = s + c + l;
	if (r && d) {
		for (; t + 4 < u; t += 4 + d1(e, t + 2)) if (d1(e, t) == 1) return [
			s ? p1(e, t + 4 + 8 * c) : i,
			c ? p1(e, t + 4) : a,
			l ? p1(e, t + 4 + 8 * (c + s)) : o,
			1
		];
		r < 2 && c1(13);
	}
	return [
		i,
		a,
		o,
		0
	];
}, 
// src/lib/utils/viewer/assetBase.ts
r0 = "", i0 = (e) => r0 + e, 
// src/lib/utils/viewer/animationCache.ts
a0 = /* @__PURE__ */ new Map(), o0 = /* @__PURE__ */ new Map(), s0 = /* @__PURE__ */ "/animations/captainFalcon.zip,/animations/donkeyKong.zip,/animations/fox.zip,/animations/mrGameAndWatch.zip,/animations/kirby.zip,/animations/bowser.zip,/animations/link.zip,/animations/luigi.zip,/animations/mario.zip,/animations/marth.zip,/animations/mewtwo.zip,/animations/ness.zip,/animations/peach.zip,/animations/pikachu.zip,/animations/iceClimbers.zip,/animations/jigglypuff.zip,/animations/samus.zip,/animations/yoshi.zip,/animations/zelda.zip,/animations/sheik.zip,/animations/falco.zip,/animations/youngLink.zip,/animations/doctorMario.zip,/animations/roy.zip,/animations/pichu.zip,/animations/ganondorf.zip".split(",");
function c0(e) {
	for (let t of e) t >= 0 && !a0.has(t) && l0(t).catch(() => void 0);
}
async function l0(e) {
	let t = a0.get(e);
	if (t) return t;
	let n = o0.get(e);
	if (n) return n;
	let r = s0[e];
	if (!r) return {};
	let i = f0(i0(r)).then((t) => (a0.set(e, t), o0.delete(e), t)).catch((t) => {
		throw o0.delete(e), t;
	});
	return o0.set(e, i), i;
}
var u0;
async function d0(e) {
	return (await (u0 ??= f0(i0("/animations/hands.zip")).catch(() => (u0 = void 0, {}))))[s0[e]?.slice(12, -4)];
}
async function f0(e) {
	let t = await fetch(e, { headers: { "ngrok-skip-browser-warning": "true" } }), n = function(e, t) {
		for (var n = {}, r = e.length - 22; f1(e, r) != 0x6054b50; --r) (!r || e.length - r > 65558) && c1(13);
		var i = d1(e, r + 8);
		if (!i) return {};
		var a = f1(e, r + 16), o = f1(e, r - 20) == 0x7064b50;
		if (o) {
			var s = f1(e, r - 12);
			(o = f1(e, s) == 0x6064b50) && (i = f1(e, s + 32), a = f1(e, s + 48));
		}
		for (var c = 0; c < i; ++c) {
			var l = t0(e, a, o), u = l[0], d = l[1], f = l[2], p = l[3], m = l[4], h = e0(e, l[5]);
			a = m, u ? u == 8 ? n[p] = m1(e.subarray(h, h + d), { out: new e_(f) }) : c1(14, "unknown compression type " + u) : n[p] = o1(e, h, h + d);
		}
		return n;
	}(new Uint8Array(await t.arrayBuffer()));
	return Object.fromEntries(Object.entries(n).map(([e, t]) => [e.replace(".json", ""), JSON.parse(_1(t))]));
}
// src/lib/utils/viewer/ids.ts
var p0 = /* @__PURE__ */ "Captain Falcon,Donkey Kong,Fox,Mr. Game & Watch,Kirby,Bowser,Link,Luigi,Mario,Marth,Mewtwo,Ness,Peach,Pikachu,Ice Climbers,Jigglypuff,Samus,Yoshi,Zelda,Sheik,Falco,Young Link,Dr. Mario,Roy,Pichu,Ganondorf,Master Hand,Wireframe Male,Wireframe Female,Giga Bowser,Crazy Hand,Sandbag,Popo".split(","), m0 = /* @__PURE__ */ "Mario,Fox,Captain Falcon,Donkey Kong,Kirby,Bowser,Link,Sheik,Ness,Peach,Popo,Nana,Pikachu,Samus,Yoshi,Jigglypuff,Mewtwo,Luigi,Marth,Zelda,Young Link,Dr. Mario,Falco,Pichu,Mr. Game & Watch,Ganondorf,Roy,Master Hand,Crazy Hand,Wireframe Male (Boy),Wireframe Female (Girl),Giga Bowser,Sandbag".split(","), h0 = /* @__PURE__ */ "DeadDown.DeadLeft.DeadRight.DeadUp.DeadUpStar.DeadUpStarIce.DeadUpFall.DeadUpFallHitCamera.DeadUpFallHitCameraFlat.DeadUpFallIce.DeadUpFallHitCameraIce.Sleep.Rebirth.RebirthWait.Wait.WalkSlow.WalkMiddle.WalkFast.Turn.TurnRun.Dash.Run.RunDirect.RunBrake.KneeBend.JumpF.JumpB.JumpAerialF.JumpAerialB.Fall.FallF.FallB.FallAerial.FallAerialF.FallAerialB.FallSpecial.FallSpecialF.FallSpecialB.DamageFall.Squat.SquatWait.SquatRv.Landing.LandingFallSpecial.Attack11.Attack12.Attack13.Attack100Start.Attack100Loop.Attack100End.AttackDash.AttackS3Hi.AttackS3HiS.AttackS3S.AttackS3LwS.AttackS3Lw.AttackHi3.AttackLw3.AttackS4Hi.AttackS4HiS.AttackS4S.AttackS4LwS.AttackS4Lw.AttackHi4.AttackLw4.AttackAirN.AttackAirF.AttackAirB.AttackAirHi.AttackAirLw.LandingAirN.LandingAirF.LandingAirB.LandingAirHi.LandingAirLw.DamageHi1.DamageHi2.DamageHi3.DamageN1.DamageN2.DamageN3.DamageLw1.DamageLw2.DamageLw3.DamageAir1.DamageAir2.DamageAir3.DamageFlyHi.DamageFlyN.DamageFlyLw.DamageFlyTop.DamageFlyRoll.LightGet.HeavyGet.LightThrowF.LightThrowB.LightThrowHi.LightThrowLw.LightThrowDash.LightThrowDrop.LightThrowAirF.LightThrowAirB.LightThrowAirHi.LightThrowAirLw.HeavyThrowF.HeavyThrowB.HeavyThrowHi.HeavyThrowLw.LightThrowF4.LightThrowB4.LightThrowHi4.LightThrowLw4.LightThrowAirF4.LightThrowAirB4.LightThrowAirHi4.LightThrowAirLw4.HeavyThrowF4.HeavyThrowB4.HeavyThrowHi4.HeavyThrowLw4.SwordSwing1.SwordSwing3.SwordSwing4.SwordSwingDash.BatSwing1.BatSwing3.BatSwing4.BatSwingDash.ParasolSwing1.ParasolSwing3.ParasolSwing4.ParasolSwingDash.HarisenSwing1.HarisenSwing3.HarisenSwing4.HarisenSwingDash.StarRodSwing1.StarRodSwing3.StarRodSwing4.StarRodSwingDash.LipStickSwing1.LipStickSwing3.LipStickSwing4.LipStickSwingDash.ItemParasolOpen.ItemParasolFall.ItemParasolFallSpecial.ItemParasolDamageFall.LGunShoot.LGunShootAir.LGunShootEmpty.LGunShootAirEmpty.FireFlowerShoot.FireFlowerShootAir.ItemScrew.ItemScrewAir.DamageScrew.DamageScrewAir.ItemScopeStart.ItemScopeRapid.ItemScopeFire.ItemScopeEnd.ItemScopeAirStart.ItemScopeAirRapid.ItemScopeAirFire.ItemScopeAirEnd.ItemScopeStartEmpty.ItemScopeRapidEmpty.ItemScopeFireEmpty.ItemScopeEndEmpty.ItemScopeAirStartEmpty.ItemScopeAirRapidEmpty.ItemScopeAirFireEmpty.ItemScopeAirEndEmpty.LiftWait.LiftWalk1.LiftWalk2.LiftTurn.GuardOn.Guard.GuardOff.GuardSetOff.GuardReflect.DownBoundU.DownWaitU.DownDamageU.DownStandU.DownAttackU.DownFowardU.DownBackU.DownSpotU.DownBoundD.DownWaitD.DownDamageD.DownStandD.DownAttackD.DownFowardD.DownBackD.DownSpotD.Passive.PassiveStandF.PassiveStandB.PassiveWall.PassiveWallJump.PassiveCeil.ShieldBreakFly.ShieldBreakFall.ShieldBreakDownU.ShieldBreakDownD.ShieldBreakStandU.ShieldBreakStandD.FuraFura.Catch.CatchPull.CatchDash.CatchDashPull.CatchWait.CatchAttack.CatchCut.ThrowF.ThrowB.ThrowHi.ThrowLw.CapturePulledHi.CaptureWaitHi.CaptureDamageHi.CapturePulledLw.CaptureWaitLw.CaptureDamageLw.CaptureCut.CaptureJump.CaptureNeck.CaptureFoot.EscapeF.EscapeB.Escape.EscapeAir.ReboundStop.Rebound.ThrownF.ThrownB.ThrownHi.ThrownLw.ThrownLwWomen.Pass.Ottotto.OttottoWait.FlyReflectWall.FlyReflectCeil.StopWall.StopCeil.MissFoot.CliffCatch.CliffWait.CliffClimbSlow.CliffClimbQuick.CliffAttackSlow.CliffAttackQuick.CliffEscapeSlow.CliffEscapeQuick.CliffJumpSlow1.CliffJumpSlow2.CliffJumpQuick1.CliffJumpQuick2.AppealR.AppealL.ShoulderedWait.ShoulderedWalkSlow.ShoulderedWalkMiddle.ShoulderedWalkFast.ShoulderedTurn.ThrownFF.ThrownFB.ThrownFHi.ThrownFLw.CaptureCaptain.CaptureYoshi.YoshiEgg.CaptureKoopa.CaptureDamageKoopa.CaptureWaitKoopa.ThrownKoopaF.ThrownKoopaB.CaptureKoopaAir.CaptureDamageKoopaAir.CaptureWaitKoopaAir.ThrownKoopaAirF.ThrownKoopaAirB.CaptureKirby.CaptureWaitKirby.ThrownKirbyStar.ThrownCopyStar.ThrownKirby.BarrelWait.Bury.BuryWait.BuryJump.DamageSong.DamageSongWait.DamageSongRv.DamageBind.CaptureMewtwo.CaptureMewtwoAir.ThrownMewtwo.ThrownMewtwoAir.WarpStarJump.WarpStarFall.HammerWait.HammerWalk.HammerTurn.HammerKneeBend.HammerFall.HammerJump.HammerLanding.KinokoGiantStart.KinokoGiantStartAir.KinokoGiantEnd.KinokoGiantEndAir.KinokoSmallStart.KinokoSmallStartAir.KinokoSmallEnd.KinokoSmallEndAir.Entry.EntryStart.EntryEnd.DamageIce.DamageIceJump.CaptureMasterhand.CapturedamageMasterhand.CapturewaitMasterhand.ThrownMasterhand.CaptureKirbyYoshi.KirbyYoshiEgg.CaptureLeadead.CaptureLikelike.DownReflect.CaptureCrazyhand.CapturedamageCrazyhand.CapturewaitCrazyhand.ThrownCrazyhand.BarrelCannonWait".split("."), 
// src/lib/utils/viewer/characters/bowser.ts
g0 = {
	scale: .69,
	shieldOffset: [2.724, 9.003],
	shieldSize: 21.5625,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "Appeal"],
		["AppealR", "Appeal"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3Hi"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3Lw"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", "AttackS4Hi"],
		["AttackS4HiS", "AttackS4Hi"],
		["AttackS4Lw", "AttackS4Lw"],
		["AttackS4LwS", "AttackS4Lw"],
		["AttackS4S", "AttackS4"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait1"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait1"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[341, "SpecialNStart"],
		[342, "SpecialN"],
		[343, "SpecialNEnd"],
		[344, "SpecialAirNStart"],
		[345, "SpecialAirN"],
		[346, "SpecialAirNEnd"],
		[347, "SpecialSStart"],
		[348, "SpecialSHit"],
		[349, "SpecialSHit"],
		[350, "SpecialSHit"],
		[351, "SpecialSEndF"],
		[352, "SpecialSEndB"],
		[353, "SpecialAirSStart"],
		[354, "SpecialAirSHit"],
		[355, "SpecialAirSHit"],
		[356, "SpecialAirSHit"],
		[357, "SpecialAirSEndF"],
		[358, "SpecialAirSEndB"],
		[359, "SpecialHi"],
		[360, "SpecialAirHi"],
		[361, "SpecialLw"],
		[362, "SpecialAirLw"],
		[363, "SpecialLwLanding"]
	])
}, 
// src/lib/utils/viewer/characters/captainFalcon.ts
_0 = {
	scale: .97,
	shieldOffset: [.2, 10.447],
	shieldSize: .97 * 15,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "Appeal"],
		["AppealR", "Appeal"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3HiS"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3LwS"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", "AttackS4Hi"],
		["AttackS4HiS", "AttackS4Hi"],
		["AttackS4Lw", "AttackS4Lw"],
		["AttackS4LwS", "AttackS4Lw"],
		["AttackS4S", "AttackS4S"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["CliffWait", "CliffWait1"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait1"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait1"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[347, "SpecialN"],
		[348, "SpecialAirN"],
		[349, "SpecialSStart"],
		[350, "SpecialS"],
		[351, "SpecialAirSStart"],
		[352, "SpecialAirS"],
		[353, "SpecialHi"],
		[354, "SpecialAirHi"],
		[355, "SpecialHiCatch"],
		[356, "SpecialHiThrow"],
		[357, "SpecialLw"],
		[358, "SpecialLwEnd"],
		[359, "SpecialAirLw"],
		[360, "SpecialAirLwEnd"],
		[361, "SpecialAirLwEndAir"],
		[362, "SpecialLwEndAir"],
		[363, "SpecialHiThrow"]
	])
}, 
// src/lib/utils/viewer/characters/doctorMario.ts
ev = {
	scale: 1.1,
	shieldOffset: [2.724, 9.003],
	shieldSize: 1.1 * 10.75,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "Appeal"],
		["AppealR", "Appeal"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3Hi"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3Lw"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", "AttackS4Hi"],
		["AttackS4HiS", "AttackS4Hi"],
		["AttackS4Lw", "AttackS4Lw"],
		["AttackS4LwS", "AttackS4Lw"],
		["AttackS4S", "AttackS4S"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait1"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait1"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[341, "Appeal"],
		[343, "SpecialN"],
		[344, "SpecialAirN"],
		[345, "SpecialS"],
		[346, "SpecialSAir"],
		[347, "SpecialHi"],
		[348, "SpecialAirHi"],
		[349, "SpecialLw"],
		[350, "SpecialAirLw"]
	])
}, 
// src/lib/utils/viewer/characters/donkeyKong.ts
tv = {
	scale: 1,
	shieldOffset: [2.724, 9.003],
	shieldSize: 17.75,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "AppealL"],
		["AppealR", "AppealR"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3Hi"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3Lw"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", "AttackS4Hi"],
		["AttackS4HiS", "AttackS4Hi"],
		["AttackS4Lw", "AttackS4Lw"],
		["AttackS4LwS", "AttackS4Lw"],
		["AttackS4S", "AttackS4S"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[351, "ThrowFWait"],
		[352, "ThrowFWalkSlow"],
		[353, "ThrowFWalkMiddle"],
		[354, "ThrowFWalkFast"],
		[355, "ThrowFTurn"],
		[356, "ThrowFWait"],
		[357, "ThrowFWait"],
		[358, "ThrowFWait"],
		[359, "ThrowFWait"],
		[360, ""],
		[361, "ThrowFF"],
		[362, "ThrowFB"],
		[363, "ThrowFHi"],
		[364, "ThrowFLw"],
		[365, "ThrowFF"],
		[366, "ThrowFB"],
		[367, "ThrowFHi"],
		[368, "ThrowFLw"],
		[369, "SpecialNStart"],
		[370, "SpecialNLoop"],
		[371, "SpecialNCansel"],
		[372, "SpecialN"],
		[373, "SpecialN"],
		[374, "SpecialAirNStart"],
		[375, "SpecialAirNLoop"],
		[376, "SpecialAirNCancel"],
		[377, "SpecialAirN"],
		[378, "SpecialAirN"],
		[379, "SpecialS"],
		[380, "SpecialAirS"],
		[381, "SpecialHi"],
		[382, "SpecialAirHi"],
		[383, "SpecialLwStart"],
		[384, "SpecialLwLoop"],
		[385, "SpecialLwEnd"]
	])
}, 
// src/lib/utils/viewer/characters/falco.ts
nv = {
	scale: 1.1,
	shieldOffset: [2.724, 9.003],
	shieldSize: 1.1 * 12.5,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "Appeal"],
		["AppealR", "Appeal"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3HiS"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3LwS"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", ""],
		["AttackS4HiS", ""],
		["AttackS4Lw", ""],
		["AttackS4LwS", ""],
		["AttackS4S", "AttackS4"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait1"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait1"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[341, "SpecialNStart"],
		[342, "SpecialNLoop"],
		[343, "SpecialNEnd"],
		[344, "SpecialAirNStart"],
		[345, "SpecialAirNLoop"],
		[346, "SpecialAirNEnd"],
		[347, "SpecialSStart"],
		[348, "SpecialS"],
		[349, "SpecialSEnd"],
		[350, "SpecialAirSStart"],
		[351, "SpecialAirS"],
		[352, "SpecialAirSEnd"],
		[353, "SpecialHiHold"],
		[354, "SpecialHiHoldAir"],
		[355, "SpecialHi"],
		[356, "SpecialHi"],
		[357, "SpecialHiLanding"],
		[358, "SpecialHiFall"],
		[359, "SpecialHiBound"],
		[360, "SpecialLwStart"],
		[361, "SpecialLwLoop"],
		[362, "SpecialLwHit"],
		[363, "SpecialLwEnd"],
		[364, "SpecialLwLoop"],
		[365, "SpecialAirLwStart"],
		[366, "SpecialAirLwLoop"],
		[367, "SpecialAirLwHit"],
		[368, "SpecialAirLwEnd"],
		[369, "SpecialAirLwLoop"],
		[370, "AppealSStartR"],
		[371, "AppealSStartL"],
		[372, "AppealSR"],
		[373, "AppealSL"],
		[374, "AppealSEndR"],
		[375, "AppealSEndL"]
	])
}, 
// src/lib/utils/viewer/characters/fox.ts
rv = {
	scale: .96,
	shieldOffset: [2.724, 9.003],
	shieldSize: .96 * 14.375,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "Appeal"],
		["AppealR", "Appeal"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3HiS"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3LwS"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", ""],
		["AttackS4HiS", ""],
		["AttackS4Lw", ""],
		["AttackS4LwS", ""],
		["AttackS4S", "AttackS4"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait1"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait1"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[341, "SpecialNStart"],
		[342, "SpecialNLoop"],
		[343, "SpecialNEnd"],
		[344, "SpecialAirNStart"],
		[345, "SpecialAirNLoop"],
		[346, "SpecialAirNEnd"],
		[347, "SpecialSStart"],
		[348, "SpecialS"],
		[349, "SpecialSEnd"],
		[350, "SpecialAirSStart"],
		[351, "SpecialAirS"],
		[352, "SpecialAirSEnd"],
		[353, "SpecialHiHold"],
		[354, "SpecialHiHoldAir"],
		[355, "SpecialHi"],
		[356, "SpecialHi"],
		[357, "SpecialHiLanding"],
		[358, "SpecialHiFall"],
		[359, "SpecialHiBound"],
		[360, "SpecialLwStart"],
		[361, "SpecialLwLoop"],
		[362, "SpecialLwHit"],
		[363, "SpecialLwEnd"],
		[364, "SpecialLwLoop"],
		[365, "SpecialAirLwStart"],
		[366, "SpecialAirLwLoop"],
		[367, "SpecialAirLwHit"],
		[368, "SpecialAirLwEnd"],
		[369, "SpecialAirLwLoop"],
		[370, "Appeal"],
		[371, "Appeal"],
		[372, "Appeal"],
		[373, "Appeal"],
		[374, "Appeal"],
		[375, "Appeal"]
	])
}, 
// src/lib/utils/viewer/characters/ganondorf.ts
Z = {
	scale: 1.08,
	shieldOffset: [.2, 10.447],
	shieldSize: 1.08 * 15,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "AppealL"],
		["AppealR", "AppealR"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3Hi"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3Lw"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", "AttackS4Hi"],
		["AttackS4HiS", "AttackS4Hi"],
		["AttackS4Lw", "AttackS4Lw"],
		["AttackS4LwS", "AttackS4Lw"],
		["AttackS4S", "AttackS4S"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["CliffWait", "CliffWait1"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait1"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait1"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[341, ""],
		[342, ""],
		[343, ""],
		[344, ""],
		[345, ""],
		[346, ""],
		[347, "SpecialN"],
		[348, "SpecialAirN"],
		[349, "SpecialSStart"],
		[350, "SpecialS"],
		[351, "SpecialAirSStart"],
		[352, "SpecialAirS"],
		[353, "SpecialHi"],
		[354, "SpecialAirHi"],
		[355, "SpecialHiCatch"],
		[356, "SpecialHiThrow"],
		[357, "SpecialLw"],
		[358, "SpecialLwEnd"],
		[359, "SpecialAirLw"],
		[360, "SpecialAirLwEnd"],
		[361, "SpecialAirLwEndAir"],
		[362, "SpecialLwEndAir"],
		[363, "SpecialHiThrow"]
	])
}, 
// src/lib/utils/viewer/characters/iceClimbers.ts
iv = {
	scale: 1.15,
	shieldOffset: [2.724, 9.003],
	shieldSize: 1.15 * 10.75,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "Appeal"],
		["AppealR", "Appeal"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3HiS"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3LwS"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", "AttackS4Hi"],
		["AttackS4HiS", "AttackS4Hi"],
		["AttackS4Lw", "AttackS4Lw"],
		["AttackS4LwS", "AttackS4Lw"],
		["AttackS4S", "AttackS4"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[341, "SpecialN"],
		[342, "SpecialAirN"],
		[343, "SpecialS1"],
		[344, "SpecialS2"],
		[345, "SpecialAirS1"],
		[346, "SpecialAirS2"],
		[347, "SpecialHiStart"],
		[348, "SpecialHiThrow"],
		[349, ""],
		[350, "SpecialHiStart"],
		[351, "SpecialHiThrow"],
		[352, "SpecialAirHiStart"],
		[353, "SpecialAirHiThrow"],
		[354, "SpecialAirHiThrow2"],
		[355, "SpecialAirHiStart"],
		[356, "SpecialAirHiThrow"],
		[357, "SpecialLw"],
		[358, "SpecialAirLw"],
		[359, "NanaSpecialS2"],
		[360, "NanaSpecialAirS2"],
		[361, "NanaSpecialHiStart"],
		[362, "NanaSpecialAirHiThrow"],
		[363, ""],
		[364, ""],
		[365, "NanaSpecialHiThrow"]
	])
}, 
// src/lib/utils/viewer/characters/jigglypuff.ts
av = {
	scale: .94,
	shieldOffset: [0, 4.828],
	shieldSize: .94 * 13.125,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "AppealL"],
		["AppealR", "AppealR"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3Hi"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3Lw"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", ""],
		["AttackS4HiS", ""],
		["AttackS4Lw", ""],
		["AttackS4LwS", ""],
		["AttackS4S", "AttackS4"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SquatWait", "SquatWait1"],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait"],
		["YoshiEgg", ""]
	]),
	specialsMap: /* @__PURE__ */ new Map([
		[341, "JumpAerialF1"],
		[342, "JumpAerialF2"],
		[343, "JumpAerialF3"],
		[344, "JumpAerialF4"],
		[345, "JumpAerialF5"],
		[346, "SpecialNStartR"],
		[347, "SpecialNStartL"],
		[348, "SpecialN"],
		[349, "SpecialN"],
		[350, "SpecialN"],
		[351, "SpecialN"],
		[352, "SpecialNEndR"],
		[353, "SpecialNEndL"],
		[354, "SpecialAirNStartR"],
		[355, "SpecialAirNStartL"],
		[356, "SpecialN"],
		[357, "SpecialN"],
		[358, "SpecialN"],
		[359, "SpecialN"],
		[360, "SpecialAirNEndR"],
		[361, "SpecialAirNEndL"],
		[362, "DamageFall"],
		[363, "SpecialS"],
		[364, "SpecialAirS"],
		[365, "SpecialHiL"],
		[366, "SpecialAirHiL"],
		[367, "SpecialHiR"],
		[368, "SpecialAirHiR"],
		[369, "SpecialLwL"],
		[370, "SpecialAirLwL"],
		[371, "SpecialLwR"],
		[372, "SpecialAirLwR"]
	])
}, 
// src/lib/utils/viewer/characters/kirby.ts
ov = "SpecialNStart SpecialNLoop SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd", sv = "SpecialN SpecialAirN", cv = "SpecialNStart SpecialNLoop SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd SpecialAirNEnd", lv = [
	["Mr", sv],
	["Lk", ov],
	["Ss", "SpecialNStart SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialAirN"],
	["Ys", "SpecialN1 SpecialN2 SpecialN2 SpecialN2 SpecialN2 SpecialAirN1 SpecialAirN2 SpecialAirN2 SpecialAirN2 SpecialAirN2"],
	["Fx", ov],
	["Pk", sv],
	["Lg", sv],
	["Ca", sv],
	["Ns", "SpecialNStart SpecialNHold SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNHold SpecialAirNEnd SpecialAirNEnd"],
	["Kp", "SpecialNStart SpecialN SpecialNEnd SpecialAirNStart SpecialAirN SpecialAirNEnd"],
	["Pe", "SpecialLw SpecialLwHit SpecialAirLw SpecialAirLwHit"],
	["Pp", sv],
	["Dk", "SpecialNStart SpecialNLoop SpecialNCansel SpecialN SpecialN SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirN SpecialAirN"],
	["Zd", sv],
	["Sk", "SpecialNStart SpecialNLoop SpecialNCancel SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirNEnd"],
	["", "- - - - - - - - - - - - - - - - -"],
	["Ms", cv],
	["Ss", "SpecialNStart SpecialNHold SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialNHold SpecialNHold SpecialNCancel SpecialAirN"],
	["Gw", sv],
	["Mr", sv],
	["Lk", ov],
	["Fc", ov],
	["Pk", sv],
	["Gn", sv],
	["Ms", cv]
].flatMap(([e, t]) => t.split(" ").map((t) => e + t)).map((e, t) => [399 + t, e]), uv = {
	scale: .92,
	shieldOffset: [0, 4.828],
	shieldSize: 13.524,
	animationMap: /* @__PURE__ */ new Map([
		["AppealL", "AppealL"],
		["AppealR", "AppealR"],
		["AttackS3Hi", "AttackS3Hi"],
		["AttackS3HiS", "AttackS3Hi"],
		["AttackS3Lw", "AttackS3Lw"],
		["AttackS3LwS", "AttackS3Lw"],
		["AttackS3S", "AttackS3S"],
		["AttackS4Hi", "AttackS4Hi"],
		["AttackS4HiS", "AttackS4Hi"],
		["AttackS4Lw", "AttackS4Lw"],
		["AttackS4LwS", "AttackS4Lw"],
		["AttackS4S", "AttackS4S"],
		["BarrelWait", ""],
		["Bury", ""],
		["BuryJump", ""],
		["BuryWait", ""],
		["CaptureCaptain", ""],
		["CaptureDamageKoopa", ""],
		["CaptureDamageKoopaAir", ""],
		["CaptureKirby", ""],
		["CaptureKirbyYoshi", ""],
		["CaptureKoopa", ""],
		["CaptureKoopaAir", ""],
		["CaptureMewtwo", ""],
		["CaptureMewtwoAir", ""],
		["CaptureWaitKirby", ""],
		["CaptureWaitKoopa", ""],
		["CaptureWaitKoopaAir", ""],
		["CaptureYoshi", ""],
		["CatchDashPull", "CatchWait"],
		["CatchPull", "CatchWait"],
		["DamageBind", ""],
		["DamageIce", ""],
		["DamageIceJump", "Fall"],
		["DamageSong", "FuraSleepStart"],
		["DamageSongRv", "FuraSleepEnd"],
		["DamageSongWait", "FuraSleepLoop"],
		["DeadDown", ""],
		["DeadLeft", ""],
		["DeadRight", ""],
		["DeadUpFallHitCamera", ""],
		["DeadUpFallHitCameraIce", ""],
		["DeadUpFallIce", ""],
		["DeadUpStar", ""],
		["DeadUpStarIce", ""],
		["DownReflect", ""],
		["EntryEnd", "Entry"],
		["EntryStart", "Entry"],
		["Escape", "EscapeN"],
		["FlyReflectCeil", ""],
		["FlyReflectWall", "WallDamage"],
		["Guard", "Guard"],
		["GuardOff", "GuardOff"],
		["GuardOn", "GuardOn"],
		["GuardReflect", "Guard"],
		["GuardSetOff", "GuardDamage"],
		["ItemParasolDamageFall", ""],
		["ItemParasolFall", ""],
		["ItemParasolFallSpecial", ""],
		["ItemParasolOpen", ""],
		["KirbyYoshiEgg", ""],
		["KneeBend", "Landing"],
		["LandingFallSpecial", "Landing"],
		["LiftTurn", ""],
		["LiftWait", ""],
		["LiftWalk1", ""],
		["LiftWalk2", ""],
		["LightThrowAirB4", "LightThrowAirB"],
		["LightThrowAirF4", "LightThrowAirF"],
		["LightThrowAirHi4", "LightThrowAirHi"],
		["LightThrowAirLw4", "LightThrowAirLw"],
		["LightThrowB4", "LightThrowB"],
		["LightThrowF4", "LightThrowF"],
		["LightThrowHi4", "LightThrowHi"],
		["LightThrowLw4", "LightThrowLw"],
		["Rebirth", "Entry"],
		["RebirthWait", "Wait1"],
		["ReboundStop", "Rebound"],
		["RunDirect", ""],
		["ShieldBreakDownD", "DownBoundD"],
		["ShieldBreakDownU", "DownBoundU"],
		["ShieldBreakFall", "DamageFall"],
		["ShieldBreakFly", ""],
		["ShieldBreakStandD", "DownStandD"],
		["ShieldBreakStandU", "DownStandU"],
		["ShoulderedTurn", ""],
		["ShoulderedWait", ""],
		["ShoulderedWalkFast", ""],
		["ShoulderedWalkMiddle", ""],
		["ShoulderedWalkSlow", ""],
		["SquatWait", "SquatWait1"],
		["SwordSwing1", "Swing1"],
		["SwordSwing3", "Swing3"],
		["SwordSwing4", "Swing4"],
		["SwordSwingDash", "SwingDash"],
		["ThrownB", ""],
		["ThrownCopyStar", ""],
		["ThrownF", ""],
		["ThrownFB", ""],
		["ThrownFF", ""],
		["ThrownFHi", ""],
		["ThrownFLw", ""],
		["ThrownHi", ""],
		["ThrownKirby", ""],
		["ThrownKirbyStar", ""],
		["ThrownKoopaAirB", ""],
		["ThrownKoopaAirF", ""],
		["ThrownKoopaB", ""],
		["ThrownKoopaF", ""],
		["ThrownLw", ""],
		["ThrownLwWomen", ""],
		["ThrownMewtwo", ""],
		["ThrownMewtwoAir", ""],
		["Wait", "Wait1"],
		["YoshiEgg", ""]
	]),
	specialsMap: new Map([
		[341, "JumpAerialF1"],
		[342, "JumpAerialF2"],
		[343, "JumpAerialF3"],
		[344, "JumpAerialF4"],
		[345, "JumpAerialF5"],
		[346, "JumpAerialF1Met"],
		[347, "JumpAerialF2Met"],
		[348, "JumpAerialF3Met"],
		[349, "JumpAerialF4Met"],
		[350, "JumpAerialF5Met"],
		[351, "AttackDash"],
		[352, "AttackDash"],
		[353, "SpecialN"],
		[354, "SpecialNLoop"],
		[355, "SpecialNEnd"],
		[356, "Eat"],
		[357, ""],
		[358, "EatWait"],
		[359, "EatWait"],
		[360, "EatWalkSlow"],
		[361, "EatWalkMiddle"],
		[362, "EatWalkFast"],
		[363, "EatTurn"],
		[364, "EatLanding"],
		[365, "EatJump1"],
		[366, "EatLanding"],
		[367, "SpecialNDrink"],
		[368, ""],
		[369, "SpecialNSpit"],
		[370, ""],
		[371, "SpecialN"],
		[372, "SpecialNLoop"],
		[373, "SpecialNEnd"],
		[374, "Eat"],
		[375, ""],
		[376, "EatWait"],
		[377, "EatWait"],
		[378, "SpecialNDrink"],
		[379, ""],
		[380, "SpecialNSpit"],
		[381, ""],
		[382, "EatTurn"],
		[383, "SpecialS"],
		[384, "SpecialAirS"],
		[385, "SpecialHi1"],
		[386, "SpecialHi2"],
		[387, "SpecialHi3"],
		[388, "SpecialHi4"],
		[389, "SpecialAirHi1"],
		[390, "SpecialAirHi2"],
		[391, "SpecialAirHi3"],
		[392, "SpecialAirHi4"],
		[393, "SpecialLw1"],
		[394, "SpecialLw1"],
		[395, "SpecialLw2"],
		[396, "SpecialAirLw1"],
		[397, "SpecialAirLw1"],
		[398, "SpecialAirLw2"],
		...lv
	])
}, 
// src/lib/utils/viewer/characters/index.ts
dv = [
	{
		scale: 1.1,
		shieldOffset: [2.724, 9.003],
		shieldSize: 1.1 * 10.75,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "Appeal"],
			["AppealR", "Appeal"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4Hi"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4Lw"],
			["AttackS4S", "AttackS4S"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[343, "SpecialN"],
			[344, "SpecialAirN"],
			[345, "SpecialS"],
			[346, "SpecialSAir"],
			[347, "SpecialHi"],
			[348, "SpecialAirHi"],
			[349, "SpecialLw"],
			[350, "SpecialAirLw"]
		])
	},
	rv,
	_0,
	tv,
	uv,
	g0,
	{
		scale: 1.22,
		shieldOffset: [2.724, 9.003],
		shieldSize: 14.1825,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4Hi"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4Lw"],
			["AttackS4S", "AttackS41"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "AttackS42"],
			[342, ""],
			[343, ""],
			[344, "SpecialNStart"],
			[345, "SpecialNLoop"],
			[346, "SpecialNEnd"],
			[347, "SpecialAirNStart"],
			[348, "SpecialAirNLoop"],
			[349, "SpecialAirNEnd"],
			[350, "SpecialS1"],
			[351, "SpecialS2"],
			[352, "SpecialS1"],
			[353, "SpecialAirS1"],
			[354, "SpecialAirS2"],
			[355, "SpecialAirS1"],
			[356, "SpecialHi"],
			[357, "SpecialAirHi"],
			[358, "SpecialLw"],
			[359, "SpecialAirLw"],
			[360, "AirCatch"],
			[361, "AirCatchHit"]
		])
	},
	{
		scale: 1.4,
		shieldOffset: [.541, 6.969],
		shieldSize: 16.275,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "Appeal"],
			["AppealR", "Appeal"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS3"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "GuardOn"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialNStart"],
			[342, "SpecialNLoop"],
			[343, "SpecialNCansel"],
			[344, "SpecialNEnd"],
			[345, "SpecialAirNStart"],
			[346, "SpecialAirNLoop"],
			[347, "SpecialAirNCansel"],
			[348, "SpecialAirNEnd"],
			[349, "SpecialSStart"],
			[350, "SpecialS"],
			[351, "SpecialSEnd"],
			[352, "SpecialAirSStart"],
			[353, "SpecialAirS"],
			[354, "SpecialAirSEnd"],
			[355, "SpecialHiStart"],
			[356, "Unsupported"],
			[357, "SpecialHi"],
			[358, "SpecialAirHiStart"],
			[359, "Unsupported"],
			[360, "SpecialAirHi"],
			[361, "SpecialLw"],
			[362, "SpecialLw2"],
			[363, "SpecialAirLw"],
			[364, "SpecialAirLw2"]
		])
	},
	{
		scale: 1,
		shieldOffset: [2.724, 9.003],
		shieldSize: 13.75,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4Hi"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4Lw"],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SquatWait", "SquatWait1"],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "AttackS4"],
			[342, "AttackHi4"],
			[343, "AttackHi4"],
			[344, "AttackHi4"],
			[345, "AttackLw4"],
			[346, "AttackLw4"],
			[347, "AttackLw4"],
			[348, "SpecialNStart"],
			[349, "SpecialNHold"],
			[350, "SpecialNEnd"],
			[351, "SpecialNEnd"],
			[352, "SpecialAirNStart"],
			[353, "SpecialAirNHold"],
			[354, "SpecialAirNEnd"],
			[355, "SpecialAirNEnd"],
			[356, "SpecialS"],
			[357, "SpecialAirS"],
			[358, "SpecialHiStart"],
			[359, "SpecialHiHold"],
			[360, "SpecialHiEnd"],
			[361, "SpecialHi"],
			[362, "SpecialAirHiStart"],
			[363, "SpecialAirHiHold"],
			[364, "SpecialAirHiEnd"],
			[365, "SpecialHi"],
			[366, "SpecialHi"],
			[367, "SpecialLwStart"],
			[368, "SpecialLwHold"],
			[369, "SpecialLwHit"],
			[370, "SpecialLwEnd"],
			[371, ""],
			[372, "SpecialAirLwStart"],
			[373, "SpecialAirLwHold"],
			[374, "SpecialAirLwHit"],
			[375, "SpecialAirLwEnd"],
			[376, ""]
		])
	},
	{
		scale: 1.15,
		shieldOffset: [5 / 4.5, 34 / 4.5],
		shieldSize: 1.15 * 11.875,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS3"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "Fuwafuwa"],
			[342, "FallF"],
			[343, "FallB"],
			[344, "AttackAirN"],
			[345, "AttackAirF"],
			[346, "AttackAirB"],
			[347, "AttackAirHi"],
			[348, "AttackAirLw"],
			[349, "AttackS4"],
			[350, "AttackS4"],
			[351, "AttackS4"],
			[352, "SpecialN"],
			[353, "SpecialN"],
			[354, "SpecialSStart"],
			[355, "SpecialSEnd"],
			[356, "SpecialSJump"],
			[357, "SpecialAirSStart"],
			[358, "SpecialAirSEnd"],
			[359, "SpecialSJump"],
			[360, "SpecialSJump"],
			[361, "SpecialHiStart"],
			[362, "SpecialHiEnd"],
			[363, "SpecialAirHiStart"],
			[364, "SpecialAirHiEnd"],
			[365, "SpecialLw"],
			[366, "SpecialLwHit"],
			[367, "SpecialAirLw"],
			[368, "SpecialAirLwHit"],
			[369, "ItemParasolOpen"],
			[370, "ItemParasolFall"]
		])
	},
	iv,
	iv,
	{
		scale: .9,
		shieldOffset: [2.724, 9.003],
		shieldSize: 10.8,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialN"],
			[342, "SpecialN"],
			[343, "SpecialSStart"],
			[344, "SpecialSHold"],
			[345, "UNSUPPORTED"],
			[346, "SpecialSEnd"],
			[347, "SpecialS"],
			[348, "SpecialAirSStart"],
			[349, "SpecialAirSHold"],
			[350, "SpecialS"],
			[351, "SpecialAirSEnd"],
			[352, "SpecialS"],
			[353, "SpecialHiStart"],
			[354, "SpecialHiStart"],
			[355, "SpecialHiEnd"],
			[356, "SpecialAirHiStart"],
			[357, "SpecialAirHiStart"],
			[358, "SpecialAirHiEnd"],
			[359, "SpecialLwStart"],
			[360, "SpecialLwLoop"],
			[361, "SpecialLwEnd"],
			[362, "SpecialLwEnd"],
			[363, "SpecialAirLwStart"],
			[364, "SpecialAirLwLoop"],
			[365, "SpecialAirLwEnd"],
			[366, "SpecialAirLwEnd"]
		])
	},
	{
		scale: .88,
		shieldOffset: [2.724, 9.003],
		shieldSize: 14.3,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4HiS"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4LwS"],
			["AttackS4S", "AttackS4S"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialLw"],
			[342, "SpecialAirLw"],
			[343, "SpecialNStart"],
			[344, "SpecialNHold"],
			[345, "SpecialNCancel"],
			[346, "SpecialN"],
			[347, "SpecialAirNStart"],
			[348, "SpecialAirN"],
			[349, "SpecialS"],
			[350, "SpecialS"],
			[351, "SpecialAirS"],
			[352, "SpecialAirS"],
			[353, "SpecialHi"],
			[354, "SpecialAirHi"],
			[355, "SpecialLw"],
			[356, "SpecialAirLw"],
			[357, "AirCatch"],
			[358, "AirCatchHit"]
		])
	},
	{
		scale: 1.05,
		shieldOffset: [2.724, 9.003],
		shieldSize: 1.05 * 6,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4Hi"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4Lw"],
			["AttackS4S", "AttackS4S"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "Guard"],
			[342, "Guard"],
			[343, "GuardOff"],
			[344, "GuardDamage"],
			[345, "GuardOn"],
			[346, "SpecialN1"],
			[347, "SpecialN2"],
			[348, ""],
			[349, "SpecialN2"],
			[350, ""],
			[351, "SpecialAirN1"],
			[352, "SpecialAirN2"],
			[353, ""],
			[354, "SpecialAirN2"],
			[355, ""],
			[356, "SpecialSStart"],
			[357, "SpecialSLoop"],
			[358, "SpecialSLoop"],
			[359, "SpecialSEnd"],
			[360, "SpecialAirSStart"],
			[361, "SpecialSLoop"],
			[362, "SpecialSLoop"],
			[363, "SpecialAirSEnd"],
			[364, "SpecialHi"],
			[365, "SpecialAirHi"],
			[366, "SpecialLw"],
			[367, "SpecialLwLanding"],
			[368, "SpecialAirLw"]
		])
	},
	av,
	{
		scale: 1,
		shieldOffset: [2.724, 9.003],
		shieldSize: 16.25,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "Appeal"],
			["AppealR", "Appeal"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4Hi"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4Lw"],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialNStart"],
			[342, "SpecialNLoop"],
			[343, "SpecialNLoop"],
			[344, "SpecialNCancel"],
			[345, "SpecialNEnd"],
			[346, "SpecialAirNStart"],
			[347, "SpecialAirNLoop"],
			[348, "SpecialAirNLoop"],
			[349, "SpecialAirNCancel"],
			[350, "SpecialAirNEnd"],
			[351, "SpecialS"],
			[352, "SpecialAirS"],
			[353, "SpecialHiStart"],
			[354, "SpecialHiLost"],
			[355, "SpecialHi"],
			[356, "SpecialAirHiStart"],
			[357, "SpecialHiLost"],
			[358, "SpecialAirHi"],
			[359, "SpecialLw"],
			[360, "SpecialAirLw"]
		])
	},
	{
		scale: 1.25,
		shieldOffset: [2.724, 9.003],
		shieldSize: 13.4375,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "Appeal"],
			["AppealR", "Appeal"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4Hi"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4Lw"],
			["AttackS4S", "AttackS4S"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialN"],
			[342, "SpecialAirN"],
			[343, "SpecialSStart"],
			[344, "SpecialSHold"],
			[345, "SpecialSHold"],
			[346, "SpecialSEnd"],
			[347, "SpecialS"],
			[348, "SpecialS"],
			[349, "SpecialAirSStart"],
			[350, "SpecialAirSHold"],
			[351, "SpecialS"],
			[352, "SpecialAirSEnd"],
			[353, "SpecialS"],
			[354, "SpecialS"],
			[355, "SpecialHi"],
			[356, "SpecialAirHi"],
			[357, "SpecialLw"],
			[358, "SpecialAirLw"]
		])
	},
	{
		scale: 1.15,
		shieldOffset: [.893, 7.257],
		shieldSize: 13.5125,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "Appeal"],
			["AppealR", "Appeal"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS31"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialNStart"],
			[342, "SpecialNLoop"],
			[343, "SpecialNEnd"],
			[344, "SpecialNEnd"],
			[345, "SpecialAirNStart"],
			[346, "SpecialAirNLoop"],
			[347, "SpecialAirNEnd"],
			[348, "SpecialAirNEnd"],
			[349, "SpecialS1"],
			[350, "SpecialS2Hi"],
			[351, "SpecialS2Lw"],
			[352, "SpecialS3Hi"],
			[353, "SpecialS3S"],
			[354, "SpecialS3Lw"],
			[355, "SpecialS4Hi"],
			[356, "SpecialS4S"],
			[357, "SpecialS4Lw"],
			[358, "SpecialAirS1"],
			[359, "SpecialAirS2Hi"],
			[360, "SpecialAirS2Lw"],
			[361, "SpecialAirS3Hi"],
			[362, "SpecialAirS3S"],
			[363, "SpecialAirS3Lw"],
			[364, "SpecialAirS4Hi"],
			[365, "SpecialAirS4S"],
			[366, "SpecialAirS4Lw"],
			[367, "SpecialHi"],
			[368, "SpecialAirHi"],
			[369, "SpecialLw"],
			[370, "SpecialLwHit"],
			[371, "SpecialAirLw"],
			[372, "SpecialAirLwHit"]
		])
	},
	{
		scale: 1.26,
		shieldOffset: [.541, 6.969],
		shieldSize: 14.9625,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4S"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialN"],
			[342, "SpecialAirN"],
			[343, "SpecialSStart"],
			[344, "SpecialSLoop"],
			[345, "SpecialSEnd"],
			[346, "SpecialAirSStart"],
			[347, "SpecialAirSLoop"],
			[348, "SpecialAirSEnd"],
			[349, "SpecialHiStart"],
			[350, "Unsupported"],
			[351, "SpecialHi"],
			[352, "SpecialAirHiStart"],
			[353, "Unsupported"],
			[354, "SpecialAirHi"],
			[355, "SpecialLw"],
			[356, "SpecialLw2"],
			[357, "SpecialAirLw"],
			[358, "SpecialAirLw2"]
		])
	},
	{
		scale: .96,
		shieldOffset: [2.724, 9.003],
		shieldSize: 11.16,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3"],
			["AttackS4Hi", "AttackS4Hi"],
			["AttackS4HiS", "AttackS4Hi"],
			["AttackS4Lw", "AttackS4Lw"],
			["AttackS4LwS", "AttackS4Lw"],
			["AttackS4S", "AttackS41"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "AttackS42"],
			[342, "AppealR"],
			[343, "AppealL"],
			[344, "SpecialNStart"],
			[345, "SpecialNLoop"],
			[346, "SpecialNEnd"],
			[347, "SpecialAirNStart"],
			[348, "SpecialAirNLoop"],
			[349, "SpecialAirNEnd"],
			[350, "SpecialS1"],
			[351, "SpecialS2"],
			[352, "SpecialS1"],
			[353, "SpecialAirS1"],
			[354, "SpecialAirS2"],
			[355, "SpecialAirS1"],
			[356, "SpecialHi"],
			[357, "SpecialAirHi"],
			[358, "SpecialLw"],
			[359, "SpecialAirLw"],
			[360, "AirCatch"],
			[361, "AirCatchHit"]
		])
	},
	ev,
	nv,
	{
		scale: .5,
		shieldOffset: [2.724, 9.003],
		shieldSize: 12.15,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "AppealL"],
			["AppealR", "AppealR"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3S"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialN"],
			[342, "SpecialN"],
			[343, "SpecialSStart"],
			[344, "SpecialSHold"],
			[345, "UNSUPPORTED"],
			[346, "SpecialSEnd"],
			[347, "SpecialS"],
			[348, "SpecialAirSStart"],
			[349, "SpecialAirSHold"],
			[350, "SpecialS"],
			[351, "SpecialAirSEnd"],
			[352, "SpecialS"],
			[353, "SpecialHiStart"],
			[354, "SpecialHiStart"],
			[355, "SpecialHiEnd"],
			[356, "SpecialAirHiStart"],
			[357, "SpecialAirHiStart"],
			[358, "SpecialAirHiEnd"],
			[359, "SpecialLwStart"],
			[360, "SpecialLwLoop"],
			[361, "SpecialLwEnd"],
			[362, "SpecialLwEnd"],
			[363, "SpecialAirLwStart"],
			[364, "SpecialAirLwLoop"],
			[365, "SpecialAirLwEnd"],
			[366, "SpecialAirLwEnd"]
		])
	},
	{
		scale: 1.02,
		shieldOffset: [0, 4.828],
		shieldSize: 10.965,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "Appeal"],
			["AppealR", "Appeal"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3Hi"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3Lw"],
			["AttackS3S", "AttackS3"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "Attack11"],
			[342, "Attack11"],
			[343, "Attack100Start"],
			[344, "Attack100End"],
			[345, "AttackLw3"],
			[346, "AttackS4"],
			[347, "AttackAirN"],
			[348, "AttackAirB"],
			[349, "AttackAirHi"],
			[350, "LandingAirN"],
			[351, "LandingAirB"],
			[352, "LandingAirHi"],
			[353, "SpecialN"],
			[354, "SpecialAirN"],
			[355, "SpecialS"],
			[356, "SpecialS"],
			[357, "SpecialS"],
			[358, "SpecialS"],
			[359, "SpecialS"],
			[360, "SpecialS"],
			[361, "SpecialS"],
			[362, "SpecialS"],
			[363, "SpecialS"],
			[364, "SpecialAirS"],
			[365, "SpecialAirS"],
			[366, "SpecialAirS"],
			[367, "SpecialAirS"],
			[368, "SpecialAirS"],
			[369, "SpecialAirS"],
			[370, "SpecialAirS"],
			[371, "SpecialAirS"],
			[372, "SpecialAirS"],
			[373, "SpecialHi"],
			[374, "SpecialAirHi"],
			[375, "SpecialLw"],
			[376, "SpecialLwCatch"],
			[377, "SpecialLwShoot"],
			[378, "SpecialAirLw"],
			[379, "SpecialAirLwCatch"],
			[380, "SpecialAirLwShoot"]
		])
	},
	Z,
	{
		scale: 1.08,
		shieldOffset: [.893, 7.257],
		shieldSize: 1.08 * 11.75,
		animationMap: /* @__PURE__ */ new Map([
			["AppealL", "Appeal"],
			["AppealR", "Appeal"],
			["AttackS3Hi", "AttackS3Hi"],
			["AttackS3HiS", "AttackS3HiS"],
			["AttackS3Lw", "AttackS3Lw"],
			["AttackS3LwS", "AttackS3LwS"],
			["AttackS3S", "AttackS31"],
			["AttackS4Hi", ""],
			["AttackS4HiS", ""],
			["AttackS4Lw", ""],
			["AttackS4LwS", ""],
			["AttackS4S", "AttackS4"],
			["BarrelWait", ""],
			["Bury", ""],
			["BuryJump", ""],
			["BuryWait", ""],
			["CaptureCaptain", ""],
			["CaptureDamageKoopa", ""],
			["CaptureDamageKoopaAir", ""],
			["CaptureKirby", ""],
			["CaptureKirbyYoshi", ""],
			["CaptureKoopa", ""],
			["CaptureKoopaAir", ""],
			["CaptureMewtwo", ""],
			["CaptureMewtwoAir", ""],
			["CaptureWaitKirby", ""],
			["CaptureWaitKoopa", ""],
			["CaptureWaitKoopaAir", ""],
			["CaptureYoshi", ""],
			["CatchDashPull", "CatchWait"],
			["CatchPull", "CatchWait"],
			["DamageBind", ""],
			["DamageIce", ""],
			["DamageIceJump", "Fall"],
			["DamageSong", "FuraSleepStart"],
			["DamageSongRv", "FuraSleepEnd"],
			["DamageSongWait", "FuraSleepLoop"],
			["DeadDown", ""],
			["DeadLeft", ""],
			["DeadRight", ""],
			["DeadUpFallHitCamera", ""],
			["DeadUpFallHitCameraIce", ""],
			["DeadUpFallIce", ""],
			["DeadUpStar", ""],
			["DeadUpStarIce", ""],
			["DownReflect", ""],
			["EntryEnd", "Entry"],
			["EntryStart", "Entry"],
			["Escape", "EscapeN"],
			["FlyReflectCeil", ""],
			["FlyReflectWall", "WallDamage"],
			["Guard", "Guard"],
			["GuardOff", "GuardOff"],
			["GuardOn", "GuardOn"],
			["GuardReflect", "Guard"],
			["GuardSetOff", "GuardDamage"],
			["ItemParasolDamageFall", ""],
			["ItemParasolFall", ""],
			["ItemParasolFallSpecial", ""],
			["ItemParasolOpen", ""],
			["KirbyYoshiEgg", ""],
			["KneeBend", "Landing"],
			["LandingFallSpecial", "Landing"],
			["LiftTurn", ""],
			["LiftWait", ""],
			["LiftWalk1", ""],
			["LiftWalk2", ""],
			["LightThrowAirB4", "LightThrowAirB"],
			["LightThrowAirF4", "LightThrowAirF"],
			["LightThrowAirHi4", "LightThrowAirHi"],
			["LightThrowAirLw4", "LightThrowAirLw"],
			["LightThrowB4", "LightThrowB"],
			["LightThrowF4", "LightThrowF"],
			["LightThrowHi4", "LightThrowHi"],
			["LightThrowLw4", "LightThrowLw"],
			["Rebirth", "Entry"],
			["RebirthWait", "Wait1"],
			["ReboundStop", "Rebound"],
			["RunDirect", ""],
			["ShieldBreakDownD", "DownBoundD"],
			["ShieldBreakDownU", "DownBoundU"],
			["ShieldBreakFall", "DamageFall"],
			["ShieldBreakFly", ""],
			["ShieldBreakStandD", "DownStandD"],
			["ShieldBreakStandU", "DownStandU"],
			["ShoulderedTurn", ""],
			["ShoulderedWait", ""],
			["ShoulderedWalkFast", ""],
			["ShoulderedWalkMiddle", ""],
			["ShoulderedWalkSlow", ""],
			["SwordSwing1", "Swing1"],
			["SwordSwing3", "Swing3"],
			["SwordSwing4", "Swing4"],
			["SwordSwingDash", "SwingDash"],
			["ThrownB", ""],
			["ThrownCopyStar", ""],
			["ThrownF", ""],
			["ThrownFB", ""],
			["ThrownFF", ""],
			["ThrownFHi", ""],
			["ThrownFLw", ""],
			["ThrownHi", ""],
			["ThrownKirby", ""],
			["ThrownKirbyStar", ""],
			["ThrownKoopaAirB", ""],
			["ThrownKoopaAirF", ""],
			["ThrownKoopaB", ""],
			["ThrownKoopaF", ""],
			["ThrownLw", ""],
			["ThrownLwWomen", ""],
			["ThrownMewtwo", ""],
			["ThrownMewtwoAir", ""],
			["Wait", "Wait1"],
			["YoshiEgg", ""]
		]),
		specialsMap: /* @__PURE__ */ new Map([
			[341, "SpecialNStart"],
			[342, "SpecialNLoop"],
			[343, "SpecialNEnd"],
			[344, "SpecialNEnd"],
			[345, "SpecialAirNStart"],
			[346, "SpecialAirNLoop"],
			[347, "SpecialAirNEnd"],
			[348, "SpecialAirNEnd"],
			[349, "SpecialS1"],
			[350, "SpecialS2Hi"],
			[351, "SpecialS2Lw"],
			[352, "SpecialS3Hi"],
			[353, "SpecialS3S"],
			[354, "SpecialS3Lw"],
			[355, "SpecialS4Hi"],
			[356, "SpecialS4S"],
			[357, "SpecialS4Lw"],
			[358, "SpecialAirS1"],
			[359, "SpecialAirS2Hi"],
			[360, "SpecialAirS2Lw"],
			[361, "SpecialAirS3Hi"],
			[362, "SpecialAirS3S"],
			[363, "SpecialAirS3Lw"],
			[364, "SpecialAirS4Hi"],
			[365, "SpecialAirS4S"],
			[366, "SpecialAirS4Lw"],
			[367, "SpecialHi"],
			[368, "SpecialAirHi"],
			[369, "SpecialLw"],
			[370, "SpecialLwHit"],
			[371, "SpecialAirLw"],
			[372, "SpecialAirLwHit"]
		])
	}
], 
// src/lib/utils/viewer/itemArt.ts
fv = ["#f97316", "#fde047"], pv = ["#16a34a", "#bbf7d0"], mv = ["#6d28d9", "#c4b5fd"], hv = "#facc15", gv = "#bae6fd", _v = "#ffffff", ey = "#cbd5e1", ty = "#a16207", ny = (e, t, n = t / 4) => e.left == null || e.left > t ? n : t - e.left, ry = (e) => {
	let t = Math.cos(e.dir * Math.PI / 180) < -.001;
	return {
		flip: t,
		turn: t ? 180 - e.dir : e.dir
	};
}, iy = (e, t) => ({
	flip: !1,
	turn: -(e.frame * t + e.id * 40) * (Math.cos(e.dir * Math.PI / 180) < 0 ? -1 : 1)
}), ay = (e, t, n, r = 0) => e.owner ? {
	x: e.owner.x + e.owner.facing * t,
	y: e.owner.y + n,
	flip: e.owner.facing < 0,
	turn: r
} : {
	x: e.x,
	y: e.y,
	flip: e.facing < 0,
	turn: r
}, oy = (e, t, n, r = 0, i = 0) => ({
	...ay(e, t, n, r),
	...e.owner?.hands?.[i] ?? e.owner?.hands?.[0]
}), sy = (e, t, n) => {
	let r = e.owner?.hands?.[t], i = e.owner?.hands?.[n];
	return r && i ? {
		far: Math.hypot(i.x - r.x, i.y - r.y),
		turn: Math.atan2(i.y - r.y, (i.x - r.x) * e.owner.facing) * 180 / Math.PI
	} : null;
}, cy = (e, t, n, r) => oy(e, t, n, sy(e, 0, 2)?.turn ?? r), Q = (e, t, n = 0) => {
	let r = Math.cos(e.turn * Math.PI / 180), i = Math.sin(e.turn * Math.PI / 180);
	return {
		...e,
		x: e.x + (e.flip ? -1 : 1) * (t * r - n * i),
		y: e.y + t * i + n * r
	};
}, ly = (e, t, n, r, i) => r + (i - r) * W(e.owner?.counter ?? n, t, n), uy = (e, ...t) => !!e.owner && t.includes(e.owner.action), dy = (e, t, n, r) => [
	K(Y(e * (1.3 + .1 * U(r, 8))), t, .35),
	G(Y(e), t),
	ag("light", K(Y(e * .62, -e * .1, e * .1), n)),
	K(Y(e * .3, -e * .2, e * .2), _v)
], $ = (e, t) => (n) => ({
	turn: n.dir,
	shapes: [K(`M${-e} 0L-2 -1.1H0.4L1.6 0L0.4 1.1H-2Z`, t), K(`M${-e * .75} 0L-2 -0.45H0.2L0.8 0L0.2 0.45H-2Z`, _v)]
}), fy = (e) => (t) => {
	if (t.state === 5) return mg(ny(t, 80, 5), 34, 10, fv);
	let n = t.left != null && t.left < 60 && t.frame % 8 < 4, r = t.state === 0 && uy(t, 358, 359);
	return {
		...t.state === 0 ? oy(t, r ? 1 : 4, r ? 13 : 8) : t.state === 4 ? iy(t, 9) : iy(t, t.still ? 0 : 6),
		shapes: [
			q("M0 2Q0.4 3.8 1.8 3.9", ty, .6),
			G(cg(-.8, 1.6, 1.6, 1), "#64748b"),
			n ? ag("light", G(Y(2.2), "#dc2626")) : G(Y(2.2), e),
			K(J(.6, .9, -.8, .8), _v, .6),
			K(X(5, 1.1, .45, t.frame * 25, 1.9, 4), t.frame % 6 < 3 ? hv : "#f97316")
		]
	};
}, py = (e, t) => (n) => ({
	...n.state === 0 ? Q(oy(n, -4, 9, 0, 1), 2.5 * e, 2.4 * e) : iy(n, 38),
	size: e,
	shapes: [G("M-3.2 -2.6L-0.9 1.7Q0 3 0.9 1.7L3.2 -2.6L1.9 -3.1L0 0.2L-1.9 -3.1Z", t), ag("light", q("M-2.5 -2.7L-1.9 -1.5M2.5 -2.7L1.9 -1.5", "#b91c1c", .7))]
}), my = [
	q("M-6.6 0H-0.6", ty, .6),
	G("M1.4 0L-1 1L-0.4 0L-1 -1Z", ey),
	ag("light", K("M-6.8 0L-7.8 1.1H-6L-5 0L-6 -1.1H-7.8Z", "#e2e8f0"))
], hy = (e) => (t) => {
	let n = e && (t.state !== 4 || (t.left ?? 0) > 0);
	return {
		...t.state === 0 ? Q(oy(t, 1.5, 9.5, sy(t, 1, 0)?.turn ?? 0, 1), 6.8) : t.state === 4 ? {
			flip: t.facing < 0,
			turn: -28
		} : ry(t),
		opacity: t.state === 4 ? .8 : 1,
		shapes: [...my, ...n ? ug(1.4, 5, t.frame, fv) : []]
	};
}, gy = (e) => (t) => {
	let n = t.state % 3, r = t.owner?.counter ?? 0, i = n === 1 || n === 0 && r >= 10 ? sy(t, 1, 0) : null, a = i ? i.far / e : 0, o = W(a, 3, 10), s = -2.4 - 2.2 * o, c = 5.6 - 1.1 * o, l = i ? -a : s + (n === 2 ? 1.6 * Math.cos(r * Math.PI / 2) * (1 - W(r, 0, 10)) : 0);
	return {
		...oy(t, 3.5, 9.5, i?.turn ?? 0),
		size: e,
		shapes: [q(`M${H(s)} ${H(c)}Q${H(.9 + .5 * o)} ${H(c * .62)} 0 0Q${H(.9 + .5 * o)} ${H(-c * .62)} ${H(s)} ${H(-c)}`, ty, .9), ag("light", q(`M${H(s)} ${H(c)}${i ? "L" : "Q"}${H(i ? l : 2 * l - s)} 0${i ? "L" : " "}${H(s)} ${H(-c)}`, "#e2e8f0", .25))]
	};
}, _y = (e, t, n, r = 0) => (i) => {
	let a = i.owner?.counter ?? 14, o = i.state >= 6, s = uy(i, 357, 358, 360, 361);
	if (i.state === 0) return null;
	let c = o ? e * .6 : i.state === 1 ? e * W(a, s ? 7 : 9, s ? 13 : 15) : i.state === 3 ? e * (1 - .75 * W(a, 17, 50)) : e * .25;
	if (c < 1.5) return null;
	let l = Array.from({ length: Math.floor(c / 2.2) }, (e, t) => J(.95, t % 2 ? .25 : .65, t * 2.2 + 1, .5 * U(i.frame, 10, t / 9))).join("");
	return {
		...oy(i, 4, 9, o ? 15 : 0, r),
		shapes: [ag("color", q(l, t, .45)), n(c)]
	};
}, e2 = (e) => G(`M${H(e + 2.4)} 0L${H(e - .4)} 1.2L${H(e + .3)} 0L${H(e - .4)} -1.2Z`, "#e2e8f0"), t2 = (e) => (t) => ({
	...cy(t, 5, 10, uy(t, 221) ? 80 : uy(t, 222) ? -80 : uy(t, 220) ? 160 : 0),
	shapes: [G("M-0.9 -0.8H0.5L0.9 0.4H4.6V2H-1.1Z", "#94a3b8"), K(cg(2.4, 1, 2, .5), e)]
}), n2 = G("M2.4 0L-1.6 0.5L-2.4 0L-1.6 -0.5Z", "#e2e8f0"), r2 = (e) => e.state === 2 ? {
	flip: e.facing < 0,
	turn: -50,
	y: e.y + 1.2,
	opacity: .4 + .6 * ph((e.left ?? 120) / 40),
	shapes: [n2]
} : e.state === 4 ? {
	...iy(e, 33),
	shapes: [n2]
} : {
	...ry(e),
	shapes: [K("M-8 0L-2 0.3V-0.3Z", _v, .5), n2]
}, i2 = (e) => {
	let t = ph(e.owner?.needles ?? 1, 1, 6), n = Math.min(28, 95 / Math.max(1, t - 1));
	return {
		...oy(e, -8, 11, sy(e, 1, 2)?.turn ?? 110, 1),
		size: .85,
		shapes: Array.from({ length: t }, (e, r) => {
			let i = (r - (t - 1) / 2) * n;
			return {
				...n2,
				d: sg([
					og(5, i),
					og(1.6, i + 14),
					og(.6, i),
					og(1.6, i - 14)
				])
			};
		})
	};
}, a2 = (e, t) => (n) => {
	if (n.state === 0) return { shapes: [K(J(9, 3.4, -4, 0) + J(7, 4.6, 4, 1.6) + J(9, 3, 7, -.6), "#475569", .9), ag("light", q(pg(4, 3, 8, n.frame), t, .6))] };
	let r = fg(n.state === 1 ? Math.min(ny(n, e, 8) * 5, 40) : 40, 3.2, n.frame + n.id, 7);
	return {
		turn: 90,
		opacity: n.state === 2 ? .35 + .65 * ph((n.left ?? 8) / 8) : 1,
		shapes: [
			q(r, t, 3.4, .45),
			q(r, t, 1.8),
			q(r, _v, .8),
			K(X(6, 4.4, .45, n.frame * 17), t, .8),
			K(Y(1.8), _v)
		]
	};
}, o2 = (e) => (t) => ({
	size: e,
	shapes: [
		K(Y(2.4 + .4 * U(t.frame, 6)), hv, .4),
		q(pg(6, .8, 3.6, t.frame), "#eab308", .9),
		q(pg(6, .8, 3.4, t.frame), _v, .35),
		K(Y(1.1), _v)
	]
}), s2 = (e) => (t) => ({
	size: e,
	shapes: [q(sg([
		[-2.4, 0],
		[-1.1, 2.4 + U(t.frame, 5)],
		[0, .6],
		[1, 3.4 + U(t.frame, 7)],
		[2.4, 0]
	], !1), "#eab308", 1), q(sg([
		[-2.4, 0],
		[-1.1, 2.2 + U(t.frame, 5)],
		[0, .6],
		[1, 3 + U(t.frame, 7)],
		[2.4, 0]
	], !1), _v, .4)]
}), c2 = (e) => (t) => {
	let n = t.owner?.counter ?? 14, r = W(n, 5, 11) * (1 - .7 * W(n, 24, 34));
	if (r < .1) return null;
	let i = 9 * r, a = U(t.frame, 12);
	return {
		...oy(t, 2.5, 10.5),
		shapes: [G(`M0 0.6Q${H(i * .5)} ${H(2 + a)} ${H(i)} ${H(1 + a * .8)}Q${H(i * 1.12)} -4 ${H(i * .92)} ${H(-8 - a)}Q${H(i * .55)} -6.4 ${H(i * .3)} -7.6Q${H(i * .1)} -4 0 0.6Z`, e), q(`M${H(i * .45)} ${H(1 + a * .6)}Q${H(i * .6)} -3.4 ${H(i * .52)} -6.6`, "#000000", .35, .25)]
	};
}, l2 = (e) => {
	let t = ny(e, 80) / 45;
	return t >= 1 ? null : {
		opacity: .85 * (1 - t ** 2),
		shapes: [
			7,
			0,
			1,
			2,
			3,
			4,
			5,
			6
		].map((e) => {
			let [n, r] = og(e === 7 ? 0 : 2.5 + 6 * Math.sqrt(t) * (.6 + .6 * mh(e)), e * 52 + 15);
			return K(Y(2.2 + 2.6 * Math.sqrt(t) * (.6 + .6 * mh(e + 7)), n, r + 5), e % 2 ? "#e7e5e4" : "#d6d3d1");
		})
	};
}, u2 = (e) => {
	let t = e / 4;
	return [G(((e, t) => `M0 ${t}C${H(e * .85)} ${t} ${e} ${H(t * .1)} ${e} ${H(-t * .25)}A${e} ${H(t * .75)} 0 0 0 ${-e} ${H(-t * .25)}C${-e} ${H(t * .1)} ${H(-e * .85)} ${t} 0 ${t}Z`)(H(3.1 * t), e), "#fefce8"), ...[
		[
			-1,
			1.2,
			.8
		],
		[
			1.3,
			.2,
			1
		],
		[
			-1.1,
			-1.6,
			1
		],
		[
			.7,
			-2.3,
			.6
		]
	].map(([e, n, r]) => K(Y(r * t, e * t, n * t), "#22c55e"))];
}, d2 = (e) => {
	if (e.state !== 2) return e.state === 0 ? {
		...Q(oy(e, 0, 12, 0, 1), .8, 2),
		shapes: u2(3.4)
	} : {
		...iy(e, 14),
		shapes: u2(3.4)
	};
	let t = ny(e, 20, 4) / 20;
	return {
		opacity: 1 - t ** 3,
		shapes: [K(X(9, 8.5 * (.5 + .5 * Math.sqrt(t)), .65, e.id * 9), "#fef08a", .8 * (1 - W(t, .1, .5))), ...[
			0,
			1,
			2,
			3,
			4,
			5,
			6
		].map((e) => {
			let [n, r] = og(2 + 7 * Math.sqrt(t), e * 51 + 12);
			return G(sg([
				og(1.5, e * 70 + t * 200),
				og(1.5, e * 70 + 110 + t * 200),
				og(1.3, e * 70 + 230 + t * 200)
			].map(([e, i]) => [e + n, i + r - 4 * t * t])), e % 3 ? "#fefce8" : "#22c55e");
		})]
	};
}, f2 = [
	1.2,
	1.6,
	2,
	2.4,
	2.8,
	3.2,
	3.6,
	4.7
], p2 = (e) => {
	let t = f2[Math.min(7, e.charge)] ?? 1.2, n = e.state === 0 ? 1 + .12 * U(e.frame, 6) : 1;
	return {
		...e.state === 0 ? oy(e, 7.5, 9, 0, 1) : { turn: e.dir },
		shapes: [
			...e.state ? [K(lg(t * 1.15, t * 4, e.frame), "#0ea5e9", .45)] : [],
			...dy(t * n, "#0ea5e9", "#a5f3fc", e.frame),
			...e.charge > 5 ? [ag("color", q(pg(5, t, t * 1.7, e.frame), _v, .4))] : []
		]
	};
}, m2 = (e) => {
	let t = (900 + Math.min(7, e.charge) * 220) / 256, n = e.state === 9 ? 2 : t, r = e.state === 0 ? 0 : 1.2 * U(e.frame, 14);
	return {
		...e.state === 0 ? oy(e, -7, 8, 0, 1) : {
			turn: e.dir,
			y: e.y + r
		},
		shapes: [
			K(X(11, n * 1.22, .8, e.frame * 13), "#7c3aed", .5),
			ag("color", G(Y(n), "#4c1d95")),
			...[
				0,
				120,
				240
			].map((t) => ag("light", q(sg([
				0,
				25,
				50,
				75,
				100
			].map((r) => og(n * (.8 - r / 160), t + r - e.frame * 15)), !1), mv[1], n * .13, .85))),
			K(Y(n * .16), _v, .9)
		]
	};
}, h2 = (e) => {
	let t = e.state === 1 || e.state === 3;
	return e.state >= 2 ? mg(ny(e, 80, 5), 32, t ? 9 : 6.5, fv) : {
		...ry(e),
		size: t ? 1.25 : 1,
		shapes: [
			K(lg(.9, 5, e.frame, -2.6), "#f97316"),
			G("M-2.8 -1.1H1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1H-2.8Z", t ? "#16a34a" : "#cbd5e1"),
			G("M-2.8 1.1L-3.9 2.2H-2.2L-1.2 1.1ZM-2.8 -1.1L-3.9 -2.2H-2.2L-1.2 -1.1Z", "#dc2626"),
			G("M1 -1.1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1Z", "#dc2626")
		]
	};
}, g2 = "M-1.2 -2.3Q0 -3.2 1.2 -2.3", _2 = "M0 -2.4V-2.9", e4 = J(.45, .4, 0, -2.7), t4 = [
	`M-0.8 0.3V-1.4M0.8 0.3V-1.4${g2}`,
	`M-1.9 0H-0.7M-1.2 0V-1.5M0.7 0H1.9M1.2 0V-1.5${_2}`,
	`M-2.1 -0.7H-0.6M0.6 -0.7H2.1${_2}`,
	`${J(.85, 1.05, -1.2, -.7)}${J(.85, 1.05, 1.2, -.7)}${e4}`,
	`M-1.9 -1.4Q-1.2 1.6 -0.5 -1.4M0.5 -1.4Q1.2 1.6 1.9 -1.4${e4}`,
	`M-1 0.3V-1.4M2.1 -0.1L0.7 -0.8L2.1 -1.4${_2}`,
	`M-1.1 -0.6V-0.8M1.1 -0.6V-0.8${g2}`,
	"M-2.1 -0.4L-0.8 0M-2.2 -1.4L-0.7 -0.9M2.1 -0.4L0.8 0M2.2 -1.4L0.7 -0.9M-1.3 -3Q0 -2 1.3 -3M-0.7 -2.1V-2.9M0 -1.9V-2.8M0.7 -2.1V-2.9"
], n4 = (e) => ({
	...e.state === 0 ? oy(e, 4.5, 8.5) : iy(e, e.still ? 0 : e.state === 4 ? 4 : 11),
	shapes: [
		G("M-0.3 1Q-3.1 2.1 -3 4.3Q-1 4 0 1.9Q0.5 4.7 2.5 4.7Q3 2.5 0.4 1Z", "#22c55e"),
		G("M0 -4.6Q-3.5 -3.2 -3.3 -0.7Q-2.9 1.5 0 1.4Q2.9 1.5 3.3 -0.7Q3.5 -3.2 0 -4.6Z", "#fdf2f8"),
		q(t4[e.face] ?? t4[0], "#1c1917", .5)
	]
}), r4 = (e) => {
	let t = e.state === 1 ? uy(e, 369) ? W(e.owner.counter, 5, 13) : 1 : 0, n = .8 + 5.4 * t, r = 5 + 2.6 * t, i = r - .9 * t;
	return {
		...cy(e, 3.4, 10, 75),
		shapes: [
			q("M-1.6 0H11.8", ty, .6),
			G(`M${H(r)} ${H(-n)}Q${H(r + 3.4 * t)} ${H(-n * .9)} 11.4 0Q${H(r + 3.4 * t)} ${H(n * .9)} ${H(r)} ${H(n)}Q${H(i)} ${H(n * .66)} ${H(r)} ${H(n * .33)}Q${H(i)} 0 ${H(r)} ${H(-n * .33)}Q${H(i)} ${H(-n * .66)} ${H(r)} ${H(-n)}Z`, "#f472b6"),
			K(`M${H(r)} ${H(-n * .33)}Q${H(r + 3 * t)} ${H(-n * .3)} 11.2 0Q${H(r + 3 * t)} ${H(n * .3)} ${H(r)} ${H(n * .33)}Q${H(i)} 0 ${H(r)} ${H(-n * .33)}Z`, "#fce7f3", .9)
		]
	};
}, i4 = (e) => ({
	...oy(e, 6.5, 4.5 + (uy(e, 366, 368) ? .5 * U(e.frame, 4) : 0)),
	shapes: [
		G("M-1.7 0.4L-1.9 -3.6H1.9L1.7 0.4Z", "#3b82f6"),
		G(J(2.2, 1.9, 0, 1), "#fde2c8"),
		G("M-3.4 2.1Q-3.4 5.8 0 5.8Q3.4 5.8 3.4 2.1Q0 1 -3.4 2.1Z", "#fafafa"),
		K(Y(1.1, 0, 4) + Y(.7, -2.4, 3.2) + Y(.7, 2.4, 3.2), "#dc2626"),
		K(J(.25, .45, -.7, 1) + J(.25, .45, .7, 1), "#1c1917")
	]
}), a4 = (e, ...t) => (n) => ({
	...e(n),
	shapes: t.map((e) => ({
		d: e(n),
		fill: n.owner?.color ?? "#18181b",
		stroke: "#000000",
		width: .2
	}))
}), o4 = a4((e) => oy(e, 6.5, 7), () => "M-1.6 -2.4H1.6V1.4H-1.6ZM-0.6 1.4H0.6V2.6H1.8V3.6H-0.6Z", (e) => [
	0,
	1,
	2,
	3
].map((t) => {
	let n = (e.frame + t * 3) % 12 / 12;
	return Y(.35 + n * .7, 2.6 + n * 5, 3.1 + (t - 1.5) * n * 1.5);
}).join("")), s4 = a4((e) => oy(e, 11, 1 + 3.5 * W(e.owner?.counter ?? 8, 3, 6) * (1 - W(e.owner?.counter ?? 8, 9, 18)), 20 * W(e.owner?.counter ?? 8, 3, 6) * (1 - W(e.owner?.counter ?? 8, 9, 18))), () => J(5, 1.1)), c4 = a4((e) => cy(e, 5, 9, ly(e, 14, 18, 110, 0)), () => "M-0.4 -0.6H6.5V0.6H-0.4Z", (e) => dg(3.6, 5.5, 3, e.frame, 6.8, -.8)), l4 = a4((e) => ay(e, 0, 15), () => "M-7 0Q-7 7 0 7.2Q7 7 7 0Q5 1.4 3.4 0Q1.7 1.4 0 0Q-1.7 1.4 -3.4 0Q-5 1.4 -7 0Z", () => "M-6.6 0L0 -6L0.3 -6L-3.2 0ZM6.6 0L0 -6L-0.3 -6L3.2 0Z"), u4 = a4((e) => oy(e, -7, 7, 0, 1), () => "M-3.6 -1.6Q-3.4 2.4 0.4 2.4Q3.6 2.2 3.6 -1.6Z", () => "M-3.4 -0.8L-6.6 0.9Q-7.2 -0.4 -6 -1.1L-3.4 -1.8Z", (e) => {
	let t = U(e.frame, 10) * .6;
	return cg(-2.4 + t, -3, 1.4, 1.6) + cg(1.4 - t, -3, 1.4, 1.6);
}), d4 = a4((e) => ay(e, 0, 17), (e) => X(8, 3.6, .6, e.frame * 9), (e) => X(8, 6, .18, e.frame * -13)), f4 = a4((e) => oy(e, 3, 9, ly(e, 12, 16, 120, -20), 1), () => "M0 -0.45H8V0.45H0Z", () => "M7 -2.6H10.4V2.6H7Z"), p4 = a4((e) => e.state === 1 ? {
	turn: 0,
	y: e.y + .8
} : iy(e, 16), () => "M-1.8 -1.2H1.8A1.2 1.2 0 0 1 1.8 1.2H-1.8A1.2 1.2 0 0 1 -1.8 -1.2Z"), m4 = a4(() => ({ turn: 0 }), (e) => {
	let t = -1.6 * U(ph(e.owner?.counter ?? 0, 0, 12), 24);
	return `M-5.5 1.8Q0 ${H(1.8 + 2 * t)} 5.5 1.8V2.5Q0 ${H(2.5 + 2 * t)} -5.5 2.5Z`;
}, () => [-6.6, 6.6].map((e) => Y(1.1, e, 4.4) + cg(e - .8, -.4, 1.6, 3.8) + cg(e - 1, -2.6, .8, 2.4) + cg(e + .2, -2.6, .8, 2.4)).join("")), h4 = (e) => {
	if (e.state === 11) return mg(ny(e, 80, 5), 40, 13, fv);
	let t = e.state === 5, n = e.state === 2, r = t && e.frame % 12 < 6, i = (t, r) => G(J(1.15, .65, n ? .35 + 1.8 * U(e.frame, 24, r) : t, -3.25 + (n ? .7 * Math.max(0, U(e.frame, 24, r + .25)) : 0)), hv);
	return {
		...e.state === 7 ? oy(e, 4.5, 8) : e.state === 9 ? iy(e, 9) : {
			flip: e.facing < 0,
			turn: n ? 4 * U(e.frame, 24) : 0
		},
		size: t ? 1.08 + .1 * U(e.frame, 12) : 1,
		shapes: [
			i(-.7, 0),
			q("M0 3.2Q-0.5 4 0.1 4.7", "#d6d3d1", .7),
			{
				...r ? ag("light", G(Y(3), "#dc2626")) : G(Y(3), "#1c1f24"),
				stroke: "#6b7280"
			},
			G(cg(-1.3, 2.6, 2.6, .8), ey),
			K(J(.5, 1, .9, .6) + J(.42, 1, 2.1, .55), _v),
			i(1.6, .5),
			ag("light", K(X(5, 1.1, .45, e.frame * 25, .2, 5), e.frame % 6 < 3 ? hv : "#f97316"))
		]
	};
}, g4 = (e) => {
	let t = e.state === 1 ? .7 * U(e.frame, 20) : e.state === 3 ? .7 * U(e.frame, 8) : 0;
	return {
		...e.state === 4 ? oy(e, 4.5, 8) : e.state === 5 ? iy(e, 9) : {
			flip: e.facing < 0,
			y: e.y + .25 * Math.abs(t)
		},
		shapes: [
			q("M-0.4 2.8Q-0.7 4.2 -1.8 5", "#44403c", .35),
			G("M-0.9 4.1L-2.6 4.3L-2.2 3ZM-0.9 4.1L0.6 5L0.7 3.6Z", "#dc2626"),
			G(J(1.3, .6, -1 + t, -2.8) + J(1.3, .6, 1.5 - t, -2.8), "#fbdcc2"),
			G("M-3.1 -0.8Q-3.2 3.1 -0.2 3.1Q2.7 3.1 2.8 -0.2Q2.8 -2.7 0.8 -2.7H-1.6Q-3.1 -2.6 -3.1 -0.8Z", "#fbdcc2"),
			G(J(1.6, 1.3, 3.1, -.3), "#e8a87c"),
			q("M-0.4 1.9L0.8 1.7M1.7 1.8L2.6 1.6", "#1c1917", .6),
			q("M0.4 0.9V0.7M2 0.8V0.6", "#1c1917", .6),
			q("M-0.4 -0.5L-3.9 0.1M-0.4 -1.2L-3.8 -1.6", "#44403c", .3)
		]
	};
}, _4 = (e) => {
	let t = e.state === 3 || e.state === 4;
	return {
		flip: e.facing < 0,
		turn: t ? e.frame * 14 : 6 * U(e.frame, 60, e.id / 7),
		y: e.y + 1,
		shapes: [
			...t ? [] : [q(`M0 3.6V5.2M${H(-3.2 * U(e.frame, 6))} 5.4H${H(3.2 * U(e.frame, 6))}`, "#a1a1aa", .7)],
			G("M-3 -3.4Q-3.6 3.8 0 3.9Q3.6 3.8 3 -3.4Q0 -4.4 -3 -3.4Z", "#dc2626"),
			G(J(1.9, 2.1, .5, 1), "#fafafa"),
			K(J(.42, .6, -.2, 1.6) + J(.42, .6, 1.3, 1.6) + J(.4, .5, .55, .1), "#18181b")
		]
	};
}, e3 = (e) => ({
	flip: e.facing < 0,
	y: e.y + 6,
	opacity: .25 + .45 * ph((e.left ?? 2) / 4),
	shapes: [K("M9 0Q4 6 -14 4.6Q-6 2.4 -20 0.6Q-6 -0.6 -16 -3.6Q4 -6 9 0Z", "#60a5fa", .7), K("M7 0Q2 3.2 -9 2.2Q-2 0.6 -11 -1.4Q2 -3.2 7 0Z", "#dbeafe")]
}), t3 = {
	6: h4,
	7: g4,
	12: (e) => ({
		...e.state === 2 ? cy(e, 4.5, 8, 55) : e.state === 3 ? iy(e, 16) : {
			x: e.x - 7,
			y: e.y - 6
		},
		shapes: [
			K("M1 -1H15.6L16.6 0L15.6 1H1Z", "#f472b6", .55),
			K("M1 -0.45H15.2V0.45H1Z", _v),
			G("M-2.2 -0.7H1V0.7H-2.2Z", "#71717a")
		]
	}),
	48: (e) => ({
		turn: e.dir,
		shapes: ug(2.3, 6, e.frame, fv)
	}),
	49: (e) => {
		let [t, n] = [
			["#dc2626", "#fafafa"],
			["#2563eb", "#facc15"],
			["#16a34a", "#fafafa"],
			["#facc15", "#dc2626"]
		][e.id % 4];
		return {
			...iy(e, 17),
			shapes: [
				G("M0 -1.35H1.4A1.35 1.35 0 0 1 1.4 1.35H0Z", t),
				ag("light", G("M0 -1.35H-1.4A1.35 1.35 0 0 0 -1.4 1.35H0Z", n)),
				K("M-1.6 0.5H1.6V0.9H-1.6Z", _v, .5)
			]
		};
	},
	50: (e) => ({
		...ry(e),
		y: e.y + 5,
		opacity: .25 + .75 * ph((e.left ?? 14) / 14),
		shapes: [G("M-1.6 -6.6Q5.4 0 -1.6 6.6Q1.4 0 -1.6 -6.6Z", "#7dd3fc"), K("M-0.2 -4.4Q3.6 0 -0.2 4.4Q1.8 0 -0.2 -4.4Z", _v)]
	}),
	51: (e) => ({
		...cy(e, 2, 5.5, ly(e, 10, 17, 150, -10)),
		shapes: [
			G(cg(-1, -.5, 9, 1), ty),
			G("M7.4 -3.9H12.4V3.9H7.4Z", "#d97706"),
			K(cg(7.4, -3.2, 1, 6.4) + cg(11.4, -3.2, 1, 6.4), "#fbbf24")
		]
	}),
	52: (e) => ({
		...iy(e, 12),
		opacity: ph((e.left ?? 20) / 12),
		shapes: [G(X(5, 3.6, .5), hv), K(J(.35, .7, -.7, .5) + J(.35, .7, .7, .5), "#1c1917")]
	}),
	54: $(9, "#ef4444"),
	55: $(11, "#3b82f6"),
	56: e3,
	57: e3,
	58: fy("#2f55c9"),
	59: fy("#2f55c9"),
	60: py(1.1, "#eab308"),
	61: py(.95, "#eab308"),
	62: _y(29, "#cbd5e1", e2),
	63: _y(25, "#cbd5e1", e2),
	64: hy(!1),
	65: hy(!0),
	66: (e) => ({
		turn: e.dir,
		shapes: [
			q(fg(5, 1.4, e.frame, 1.6), hv, 1.2),
			q(fg(5, 1.4, e.frame, 1.6), _v, .4),
			K(X(4, 1.7, .4, e.frame * 21, 5), "#f97316")
		]
	}),
	67: (e) => {
		let t = 5 + 10 * Math.min(1, (e.left ?? 60) / 25);
		return {
			y: e.y - 1.5,
			shapes: [
				G(dg(9, t, 3, e.frame), fv[0]),
				K(dg(6, t * .68, 3, e.frame + 4), fv[1]),
				K(dg(3, t * .35, 2, e.frame + 8), _v, .8)
			]
		};
	},
	68: (e) => ({
		size: e.state === 0 ? .6 + .9 * ph(ny(e, 119, 60) / 119) : 1.5,
		shapes: [
			K(X(8, 5, .55, e.frame * 7), pv[0], .45),
			...dy(2.4, "#22c55e", "#dcfce7", e.frame),
			q(pg(5, 2.6, 5, e.frame), pv[1], .35)
		]
	}),
	78: (e) => ({ shapes: [
		K(Y(13 + U(e.frame, 6)), "#22c55e", .35),
		G(X(12, 11, .7, e.frame * 6), "#4ade80"),
		K(X(9, 7.5, .7, -e.frame * 9), "#dcfce7"),
		K(Y(3.6), _v)
	] }),
	69: (e) => ({ shapes: [
		K(Y(3 + .4 * U(e.frame, 6)), "#60a5fa", .5),
		q(pg(6, 1.4, 4.4, e.frame), "#93c5fd", .7),
		G(Y(1.8), "#3b82f6"),
		K(Y(1.1), _v)
	] }),
	...Object.fromEntries([
		70,
		71,
		72,
		73
	].map((e, t) => [e, ((e) => ({ shapes: [
		K(Y(2.2 - t * .35), "#60a5fa", .55 - t * .08),
		q(pg(4, .4, 3 - t * .4, e.frame + t), "#bfdbfe", .5),
		K(Y(1 - t * .15), _v, .9)
	] }))])),
	74: t2("#ef4444"),
	75: t2("#3b82f6"),
	76: gy(1),
	77: gy(.8),
	79: r2,
	80: i2,
	81: a2(60, "#facc15"),
	82: a2(40, "#facc15"),
	83: c2("#facc15"),
	84: c2("#f8fafc"),
	85: l2,
	86: d2,
	88: (e) => ({
		...iy(e, 18),
		shapes: [G(X(5, 2.4, .5), hv)]
	}),
	89: o2(1.15),
	90: s2(1.15),
	91: o2(1),
	92: s2(1),
	93: (e) => e.state === 3 ? mg(ny(e, 80, 5), 26, 6, ["#38bdf8", "#e0f2fe"]) : { shapes: [K(Y(2.4 + .4 * U(e.frame, e.left != null && e.left < 20 ? 6 : 18)), "#38bdf8", .4), ...dy(1.7, "#0284c7", "#a5f3fc", e.frame)] },
	94: p2,
	95: h2,
	96: _y(38, "#38bdf8", (e) => K(Y(1.3, e), "#e0f2fe"), 1),
	97: (e) => {
		let t = e.state === 0 ? 4 : e.state === 1 ? 22 * W(e.owner?.counter ?? 25, 16, 26) || 8 : e.state === 4 ? 9 : 26;
		return {
			...oy(e, 4, 9.5, 0, 1),
			shapes: [ag("color", q(`M0 0${Array.from({ length: 16 }, (n, r) => `L${H(t * (r + 1) / 16)} ${H((r + 1) / 16 * 2.6 * U(e.frame, 16, -r / 10))}`).join("")}`, "#cbd5e1", .7))]
		};
	},
	98: (e) => ({ shapes: [G(X(10, 6.5, .65, e.frame * 9), "#f472b6"), K(X(8, 4, .65, -e.frame * 9), "#fce7f3")] }),
	99: n4,
	100: (e) => {
		let t = ny(e, 28, 12) / 28, n = 1.4 + 2.6 * Math.sqrt(t);
		return {
			turn: e.dir,
			opacity: 1 - t ** 4,
			shapes: ug(n, n * 2, e.frame + e.id * 3, fv)
		};
	},
	101: (e) => ({
		...cy(e, 3, 6, ly(e, 18, 23, 140, -10)),
		shapes: [G("M-0.4 -0.4H3L9 -1.1A1.1 1.1 0 0 1 9 1.1L3 0.4H-0.4Z", "#d6a35c"), K(cg(0, -.42, 1.6, .84), "#b91c1c")]
	}),
	102: (e) => {
		let t = e.owner?.counter ?? 20, n = sy(e, 0, 1), [r, i] = n ? og(n.far, n.turn) : uy(e, 345, 346, 347) ? [-9 + 18 * W(t, 18, 34), -4.6] : og(10, -20 + 200 * W(t, 6, 34));
		return {
			...oy(e, 1.5, 7),
			shapes: [
				ag("color", q(`M0 0L${H(r)} ${H(i)}`, "#e2e8f0", .3)),
				G(Y(1.9, r, i), "#dc2626"),
				K(X(4, 1.5, .4, e.frame * 30, r, i), "#fecaca")
			]
		};
	},
	103: r4,
	104: i4,
	105: (e) => ({
		turn: e.dir,
		shapes: ug(2, 5, e.frame, pv)
	}),
	106: (e) => ({
		...e.state === 1 ? { flip: e.facing < 0 } : iy(e, e.state === 3 ? 7 : 0),
		opacity: e.left != null && e.left < 8 && e.state > 1 ? .5 : 1,
		shapes: [G("M-2.6 -1.9L-1.8 1.9L1.4 2.4L2.7 0.4L2.1 -2Z", gv), K("M-1.8 1.9L-0.4 0.3L2.7 0.4L1.4 2.4Z", "#f0f9ff")]
	}),
	107: (e) => {
		let t = ny(e, 10, 4) / 11;
		return {
			turn: e.dir,
			opacity: .9 * (1 - t ** 3),
			shapes: [
				0,
				1,
				2
			].map((n) => ag(n % 2 ? "light" : "color", K(Y(1.2 + t * 1.8, (n - 1) * 2.2, (mh(e.id + n) - .5) * 3), n % 2 ? _v : gv, .75))).concat(K(X(6, 1.4, .35, e.frame * 12), _v))
		};
	},
	108: (e) => {
		let t = e.state === 1 ? 2.4 : 1.2 + 1.4 * ph(ny(e, 64, 30) / 64);
		return { shapes: [K(X(7, t * 1.9, .6, e.frame * 11), "#f97316", .6), ...dy(t, "#dc2626", "#fdba74", e.frame)] };
	},
	109: (e) => mg(ny(e, 58, 6), 34, 8, ["#dc2626", "#fdba74"]),
	110: (e) => ({
		turn: e.dir,
		shapes: [K(J(3, 1.1), "#a3e635", .5), G(X(4, 1.9, .35, e.frame * 24), "#ecfccb")]
	}),
	111: (e) => ({
		turn: e.dir,
		shapes: [
			0,
			1,
			2,
			3,
			4
		].map((t) => K(Y(.7 + .5 * mh(t), (t - 2) * 1.8, 3 * (mh(t + e.id) - .5)), t % 2 ? "#fef08a" : "#facc15", .85))
	}),
	112: m2,
	113: (e) => {
		let t = e.owner, n = t?.partner;
		if (!t || !n) return null;
		let r = n.x - t.x, i = n.y - t.y;
		return {
			x: t.x,
			y: t.y + 5,
			shapes: [ag("color", q(`M0 0Q${H(r / 2)} ${H(i / 2 - 3)} ${H(r)} ${H(i)}`, "#fde68a", .6))]
		};
	},
	114: o4,
	115: s4,
	116: c4,
	117: l4,
	118: u4,
	119: d4,
	120: f4,
	122: p4,
	124: m4,
	210: _4
}, n3 = {
	130: 48,
	131: 49,
	132: 105,
	133: 106,
	134: 104,
	135: 111,
	136: 54,
	137: 55,
	138: 74,
	139: 75,
	140: 64,
	141: 65,
	142: 76,
	143: 77,
	144: 112,
	145: 68,
	146: 78,
	147: 89,
	148: 90,
	149: 91,
	150: 92,
	151: 94,
	152: 79,
	153: 80,
	154: 100,
	155: 122
};
function r3(e, { frame: t, owner: n }) {
	let r = e.typeId ?? -1, i = t3[n3[r] ?? r];
	if (!i) return null;
	let a = e.positionX ?? 0, o = e.positionY ?? 0, s = e.velocityX ?? 0, c = e.velocityY ?? 0, l = (e.facingDirection ?? 1) < 0 ? -1 : 1, u = Math.hypot(s, c) < .01, d = i({
		state: e.state ?? 0,
		x: a,
		y: o,
		facing: l,
		still: u,
		dir: u ? l < 0 ? 180 : 0 : Math.atan2(c, s) * 180 / Math.PI,
		left: e.expirationTimer ?? null,
		frame: t,
		charge: e.chargePower ?? 0,
		face: e.turnipFace ?? 0,
		id: Math.abs(e.spawnId ?? 0),
		owner: n
	});
	return d && {
		x: a,
		y: o,
		flip: !1,
		turn: 0,
		size: 1,
		opacity: 1,
		...d
	};
}
// src/lib/utils/viewer/bodyArt.ts
var i3 = ["#f97316", "#fde047"], a3 = ["#7e22ce", "#e879f9"], o3 = "#ffffff", s3 = (e, t, n, r = 4) => W(e, t - 1, t + r - 1) * (1 - W(e, n - r, n)), c3 = (e, t, n) => (r) => {
	let i = s3(r.c, e, t);
	return i > 0 ? n(r, i) : null;
}, l3 = (e, t, n, r, i, a = 0) => Array.from({ length: e }, (e, o) => {
	let s = (r / 22 + mh(o)) % 1, c = Math.floor(r / 22 + mh(o));
	return K(X(4, 1.7 * Math.sin(Math.PI * s), .28, 90, (mh(o * 7 + c) - .5) * t, a + (mh(o * 3 + c * 5) - .5) * n + s * 2), o % 2 ? o3 : i);
}), u3 = (e, t) => ({ c: n, frame: r }) => n < e - 3 ? n < 14 ? null : {
	x: -5,
	y: 9,
	turn: 90,
	opacity: .9,
	shapes: ug(.8 + 1.8 * W(n, 14, e - 3), 5, r, t)
} : n < e + 22 ? {
	x: 9 + 6 * W(n, e - 3, e + 2),
	y: 9.5,
	behind: !0,
	opacity: 1 - W(n, e + 12, e + 22),
	shapes: ug(4.6, 17, r, t)
} : null, d3 = (e, t, n, r, i) => c3(r, 60, ({ frame: r }, a) => ({
	x: e,
	y: t,
	turn: n,
	opacity: a,
	behind: !0,
	shapes: ug(4.2, 17, r, i)
})), f3 = (e) => c3(1, 20, ({ c: t, frame: n }, r) => ({
	x: 6,
	y: 8 + 9 * W(t, 0, 9),
	turn: 75,
	opacity: r,
	shapes: ug(2.8, 9, n, e)
})), p3 = ({ c: e, frame: t }) => ({
	behind: !0,
	opacity: W(e, 0, 8),
	shapes: [G(dg(15, 13 + 7 * W(e, 0, 40), 4, t, 0, -2), i3[0]), K(dg(10, 10 + 4 * W(e, 0, 40), 3, t + 4, 0, -1), i3[1], .9)]
}), m3 = ({ frame: e, rotation: t }) => {
	let [n, r] = og(3, t - 90);
	return {
		x: n,
		y: 8 + r,
		turn: t,
		behind: !0,
		shapes: ug(6.8, 23, e, i3)
	};
}, h3 = sg([
	90,
	30,
	-30,
	-90,
	-150,
	150
].map((e) => og(7, e))), g3 = ({ middle: e }) => ({
	y: e,
	shapes: [{
		d: h3,
		fill: "#8abce9",
		opacity: .35
	}, ag("light", q(h3, "#8abce9", 1.8))]
}), _3 = c3(5, 20, ({ c: e }, t) => ({
	x: 16,
	y: 5,
	opacity: t,
	shapes: [ag("color", K("M-13 0L4 -1.6L9 0L4 1.6Z", "#bae6fd", .8)), K(X(4, 3 + 5 * W(e, 2, 7), .2, 45), o3)]
})), e6 = c3(3, 24, ({ c: e, frame: t }, n) => ({
	x: 14,
	y: 8,
	opacity: n,
	shapes: [G(X(10, 4 + 5 * W(e, 2, 8), .65, t * 5), i3[0]), K(X(8, 2.5 + 3.5 * W(e, 2, 8), .65, -t * 7), i3[1])]
})), t6 = c3(1, 20, ({ c: e, frame: t, middle: n }, r) => ({
	y: n,
	opacity: r,
	shapes: [
		K(Y(8 + 6 * W(e, 0, 5)), "#facc15", .3),
		q(pg(8, 4, 15, t), "#facc15", 1.1),
		q(pg(8, 4, 14, t), o3, .4)
	]
})), n6 = ({ frame: e, middle: t }) => ({
	y: t,
	behind: !0,
	shapes: [ag("color", K(Y(7), "#fde047", .35)), q(pg(6, 5, 10, e), "#facc15", .6)]
}), r6 = ({ c: e, frame: t, middle: n }) => {
	let r = W(e, 4, 40);
	return r ? {
		y: n,
		opacity: .9,
		shapes: [
			K(J(9 * r, 12 * r), "#c4b5fd", .35 * r),
			q(J(13 - 6 * r, 15 - 5 * r), "#a78bfa", .7, r),
			...l3(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, i6 = ({ c: e, frame: t, middle: n }) => {
	let r = W(e, 0, 24);
	return r < 1 ? {
		y: n,
		opacity: 1 - r,
		shapes: [
			K(J(9, 12), "#c4b5fd", .4),
			q(J(8 + 8 * r, 11 + 8 * r), "#a78bfa", .7),
			...l3(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, a6 = (e, t) => c3(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [K(J(8, 11), "#4ade80", .25), ...l3(7, 16, 20, e, "#86efac")]
})), o6 = c3(4, 42, ({ c: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [
		K("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#38bdf8", .35),
		q("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#e0f2fe", .7),
		q([
			0,
			1,
			2,
			3,
			4,
			5
		].map((t) => ((e) => `M0 13L${H(e)} 5V-5L0 -13`)(((t) => 10 * Math.cos((e / 24 + t / 6) * Math.PI))(t))).join(""), "#7dd3fc", .4, .8)
	]
})), s6 = (e, t) => [e, ag("light", {
	...e,
	...t
})], c6 = ({ c: e, frame: t, middle: n }) => e < 44 ? {
	y: n,
	opacity: 1 - W(e, 34, 44),
	shapes: [
		K(Y(8.5), "#60a5fa", .35),
		q(pg(8, 4, 12, t), "#93c5fd", .9),
		q(pg(8, 4, 11, t), o3, .35)
	]
} : null, l6 = ({ frame: e, middle: t }) => ({
	y: t,
	shapes: [K(Y(9), "#3b82f6", .25), ...[
		0,
		1,
		2
	].map((t) => {
		let n = 1 - (e + t * 8) % 24 / 24;
		return s6(q(Y(2 + 8 * n), t % 2 ? "#22c55e" : "#60a5fa", .6, .9 - .6 * n), { width: .25 });
	}).flat()]
}), u6 = c3(3, 40, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [q(pg(7, 6, 12, e), "#facc15", .8), q(J(11, 3 + U(e, 6)), "#fde68a", .5, .7)]
})), d6 = c3(11, 38, ({ c: e, frame: t, middle: n }, r) => ({
	x: 11,
	y: n,
	opacity: r,
	shapes: [K(Y(6 + .6 * U(t, 8)), "#a855f7", .35), ...[
		0,
		1,
		2
	].map((t) => q(sg(Array.from({ length: 9 }, (n, r) => og(1 + r * .7, e * 16 + t * 120 + r * 26)), !1), t ? "#d8b4fe" : o3, .6))]
})), f6 = (e, t) => c3(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [K(J(7, 11), "#7e22ce", .3), ...l3(6, 16, 20, e, "#c084fc")]
})), p6 = (e, t) => [
	0,
	1,
	2
].map((n) => {
	let r = (t / 66 + n / 3) % 1;
	return s6(ag("color", q(((e, t, n) => `M${H(e)} ${H(t + n)}h${H(n)}L${H(e)} ${H(t)}h${H(n)}`)(3 + r * 5 + .6 * U(t, 40, n / 3), e + r * 9, 1 + 1.6 * r), o3, .55, Math.sin(Math.PI * r))), { width: .25 });
}).flat(), m6 = ({ c: e, frame: t, middle: n }) => e < 10 ? {
	y: n,
	behind: !0,
	opacity: 1 - W(e, 5, 10),
	shapes: [G(X(10, 6 + 5 * W(e, 0, 4), .55, 0), "#f472b6"), K(X(8, 4 + 3 * W(e, 0, 4), .55, 20), o3)]
} : { shapes: p6(9, t) }, h6 = ({ frame: e }) => ({ shapes: [
	0,
	1,
	2,
	3
].map((t) => {
	let n = (e / 56 + t / 4) % 1, [r, i] = og(6 + 9 * n, 25 + t * 45);
	return s6(ag("color", K(((e, t) => Y(.9, e, t) + cg(e + .5, t, .4, 3.4) + `M${H(e + .5)} ${H(t + 3.4)}l1.8 -0.8v-0.9l-1.8 0.8Z`)(r, i + 6), [
		"#f9a8d4",
		"#93c5fd",
		"#fde047",
		"#86efac"
	][t], Math.sin(Math.PI * n))), { d: Y(.55, r, i + 6) });
}).flat() }), g6 = c3(6, 62, ({ c: e, middle: t }, n) => ({
	y: t - 1,
	opacity: .9 * n,
	shapes: [0, 1].map((t) => {
		let n = e * 24 + t * 180, r = (e, t = 1) => {
			let [r, i] = og(14 * t, n - e);
			return [r, i * .26];
		};
		return ag(t ? "color" : "light", K(sg([...[
			0,
			25,
			50,
			75,
			100
		].map((e) => r(e)), ...[
			75,
			50,
			25
		].map((e) => r(e, .55 + e / 260))]), t ? "#bae6fd" : o3, .75));
	})
})), _6 = (e) => ({ c: t, middle: n }) => {
	let r = s3(t, 1, 18, 5);
	return r > 0 ? {
		x: 7,
		y: n + (e ? 6 : -4),
		turn: e ? 25 : -25,
		opacity: r,
		shapes: [G("M-4 -10Q9 -4 2 11Q4 0 -4 -10Z", "#7dd3fc"), K("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", o3)]
	} : null;
}, eb = ({ action: e, before: t, frame: n, c: r }) => [348, 354].includes(e) || t !== void 0 && [348, 354].includes(t) ? {
	x: -4,
	y: 5,
	behind: !0,
	shapes: ug(5, 20, n, i3)
} : {
	x: -9,
	y: 5,
	behind: !0,
	shapes: [
		0,
		1,
		2
	].map((e) => {
		let t = (r + e * 4) % 12 / 12;
		return K(Y(1.4 + 1.6 * t, -8 * t, (mh(e) - .5) * 4), "#e7e5e4", .6 * (1 - t));
	})
}, tb = c3(3, 26, ({ c: e }, t) => ({
	x: 5,
	opacity: t,
	shapes: [
		0,
		1,
		2
	].map((t) => {
		let n = (e + t * 5) % 15 / 15;
		return G(J(.35 + 1.1 * Math.abs(U(e, 12, t / 3)), 1.5, t * 1.6 - 1, 15 + 7 * n - 5 * n * n), "#facc15");
	})
})), nb = ({ frame: e }) => ({
	behind: !0,
	opacity: .6,
	shapes: l3(4, 11, 3, e, "#f9a8d4", -1)
}), rb = (e) => ({ c: t }) => ({
	y: e,
	turn: 5 * U(t, 16),
	shapes: u2(e)
}), ib = ({ frame: e }) => ({
	y: 7,
	turn: -e * 13,
	shapes: u2(7)
}), ab = ({ middle: e }) => ({
	y: e,
	shapes: [G("M-7 -6L-8 1L-5 6L1 7.5L6 5.5L8 0L7 -6Z", "#78716c"), ag("light", K("M-5 1L-4 5L0.5 6.3L3 4L-1 2Z", "#a8a29e"))]
}), ob = ({ middle: e }) => ({
	y: e,
	shapes: [{
		...G("M-7 -9L-8 6L-3 10.5L5 9.5L8.5 3L7 -9Z", "#bae6fd"),
		opacity: .6
	}, K("M-5 4L-2 8L0 7.4L-4 0Z", o3, .7)]
}), sb = ({ frame: e, middle: t }) => ({
	y: t * 2,
	shapes: [
		0,
		1,
		2
	].map((t) => {
		let [n, r] = og(5.5, e * 6 + t * 120);
		return s6(G(X(5, 1.3, .5, 90, n, r * .28), "#facc15"), {
			d: X(5, .8, .5, 90, n, r * .28),
			stroke: void 0
		});
	}).flat()
}), cb = [
	[[353, 354], p3],
	[[355, 356], m3],
	[[
		360,
		361,
		362,
		364,
		365,
		366,
		367,
		369
	], g3]
], lb = (e, t, n) => [
	[[369, 371], ((e) => c3(3, 30, ({ c: t, frame: n, middle: r }, i) => ({
		y: r,
		opacity: i,
		shapes: [
			K(Y(9 + 1.5 * U(t, 12)), e, .25),
			q(Y(9 + 1.5 * U(t, 12)), e, .7, .8),
			K(X(4, 5, .18, t * 3, 4, 7), o3),
			q(pg(4, 9, 11.5, n), o3, .4)
		]
	})))(e)],
	[[370, 372], ((e) => c3(1, 16, ({ c: t }, n) => ({
		x: 9,
		y: 9,
		opacity: n,
		turn: -20,
		shapes: [G(X(8, 4 + 6 * W(t, 0, 6), .35, 0), e), K(X(8, 2 + 4 * W(t, 0, 6), .35, 22), o3)]
	})))(e)],
	[[342, 346], ((e) => ({ c: t, frame: n, middle: r }) => ({
		y: r,
		opacity: .8,
		shapes: l3(4, 14, 12, t + n * .5, e)
	}))(n)],
	[[
		343,
		344,
		347,
		348
	], t]
], ub = [[[362, 366], t6], [[354, 357], n6]], db = [[[347, 348], tb]], fb = [[[356, 357], g6]], pb = {
	"Captain Falcon": [
		[[347, 348], u3(53, i3)],
		[[350, 352], f3(i3)],
		[[357], d3(9, 5, 0, 13, i3)],
		[[359], d3(6, 0, -42, 13, i3)]
	],
	Ganondorf: [
		[[347, 348], u3(71, a3)],
		[[350, 352], f3(a3)],
		[[357], d3(9, 5, 0, 13, a3)],
		[[359], d3(6, 0, -42, 13, a3)]
	],
	Fox: cb,
	Falco: cb,
	Marth: lb("#93c5fd", _3, "#93c5fd"),
	Roy: lb("#fb923c", e6, "#fb923c"),
	Pikachu: ub,
	Pichu: ub,
	Zelda: [
		[[341, 342], o6],
		[[349, 352], a6(10, 36)],
		[[351, 354], a6(1, 18)],
		[[355, 357], r6],
		[[356, 358], i6]
	],
	Sheik: [[[361, 363], r6], [[362, 364], i6]],
	Ness: [[[361, 365], c6], [[
		368,
		369,
		373,
		374
	], l6]],
	Samus: [[[353, 354], u6]],
	Mewtwo: [
		[[351, 352], d6],
		[[353, 356], f6(1, 12)],
		[[355, 358], f6(1, 14)]
	],
	Jigglypuff: [[[
		369,
		370,
		371,
		372
	], m6], [[
		365,
		366,
		367,
		368
	], h6]],
	Mario: db,
	"Dr. Mario": db,
	Luigi: [[[
		347,
		348,
		351,
		353,
		354
	], eb]],
	Link: fb,
	"Young Link": fb,
	Kirby: [
		[[386, 390], _6(!0)],
		[[387, 391], _6(!1)],
		[[394, 397], ab]
	],
	Yoshi: [[[
		341,
		342,
		344
	], rb(8.5)], [[
		357,
		358,
		361,
		362
	], ib]],
	Peach: [[[
		341,
		344,
		345,
		346,
		347,
		348
	], nb]]
}, mb = [
	[[277, 332], rb(7)],
	[[325], ob],
	[[297, 298], ({ frame: e, middle: t }) => ({ shapes: p6(t * 1.5, e) })],
	[[211], sb]
], hb = (e) => new Map(e.flatMap(([e, t]) => e.map((e) => [e, t]))), gb = hb(mb), _b = Object.fromEntries(Object.entries(pb).map(([e, t]) => [e, hb(t)]));
function e8(e, { facing: t, middle: n, rotation: r, before: i }) {
	let a = (_b[m0[e.internalCharacterId]]?.get(e.actionStateId) ?? gb.get(e.actionStateId))?.({
		action: e.actionStateId,
		before: i,
		c: Math.max(0, e.actionStateFrameCounter),
		frame: e.frameNumber,
		rotation: r,
		middle: n
	});
	if (!a) return null;
	let { x: o = 0, y: s = 0, turn: c = 0, size: l = 1, opacity: u = 1, behind: d = !1, shapes: f } = a;
	return {
		x: e.xPosition + o * t,
		y: e.yPosition + s,
		flip: t < 0,
		turn: c,
		size: l,
		opacity: ph(u),
		behind: d,
		shapes: f
	};
}
function t8(e) {
	return [[e.followers, 10], [e.players, 0]].flatMap(([e, t]) => Object.entries(e ?? {}).flatMap(([e, n]) => n?.post ? [{
		key: Number(e) + t,
		playerIndex: Number(e),
		post: n.post,
		pre: n.pre ?? void 0
	}] : []));
}
function n8(e, t, n) {
	return {
		playerIndex: e.playerIndex ?? 0,
		internalCharacterId: e.internalCharacterId ?? 0,
		actionStateId: e.actionStateId ?? 0,
		actionStateFrameCounter: e.actionStateCounter ?? 0,
		xPosition: e.positionX ?? 0,
		yPosition: e.positionY ?? 0,
		facingDirection: e.facingDirection ?? 1,
		shieldSize: e.shieldSize ?? 0,
		lCancelStatus: e.lCancelStatus ?? 0,
		hurtboxCollisionState: e.hurtboxCollisionState ?? 0,
		joystickX: t?.joystickX ?? void 0,
		joystickY: t?.joystickY ?? void 0,
		trigger: t?.trigger ?? void 0,
		frameNumber: n
	};
}
var r8 = m0.indexOf("Zelda"), i8 = m0.indexOf("Sheik"), a8 = p0.indexOf("Zelda"), o8 = p0.indexOf("Sheik");
function s8(e, t) {
	return e === r8 ? a8 : e === i8 ? o8 : t;
}
function c8(e, t, n = {}) {
	let r = dv[e.internalCharacterId];
	if (!r) return null;
	let i = n.since?.start ?? function(e, t) {
		if (!t.getStateOnFrame) return;
		let n = e;
		for (;;) {
			let r = t.getStateOnFrame(e.playerIndex, n.frameNumber - 1);
			if (!r || r.actionStateId !== n.actionStateId || r.actionStateFrameCounter > n.actionStateFrameCounter) return n;
			n = r;
		}
	}(e, n) ?? e, a = h0[e.actionStateId], o = (a === void 0 ? void 0 : r.animationMap.get(a)) ?? r.specialsMap.get(e.actionStateId) ?? a ?? "", s = l8(e, a) ? "" : t[o] ? o : function(e, t, n) {
		return [
			e?.startsWith("Thrown") && n !== void 0 ? `T${f8[m0[n]]}${e.replace("Thrown", "Throw")}` : "",
			e === "CaptureCaptain" ? "TCaptainSpecialHi" : "",
			e === "DamageBind" ? "FuraFura" : "",
			e === "DownReflect" ? "DownBoundU" : "",
			e === "FlyReflectCeil" ? "WallDamage" : ""
		].find((e) => t[e]) ?? (e && /^(Thrown|Capture|Shouldered|DamageIce|Bury|DownReflect|FlyReflect)/.test(e) ? u8 : "Fall");
	}(a, t, n.thrownBy), c = t[s], l = (s === u8 && o !== u8 ? d8 : Math.floor(Math.max(0, e.actionStateFrameCounter))) % (c?.length ?? 1), u = c?.[l], d = u !== void 0 && u.startsWith("frame") ? c?.[Number(u.slice(5))] : u, f = s === "DamageFlyRoll" ? function(e, t) {
		if (!t) return 0;
		let n = e.xPosition - t.xPosition, r = e.yPosition - t.yPosition;
		return Math.atan2(r, n) * 180 / Math.PI - 90;
	}(e, n.since?.previous ?? n.getStateOnFrame?.(e.playerIndex, e.frameNumber - 1)) : tx(e) ? function(e) {
		let t = e.joystickX ?? 0, n = e.joystickY ?? 0;
		return (t === 0 && n === 0 ? Math.PI / 2 : Math.atan2(n, t)) * 180 / Math.PI - (e.facingDirection === -1 ? 180 : 0);
	}(i) : 0, p = s.includes("Jump") || ["SpecialHi", "SpecialAirHi"].includes(s) ? e.facingDirection : i.facingDirection, m = nx(e.playerIndex, n);
	return {
		playerState: e,
		path: d,
		innerColor: m,
		shield: function(e, t, n, r, i) {
			if (!h8.includes(r)) return null;
			let a = r === "GuardDamage" ? t.trigger ?? e.trigger ?? 0 : e.trigger ?? 0, o = 1 - .5 * ((a === 0 ? 1 : a) - .3) / .7, s = e.shieldSize * o / 60 * .85 + .15;
			return {
				cx: e.xPosition + n.shieldOffset[0] * e.facingDirection,
				cy: e.yPosition + n.shieldOffset[1],
				r: n.shieldSize * s,
				color: i
			};
		}(e, i, r, s, m),
		effect: e8(e, {
			facing: p,
			middle: r.shieldOffset[1] * r.scale,
			rotation: tx(e) ? f * p : 0,
			before: n.since?.before ?? n.getStateOnFrame?.(e.playerIndex, i.frameNumber - 1)?.actionStateId
		}),
		outerColor: i.lCancelStatus === 2 ? "red" : e.hurtboxCollisionState === 0 ? "black" : "blue",
		transforms: [
			`translate(${e.xPosition} ${e.yPosition})`,
			`rotate(${f} 0 8)`,
			`scale(${r.scale} ${r.scale})`,
			`scale(${p} 1)`,
			"scale(.1 -.1) translate(-500 -500)"
		],
		animationName: s,
		characterData: r,
		facing: p,
		hands: function(e, t, n, r, i) {
			if (!e) return null;
			let a = Math.sin(i * Math.PI / 180), o = Math.cos(i * Math.PI / 180);
			return e.map((e) => {
				if (!e) return null;
				let i = 0;
				for (; i + 3 < e.length && e[i + 3] <= t;) i += 3;
				let s = i + 3 < e.length ? Math.max(0, t - e[i]) / (e[i + 3] - e[i]) : 0, [c, l] = [1, 2].map((t) => (e[i + t] + (s ? (e[i + 3 + t] - e[i + t]) * s : 0)) / 10);
				return {
					x: n.xPosition + r * c * o - (l - 8) * a,
					y: n.yPosition + 8 + r * c * a + (l - 8) * o
				};
			});
		}(n.hands?.[s], l, e, p, f),
		invulnerable: e.hurtboxCollisionState !== 0
	};
}
var l8 = (e, t = "") => e.actionStateId <= 10 || [
	"YoshiEgg",
	"KirbyYoshiEgg",
	"CaptureWaitKirby",
	"ThrownKirby",
	"ThrownKirbyStar",
	"ThrownCopyStar"
].includes(t) || e.internalCharacterId === i8 && [356, 359].includes(e.actionStateId) || e.internalCharacterId === r8 && [350, 353].includes(e.actionStateId) || m0[e.internalCharacterId] === "Yoshi" && [
	341,
	342,
	344,
	357,
	358,
	361,
	362
].includes(e.actionStateId), u8 = "DamageFlyHi", d8 = 15, f8 = {
	"Captain Falcon": "Captain",
	Fox: "Fox",
	Falco: "Falco",
	Sheik: "Seak",
	Marth: "Mars",
	Peach: "Peach"
};
function p8(e, { actionStateId: t }) {
	return t != null && t >= 239 && t <= 242 ? t8(e).find((e) => e.post.actionStateId === t - 20)?.post.internalCharacterId ?? void 0 : void 0;
}
function m8(e, t, n = "#18181b", r, i) {
	let a = e.owner == null ? null : t.players?.[e.owner]?.post;
	if (!a) return null;
	let o = t.followers?.[e.owner]?.post;
	return {
		x: a.positionX ?? 0,
		y: a.positionY ?? 0,
		facing: (r?.facing ?? a.facingDirection ?? 1) < 0 ? -1 : 1,
		hands: r?.hands ?? null,
		color: n,
		action: a.actionStateId ?? 0,
		counter: Math.max(0, a.actionStateCounter ?? 0),
		partner: o ? {
			x: o.positionX ?? 0,
			y: o.positionY ?? 0
		} : null,
		needles: i
	};
}
var h8 = [
	"GuardOn",
	"Guard",
	"GuardReflect",
	"GuardDamage"
];
function g8(e, t) {
	if (e?.state.frameNumber === t.frameNumber) return e;
	if (!e || t.frameNumber < e.start.frameNumber) return {
		state: t,
		start: t
	};
	let n = t.frameNumber < e.state.frameNumber, r = e.state.actionStateId === t.actionStateId && (n || e.state.actionStateFrameCounter <= t.actionStateFrameCounter);
	return {
		state: t,
		previous: [e.state, e.previous].find((e) => e && e.frameNumber < t.frameNumber),
		...r ? {
			start: e.start,
			before: e.before
		} : {
			start: t,
			before: e.state.actionStateId
		}
	};
}
function _8(e, { internalCharacterId: t, actionStateId: n, actionStateFrameCounter: r, frameNumber: i }) {
	if (e && e.frame >= i && e.frame - i < 15) return e;
	let a = /^(?:Sk)?Special(?:Air)?N(Start|Loop|Can|End)/.exec(dv[t]?.specialsMap.get(n) ?? "")?.[1] ?? "", o = e && e.frame < i ? e : {
		count: 0,
		part: "",
		counter: 0
	}, s = n <= 10 || !a && o.part !== "" && o.part !== "Can" ? 0 : a === "Start" || a === "Loop" ? Math.max(1, o.count) + +(a === o.part && a === "Loop" && r < o.counter) : o.count;
	return {
		count: Math.min(6, s),
		frame: i,
		part: a,
		counter: r
	};
}
var ex = (e) => ["Fox", "Falco"].includes(m0[e.internalCharacterId]);
function tx(e) {
	return ex(e) && [355, 356].includes(e.actionStateId);
}
function nx(e, t) {
	return t.isTeams && t.teamId !== void 0 ? [
		["#991b1b", "#dc2626"],
		["#1e40af", "#2563eb"],
		["#166534", "#16a34a"]
	][t.teamId]?.[t.teamShade ?? 0] ?? "#000000" : [
		"#b91c1c",
		"#1d4ed8",
		"#eab308",
		"#15803d"
	][e] ?? "#000000";
}
var rx = (e, t) => e == null || e < 0 ? hh : nx(e, {
	isTeams: t?.isTeams ?? !1,
	teamId: t?.players?.find((t) => t?.playerIndex === e)?.teamId ?? void 0
}), 
// src/lib/utils/viewer/koEffects.ts
ix = (e) => e == null || e < 0 ? null : e <= 3 ? "blast" : e <= 5 ? "star" : null, ax = .6, ox = 1080;
function sx(e, t, n, r = 1) {
	let i = Math.min(1, Math.max(0, n / 131)), a = 1 - (1 - i) * (1 - i);
	return {
		x: e.x + (t.x - e.x) * a,
		y: e.y + (t.y - e.y) * a,
		scale: ax + -.5 * a,
		angle: ox * i * (r < 0 ? -1 : 1)
	};
}
var cx = .85;
function lx(e, t) {
	let n = (t.xMin + t.xMax) / 2, r = (t.yMin + t.yMax) / 2, i = r + (t.yMax - r) * cx, a = Math.max(0, e.y - i) * Math.tan(30 * Math.PI / 180), o = e.x > n ? Math.max(n, e.x - a) : Math.min(n, e.x + a);
	return {
		x: Math.min(t.xMax, Math.max(t.xMin, o)),
		y: i
	};
}
function ux(e, t) {
	let n = [];
	for (let r of t) {
		let t = ix(r.actionStateId), i = e[r.playerIndex];
		t && i !== void 0 && !ix(i) && n.push({
			...r,
			kind: t
		});
	}
	return n;
}
var dx = (e, t, n) => Math.min(n, Math.max(t, e));
function fx(e, t, n, r = .06) {
	let i = (t.xMax - t.xMin) * r, a = (t.yMax - t.yMin) * r, o = {
		xMin: t.xMin + i,
		xMax: t.xMax - i,
		yMin: t.yMin + a,
		yMax: t.yMax - a
	};
	if (e.kind === "star") return {
		x: dx(e.x, o.xMin, o.xMax),
		y: dx(e.y, o.yMin, o.yMax),
		angle: 0
	};
	let s = n ?? t;
	return {
		x: dx(e.x, s.xMin, s.xMax),
		y: dx(e.y, s.yMin, s.yMax),
		angle: e.actionStateId === 0 ? 90 : e.actionStateId === 1 ? 0 : e.actionStateId === 3 ? -90 : 180
	};
}
var px = {
	blast: 1100,
	star: 700
}, 
// src/lib/components/viewer/GameStateRender.svelte
mx = /* @__PURE__ */ r("<g class=\"viewer-stage edge svelte-1bcaflu\"><!></g>"), hx = /* @__PURE__ */ r("<!><g class=\"viewer-stage svelte-1bcaflu\"><!></g>", 1), gx = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><ellipse cx=\"0\" cy=\"-1.5\" rx=\"13\" ry=\"3.2\" opacity=\"0.35\" class=\"svelte-1bcaflu\"></ellipse><rect x=\"-11\" y=\"-2.6\" width=\"22\" height=\"2.6\" rx=\"1.3\" fill=\"#ffffff\" opacity=\"0.9\" class=\"svelte-1bcaflu\"></rect><rect x=\"-11\" y=\"-2.6\" width=\"22\" height=\"1\" rx=\"0.5\" opacity=\"0.8\" class=\"svelte-1bcaflu\"></rect></g>"), _x = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><g class=\"star-spin svelte-1bcaflu\"><path stroke-width=\"2\" class=\"svelte-1bcaflu\"></path></g></g>"), e5 = /* @__PURE__ */ r("<path stroke-width=\"2\"></path>"), t5 = /* @__PURE__ */ r("<circle opacity=\"0.6\" class=\"svelte-1bcaflu\"></circle>"), n5 = /* @__PURE__ */ r("<!><!><!><!><!>", 1), r5 = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><g class=\"ko-beam svelte-1bcaflu\"><path d=\"M0 -74 Q-26 0 0 74 Q60 64 340 3 L340 -3 Q60 -64 0 -74 Z\" opacity=\"0.55\" class=\"svelte-1bcaflu\"></path><path d=\"M0 -46 Q-16 0 0 46 Q50 38 310 2 L310 -2 Q50 -38 0 -46 Z\" class=\"svelte-1bcaflu\"></path><path d=\"M0 -18 Q-7 0 0 18 Q40 14 270 1 L270 -1 Q40 -14 0 -18 Z\" fill=\"#ffffff\" opacity=\"0.95\" class=\"svelte-1bcaflu\"></path></g></g>"), i5 = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><path class=\"ko-spark svelte-1bcaflu\" fill=\"#ffffff\"></path></g>"), a5 = /* @__PURE__ */ r("<!><g class=\"ko-flash svelte-1bcaflu\"><circle r=\"46\" opacity=\"0.6\" class=\"svelte-1bcaflu\"></circle><circle r=\"26\" fill=\"#ffffff\" class=\"svelte-1bcaflu\"></circle></g><!>", 1), o5 = /* @__PURE__ */ r("<g class=\"ko-star svelte-1bcaflu\"><circle r=\"22\" opacity=\"0.5\" class=\"svelte-1bcaflu\"></circle><path d=\"M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z\" fill=\"#ffffff\" class=\"svelte-1bcaflu\"></path><circle r=\"4\" class=\"svelte-1bcaflu\"></circle></g>"), s5 = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><!></g>"), c5 = /* @__PURE__ */ r("<g class=\"magnifier svelte-1bcaflu\"><clipPath class=\"svelte-1bcaflu\"><circle class=\"svelte-1bcaflu\"></circle></clipPath><circle fill=\"#0b1220\" opacity=\"0.55\" class=\"svelte-1bcaflu\"></circle><g class=\"svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"><path stroke-width=\"2\" class=\"svelte-1bcaflu\"></path></g></g><circle fill=\"none\" stroke=\"#ffffff\" class=\"svelte-1bcaflu\"></circle><g class=\"svelte-1bcaflu\"><path fill=\"#ffffff\" class=\"svelte-1bcaflu\"></path></g></g>"), l5 = /* @__PURE__ */ r("<svg class=\"w-full h-full svelte-1bcaflu\" stroke=\"none\" stroke-width=\"1\"><g class=\"-scale-y-100 svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"><!><!><!><!><!></g></g></svg>"), u5 = {
	hash: "svelte-1bcaflu",
	code: "\n	/* KO effects: CSS animations on inner groups (their parents carry position, direction and size). */.ko-beam.svelte-1bcaflu {transform-box:fill-box;transform-origin:left center; animation: svelte-1bcaflu-ko-beam 1.1s cubic-bezier(0.2, 0.9, 0.3, 1) forwards;}\n	@keyframes svelte-1bcaflu-ko-beam {\n		0% { transform: scale(0.05, 0.5); opacity: 1; }\n		14% { transform: scale(1, 1.1); opacity: 1; }\n		55% { transform: scale(1.05, 0.8); opacity: 0.95; }\n		100% { transform: scale(1.1, 0.05); opacity: 0; }\n	}.ko-flash.svelte-1bcaflu {transform-box:fill-box;transform-origin:center; animation: svelte-1bcaflu-ko-flash 0.55s ease-out forwards;}\n	@keyframes svelte-1bcaflu-ko-flash {\n		0% { transform: scale(0.3); opacity: 1; }\n		100% { transform: scale(1.8); opacity: 0; }\n	}.ko-spark.svelte-1bcaflu {transform-box:fill-box;transform-origin:center;opacity:0; animation: svelte-1bcaflu-ko-spark 0.6s ease-out forwards;}\n	@keyframes svelte-1bcaflu-ko-spark {\n		0% { transform: scale(0) rotate(0deg); opacity: 0; }\n		30% { transform: scale(1.3) rotate(30deg); opacity: 1; }\n		100% { transform: scale(0) rotate(90deg); opacity: 0; }\n	}.ko-star.svelte-1bcaflu {transform-box:fill-box;transform-origin:center; animation: svelte-1bcaflu-ko-star 0.7s ease-in-out forwards;}\n	@keyframes svelte-1bcaflu-ko-star {\n		0% { transform: scale(0) rotate(0deg); opacity: 0; }\n		35% { transform: scale(1.6) rotate(25deg); opacity: 1; }\n		100% { transform: scale(0) rotate(60deg); opacity: 0; }\n	}\n\n	/* Invulnerable / intangible (e.g. respawn platform) — vague opacity blink. */.char-invuln.svelte-1bcaflu { animation: svelte-1bcaflu-invuln-blink 0.5s ease-in-out infinite;}\n	@keyframes svelte-1bcaflu-invuln-blink {\n		0%, 100% { opacity: 1; }\n		50% { opacity: 0.45; }\n	}\n\n	/* A star-KO'd player spins around the middle of what is drawn (its bounding box), whatever the character. */.star-spin.svelte-1bcaflu {transform-box:fill-box;transform-origin:center;}\n\n	/* Stage rendered as thin outlines so the character renders read clearly. The radar shows the whole stage in a\n	   small box: it asks for wider, solid lines (--stage-width, --stage-solid). An element has its own color (--stage-color). */.viewer-stage.svelte-1bcaflu polyline {fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 1.5);opacity:var(--stage-solid, 0.55);}.edge.svelte-1bcaflu polyline {stroke:#2a0714;stroke-width:calc(var(--stage-width, 1.5) + 0.8);}.viewer-stage.svelte-1bcaflu rect {fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 0.5);opacity:var(--stage-solid, 0.2);}\n	/* The off-stage zone, inside the blast zones. */.viewer-stage.svelte-1bcaflu rect:last-child {opacity:calc(var(--stage-solid, 0.4) / 2);}"
}, 
// src/lib/components/viewer/LiveHud.svelte
d5 = /* @__PURE__ */ n("<div class=\"hud-score svelte-14r75ge\"> </div>"), f5 = /* @__PURE__ */ n("<div class=\"hud-countdown svelte-14r75ge\"> </div>"), p5 = /* @__PURE__ */ n("<img alt=\"\"/>"), m5 = /* @__PURE__ */ n("<span></span>"), h5 = /* @__PURE__ */ n("<span class=\"hud-percent svelte-14r75ge\"> <span class=\"hud-pct-sign svelte-14r75ge\">%</span></span>"), g5 = /* @__PURE__ */ n("<span class=\"hud-name svelte-14r75ge\"> </span>"), _5 = /* @__PURE__ */ n("<div class=\"hud-player svelte-14r75ge\"><span class=\"hud-stocks svelte-14r75ge\"></span> <!> <!></div>"), e7 = /* @__PURE__ */ n("<div class=\"live-hud-container svelte-14r75ge\"><div class=\"hud-top svelte-14r75ge\"><div class=\"hud-timer svelte-14r75ge\"> </div> <!></div> <!> <div class=\"hud-bottom svelte-14r75ge\"></div></div>"), t7 = {
	hash: "svelte-14r75ge",
	code: "\n	/* Container-query box so the HUD scales to the live window it's placed in\n	   (full /live page or the small preview), not the viewport. */.live-hud-container.svelte-14r75ge {position:absolute;inset:0;container-type:size;pointer-events:none;\n		/* An overlay element's text outline (-webkit-text-stroke) is inherited — on fonts whose glyphs overlap\n		   inside (6, 9 …) it draws lines through the numbers. The HUD has its own shadows instead. */-webkit-text-stroke:0;\n		/* The look of Froggi's HUD overlays, close to the game's own: white numbers with a black edge and a hard shadow. */--edge: 0.05em 0 #000, -0.05em 0 #000, 0 0.05em #000, 0 -0.05em #000, 0.035em 0.035em #000, -0.035em 0.035em #000,\n			0.035em -0.035em #000, -0.035em -0.035em #000, 0.1em 0.09em #000;font-family:'Roboto Bold Italic', system-ui, sans-serif;font-weight:800;font-synthesis:none;color:#fff;line-height:1;text-shadow:var(--edge);}.hud-top.svelte-14r75ge {position:absolute;top:2cqmin;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:0.8cqmin;}\n	/* Players stay within a 73:60 (the game's) width in the middle — a wide box doesn't scatter them. */.hud-bottom.svelte-14r75ge {position:absolute;left:50%;transform:translateX(-50%);width:min(100cqw, calc(100cqh * 73 / 60));bottom:2.5cqmin;height:15cqmin;}.hud-player.svelte-14r75ge {position:absolute;bottom:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:0.4cqmin;}.hud-name.svelte-14r75ge {font-size:2.4cqmin;color:var(--c);padding:0.15em 0.2em;text-shadow:var(--edge);max-width:22cqmin;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.hud-percent.svelte-14r75ge {font-size:7cqmin;text-shadow:var(--edge);display:inline-block;transform-origin:center; animation: svelte-14r75ge-pct-pop 0.32s ease-out;}.hud-pct-sign.svelte-14r75ge {font-size:0.55em;text-shadow:var(--edge);}.hud-stocks.svelte-14r75ge {display:flex;gap:0.5cqmin;}.stock-icon.svelte-14r75ge {width:2.6cqmin;height:2.6cqmin;object-fit:contain;}.stock-icon--lost.svelte-14r75ge {opacity:0.2;filter:grayscale(1);}.stock-dot.svelte-14r75ge {width:1.4cqmin;height:1.4cqmin;border-radius:50%;background:rgba(255,255,255,0.15);}.stock-dot--on.svelte-14r75ge {background:var(--c);box-shadow:0 0 1.2cqmin var(--c);}.hud-timer.svelte-14r75ge {font-size:5cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge);}.hud-score.svelte-14r75ge {font-size:3cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge);}.hud-countdown.svelte-14r75ge {position:absolute;left:50%;top:42%;transform:translate(-50%, -50%);font-size:18cqmin;text-shadow:var(--edge);\n		animation: svelte-14r75ge-countdown-pop 1s ease-out forwards;}\n	@keyframes svelte-14r75ge-countdown-pop {\n		0% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }\n		15% { transform: translate(-50%, -50%) scale(1); opacity: 1; }\n		80% { opacity: 1; }\n		100% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; }\n	}\n\n	/* Quick pop + shake when the percent changes (re-mounted via {#key}). */\n	@keyframes svelte-14r75ge-pct-pop {\n		0% { transform: scale(1); }\n		25% { transform: scale(1.28) translateX(-0.5cqmin); }\n		50% { transform: scale(1.16) translateX(0.5cqmin); }\n		75% { transform: scale(1.08) translateX(-0.3cqmin); }\n		100% { transform: scale(1); }\n	}"
}, 
// src/lib/components/viewer/ReplayDemo.svelte
n7 = /* @__PURE__ */ n("<!> <!>", 1), r7 = /* @__PURE__ */ n("<div class=\"replay-loading svelte-1grn34r\">Loading demo…</div>"), i7 = /* @__PURE__ */ n("<div class=\"replay-controls svelte-1grn34r\"><button class=\"btn text-sm h-8 px-4 border-secondary rounded\"> </button> <input type=\"range\" min=\"0\" class=\"replay-scrub svelte-1grn34r\"/> <span class=\"replay-frame svelte-1grn34r\"> </span></div>"), a7 = /* @__PURE__ */ n("<div class=\"replay-demo svelte-1grn34r\"><div class=\"replay-stage svelte-1grn34r\"><!></div> <!></div>"), o7 = {
	hash: "svelte-1grn34r",
	code: ".replay-demo.svelte-1grn34r {display:flex;flex-direction:column;gap:0.6rem;width:100%;height:100%;}.replay-stage.svelte-1grn34r {position:relative;flex:1;min-height:0;}.replay-loading.svelte-1grn34r {display:flex;align-items:center;justify-content:center;width:100%;height:100%;opacity:0.5;font-size:0.85rem;}.replay-controls.svelte-1grn34r {display:flex;align-items:center;gap:0.75rem;}.replay-scrub.svelte-1grn34r {flex:1;}.replay-frame.svelte-1grn34r {font-size:0.75rem;opacity:0.5;min-width:3rem;text-align:right;}"
};
function s7(e, t) {
	an(t, !0), tm(e, o7);
	let n = B(t, "src", 3, "/demo/sample-game.json"), r = B(t, "autoplay", 3, !0), i = B(t, "loop", 3, !0), a = B(t, "controls", 3, !1), o = B(t, "camera", 3, "static"), s = B(t, "hud", 3, !1), c = B(t, "ownColors", 3, !1), l = B(t, "stageEdge", 3, !1), u = /* @__PURE__ */ ta(null), d = /* @__PURE__ */ ta(0), f = /* @__PURE__ */ ta(!1), m = /* @__PURE__ */ new Map(), h = null, g = 0, _ = 0, v = 1e3 / 60, y = (e, t) => {
		let n = m.get(t)?.players[e];
		return n?.post ? n8(n.post, n.pre ?? void 0, t) : void 0;
	};
	function b(e) {
		if (I(u)) {
			for (g ||= e, _ += e - g, g = e; _ >= v;) if (_ -= v, sa(d), I(d) >= I(u).frames.length) {
				if (i()) O(d, 0);
				else {
					O(d, I(u).frames.length - 1), te();
					return;
				}
			}
			h = requestAnimationFrame(b);
		}
	}
	function ee() {
		!I(f) && I(u) && (O(f, !0), g = 0, _ = 0, h = requestAnimationFrame(b));
	}
	function te() {
		O(f, !1), h != null && cancelAnimationFrame(h), h = null;
	}
	function ne() {
		I(f) ? te() : ee();
	}
	eh(async () => {
		try {
			let e = await (await fetch(n())).json();
			m = new Map(e.frames.map((e) => [e.frame ?? 0, e])), O(u, e), c0(e.settings.players.filter(Boolean).map((e) => s8(e.characterId ?? 0, e.characterId ?? 0))), r() && ee();
		} catch (e) {
			console.warn("[ReplayDemo] failed to load", n(), e);
		}
	}), th(te);
	let x = /* @__PURE__ */ T(() => I(u)?.frames[I(d)]);
	var S = a7(), re = k(S), ie = k(re), ae = (e) => {
		var t = n7(), n = to(t);
		(function(e, t) {
			an(t, !0), tm(e, u5);
			let n = /* @__PURE__ */ ta(void 0), r = /* @__PURE__ */ ta(0), i = /* @__PURE__ */ ta(0);
			eh(() => {
				let e = new ResizeObserver(() => (O(r, I(n)?.clientWidth ?? 0, !0), O(i, I(n)?.clientHeight ?? 0, !0))), t = () => I(n)?.parentElement && e.observe(I(n).parentElement);
				t();
				let a = setInterval(() => I(n) && (t(), clearInterval(a)), 200);
				return () => (e.disconnect(), clearInterval(a));
			});
			let a = (e, t, n) => e + (t - e) * n, o = (e) => e != null && e >= 0 && e <= 10, s = Math.ceil(px.star / 1e3 * 60), c = /* @__PURE__ */ ta(null), l = /* @__PURE__ */ ta(null), u = [0, 0], d = null, f = 0, m = /* @__PURE__ */ ta({}), h = /* @__PURE__ */ ta({}), g = {};
			function _(e, t, n) {
				let r = s8(t, n ?? function(e) {
					let t = m0[e], n = p0.indexOf(t);
					return n >= 0 ? n : 0;
				}(t));
				g[e] !== r && (g = {
					...g,
					[e]: r
				}, l0(r).then((t) => {
					O(m, {
						...I(m),
						[e]: t
					});
				}).catch(() => setTimeout(() => {
					g[e] === r && (g = {
						...g,
						[e]: -1
					});
				}, 3e3)), d0(r).then((t) => O(h, {
					...I(h),
					[e]: t
				})));
			}
			function v(e) {
				return t.settings?.players?.find((t) => t?.playerIndex === e)?.characterId ?? void 0;
			}
			let y = {}, b = {}, ee = B(t, "showStage", 3, !0), te = B(t, "getStateOnFrame", 3, void 0), ne = B(t, "camera", 3, "static"), x = B(t, "zoom", 3, 1), S = B(t, "fit", 3, "contain"), re = B(t, "ownColors", 3, !1), ie = B(t, "stageEdge", 3, !1), ae = B(t, "koEffects", 3, !0), oe = B(t, "lastFrame", 3, null), se = B(t, "twinkling", 15, !1), ce = /* @__PURE__ */ ta([]), le = 0, ue = {}, de = {}, fe = {}, pe = (e) => {
				let t = fe[e.playerIndex];
				return t != null && e.stocks != null && e.stocks < t;
			}, me = {}, he = (e) => me[e], C = {}, ge = /* @__PURE__ */ new Set();
			th(() => ge.forEach(clearTimeout));
			let _e = [
				"#b91c1c",
				"#1d4ed8",
				"#eab308",
				"#15803d"
			], et = {
				halfWidth: 10,
				height: 22
			}, w = Math.random().toString(36).slice(2, 8), tt = [
				[
					-17,
					.6,
					.6
				],
				[
					17,
					.6,
					.6
				],
				[
					0,
					1,
					1
				]
			], nt = [
				[
					50,
					-44,
					60,
					7
				],
				[
					100,
					30,
					120,
					6
				],
				[
					150,
					-18,
					180,
					8
				],
				[
					200,
					12,
					240,
					5
				],
				[
					250,
					-6,
					300,
					6
				],
				[
					80,
					-58,
					90,
					5
				]
			], at = /* @__PURE__ */ T(() => ne() === "live" || S() === "contain" ? "xMidYMid meet" : "xMidYMid slice"), ot = /* @__PURE__ */ T(() => t.settings?.stageId ?? null), st = /* @__PURE__ */ T(() => I(ot) == null ? void 0 : nh[I(ot)]), ct = /* @__PURE__ */ T(() => ne() === "live" ? "-365 -300 730 600" : I(st)?.viewbox ?? "-365 -300 730 600"), lt = /* @__PURE__ */ T(() => ne() === "live" && I(c) && I(l) != null ? `scale(${I(l)}) translate(${-I(c)[0]} ${-I(c)[1]})` : ""), ut = /* @__PURE__ */ T(() => ({
				isTeams: t.settings?.isTeams ?? !1,
				getStateOnFrame: te()
			})), dt = /* @__PURE__ */ T(() => (() => {
				if (!t.frame) return [];
				let e = [];
				for (let n of t8(t.frame)) {
					let { key: r, playerIndex: i } = n, a = I(m)[i];
					if (!a) continue;
					let o = t.settings?.players?.find((e) => e?.playerIndex === i)?.teamId ?? void 0, s = ix(n.post.actionStateId) === "star", c = he(r), l = (t.frame.frame ?? 0) - (c?.frame ?? 0);
					if (s && (!c || l >= 131)) continue;
					let u = n8(n.post, n.pre, t.frame.frame ?? 0);
					b[r] = _8(b[r], u);
					let d = c8(s ? {
						...u,
						actionStateId: 88,
						actionStateFrameCounter: 0
					} : u, a, {
						...I(ut),
						teamId: o ?? void 0,
						thrownBy: p8(t.frame, n.post),
						hands: I(h)[i],
						...(r >= 10 || !te()) && {
							getStateOnFrame: void 0,
							since: y[r] = g8(y[r], u)
						}
					}), f = d && {
						...d,
						key: r
					};
					if (f && s && c) {
						let e = n.post.positionX ?? 0, t = n.post.positionY ?? 0, r = sx(c, c.end, l, u.facingDirection);
						f.starPlace = `translate(${r.x} ${r.y}) scale(${r.scale}) translate(${-e} ${-t})`, f.starSpin = r.angle;
					}
					f && e.push(f);
				}
				return e;
			})()), ft = /* @__PURE__ */ T(() => (t.frame?.items ?? []).flatMap((e) => {
				let n = rx(e.owner, t.settings), r = r3(e, {
					frame: t.frame?.frame ?? 0,
					owner: m8(e, t.frame, n, I(dt).find((t) => t.key === e.owner), b[e.owner ?? -1]?.count)
				});
				return r ? {
					art: r,
					color: re() ? null : n
				} : [];
			})), pt = /* @__PURE__ */ T(() => I(ct).split(" ").map(Number)), mt = /* @__PURE__ */ T(() => (() => {
				if (ne() === "live" && I(c) && I(l)) {
					let e = I(r) && I(i) ? Math.min(I(r) / 730, I(i) / 600) : 1, t = (I(r) && I(i) ? I(r) / e / 2 : 365) / I(l), n = (I(r) && I(i) ? I(i) / e / 2 : 300) / I(l);
					return {
						xMin: I(c)[0] - t,
						xMax: I(c)[0] + t,
						yMin: I(c)[1] - n,
						yMax: I(c)[1] + n
					};
				}
				let [e, t, n, a] = I(pt);
				return {
					xMin: e,
					xMax: e + n,
					yMin: -(t + a),
					yMax: -t
				};
			})()), ht = /* @__PURE__ */ T(() => ((e) => e ? {
				xMin: e[0][0],
				yMin: e[0][1],
				xMax: e[1][0],
				yMax: e[1][1]
			} : null)(I(st)?.blastZones)), gt = /* @__PURE__ */ T(() => (() => {
				if (ne() !== "live" || !I(l)) return [];
				let e = 34 / I(l), n = e * 1.25;
				return I(dt).flatMap((r) => {
					let i = r.playerState, a = t.frame?.players?.[i.playerIndex]?.post?.actionStateId;
					if (!r.path || r.key >= 10 || o(a) || a === 12 || a === 13) return [];
					let s = i.xPosition, c = i.yPosition;
					if (!(s + et.halfWidth < I(mt).xMin || s - et.halfWidth > I(mt).xMax || c + et.height < I(mt).yMin || c > I(mt).yMax)) return [];
					let l = c + et.height / 2, u = Math.min(I(mt).xMax - n, Math.max(I(mt).xMin + n, s)), d = Math.min(I(mt).yMax - n, Math.max(I(mt).yMin + n, l));
					return [{
						rd: r,
						key: i.playerIndex,
						bx: u,
						by: d,
						r: e,
						m: e * 1.3 / et.height,
						cx: s,
						cy: l,
						angle: Math.atan2(l - d, s - u) * 180 / Math.PI
					}];
				});
			})());
			sh(() => [
				ne(),
				t.frame,
				I(ot),
				x()
			], () => {
				if (ne() !== "live" || !t.frame) return;
				d !== (I(ot) ?? null) && (d = I(ot) ?? null, O(c, null), O(l, null), u = [0, 0]);
				let e = [], n = [];
				for (let [r, i] of Object.entries(t.frame.players ?? {})) {
					if (!i?.post) continue;
					let a = i.post.actionStateId, c = i.post.positionX ?? 0, l = i.post.positionY ?? 0;
					if (ix(a) === "star") {
						let e = he(Number(r)), n = (t.frame.frame ?? 0) - (e?.frame ?? 0);
						if (!e || n > 131 + s) continue;
						let i = sx(e, e.end, n);
						c = i.x, l = i.y;
					} else if (o(a)) continue;
					e.push(c), n.push(l);
				}
				if (e.length) {
					let r = Math.min(...e) - 25, i = Math.max(...e) + 25, o = Math.min(...n) - 25, s = Math.max(...n) + 25, d = (r + i) / 2, p = (o + s) / 2, m = Math.max(i - r, 100), h = Math.max(s - o, 100), g = Math.min(640 / m, 480 / h), _ = t.frame.frame ?? 0, v = Math.min(4, Math.max(1, _ - f));
					f = _;
					for (let e = 0; e < v; e++) {
						O(l, x() * a(I(l) ?? 5, g, .04));
						let e = null, t = I(ot) == null ? void 0 : ah(I(ot));
						if (t) {
							let [[n, r], [i, a]] = t;
							O(l, Math.max(I(l), 730 / (i - n), 600 / (a - r)), !0);
							let o = 365 / I(l), s = 300 / I(l);
							e = {
								x: [n + o, i - o],
								y: [r + s, a - s]
							};
						}
						let n = (e, [t, n]) => Math.min(n, Math.max(t, e)), r = e ? [n(d, e.x), n(p, e.y)] : [d, p], i = I(c) ?? r;
						if (u = [u[0] * .82 + (r[0] - i[0]) * .025, u[1] * .82 + (r[1] - i[1]) * .025], O(c, [i[0] + u[0], i[1] + u[1]]), e) {
							let [t, r] = I(c);
							O(c, [n(t, e.x), n(r, e.y)]), I(c)[0] !== t && (u[0] = 0), I(c)[1] !== r && (u[1] = 0);
						}
					}
				}
			}), sh(() => t.settings?.players, (e) => {
				e && c0(e.filter(Boolean).map((e) => s8(e.characterId ?? 0, e.characterId ?? 0)));
			}), sh(() => t.frame, (e) => {
				for (let [t, n] of Object.entries(e?.players ?? {})) n?.post && _(Number(t), n.post.internalCharacterId ?? 0, v(Number(t)));
			}), sh(() => [
				t.frame,
				ae(),
				oe()
			], () => {
				if (!t.frame || !ae()) return;
				let e = t8(t.frame).map(({ key: e, post: t }) => ({
					playerIndex: e,
					actionStateId: t.actionStateId ?? -1,
					x: t.positionX ?? 0,
					y: t.positionY ?? 0,
					stocks: t.stocksRemaining ?? null
				})), n = t.frame.frame ?? 0, r = [];
				for (let t of ux(ue, e)) if (t.kind === "star") {
					let e = C[t.playerIndex] ?? {
						x: t.x,
						y: t.y
					}, r = I(ot) == null ? void 0 : ah(I(ot)), i = r ? {
						xMin: r[0][0],
						yMin: r[0][1],
						xMax: r[1][0],
						yMax: r[1][1]
					} : I(mt);
					me[t.playerIndex] = {
						frame: n,
						...e,
						end: lx(e, i)
					};
				} else r.push({
					...t,
					...C[t.playerIndex] ?? {}
				});
				for (let [t, i] of Object.entries(me)) {
					let a = e.find((e) => e.playerIndex === Number(t)), o = !!a && ix(a.actionStateId) === "star", s = () => {
						i.twinkled = !0, r.push({
							playerIndex: Number(t),
							actionStateId: 4,
							...i.end,
							kind: "star"
						});
					};
					n < i.frame || !o ? (n >= i.frame && !i.twinkled && s(), delete me[Number(t)]) : !i.twinkled && (pe(a) || n - i.frame >= 131 || oe() != null && n >= oe()) && s();
				}
				for (let e of r) {
					let t = fx(e, I(mt), I(ht)), n = I(dt).find((t) => t.key === e.playerIndex)?.innerColor ?? de[e.playerIndex] ?? _e[e.playerIndex % 10] ?? "#ffffff", r = e.kind === "blast" ? .65 : (I(mt).xMax - I(mt).xMin) / 700 * .64, i = {
						id: ++le,
						kind: e.kind,
						...t,
						color: n,
						size: r
					};
					O(ce, [...I(ce), i]);
					let a = setTimeout(() => {
						ge.delete(a), O(ce, I(ce).filter((e) => e.id !== i.id));
					}, px[e.kind]);
					ge.add(a);
				}
				for (let e of I(dt)) e.innerColor && !e.starPlace && (de[e.key] = e.innerColor);
				ue = Object.fromEntries(e.map((e) => [e.playerIndex, e.actionStateId])), fe = Object.fromEntries(e.map((e) => [e.playerIndex, e.stocks])), C = Object.fromEntries(e.map((e) => [e.playerIndex, {
					x: e.x,
					y: e.y
				}]));
			}), sh(() => I(ce).some((e) => e.kind === "star"), (e) => {
				se(e);
			});
			var _t = df(), en = to(_t), tn = (e) => {
				var r = l5(), i = k(r), a = k(i), o = k(a), s = (e) => {
					var n = hx(), r = to(n), i = (e) => {
						var n = mx();
						fh(k(n), {
							get stageId() {
								return I(ot);
							},
							get frame() {
								return t.frame;
							},
							showBounds: !1
						}), rt(n), R(e, n);
					};
					ep(r, (e) => {
						ie() && e(i);
					});
					var a = A(r);
					fh(k(a), {
						get stageId() {
							return I(ot);
						},
						get frame() {
							return t.frame;
						}
					}), rt(a), R(e, n);
				};
				ep(o, (e) => {
					ee() && e(s);
				});
				var c = A(o);
				mp(c, 17, () => I(dt), (e) => e.key, (e, t) => {
					var n = n5(), r = to(n), i = (e) => {
						var n = gx(), r = k(n), i = A(r, 2);
						rt(n), j(() => {
							z(n, "transform", `translate(${I(t).playerState.xPosition} ${I(t).playerState.yPosition})`), z(r, "fill", I(t).innerColor), z(i, "fill", I(t).innerColor);
						}), R(e, n);
					};
					ep(r, (e) => {
						(I(t).playerState.actionStateId === 12 || I(t).playerState.actionStateId === 13) && e(i);
					});
					var a = A(r), o = (e) => {
						{
							let n = /* @__PURE__ */ T(() => re() ? null : I(t).innerColor);
							_g(e, {
								get art() {
									return I(t).effect;
								},
								get color() {
									return I(n);
								}
							});
						}
					};
					ep(a, (e) => {
						I(t).effect?.behind && e(o);
					});
					var s = A(a), c = (e) => {
						var n = _x(), r = k(n), i = no(r);
						rt(n), j((e) => {
							z(n, "transform", I(t).starPlace), im(r, `transform: rotate(${I(t).starSpin ?? 0}deg)`), z(i, "transform", e), z(i, "d", I(t).path), z(i, "fill", I(t).innerColor), z(i, "stroke", I(t).outerColor);
						}, [() => I(t).transforms.join(" ")]), R(e, n);
					}, l = (e) => {
						var n = e5();
						let r;
						j((e) => {
							z(n, "opacity", I(t).key >= 10 ? .7 : 1), z(n, "transform", e), z(n, "d", I(t).path), z(n, "fill", I(t).innerColor), z(n, "stroke", I(t).outerColor), r = nm(n, 0, "svelte-1bcaflu", null, r, { "char-invuln": I(t).invulnerable });
						}, [() => I(t).transforms.join(" ")]), R(e, n);
					};
					ep(s, (e) => {
						I(t).path && I(t).starPlace ? e(c) : I(t).path && e(l, 1);
					});
					var u = A(s), d = (e) => {
						var n = t5();
						j(() => {
							z(n, "cx", I(t).shield.cx), z(n, "cy", I(t).shield.cy), z(n, "r", I(t).shield.r), z(n, "fill", I(t).shield.color);
						}), R(e, n);
					};
					ep(u, (e) => {
						I(t).shield && e(d);
					});
					var f = A(u), p = (e) => {
						{
							let n = /* @__PURE__ */ T(() => re() ? null : I(t).innerColor);
							_g(e, {
								get art() {
									return I(t).effect;
								},
								get color() {
									return I(n);
								}
							});
						}
					};
					ep(f, (e) => {
						I(t).effect && !I(t).effect.behind && e(p);
					}), R(e, n);
				});
				var l = A(c);
				mp(l, 17, () => I(ft), sp, (e, t) => {
					_g(e, {
						get art() {
							return I(t).art;
						},
						get color() {
							return I(t).color;
						}
					});
				});
				var u = A(l);
				mp(u, 17, () => I(ce), (e) => e.id, (e, t) => {
					var n = s5(), r = k(n), i = (e) => {
						var n = a5(), r = to(n);
						mp(r, 17, () => tt, sp, (e, n) => {
							let r = /* @__PURE__ */ fn(() => p(I(n), 3));
							var i = r5(), a = k(i), o = k(a), s = A(o);
							it(), rt(a), rt(i), j(() => {
								z(i, "transform", `rotate(${I(r)[0]}) scale(${I(r)[1]})`), z(i, "opacity", I(r)[2]), z(o, "fill", I(t).color), z(s, "fill", I(t).color);
							}), R(e, i);
						});
						var i = A(r), a = k(i);
						it(), rt(i), mp(A(i), 17, () => nt, sp, (e, t) => {
							let n = /* @__PURE__ */ fn(() => p(I(t), 4)), r = () => I(n)[3];
							var i = i5(), a = no(i);
							j(() => {
								z(i, "transform", `translate(${I(n)[0]} ${I(n)[1]})`), im(a, `animation-delay: ${I(n)[2]}ms`), z(a, "d", `M0 ${-r() * 2} L${r() * .5} ${-r() * .5} L${r() * 2} 0 L${r() * .5} ${r() * .5} L0 ${r() * 2} L${-r() * .5} ${r() * .5} L${-r() * 2} 0 L${-r() * .5} ${-r() * .5} Z`);
							}), R(e, i);
						}), j(() => z(a, "fill", I(t).color)), R(e, n);
					}, a = (e) => {
						var n = o5(), r = k(n), i = A(r, 2);
						rt(n), j(() => {
							z(r, "fill", I(t).color), z(i, "fill", I(t).color);
						}), R(e, n);
					};
					ep(r, (e) => {
						I(t).kind === "blast" ? e(i) : e(a, -1);
					}), rt(n), j(() => z(n, "transform", `translate(${I(t).x} ${I(t).y}) rotate(${I(t).angle}) scale(${I(t).size})`)), R(e, n);
				}), mp(A(u), 17, () => I(gt), (e) => e.key, (e, t) => {
					var n = c5(), r = k(n), i = no(r), a = A(r), o = A(a), s = k(o), c = no(s);
					rt(o);
					var l = A(o), u = A(l), d = no(u);
					rt(n), j((e) => {
						z(r, "id", `mag-${w}-${I(t).key}`), z(i, "cx", I(t).bx), z(i, "cy", I(t).by), z(i, "r", I(t).r), z(a, "cx", I(t).bx), z(a, "cy", I(t).by), z(a, "r", I(t).r), z(o, "clip-path", `url(#mag-${w}-${I(t).key})`), z(s, "transform", `translate(${I(t).bx} ${I(t).by}) scale(${I(t).m}) translate(${-I(t).cx} ${-I(t).cy})`), z(c, "transform", e), z(c, "d", I(t).rd.path), z(c, "fill", I(t).rd.innerColor), z(c, "stroke", I(t).rd.outerColor), z(l, "cx", I(t).bx), z(l, "cy", I(t).by), z(l, "r", I(t).r), z(l, "stroke-width", I(t).r * .09), z(u, "transform", `translate(${I(t).bx} ${I(t).by}) rotate(${I(t).angle})`), z(d, "d", `M${I(t).r * .96} ${-I(t).r * .28} L${I(t).r * 1.32} 0 L${I(t).r * .96} ${I(t).r * .28} Z`);
					}, [() => I(t).rd.transforms.join(" ")]), R(e, n);
				}), rt(a), rt(i), rt(r), pm(r, (e) => O(n, e), () => I(n)), j(() => {
					z(r, "viewBox", I(ct)), z(r, "preserveAspectRatio", I(at)), z(a, "transform", I(lt));
				}), R(e, r);
			};
			ep(en, (e) => {
				I(ot) != null && e(tn);
			}), R(e, _t), on();
		})(n, {
			get settings() {
				return I(u).settings;
			},
			get frame() {
				return I(x);
			},
			getStateOnFrame: y,
			get camera() {
				return o();
			},
			get ownColors() {
				return c();
			},
			get stageEdge() {
				return l();
			}
		});
		var r = A(n, 2), i = (e) => {
			{
				let t = /* @__PURE__ */ T(() => I(u).settings.players?.[0]?.playerIndex ?? 0), n = /* @__PURE__ */ T(() => I(u).settings.players?.[1]?.playerIndex ?? 1);
				(function(e, t) {
					an(t, !0), tm(e, t7);
					let n = B(t, "p1Name", 3, "Player 1"), r = B(t, "p2Name", 3, "Player 2"), i = B(t, "p1Index", 3, 0), a = B(t, "p2Index", 3, 1), o = B(t, "names", 19, () => ({})), s = B(t, "score", 19, () => [0, 0]), c = B(t, "showScore", 3, !0), l = B(t, "showNames", 3, !0), u = [
						"#ef4444",
						"#3b82f6",
						"#facc15",
						"#22c55e"
					], d = [
						"#ef4444",
						"#3b82f6",
						"#22c55e"
					], f = /* @__PURE__ */ T(() => (t.settings?.players ?? []).filter((e) => e?.playerIndex != null).map((e) => ({
						...e,
						port: e.playerIndex + 1,
						name: o()[e.playerIndex] || (e.playerIndex === i() ? n() : e.playerIndex === a() ? r() : `P${e.playerIndex + 1}`),
						color: t.settings?.isTeams && e.teamId != null ? d[e.teamId] ?? "#fff" : u[e.playerIndex] ?? "#fff",
						post: t.frame?.players?.[e.playerIndex]?.post
					})).sort((e, t) => e.playerIndex - t.playerIndex)), p = (e) => e?.percent == null ? 0 : Math.floor(e.percent), m = (e) => Math.max(0, e?.stocksRemaining ?? 0), h = /* @__PURE__ */ T(() => function(e, t) {
						return e ? !t || t <= 0 ? e : Math.max(0, e - t / 60) : 480;
					}(t.settings?.startingTimerSeconds, t.frame?.frame)), g = /* @__PURE__ */ T(() => `${Math.floor(I(h) / 60)}:${String(Math.floor(I(h) % 60)).padStart(2, "0")}`), _ = /* @__PURE__ */ T(() => t.settings?.startingTimerSeconds && I(h) > 0 && I(h) <= 5 ? Math.ceil(I(h)) : null);
					var v = e7(), y = k(v), b = k(y), ee = no(b, !0), te = A(b, 2), ne = (e) => {
						var t = d5(), n = no(t);
						j(() => mf(n, `${s()?.[0] ?? 0} – ${s()?.[1] ?? 0}`)), R(e, t);
					};
					ep(te, (e) => {
						c() && e(ne);
					}), rt(y);
					var x = A(y, 2), S = (e) => {
						var t = df();
						np(to(t), () => I(_), (e) => {
							var t = f5(), n = no(t, !0);
							j(() => mf(n, I(_))), R(e, t);
						}), R(e, t);
					};
					ep(x, (e) => {
						I(_) && e(S);
					});
					var re = A(x, 2);
					mp(re, 23, () => I(f), (e) => e.playerIndex, (e, t, n) => {
						var r = _5(), i = k(r);
						mp(i, 20, () => [
							,
							,
							,
							,
						], sp, (e, n, r, i) => {
							var a = df(), o = to(a), s = (e) => {
								var n = p5();
								let i;
								j((e, t) => {
									i = nm(n, 1, "stock-icon svelte-14r75ge", null, i, { "stock-icon--lost": e }), z(n, "src", t);
								}, [() => r >= m(I(t).post), () => i0(`/image/characters/${I(t).characterId}/0/stock.png`)]), R(e, n);
							}, c = (e) => {
								var n = m5();
								let i;
								j((e) => i = nm(n, 1, "stock-dot svelte-14r75ge", null, i, { "stock-dot--on": e }), [() => r < m(I(t).post)]), R(e, n);
							};
							ep(o, (e) => {
								I(t).characterId == null ? e(c, -1) : e(s);
							}), R(e, a);
						}), rt(i);
						var a = A(i, 2);
						np(a, () => p(I(t).post), (e) => {
							var n = h5(), r = k(n, !0);
							it(), rt(n), j((e) => mf(r, e), [() => p(I(t).post)]), R(e, n);
						});
						var o = A(a, 2), s = (e) => {
							var n = g5(), r = no(n, !0);
							j(() => mf(r, I(t).name)), R(e, n);
						};
						ep(o, (e) => {
							l() && e(s);
						}), rt(r), j(() => im(r, `left: ${50 + (I(n) - (I(f).length - 1) / 2) * 22}%; --c: ${I(t).color ?? ""}`)), R(e, r);
					}), rt(re), rt(v), j(() => mf(ee, I(g))), R(e, v), on();
				})(e, {
					get settings() {
						return I(u).settings;
					},
					get frame() {
						return I(x);
					},
					get p1Index() {
						return I(t);
					},
					get p2Index() {
						return I(n);
					}
				});
			}
		};
		ep(r, (e) => {
			s() && e(i);
		}), R(e, t);
	}, oe = (e) => {
		R(e, r7());
	};
	ep(ie, (e) => {
		I(u) && I(x) ? e(ae) : e(oe, -1);
	}), rt(re);
	var se = A(re, 2), ce = (e) => {
		var t = i7(), n = k(t), r = no(n, !0), i = A(n, 2);
		(function(e) {
			if (C) {
				var t = !1, n = () => {
					if (!t) {
						if (t = !0, ns(e, "value")) {
							var n = e.value;
							z(e, "value", null), e.value = n;
						}
						if (ns(e, "checked")) {
							var r = e.checked;
							z(e, "checked", null), e.checked = r;
						}
					}
				};
				e[de] = n, ht(n), fc();
			}
		})(i);
		var a = no(A(i, 2), !0);
		rt(t), j(() => {
			mf(r, I(f) ? "Pause" : "Play"), z(i, "max", I(u).frames.length - 1), mf(a, I(x)?.frame ?? 0);
		}), ef("click", n, ne), ef("input", i, te), lm(i, () => I(d), (e) => O(d, e)), R(e, t);
	};
	ep(se, (e) => {
		a() && I(u) && e(ce);
	}), rt(S), R(e, S), on();
}
(function(e) {
	for (var t = 0; t < e.length; t++) gd.add(e[t]);
	for (var n of _d) n(e);
})(["click", "input"]);
// site-viewer/main.ts
var c7 = import.meta.url.replace(/[^/]*$/, "");
((e) => r0 = e.replace(/\/$/, ""))(c7), document.querySelectorAll("[data-froggi-viewer]").forEach((e) => {
	(function(e, t) {
		var n = _e;
		et(!1);
		try {
			return hf(e, t);
		} finally {
			et(n);
		}
	})(s7, {
		target: e,
		props: {
			src: `${c7}sample-game.json`,
			hud: !0,
			camera: "live",
			controls: !1
		}
	});
});
