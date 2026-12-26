// node_modules/svelte/src/internal/shared/utils.js
var de = Array.isArray, dt = Array.prototype.indexOf, ff = Array.prototype.includes, mf = Array.from, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyDescriptors, s = Object.prototype, c = Array.prototype, l = Object.getPrototypeOf, u = Object.isExtensible, d = Object.prototype.hasOwnProperty;
function f(e) {
	return typeof e == "function";
}
var p = () => {}, 
// node_modules/svelte/src/internal/client/constants.js
m = 1 << 24, h = 2048, g = 4096, _ = 8192, v = 16384, y = 32768, b = 1 << 25, x = 65536, S = 1 << 19, ee = 1 << 28, C = 1 << 21, te = 1 << 22, ne = 1 << 23, w = 1 << 26, re = Symbol("$state"), ie = Symbol("component"), ae = Symbol("legacy props"), oe = Symbol("attributes"), se = Symbol("class"), ce = Symbol("style"), le = Symbol("text"), ue = Symbol("form reset"), e = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), 
// node_modules/svelte/src/constants.js
fe = {}, pe = Symbol("uninitialized");
function me(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var T = !1;
function he(e) {
	T = e;
}
var ge = !1;
function _e(e) {
	ge = e;
}
var E;
function et(e) {
	if (e === null) throw me(), fe;
	return E = e;
}
function tt() {
	return et(/* @__PURE__ */ _a(E));
}
function nt(e) {
	if (T) {
		if (/* @__PURE__ */ _a(E) !== null) throw me(), fe;
		E = e;
	}
}
function rt(e = 1) {
	if (T) {
		for (var t = e, n = E; t--;) n = /* @__PURE__ */ _a(n);
		E = n;
	}
}
function it(e = !0) {
	for (var t = 0, n = E;;) {
		if (co(n) === 8) {
			var r = go(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ _a(n);
		e && ho(n), n = i;
	}
}
function at(e) {
	if (!e || co(e) !== 8) throw me(), fe;
	return go(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function ot(e) {
	return e === this.v;
}
function st(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function ct(e) {
	return !st(e, this.v);
}
// node_modules/svelte/src/internal/shared/errors.js
function lt(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function ut(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function t(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
// node_modules/svelte/src/internal/client/dom/task.js
var ft = [];
function pt() {
	var e = ft;
	ft = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function mt(e) {
	if (ft.length === 0 && !dr) {
		var t = ft;
		queueMicrotask(() => {
			t === ft && pt();
		});
	}
	ft.push(e);
}
function ht() {
	for (; ft.length > 0;) pt();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var gt = ~(h | g);
function _t(e, t) {
	e.f = e.f & gt | t;
}
function en(e) {
	e.f & 512 || e.edges === null ? _t(e, 0) : _t(e, g);
}
// node_modules/svelte/src/internal/client/context.js
var tn = null;
function nn(e) {
	tn = e;
}
function rn(e, t = !1, n) {
	tn = {
		p: tn,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: P,
		l: null
	};
}
function an(e) {
	var t = tn, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ds(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, tn = t.p, on(e);
}
function on(e = {}) {
	return i(e, ie, { value: !0 }), e;
}
function sn() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var cn = null;
function ln(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function un(e) {
	var t = 2 | h;
	return P !== null && (P.f |= S), {
		ctx: tn,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: ot,
		f: t,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: pe,
		wv: 0,
		parent: P,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function D(e) {
	let t = /* @__PURE__ */ un(e);
	return sl(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function dn(e) {
	let t = /* @__PURE__ */ un(e);
	return t.equals = ct, t;
}
function fn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) ac(t[n]);
	}
}
function pn(e) {
	var t = P, n = e.parent;
	if (!gc && n !== null && e.v !== pe && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), en(e), e.v;
	al(n);
	try {
		return fn(e), _u(e);
	} finally {
		al(t);
	}
}
function mn(e) {
	if (mu(e)) {
		var t = lr?.records, n = t?.get(e), r = n === void 0 ? null : fu(e);
		if (n !== void 0 && lu(n.deps, n.dv, r)) {
			if (pu(r)) return;
			t.delete(e), id(e, n);
		} else pn(e);
	}
}
function hn(e) {
	return e;
}
function gn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && ud(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var _n = null, er = null, tr = null, nr = null, O = null;
function rr(e) {
	O = e;
}
function ir(e) {
	var t = O = {
		reverted_values: new Map(O?.reverted_values),
		derived_cache: null,
		parent: O
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function ar(e, t) {
	for (var n = O; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === sr(e)) continue;
			r.set(t, {
				v: t.v,
				wv: su(),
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
		er === null ? _n = er = this : (er.next = this, this.prev = er), er = this;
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
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, g), this.revalidate_branch(t));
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
		if (tr = nr = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (O?.derived_cache?.clear(), this.started = !0, ei = this.id, this.#a !== null) {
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
					for (let e of this.#o) _t(e, 0);
					for (let e of i) _t(e, 0);
				}
				this.#o = [];
				for (let e of o) gi(e, 0);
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
		if (tr = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, g);
		}
		if (pr = fr = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, ln).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
			ci = !0, fi(n, fi(r));
		} finally {
			ci = p, li = m;
		}
		this.#i?.resolve();
		var h = tr;
		if (this.#n?.size || this.#o.length !== 0 && h === null || this.#C(), h !== null && O !== null) for (let [e, t] of O.reverted_values) h.previous.get(e)?.wv !== t.wv && O.reverted_values.delete(e);
		return h;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : mu(i) && ud(i);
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
			var n = e[t], r = n.f & (h | g);
			r !== 0 && (this.#v(n, n.dv === null ? g : r), _t(n, 0));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = function(e, t) {
			for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
			return n;
		}(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === pe && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & ne) !== 0,
			assigned: (e.f & w) !== 0
		}), a !== void 0 && this.previous.set(e, a)), gc ? ar(e) : a !== void 0 && (O?.reverted_values.set(e, a), O?.derived_cache?.clear());
		var s = {
			v: t,
			wv: n ? e.wv : su(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & te) !== 0
		};
		this.current.set(e, s), ci && (li ??= /* @__PURE__ */ new Set()).add(e), or?.set(e, s), n && au(), cr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && function(e, t) {
			au(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | ne : e.f & ~ne, e.f & 2 && (e.f |= w, en(e));
		}(e, s), n || (hr++, this.mark(e, h, i));
	}
	deactivate() {
		tr = nr = lr = null;
	}
	flush() {
		var e = ir(this.previous);
		try {
			this.#f();
		} finally {
			mr = 0, pr = fr = ur = null, O = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, k?.size ? k : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, k?.size ? k : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (hd(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = ir();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					O = t.parent;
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
		if (tr === null) {
			let t = tr = new e();
			nr === null && !dr && mt(() => {
				t.started || t.flush();
			});
		}
		return tr;
	}
	activate() {
		tr = this, lr = this, ei !== this.id && (ei = null);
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
		if (r !== null) for (var i = sn(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== P) {
				var l = (c & h) === 0;
				if (fs && c & 131072) {
					if (!this.is_fork) {
						l && _t(s, t);
						var u = s;
						pi.size === 0 && mt(mi), pi.set(u, this);
					}
				} else if (c & 2) {
					l && _t(s, t);
					var d = s;
					cr?.delete(d), d.mv !== hr && (d.mv = hr, this.mark(d, g, n));
				} else if (l) {
					var f = s;
					c & 16 && ui !== null && (_t(f, t), ui.add(f)), n === null ? this.schedule(f, t) : (_t(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		ur = e, nr === this || !this.started && !this.is_fork && e === N || !this.started && !this.is_fork && this.prev === null && this.next === null && lr === null ? this.#x(e, t) : (e.f & 2097152 || (t = g), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || _t(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && id(n, r), od(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? _n = t : e.next = t, t === null ? er = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ai(e) {
	return oi(e);
}
function oi(e) {
	var t = dr, n = lr === tr ? null : lr;
	dr = !0;
	try {
		var r;
		for (e && (oi(), r = e());;) {
			if (ht(), tr === null) return r;
			tr.flush();
		}
	} finally {
		dr = t, lr = n;
	}
}
function si() {
	try {
		ut();
	} catch (e) {
		ss(e, ur);
	}
}
var ci = !1, li = null, ui = null, k = null;
function di(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function fi(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !tr?.is_skipped(i) && !di(i) && mu(i)) {
			ui = /* @__PURE__ */ new Set();
			var a = dl;
			if (ud(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && oc(i), ui?.size > 0) {
				var o = O;
				t !== null && ir(t);
				var s = k;
				k = new Map(t);
				try {
					for (let e of ui) {
						if (e.f & 24576 || tr?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ui.has(n) && (ui.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || tr?.is_skipped(n) || ud(n);
						}
					}
				} finally {
					k = s, ui?.clear(), O = o;
				}
			}
			if (dl !== a && tr !== null && li !== null) for (let e of li) {
				var c = tr.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		li?.clear();
	}
	return ui = null, t;
}
var pi = /* @__PURE__ */ new Map();
function mi() {
	ai(() => {
		let e = pi;
		pi = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = hi.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || _t(t, g), mu(t) === !1) || sa(e);
		}
	});
}
var hi = /* @__PURE__ */ new WeakMap();
function gi(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		_t(e, 0);
		for (var n = e.first; n !== null;) gi(n, t), n = n.next;
	}
}
function _i(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: ot,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ea(e, t) {
	let n = _i(e, t);
	return sl(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function ta(e, t = !1, n = !0) {
	let r = _i(e);
	return t || (r.equals = ct), r;
}
function na(e) {
	if (N !== null) {
		var t = N.f;
		(t & 131072 || !rl && t & 4194322) && sn() && (ol === null || !ol.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function A(e, t, n = !1) {
	return na(e), ra(e, t, n);
}
function ra(e, t, n = !1) {
	return aa(e, n ? ua(t) : t, pr);
}
function ia(e, t) {
	return na(e), aa(e, t, pr);
}
function aa(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = or?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = ii.ensure();
		(e.f & 67110914) == 2050 && pn(e), a.capture(e, t, r, !1, n), sn() && P !== null && !(P.f & 6240) && function(e) {
			nl !== null && (ul ??= []).push(e);
		}(e);
	} else gc && ar(e);
	return t;
}
function oa(e, t = 1) {
	var n = F(e), r = t === 1 ? n++ : n--;
	return ia(e, n), r;
}
function sa(e) {
	ia(e, e.v + 1);
}
function ca(e) {
	ra(e, e.v + 1);
}
function la(e) {
	return ((gc && e.wv <= _c ? O?.reverted_values.get(e) : void 0) ?? or?.get(e) ?? e).v;
}
function ua(e) {
	if (typeof e != "object" || !e || re in e || ie in e) return e;
	let t = l(e);
	if (t !== s && t !== c) return e;
	var n = /* @__PURE__ */ new Map(), r = de(e), i = /* @__PURE__ */ ea(0), o = null, f = _l, p = (e) => {
		if (_l === f) return e();
		var t = N, n = _l;
		il(null), eu(f);
		var r = e();
		return il(t), eu(n), r;
	};
	r && n.set("length", /* @__PURE__ */ ea(e.length, o));
	var m = (e, t) => p(() => {
		var e = t?.writable ? t.value : pe, n = /* @__PURE__ */ ea(e, o);
		try {
			n.v = ua(e);
		} catch {}
		return n;
	});
	return new Proxy(e, {
		defineProperty(e, t, r) {
			"value" in r && r.configurable !== !1 && r.enumerable !== !1 && r.writable !== !1 || function(e) {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), na(i);
			var a = n.get(t);
			return a === void 0 ? p(() => {
				var e = /* @__PURE__ */ ea(r.value, o);
				return n.set(t, e), e;
			}) : ra(a, r.value, !0), !0;
		},
		deleteProperty(e, t) {
			na(i);
			var r = n.get(t);
			if (r === void 0) {
				var o = a(e, t);
				if (o === void 0) return !0;
				r = m(t, o), n.set(t, r);
			} else if (sr(r) === pe) return gc && ar(r, i), !0;
			return ra(r, pe), ca(i), !0;
		},
		get(r, i, s) {
			if (i === re) return e;
			var c = n.get(i);
			if (c === void 0) {
				var l = i in r, u = l ? a(r, i) : void 0;
				(!l || u?.writable || !u && N !== null) && (c = p(() => /* @__PURE__ */ ea(u ? ua(r[i]) : pe, o)), n.set(i, c));
			}
			if (c !== void 0) {
				var d = F(c);
				return d === pe ? Reflect.get(t, i, s) : d;
			}
			return Reflect.get(r, i, s);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i === void 0 && r === void 0 && N !== null && (i = m(t, r), n.set(t, i)), i !== void 0) {
				var a = F(i);
				if (a === pe) return;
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
			if (r === re) return !0;
			var i = n.get(r), s = i === void 0 && Reflect.has(e, r);
			return i !== void 0 || (P !== null || N !== null) && (!s || a(e, r)?.writable) ? (i === void 0 && (i = p(() => /* @__PURE__ */ ea(s ? ua(e[r]) : pe, o)), n.set(r, i)), F(i) !== pe || r in t) : s;
		},
		set(e, o, c, l) {
			na(i);
			var d = n.get(o), f = a(e, o), h = d === void 0 ? f !== void 0 : sr(d) !== pe;
			if (!h && f === void 0 && o in e && (!(a(t, o) ?? a(s, o))?.writable || !u(e))) return !0;
			if (r && o === "length") for (var g = c; g < sr(d); g += 1) {
				var _ = n.get(g + "");
				_ === void 0 && g in e && (_ = m(g + "", a(e, g)), n.set(g + "", _)), _ !== void 0 && ra(_, pe);
			}
			if (d === void 0) (!h || f?.writable) && (d = m(o, f), ra(d, ua(c)), n.set(o, d));
			else {
				var v = p(() => ua(c));
				ra(d, v);
			}
			if (f?.set && f.set.call(l, c), !h) {
				if (r && typeof o == "string") {
					var y = n.get("length"), b = Number(o);
					Number.isInteger(b) && b >= sr(y) && ra(y, b + 1);
				}
				ca(i);
			}
			return !0;
		},
		ownKeys(e) {
			F(i);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = n.get(e);
				return t === void 0 || la(t) !== pe;
			});
			for (var [r, a] of n) la(a) !== pe && !d.call(e, r) && t.push(r);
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
var da, fa = t, pa = t;
function ma() {
	return document.createTextNode("");
}
function ha() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function ga(e) {
	return fa.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function _a(e) {
	return pa.call(e);
}
function eo(e, t) {
	if (!T) return /* @__PURE__ */ ga(e);
	var n = /* @__PURE__ */ ga(E);
	if (n === null) n = po(E, ma());
	else if (t && co(n) !== 3) {
		var r = ma();
		return mo(n, r), et(r), r;
	}
	return t && so(n), et(n), n;
}
function to(e, t = !1) {
	if (!T) {
		var n = /* @__PURE__ */ ga(e);
		return n instanceof Comment && go(n) === "" ? /* @__PURE__ */ _a(n) : n;
	}
	if (t) {
		if (co(E) !== 3) {
			var r = ma();
			return E && mo(E, r), et(r), r;
		}
		so(E);
	}
	return E;
}
function j(e, t = !1) {
	if (!T) return /* @__PURE__ */ ga(e);
	var n = eo(e, t);
	return nt(e), n;
}
function M(e, t = 1, n = !1) {
	let r = T ? E : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ _a(r);
	if (!T) return r;
	if (n) {
		if (co(r) !== 3) {
			var a = ma();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : mo(r, a), et(a), a;
		}
		so(r);
	}
	return et(r), r;
}
function no() {
	return k !== null && (P.f & y) !== 0;
}
function ro(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function io() {
	return document.createDocumentFragment();
}
function ao(e = "") {
	return document.createComment(e);
}
function oo(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function so(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && co(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function co(e) {
	if (e != null) return e.nodeType;
}
function lo(e) {
	return e.nodeName;
}
function uo(e) {
	return e.lastChild;
}
function fo(e) {
	return e.parentNode;
}
function po(e, t) {
	return e.appendChild(t);
}
function mo(e, t) {
	e.before(t);
}
function ho(e) {
	e.remove();
}
function go(e) {
	return e.nodeValue;
}
function _o(e, t) {
	return e.getAttribute(t);
}
function es(e, t) {
	e.removeAttribute(t);
}
function ts(e, t) {
	return e.hasAttribute(t);
}
function ns(e, t) {
	return document.importNode(e, t);
}
function rs(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function is(e, t) {
	e.style.removeProperty(t);
}
function as(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function os(e) {
	var t = P;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	ss(e, t);
}
function ss(e, t) {
	if (e === fe) throw e;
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
function cs(e) {
	P === null && (N === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}({ rune: e }), function(e) {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), gc && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}({ rune: e });
}
function ls(e, t) {
	var n = P;
	n !== null && n.f & 8192 && (e |= _);
	var r = {
		ctx: tn,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | h | 512,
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
		r: cn
	}, i = r;
	if (e & 4) fr === null ? ii.ensure().schedule(r, h) : fr.push(r);
	else if (t !== null) {
		try {
			ud(r);
		} catch (e) {
			throw ac(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= x));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), N !== null && N.f & 2 && !(e & 64))) {
		var a = N;
		(a.effects ??= []).push(i);
	}
	return r;
}
function us(e) {
	cs("$effect");
	var t = P.f;
	if (!N && t & 32 && tn !== null && !tn.i) {
		var n = tn;
		(n.e ??= []).push(e);
	} else return ds(e);
}
function ds(e) {
	return ls(4, e);
}
var fs = !1;
function ps(e) {
	return ls(4, e);
}
function ms(e, t = 0) {
	return ls(t, e);
}
function hs(e, t = [], n = [], r = []) {
	(
	// node_modules/svelte/src/internal/client/reactivity/async.js
	function(e, t, n, r) {
		r(t.map(sn() ? un : dn));
	})(r, t, n, (t) => {
		ls(0, () => {
			e(...t.map(F));
		});
	});
}
function gs(e, t = 0) {
	return ls(16 | t, e);
}
function _s(e, t = 0) {
	return ls(m | t, e);
}
function ec(e) {
	return ls(32 | S, e);
}
function tc(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = gc, r = _c, i = O, a = N;
		el(!0), il(null);
		try {
			t.call(null);
		} catch (t) {
			ss(t, e.parent);
		} finally {
			el(n, r), rr(i), il(a);
		}
	}
}
function nc(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && oc(r), ic(r)) : ac(r, t), r = i;
	}
}
function rc(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (oc(t), ic(t)) : t.f & 32 || ac(t), t = n;
	}
}
function ic(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = ri.length - 1; t >= 0; t--) e.wv >= ri[t] && ni[t].push(e);
	}(e);
}
function ac(e, t = !0) {
	var n = !1;
	t && e.nodes !== null && e.nodes.end !== null && (function(e, t) {
		for (; e !== null;) {
			var n = e === t ? null : /* @__PURE__ */ _a(e);
			ho(e), e = n;
		}
	}(e.nodes.start, e.nodes.end), n = !0), e.f |= b, nc(e, t && !n), ld(e);
	var r = e.nodes && e.nodes.t;
	if (r !== null) for (let e of r) e.stop();
	tc(e), e.f ^= b, e.f |= v;
	var i = e.parent;
	i !== null && i.first !== null && oc(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function oc(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function sc(e, t, n = !0) {
	var r = [];
	e.f |= 256, cc(e, r, !0);
	var i = () => {
		n && ac(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = O, s = () => {
			if (!--a) {
				var e = O;
				try {
					o && (o.derived_cache?.clear(), rr(o)), i();
				} finally {
					o && rr(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function cc(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= _;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				cc(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function lc(e) {
	if (e.f & 8448) {
		var t = (e.f & ee) === 0;
		t && (e.f &= -257), uc(e, !0, t);
	}
}
function uc(e, t, n) {
	e.f &= ~_, e.f & 6144 && ii.ensure().schedule(e, g);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || uc(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function dc(e, t) {
	if (e.nodes) for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
		var i = n === r ? null : /* @__PURE__ */ _a(n);
		po(t, n), n = i;
	}
}
// node_modules/svelte/src/internal/client/legacy.js
var fc = null, 
// node_modules/svelte/src/internal/client/dom/elements/misc.js
pc = !1;
function mc() {
	pc || (pc = !0, function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(document, "reset", (e) => {
		if (!(e.target instanceof HTMLFormElement)) return;
		let t = e.target;
		Promise.resolve().then(function n() {
			if (e.eventPhase !== Event.NONE) setTimeout(n);
			else if (!e.defaultPrevented) {
				var r = Reflect.get(HTMLFormElement.prototype, "elements", t);
				for (let e of r) e[ue]?.();
			}
		});
	}, { capture: !0 }));
}
function hc(e, t, n, r = n) {
	e.addEventListener(t, () => (
	// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
	function(e) {
		var t = N, n = P;
		il(null), al(null);
		try {
			return e();
		} finally {
			il(t), al(n);
		}
	})(n));
	let i = e[ue];
	e[ue] = i ? () => {
		i(), r(!0);
	} : () => r(!0), mc();
}
// node_modules/svelte/src/internal/client/runtime.js
var gc = !1, _c = 0;
function el(e, t = dl) {
	gc = e, _c = t;
}
var tl = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, N = null, nl = null, rl = !1;
function il(e) {
	N = e;
}
var P = null;
function al(e) {
	P = e;
}
var ol = null;
function sl(e) {
	N !== null && (N.f & 2097152 || N.f & 2) && (ol ??= /* @__PURE__ */ new Set()).add(e);
}
var cl = null, ll = null, ul = null, dl = 1, fl = [], pl = 1, ml = 1;
function hl() {
	return ml - pl - (cl === null ? 0 : cl.length);
}
var gl = 0, _l = 0;
function eu(e) {
	_l = e;
}
var tu = 0, nu = null, ru = 0, iu = 0;
function au() {
	(tu !== 0 || or !== null) && (nu?.clear(), iu++, ru = gr());
}
function ou() {
	tu = 0, nu = null;
}
function su(e = !1) {
	return e || au(), ++dl;
}
function cu(e) {
	return or === null ? (mn(e), e.wv) : e.f & 2 ? hn(e).wv : (or.get(e) ?? e).wv;
}
function lu(e, t, n = null) {
	if (e !== null) {
		tu !== 0 && or !== null && (tu += t.length) > 1e5 && (nu ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = cu(e[r]);
			if (pu(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function uu(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (pu(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (or === null ? mn(a) : o = hn(a), pu(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (uu(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (cu(a) > t) return !0;
	}
	return !1;
}
function du(e) {
	return !!(e.f & 4194320) && lr?.get_record(e) || e;
}
function fu(e) {
	var t = e.f & 2 ? e.parent : e;
	return pu(t) ? null : t;
}
function pu(e) {
	return e !== null && !!(e.f & 16384);
}
function mu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = fu(e);
	if (t & 67108864) {
		if (uu(e.deps, e.wv, n)) return !0;
	} else {
		var r = du(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (tu !== 0 && (t & 514) == 2 && or === null) {
			var o = e, s = ru;
			if (o.mv === s) return !1;
			if (!lu(i, a, n)) return !0;
			s === ru && !pu(n) && (o.mv = s);
		} else if (!lu(i, a, n)) return !0;
	}
	return pu(n) || t & 512 && _t(e, 0), !1;
}
function hu(e, t, n, r = h) {
	var i = e.reactions;
	if (i !== null && !(ol !== null && ol.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, hu(s, t, n, g);
		} else t === o && ii.ensure().schedule(t, r);
	}
}
var gu = null;
function _u(e) {
	var t = cl, n = pl, r = ll, i = ul, a = N, o = nl, s = ol, c = tn, l = rl, u = _l, d = e.f, f = e.deps;
	pl = ml, ul = ll = cl = null, N = d & 96 ? null : e, ol = null, nl = e, nn(e.ctx), rl = !1, _l = ++gl;
	var p = gu;
	gu = null;
	try {
		e.f |= C;
		var m = (0, e.fn)();
		if (e.f |= y, td(e, d, m, !1), ul !== null && sn() && !rl && ml > pl && !(e.f & 6146)) for (var h = gr(), g = 0; g < ul.length; g++) hu(ul[g], e, h);
		return ul !== null && a !== null && a === o && a !== e && (i === null ? i = ul : i.push(...ul)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = os(t);
		} finally {
			td(e, d, _, _ === t);
		}
		return _;
	} finally {
		gu?.signal, cl !== null && ed(cl, cl.length), f !== null && ed(f, hl()), e.f ^= C, ml = pl, pl = n, cl = t, ll = r, ul = i, N = a, nl = o, ol = s, nn(c), rl = l, _l = u, gu = p;
	}
}
function ed(e, t) {
	if (pl === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = fl.pop();
}
function td(e, t, n, r) {
	var i = e.deps, a = ml - pl, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && gc) (function(e, t, n, r, i) {
			for (var a = 0, o = hl(), s = 0; s < t; s++) {
				var c = s < o ? e[s] : cl[s - o];
				a = Math.max(a, md(c));
			}
			tl = {
				v: r,
				wv: a,
				e: i,
				assigned: (n & w) !== 0
			};
		})(i, a, t, n, r);
		else if (t & 2 && or === null && _n !== null && _n.next !== null && rd(e, t), cl === null && or === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && nd(e, n, r);
		} else (function(e, t, n, r, i) {
			var a = !(t & 4194304) && (t & 32784) != 32784 ? !1 : lr !== null && lr === tr, o = e.deps, s = o, c = hl();
			(cl !== null || c !== o?.length) && (s = c === 0 ? cl : o.slice(0, c).concat(cl ?? []));
			var l = (!a && or === null ? e.dv : ll) ?? [];
			if (or === null) for (var u = 0; u < n; u++) l[u] = s[u].wv;
			else for (u = 0; u < n; u++) {
				var d = s[u];
				d.f & 2 ? l[u] ??= -1 : l[u] = (or.get(d) ?? d).wv;
			}
			if (or !== null && t & 2) {
				var f = e, p = or.get(f);
				for (a = p !== void 0 && p.wv !== f.wv, u = 0; !a && u < n; u++) d = s[u], a = l[u] !== d.wv || !!(d.f & 6144);
				a || rd(f, t);
			}
			l.length !== n && (l.length = n);
			var m = a || ad(e), h = N !== null && !rl && !!(e.f & 512), g = e.edges;
			if (a && g !== null) {
				if (cl !== null) {
					e.edges = g = g.slice();
					for (d of cl) ff.call(g, d) || (g.push(d), h && (d.reactions ??= []).push(e));
				}
			} else if (!m && g === o) {
				if (g !== null) for (u = c; u < g.length; u++) cd(e, g[u]);
				if (h && cl !== null) for (d of cl) (d.reactions ??= []).push(e);
				e.edges = s;
			} else {
				var _ = new Set(s);
				if (m) for (var v = _n; v !== null; v = v.next) for (d of v.records?.get(e)?.deps ?? []) _.add(d);
				var y = m ? Array.from(_) : s;
				for (d of g ?? []) _.delete(d) || cd(e, d);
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
					ac: gu
				} : {
					deps: s,
					dv: l,
					ac: gu
				});
			} else e.deps = s, e.dv = l, t & 2 && (nd(e, r, i), lr?.records?.delete(e));
		})(e, t, a, n, r);
	}
}
function nd(e, t, n) {
	var r = e.f & ~w;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = su(!0), r = n ? r | ne : r & ~ne), e.f = r, en(e);
}
function rd(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = _n; i !== null; i = i.next) i !== lr && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & ne) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function id(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | ne : n.f & ~ne) & ~w, en(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function ad(e) {
	for (var t = _n; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function od(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || ad(e))) {
		for (var r of t) n !== null && ff.call(n, r) || cd(e, r);
		e.edges = n;
	}
}
function sd(e, t) {
	var n = e.reactions ??= [];
	ff.call(n, t) || n.push(t);
}
function cd(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = dt.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (cl === null || !ff.call(cl, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512, cr?.delete(a)), a.v !== pe && en(a), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = p), ld(t), nc(t));
		}(a), ld(a);
	}
}
function ld(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) cd(e, t[n]);
}
function ud(e) {
	var t = e.f;
	if (!(t & 16384)) {
		_t(e, 0);
		var n = P;
		P = e;
		try {
			if (t & 16777232 ? rc(e) : nc(e), tc(e), e.f & 16384) return;
			var r = _u(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = dl);
		} finally {
			P = n;
		}
	}
}
async function dd() {
	await Promise.resolve(), ai();
}
function F(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	fc?.add(e);
	var i = null, a = !1;
	if (N !== null && !rl && !(P !== null && P.f & 16384) && (ol === null || !ol.has(e))) {
		r = n && !(e.f & 512) && !!(N.f & 512);
		var o = N.deps;
		if (N.f & 2097152) e.rv < pl && (pl !== 1 && fl.push(e.rv), e.rv = ml++, cl === null ? (o === null || o[e.rv - pl] !== e) && (cl = [e]) : cl.push(e)), a = !0;
		else {
			i = N;
			var s = N.edges;
			s !== null && ff.call(s, e) || (N.edges = s === null ? [e] : [...s, e]), sd(e, N);
		}
	}
	if (gc) {
		var c = pd(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (n) {
		var u = e, d = !(t & 32768) && u.edges === null;
		if (r && (u.f |= 512), !(t & 512) && !d) {
			var f = tu === 0;
			f && (tu = 1, ru = gr());
			try {
				or === null ? mn(u) : l = hn(u);
			} finally {
				f && ou(), r && (gn(u), fd(u));
			}
		} else or === null ? mn(u) : l = hn(u);
		if (l !== void 0 && a) {
			var p = e.rv - pl, m = ll ??= Array(p + 1), h = m[p];
			h === void 0 ? m[p] = l.wv : h !== l.wv && (m[p] = -1);
		}
	} else or !== null && (l = or.get(e));
	if (i !== null && function(e, t, n) {
		var r = du(e), i = r.deps;
		r.dv === null || i !== null && ff.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
	}(i, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function fd(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) sd(t, e), t.f & 2 && !(t.f & 512) && (gn(t), fd(t));
}
function pd(e) {
	var t = e.wv > _c ? void 0 : O?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = (O ?? ir()).derived_cache ??= /* @__PURE__ */ new Map(), r = n.get(e);
	if (r !== void 0) return r;
	var i = t ?? or?.get(e), a = i === void 0 ? (e.f & w) !== 0 : i.assigned, o = i === void 0 && !a ? e.dv : null, s = e.deps ?? [], c = a || o !== null, l = o?.length ?? s.length;
	i ??= {
		v: e.v,
		wv: e.wv,
		e: (e.f & ne) !== 0,
		assigned: (e.f & w) !== 0
	};
	for (var u = 0; c && u < l; u++) {
		var d = md(s[u]);
		c = o === null ? d <= i.wv : d === o[u];
	}
	return c ? r = i : (pn(e), r = tl, i.wv < r.wv && !i.e && !r.e && e.equals.call(i, r.v) && (r.wv = i.wv)), n.set(e, r), r;
}
function md(e) {
	return (pd(e) ?? or?.get(e) ?? e).wv;
}
function hd(e) {
	var t = rl;
	try {
		return rl = !0, e();
	} finally {
		rl = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var gd = ["touchstart", "touchmove"];
function _d(e) {
	return gd.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var ef = Symbol("events"), tf = Symbol("propagation stopped at"), nf = /* @__PURE__ */ new Set(), rf = /* @__PURE__ */ new Set();
function af(e, t, n) {
	(t[ef] ??= {})[e] = n;
}
var of = /* @__PURE__ */ new Map(), I = null, sf = !1;
function cf(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[tf] === t)) {
		n || delete e[tf];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		I = e, sf || (sf = !0, setTimeout(() => {
			sf = !1, I = null;
		}));
		var c = 0, l = I === e && e[ef];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[ef] = t;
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
			var f = N, p = P;
			il(null), al(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[ef]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[tf] = t);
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
				s = null, e[ef] = t, delete e.currentTarget, il(f), al(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var lf = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function uf(e) {
	var t, n = ro("template");
	return n.innerHTML = (t = e.replaceAll("<!>", "<!---->"), lf?.createHTML(t) ?? t), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function df(e, t) {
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
		if (T) return df(E, null), E;
		r === void 0 && (r = uf(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ ga(r)));
		var t = ns(r, !0);
		return n ? df(/* @__PURE__ */ ga(t), uo(t)) : df(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function pf(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (T) return df(E, null), E;
		if (!o) {
			var e = /* @__PURE__ */ ga(uf(a));
			if (i) for (o = io(); /* @__PURE__ */ ga(e);) po(o, /* @__PURE__ */ ga(e));
			else o = /* @__PURE__ */ ga(e);
		}
		var t = ns(o, !0);
		return i ? df(/* @__PURE__ */ ga(t), uo(t)) : df(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function r(e, t) {
	return /* @__PURE__ */ pf(e, t, "svg");
}
function hf() {
	if (T) return df(E, null), E;
	var e = io(), t = ao(""), n = ha();
	return po(e, t), po(e, n), df(t, n), e;
}
function L(e, t) {
	if (T) {
		var n = P;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = E), tt();
	} else e !== null && mo(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var gf = x | S, _f = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = T ? E : null;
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
		}, this.parent = P.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = gs(() => {
			if (T) {
				let e = at(this.#t);
				if (tt(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, gf), T && (this.#e = E);
	}
	#u() {
		var e = T;
		try {
			this.#a = ec(() => this.#r(this.#e));
		} catch (t) {
			e && he(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		mt(r), t && (this.#s = ec(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? console.warn("https://svelte.dev/e/svelte_boundary_reset_noop") : (t = !0, n && function(e) {
				throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
			}(), this.#s !== null && sc(this.#s, () => {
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
					ss(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (v | b)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = ec(() => {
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
		var t = P, n = N, r = tn;
		al(this.#i), il(this.#i), nn(this.#i.ctx);
		try {
			return ii.ensure().with_view(e);
		} finally {
			al(t), il(n), nn(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		this.is_pending = !1, this.#o && sc(this.#o, () => {
			this.#o = null;
		}), this.#c &&= (mo(this.#e, this.#c), null);
	}
	queue_effects(e) {
		for (let t of this.#l) _t(t, h), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function ep(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[le] ??= go(e)) && (e[le] = n, e.nodeValue = `${n}`);
}
function tp(e, t) {
	return function(e, t) {
		var n = ge;
		_e(!1);
		try {
			return np(e, t);
		} finally {
			_e(n);
		}
	}(e, t);
}
function np(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = function(e) {
		ii.ensure();
		let t = ls(64 | S, e);
		return (e = {}) => new Promise((n) => {
			e.outro ? sc(t, () => {
				ac(t), n(void 0);
			}) : (ac(t), n(void 0));
		});
	}(() => {
		var o = n ?? po(t, ha());
		new _f(o, { pending: () => {} }, (t) => {
			rn({});
			var n = tn;
			if (a && (n.c = a), i && (r.$$events = i), T && df(t, null), l = e(t, r) || on(), T && (P.nodes.end = E, E === null || co(E) !== 8 || go(E) !== "]")) throw me(), fe;
			an();
		}, s);
		var u = c ? null : function(e) {
			var t = /* @__PURE__ */ new Set(), n = (n) => {
				for (var r = 0; r < n.length; r++) {
					var i = n[r];
					if (!t.has(i)) {
						t.add(i);
						var a = _d(i);
						for (let t of [e, document]) {
							var o = of.get(t);
							o === void 0 && (o = /* @__PURE__ */ new Map(), of.set(t, o));
							var s = o.get(i);
							s === void 0 ? (t.addEventListener(i, cf, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
						}
					}
				}
			};
			return n(mf(nf)), rf.add(n), () => {
				for (var r of t) for (let t of [e, document]) {
					var i = of.get(t), a = i.get(r);
					--a == 0 ? (t.removeEventListener(r, cf), i.delete(r), i.size === 0 && of.delete(t)) : i.set(r, a);
				}
				rf.delete(n);
			};
		}(t);
		return () => {
			if (u?.(), o !== n) {
				var e = fo(o);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return rp.set(l, u), l;
}
var rp = /* @__PURE__ */ new WeakMap();
function ip(e, t) {
	let n = rp.get(e);
	return n ? (rp.delete(e), n(t)) : Promise.resolve();
}
// node_modules/svelte/src/internal/client/dom/blocks/branches.js
var ap = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = cn;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) _t(e, h), this.#c(t);
			else {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) lc(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), ho(uo(i.fragment)), mo(this.anchor, i.fragment), r = i.effect, r.f &= ~ee, lc(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = io();
							dc(t, n), t.f |= ee, lc(t), po(n, ha()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else ac(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), sc(t, i, !1)) : i();
				}
			}
		}
	}
	#c = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (ac(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = tr, r = no();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = io(), a = ha();
				po(i, a);
				var o = ec(() => t(a));
				o.f |= ee, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, ec(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), T && (this.anchor = E), r) {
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
function op(e, t, n = !1) {
	var r;
	T && (r = E, tt());
	var i = new ap(e);
	function a(e, t) {
		if (T) {
			var n = at(r);
			if (e !== parseInt(n.substring(1))) {
				var a = it();
				et(a), i.anchor = a, he(!1), i.ensure(e, t), he(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	gs(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? x : 0);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var sp = Symbol("NaN");
function cp(e, t, n) {
	T && tt();
	var r = new ap(e), i = !sn();
	gs(() => {
		var e = t();
		e !== e && (e = sp), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/svelte/src/internal/shared/attributes.js
var lp = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function up(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || lp.test(e[n - 1])) && (r === e.length || lp.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function dp(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function fp(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function pp(e, t) {
	return t;
}
function mp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function hp(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? mp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= ee, dc(a, io()), lc(a), a !== e.effect.last && (om(e, a.prev, a.next), om(e, e.effect.last, a), om(e, a, null))) : ac(t[i], n);
	}
}
function gp(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var _p = /* @__PURE__ */ new WeakMap(), em = {};
function tm() {
	var e = _p.get(cn ?? em);
	if (e) return e;
	var t = ha();
	return _p.set(cn ?? em, t), t;
}
function nm(e, t, n, r, i, a = null) {
	var o = e, s = /* @__PURE__ */ new Map();
	if (t & 4) {
		var c = e;
		o = T ? et(/* @__PURE__ */ ga(c)) : po(c, ha());
	}
	T && tt();
	var l = null, u = /* @__PURE__ */ dn(() => {
		var e = n();
		return de(e) ? e : e == null ? [] : mf(e);
	}), d = /* @__PURE__ */ new Map(), f = 0;
	function p(e) {
		if (!(g.effect.f & 16384)) {
			if (g.pending.delete(e), f === 1) return;
			var n = F(u);
			g.fallback = l, function(e, t, n, r, i) {
				var a = !!(r & 8), o = t.length, s = e.items, c = rm(e.effect.first), l, u = null, d, f = [], p = [], m, h, g, _;
				if (a) for (_ = 0; _ < o; _ += 1) m = t[_], h = i(m, _), (g = s.get(h).e).f & 268435456 || (g.nodes?.a?.measure(), (d ??= /* @__PURE__ */ new Set()).add(g));
				for (_ = 0; _ < o; _ += 1) {
					if (m = t[_], h = i(m, _), g = s.get(h).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(g), t.done.delete(g);
					if (g.f & 8192 && (lc(g), a && (g.nodes?.a?.unfix(), (d ??= /* @__PURE__ */ new Set()).delete(g))), g.f & 268435456) {
						if (g.f ^= ee, a && g.nodes?.a?.unfix(), g === c) am(g, null, n), lc(g);
						else {
							var v = u ? u.next : c;
							g === e.effect.last && (e.effect.last = g.prev), g.prev && (g.prev.next = g.next), g.next && (g.next.prev = g.prev), om(e, u, g), om(e, g, v), am(g, v, n), lc(g), u = g, f = [], p = [], c = rm(u.next);
							continue;
						}
					}
					if (g !== c) {
						if (l !== void 0 && l.has(g)) {
							if (f.length < p.length) {
								var y = p[0], b;
								u = y.prev;
								var x = f[0], S = f[f.length - 1];
								for (b = 0; b < f.length; b += 1) am(f[b], y, n);
								for (b = 0; b < p.length; b += 1) l.delete(p[b]);
								om(e, x.prev, S.next), om(e, u, x), om(e, S, y), c = y, u = S, --_, f = [], p = [];
							} else l.delete(g), am(g, c, n), om(e, g.prev, g.next), om(e, g, u === null ? e.effect.first : u.next), om(e, u, g), u = g;
							continue;
						}
						for (f = [], p = []; c !== null && c !== g;) (l ??= /* @__PURE__ */ new Set()).add(c), p.push(c), c = rm(c.next);
						if (c === null) continue;
					}
					g.f & 268435456 || f.push(g), u = g, c = rm(g.next);
				}
				if (e.outrogroups !== null) {
					for (let t of e.outrogroups) t.pending.size === 0 && (hp(e, mf(t.done)), e.outrogroups?.delete(t));
					e.outrogroups.size === 0 && (e.outrogroups = null);
				}
				if (c !== null || l !== void 0) {
					var C = [];
					if (l !== void 0) for (g of l) g.f & 8192 || C.push(g);
					for (; c !== null;) !(c.f & 268443648) && c !== e.fallback && C.push(c), c = rm(c.next);
					var te = C.length;
					if (te > 0) {
						var ne = r & 4 && o === 0 ? n : null;
						if (a) {
							for (_ = 0; _ < te; _ += 1) {
								var w = C[_].nodes?.a;
								w?.measure(), w?.capture_size();
							}
							for (_ = 0; _ < te; _ += 1) C[_].nodes?.a?.set_position();
							for (_ = 0; _ < te; _ += 1) C[_].nodes?.a?.set_transform();
						}
						(function(e, t, n) {
							for (var r = [], i = t.length, a, o = 0; o < i; o++) {
								let n = t[o];
								sc(n, () => {
									if (a) {
										if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
											var t = e.outrogroups;
											hp(e, mf(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
										}
									} else r.push(n);
								}, !1);
							}
							if (r.length === i) {
								var s = n !== null && e.pending.size === 0;
								if (s) {
									var c = n, l = fo(c);
									(function(e) {
										e.textContent = "";
									})(l), po(l, c), e.items.clear();
								}
								hp(e, t, !s);
							} else {
								a = {
									pending: new Set(t),
									done: new Set(r)
								};
								for (let e of r) a.pending.delete(e);
								(e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
							}
						})(e, C, ne);
					}
				}
				a && mt(() => {
					if (d !== void 0) for (g of d) g.nodes?.a?.apply();
				});
			}(g, n, o, t, r), l !== null && (n.length === 0 ? l.f & 268435456 ? (l.f ^= ee, am(l, null, o)) : lc(l) : sc(l, () => {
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
				!(e ??= mp(g)).has(t) && !gp(g, t) && ac(t);
			}
			t = n;
		}
	}
	var g = {
		effect: gs(() => {
			var e = ++f === 1, c = F(u), h = c.length;
			let g = !1;
			T && at(o) === "[!" != (h === 0) && (o = it(), et(o), he(!1), g = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = tr, y = no() || !1, b = 0; b < h; b += 1) {
				T && co(E) === 8 && go(E) === "]" && (o = E, g = !0, he(!1));
				var x = c[b], S = r(x, b), C = e ? null : s.get(S);
				C ? (C.v && aa(C.v, x), C.i && aa(C.i, b), y && v.unskip_effect(C.e)) : (C = im(s, e ? o : tm(), x, S, b, i, t, n), e || (C.e.f |= ee), y && v.unskip_new_effect(C.e), s.set(S, C)), _.add(S);
			}
			if (h === 0 && a && !l && (e ? l = ec(() => a(o)) : (l = ec(() => a(tm())), l.f |= ee, y && v.unskip_new_effect(l))), y && l !== null && (h === 0 ? v.unskip_effect(l) : v.skip_effect(l)), h > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), T && h > 0 && et(it()), !e || y) {
				if (d.set(v, _), y) {
					if (s.size !== _.size) for (let [e, t] of s) _.has(e) || v.skip_effect(t.e);
					v.oncommit(p), v.ondiscard(m);
				} else if (p(v), v !== null && v.has_skipped_branches) {
					for (let e of _) {
						var te = s.get(e);
						te !== void 0 && v.unskip_effect(te.e);
					}
					h === 0 && l !== null && v.unskip_effect(l);
				}
			}
			g && he(!0), F(u);
		}),
		flags: t,
		items: s,
		pending: d,
		outrogroups: null,
		fallback: l
	};
	T && (o = E);
}
function rm(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function im(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? _i(n) : /* @__PURE__ */ ta(n, !1, !1) : null, l = o & 2 ? _i(i) : null;
	return {
		v: c,
		i: l,
		e: ec(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function am(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ _a(r);
		if (mo(a, r), r === i) return;
		r = o;
	}
}
function om(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/css.js
function sm(e, t) {
	ps(() => {
		e = P?.parent?.nodes?.start ?? e;
		var n = e.getRootNode(), r = n.host ? n : n.head ?? n.ownerDocument.head;
		if (!r.querySelector("#" + t.hash)) {
			let e = ro("style");
			e.id = t.hash, e.textContent = t.code, po(r, e);
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function cm(e, t, n, r, i, a) {
	var o = e[se];
	if (T || o !== n || o === void 0) {
		var s = function(e, t, n) {
			var r = e == null ? "" : "" + e;
			if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = up(r, i));
			return r === "" ? null : r;
		}(n, r, a);
		T && s === _o(e, "class") || (s == null ? es(e, "class") : t ? e.className = s : oo(e, "class", s)), e[se] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && as(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function lm(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? is(e, i) : rs(e, i, a, r));
	}
}
function um(e, t, n, r) {
	var i = e[ce];
	if (T || i !== t) {
		var a = function(e, t) {
			if (t) {
				var n = "", r, i;
				if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
					e = String(e).trim();
					var a = !1, o = 0, s = [];
					r && s.push(...Object.keys(r).map(fp)), i && s.push(...Object.keys(i).map(fp));
					var c = 0, l = "", u = null;
					let t = e.length;
					for (var d = 0; d <= t; d++) {
						var f = e[d];
						if (a) a === f && (a = !1);
						else if (f === "/" && e[d + 1] === "*") {
							var p = e.indexOf("*/", d + 2);
							if (p === -1) break;
							l += e.slice(c, d), d = p + 1, c = d + 1;
						} else f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" ? o-- : o === 0 && (f === ":" && u === null ? u = fp((l + e.slice(c, d)).trim()) : (f === ";" || d === t) && (u !== null && !s.includes(u) && (l += e.slice(c, d), n += " " + l.trim() + ";"), c = d + 1, l = "", u = null));
					}
				}
				return r && (n += dp(r)), i && (n += dp(i, !0)), (n = n.trim()) === "" ? null : n;
			}
			return e == null ? null : String(e);
		}(t, r);
		T && a === _o(e, "style") || (a == null ? es(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[ce] = t;
	} else r && (Array.isArray(r) ? (lm(e, n?.[0], r[0]), lm(e, n?.[1], r[1], "important")) : lm(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var dm = Symbol("is custom element"), fm = Symbol("is html"), pm = e ? "link" : "LINK";
function R(e, t, n, r) {
	var i = e[oe] ??= {
		[dm]: lo(e).includes("-"),
		[fm]: cn == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
	if (!(T && (i[t] = _o(e, t), t === "src" || t === "srcset" || t === "href" && lo(e) === pm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? es(e, t) : typeof n != "string" && function(e) {
			var t = _o(e, "is"), n = t || lo(e), r = mm.get(n);
			if (r) return r;
			r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || mm.set(n, r);
			for (var i, a = e, s = Element.prototype; s !== a;) {
				for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
				a = l(a);
			}
			return r;
		}(e).has(t) ? e[t] = n : (!T || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && oo(e, t, n));
	}
}
var mm = /* @__PURE__ */ new Map();
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function hm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	hc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = gm(e) ? _m(a) : a, n(a), tr !== null && r.add(tr), await dd(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (T && e.defaultValue !== e.value || hd(t) == null && e.value) && (n(gm(e) ? _m(e.value) : e.value), tr !== null && r.add(tr)), ms(() => {
		var n = t();
		e === document.activeElement && r.has(lr) || gm(e) && n === _m(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
function gm(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function _m(e) {
	return e === "" ? null : +e;
}
var eh = /* @__PURE__ */ new class e {
	#e = /* @__PURE__ */ new WeakMap();
	#t;
	#n;
	static entries = /* @__PURE__ */ new WeakMap();
	constructor(e) {
		this.#n = e;
	}
	observe(e, t) {
		var n = this.#e.get(e) || /* @__PURE__ */ new Set();
		return n.add(t), this.#e.set(e, n), this.#r().observe(e, this.#n), () => {
			var n = this.#e.get(e);
			n.delete(t), n.size === 0 && (this.#e.delete(e), this.#t.unobserve(e));
		};
	}
	#r() {
		return this.#t ??= new ResizeObserver((t) => {
			for (var n of t) {
				e.entries.set(n.target, n);
				for (var r of this.#e.get(n.target) || []) r(n);
			}
		});
	}
}({ box: "border-box" });
function th(e, t, n) {
	var r = eh.observe(e, () => n(e[t]));
	ps(() => (hd(() => n(e[t])), r));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function nh(e, t) {
	return e === t || e?.[re] === t;
}
function rh(e = on(), t, n, r) {
	var i = tn.r, a = P;
	return ps(() => {
		var o, s;
		return ms(() => {
			o = s, s = r?.() || [], hd(() => {
				nh(n(...s), e) || (t(e, ...s), o && nh(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && nh(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/store/utils.js
function ih(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), p;
	let r = hd(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/svelte/src/store/shared/index.js
var ah = [], 
// node_modules/svelte/src/internal/client/reactivity/store.js
oh = !1, sh = Symbol("unmounted"), 
// node_modules/svelte/src/internal/client/reactivity/props.js
ch = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (f(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			f(i) && (i = i());
			let o = a(i, t);
			if (o && o.set) return o.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (f(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = a(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === re || t === ae) return !1;
		for (let n of e.props) if (f(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if (f(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function lh(...e) {
	return new Proxy({ props: e }, ch);
}
function z(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ un(r), F(l)) : (c && (c = !1, s = o ? hd(r) : r), s);
	let d;
	if (i) {
		var f = re in e || ae in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = function(e) {
		var t = oh;
		try {
			return oh = !1, [e(), oh];
		} finally {
			oh = t;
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
	var _ = (n & 1 ? un : dn)(h);
	i && F(_);
	var v = P;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? F(_) : i ? ua(e) : e;
			return A(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : F(_);
	});
}
// node_modules/svelte/src/index-client.js
function uh(e) {
	tn === null && lt({ name: "onMount" }), us(() => {
		let t = hd(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (da === void 0) {
		da = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		fa = a(t, "firstChild").get, pa = a(t, "nextSibling").get, u(e) && (e[se] = void 0, e[oe] = null, e[ce] = void 0, e.__e = void 0), u(n) && (n[le] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// src/lib/models/constants/stageData.ts
var dh = {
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
}, fh = /* @__PURE__ */ function(e) {
	return e[e.FOUNTAIN_OF_DREAMS = 2] = "FOUNTAIN_OF_DREAMS", e[e.POKEMON_STADIUM = 3] = "POKEMON_STADIUM", e[e.PEACHS_CASTLE = 4] = "PEACHS_CASTLE", e[e.KONGO_JUNGLE = 5] = "KONGO_JUNGLE", e[e.BRINSTAR = 6] = "BRINSTAR", e[e.CORNERIA = 7] = "CORNERIA", e[e.YOSHIS_STORY = 8] = "YOSHIS_STORY", e[e.ONETT = 9] = "ONETT", e[e.MUTE_CITY = 10] = "MUTE_CITY", e[e.RAINBOW_CRUISE = 11] = "RAINBOW_CRUISE", e[e.JUNGLE_JAPES = 12] = "JUNGLE_JAPES", e[e.GREAT_BAY = 13] = "GREAT_BAY", e[e.HYRULE_TEMPLE = 14] = "HYRULE_TEMPLE", e[e.BRINSTAR_DEPTHS = 15] = "BRINSTAR_DEPTHS", e[e.YOSHIS_ISLAND = 16] = "YOSHIS_ISLAND", e[e.GREEN_GREENS = 17] = "GREEN_GREENS", e[e.FOURSIDE = 18] = "FOURSIDE", e[e.MUSHROOM_KINGDOM = 19] = "MUSHROOM_KINGDOM", e[e.MUSHROOM_KINGDOM_2 = 20] = "MUSHROOM_KINGDOM_2", e[e.VENOM = 22] = "VENOM", e[e.POKE_FLOATS = 23] = "POKE_FLOATS", e[e.BIG_BLUE = 24] = "BIG_BLUE", e[e.ICICLE_MOUNTAIN = 25] = "ICICLE_MOUNTAIN", e[e.ICETOP = 26] = "ICETOP", e[e.FLAT_ZONE = 27] = "FLAT_ZONE", e[e.DREAMLAND = 28] = "DREAMLAND", e[e.YOSHIS_ISLAND_N64 = 29] = "YOSHIS_ISLAND_N64", e[e.KONGO_JUNGLE_N64 = 30] = "KONGO_JUNGLE_N64", e[e.BATTLEFIELD = 31] = "BATTLEFIELD", e[e.FINAL_DESTINATION = 32] = "FINAL_DESTINATION", e[e.TARGET_TEST_MARIO = 33] = "TARGET_TEST_MARIO", e[e.TARGET_TEST_CAPTAIN_FALCON = 34] = "TARGET_TEST_CAPTAIN_FALCON", e[e.TARGET_TEST_YOUNG_LINK = 35] = "TARGET_TEST_YOUNG_LINK", e[e.TARGET_TEST_DONKEY_KONG = 36] = "TARGET_TEST_DONKEY_KONG", e[e.TARGET_TEST_DR_MARIO = 37] = "TARGET_TEST_DR_MARIO", e[e.TARGET_TEST_FALCO = 38] = "TARGET_TEST_FALCO", e[e.TARGET_TEST_FOX = 39] = "TARGET_TEST_FOX", e[e.TARGET_TEST_ICE_CLIMBERS = 40] = "TARGET_TEST_ICE_CLIMBERS", e[e.TARGET_TEST_KIRBY = 41] = "TARGET_TEST_KIRBY", e[e.TARGET_TEST_BOWSER = 42] = "TARGET_TEST_BOWSER", e[e.TARGET_TEST_LINK = 43] = "TARGET_TEST_LINK", e[e.TARGET_TEST_LUIGI = 44] = "TARGET_TEST_LUIGI", e[e.TARGET_TEST_MARTH = 45] = "TARGET_TEST_MARTH", e[e.TARGET_TEST_MEWTWO = 46] = "TARGET_TEST_MEWTWO", e[e.TARGET_TEST_NESS = 47] = "TARGET_TEST_NESS", e[e.TARGET_TEST_PEACH = 48] = "TARGET_TEST_PEACH", e[e.TARGET_TEST_PICHU = 49] = "TARGET_TEST_PICHU", e[e.TARGET_TEST_PIKACHU = 50] = "TARGET_TEST_PIKACHU", e[e.TARGET_TEST_JIGGLYPUFF = 51] = "TARGET_TEST_JIGGLYPUFF", e[e.TARGET_TEST_SAMUS = 52] = "TARGET_TEST_SAMUS", e[e.TARGET_TEST_SHEIK = 53] = "TARGET_TEST_SHEIK", e[e.TARGET_TEST_YOSHI = 54] = "TARGET_TEST_YOSHI", e[e.TARGET_TEST_ZELDA = 55] = "TARGET_TEST_ZELDA", e[e.TARGET_TEST_GAME_AND_WATCH = 56] = "TARGET_TEST_GAME_AND_WATCH", e[e.TARGET_TEST_ROY = 57] = "TARGET_TEST_ROY", e[e.TARGET_TEST_GANONDORF = 58] = "TARGET_TEST_GANONDORF", e[e.RACE_TO_THE_FINISH = 82] = "RACE_TO_THE_FINISH", e[e.GRAB_THE_TROPHIES = 83] = "GRAB_THE_TROPHIES", e[e.HOME_RUN_CONTEST = 84] = "HOME_RUN_CONTEST", e[e.ALL_STAR_LOBBY = 85] = "ALL_STAR_LOBBY", e[e.EVENT_ONE = 202] = "EVENT_ONE", e[e.EVENT_EIGHTEEN = 203] = "EVENT_EIGHTEEN", e[e.EVENT_THREE = 204] = "EVENT_THREE", e[e.EVENT_FOUR = 205] = "EVENT_FOUR", e[e.EVENT_FIVE = 206] = "EVENT_FIVE", e[e.EVENT_SIX = 207] = "EVENT_SIX", e[e.EVENT_SEVEN = 208] = "EVENT_SEVEN", e[e.EVENT_EIGHT = 209] = "EVENT_EIGHT", e[e.EVENT_NINE = 210] = "EVENT_NINE", e[e.EVENT_TEN_PART_ONE = 211] = "EVENT_TEN_PART_ONE", e[e.EVENT_ELEVEN = 212] = "EVENT_ELEVEN", e[e.EVENT_TWELVE = 213] = "EVENT_TWELVE", e[e.EVENT_THIRTEEN = 214] = "EVENT_THIRTEEN", e[e.EVENT_FOURTEEN = 215] = "EVENT_FOURTEEN", e[e.EVENT_THIRTY_SEVEN = 216] = "EVENT_THIRTY_SEVEN", e[e.EVENT_SIXTEEN = 217] = "EVENT_SIXTEEN", e[e.EVENT_SEVENTEEN = 218] = "EVENT_SEVENTEEN", e[e.EVENT_TWO = 219] = "EVENT_TWO", e[e.EVENT_NINETEEN = 220] = "EVENT_NINETEEN", e[e.EVENT_TWENTY_PART_ONE = 221] = "EVENT_TWENTY_PART_ONE", e[e.EVENT_TWENTY_ONE = 222] = "EVENT_TWENTY_ONE", e[e.EVENT_TWENTY_TWO = 223] = "EVENT_TWENTY_TWO", e[e.EVENT_TWENTY_SEVEN = 224] = "EVENT_TWENTY_SEVEN", e[e.EVENT_TWENTY_FOUR = 225] = "EVENT_TWENTY_FOUR", e[e.EVENT_TWENTY_FIVE = 226] = "EVENT_TWENTY_FIVE", e[e.EVENT_TWENTY_SIX = 227] = "EVENT_TWENTY_SIX", e[e.EVENT_TWENTY_THREE = 228] = "EVENT_TWENTY_THREE", e[e.EVENT_TWENTY_EIGHT = 229] = "EVENT_TWENTY_EIGHT", e[e.EVENT_TWENTY_NINE = 230] = "EVENT_TWENTY_NINE", e[e.EVENT_THIRTY_PART_ONE = 231] = "EVENT_THIRTY_PART_ONE", e[e.EVENT_THIRTY_ONE = 232] = "EVENT_THIRTY_ONE", e[e.EVENT_THIRTY_TWO = 233] = "EVENT_THIRTY_TWO", e[e.EVENT_THIRTY_THREE = 234] = "EVENT_THIRTY_THREE", e[e.EVENT_THIRTY_FOUR = 235] = "EVENT_THIRTY_FOUR", e[e.EVENT_FORTY_EIGHT = 236] = "EVENT_FORTY_EIGHT", e[e.EVENT_THIRTY_SIX_PART_ONE = 237] = "EVENT_THIRTY_SIX_PART_ONE", e[e.EVENT_FIFTEEN = 238] = "EVENT_FIFTEEN", e[e.EVENT_THIRTY_EIGHT = 239] = "EVENT_THIRTY_EIGHT", e[e.EVENT_THIRTY_NINE = 240] = "EVENT_THIRTY_NINE", e[e.EVENT_FORTY_PART_ONE = 241] = "EVENT_FORTY_PART_ONE", e[e.EVENT_FORTY_ONE = 242] = "EVENT_FORTY_ONE", e[e.EVENT_FORTY_TWO = 243] = "EVENT_FORTY_TWO", e[e.EVENT_FORTY_THREE = 244] = "EVENT_FORTY_THREE", e[e.EVENT_FORTY_FOUR = 245] = "EVENT_FORTY_FOUR", e[e.EVENT_FORTY_FIVE = 246] = "EVENT_FORTY_FIVE", e[e.EVENT_FORTY_SIX = 247] = "EVENT_FORTY_SIX", e[e.EVENT_FORTY_SEVEN = 248] = "EVENT_FORTY_SEVEN", e[e.EVENT_THIRTY_FIVE = 249] = "EVENT_THIRTY_FIVE", e[e.EVENT_FORTY_NINE_PART_ONE = 250] = "EVENT_FORTY_NINE_PART_ONE", e[e.EVENT_FIFTY = 251] = "EVENT_FIFTY", e[e.EVENT_FIFTY_ONE = 252] = "EVENT_FIFTY_ONE", e[e.EVENT_TEN_PART_TWO = 253] = "EVENT_TEN_PART_TWO", e[e.EVENT_TEN_PART_THREE = 254] = "EVENT_TEN_PART_THREE", e[e.EVENT_TEN_PART_FOUR = 255] = "EVENT_TEN_PART_FOUR", e[e.EVENT_TEN_PART_FIVE = 256] = "EVENT_TEN_PART_FIVE", e[e.EVENT_TWENTY_PART_TWO = 257] = "EVENT_TWENTY_PART_TWO", e[e.EVENT_TWENTY_PART_THREE = 258] = "EVENT_TWENTY_PART_THREE", e[e.EVENT_TWENTY_PART_FOUR = 259] = "EVENT_TWENTY_PART_FOUR", e[e.EVENT_TWENTY_PART_FIVE = 260] = "EVENT_TWENTY_PART_FIVE", e[e.EVENT_THIRTY_PART_TWO = 261] = "EVENT_THIRTY_PART_TWO", e[e.EVENT_THIRTY_PART_THREE = 262] = "EVENT_THIRTY_PART_THREE", e[e.EVENT_THIRTY_PART_FOUR = 263] = "EVENT_THIRTY_PART_FOUR", e[e.EVENT_FORTY_PART_TWO = 264] = "EVENT_FORTY_PART_TWO", e[e.EVENT_FORTY_PART_THREE = 265] = "EVENT_FORTY_PART_THREE", e[e.EVENT_FORTY_PART_FOUR = 266] = "EVENT_FORTY_PART_FOUR", e[e.EVENT_FORTY_PART_FIVE = 267] = "EVENT_FORTY_PART_FIVE", e[e.EVENT_FORTY_NINE_PART_TWO = 268] = "EVENT_FORTY_NINE_PART_TWO", e[e.EVENT_FORTY_NINE_PART_THREE = 269] = "EVENT_FORTY_NINE_PART_THREE", e[e.EVENT_FORTY_NINE_PART_FOUR = 270] = "EVENT_FORTY_NINE_PART_FOUR", e[e.EVENT_FORTY_NINE_PART_FIVE = 271] = "EVENT_FORTY_NINE_PART_FIVE", e[e.EVENT_FORTY_NINE_PART_SIX = 272] = "EVENT_FORTY_NINE_PART_SIX", e[e.EVENT_THIRTY_SIX_PART_TWO = 273] = "EVENT_THIRTY_SIX_PART_TWO", e[e.MULTI_MAN_MELEE = 285] = "MULTI_MAN_MELEE", e;
}({}), 
// src/lib/utils/gamePredicates.ts
ph = (/* @__PURE__ */ ((e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports))(((e, t, n) => {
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
		], f = "[object Arguments]", p = "[object Array]", m = "[object Boolean]", h = "[object Date]", g = "[object Error]", _ = "[object Function]", v = "[object GeneratorFunction]", y = "[object Map]", b = "[object Number]", x = "[object Object]", S = "[object Promise]", ee = "[object RegExp]", C = "[object Set]", te = "[object String]", ne = "[object Symbol]", w = "[object WeakMap]", re = "[object ArrayBuffer]", ie = "[object DataView]", ae = "[object Float32Array]", oe = "[object Float64Array]", se = "[object Int8Array]", ce = "[object Int16Array]", le = "[object Int32Array]", ue = "[object Uint8Array]", de = "[object Uint8ClampedArray]", fe = "[object Uint16Array]", pe = "[object Uint32Array]", me = /\b__p \+= '';/g, T = /\b(__p \+=) '' \+/g, he = /(__e\(.*?\)|\b__t\)) \+\n'';/g, ge = /&(?:amp|lt|gt|quot|#39);/g, _e = /[&<>"']/g, E = RegExp(ge.source), et = RegExp(_e.source), tt = /<%-([\s\S]+?)%>/g, nt = /<%([\s\S]+?)%>/g, rt = /<%=([\s\S]+?)%>/g, it = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, at = /^\w*$/, ot = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, st = /[\\^$.*+?()[\]{}|]/g, ct = RegExp(st.source), lt = /^\s+/, ut = /\s/, dt = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, ft = /\{\n\/\* \[wrapped with (.+)\] \*/, pt = /,? & /, mt = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, ht = /[()=,{}\[\]\/\s]/, gt = /\\(\\)?/g, _t = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, en = /\w*$/, tn = /^[-+]0x[0-9a-f]+$/i, nn = /^0b[01]+$/i, rn = /^\[object .+?Constructor\]$/, an = /^0o[0-7]+$/i, on = /^(?:0|[1-9]\d*)$/, sn = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, cn = /($^)/, ln = /['\n\r\u2028\u2029\\]/g, un = "\\ud800-\\udfff", D = "\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff", dn = "\\u2700-\\u27bf", fn = "a-z\\xdf-\\xf6\\xf8-\\xff", pn = "A-Z\\xc0-\\xd6\\xd8-\\xde", mn = "\\ufe0e\\ufe0f", hn = "\\xac\\xb1\\xd7\\xf7\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf\\u2000-\\u206f \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", gn = "['’]", _n = "[" + un + "]", er = "[" + hn + "]", tr = "[" + D + "]", nr = "[" + dn + "]", O = "[" + fn + "]", rr = "[^" + un + hn + "\\d+" + dn + fn + pn + "]", ir = "\\ud83c[\\udffb-\\udfff]", ar = "(?:" + tr + "|" + ir + ")", or = "[^" + un + "]", sr = "(?:\\ud83c[\\udde6-\\uddff]){2}", cr = "[\\ud800-\\udbff][\\udc00-\\udfff]", lr = "[" + pn + "]", ur = "\\u200d", dr = "(?:" + O + "|" + rr + ")", fr = "(?:" + lr + "|" + rr + ")", pr = "(?:" + gn + "(?:d|ll|m|re|s|t|ve))?", mr = "(?:" + gn + "(?:D|LL|M|RE|S|T|VE))?", hr = ar + "?", gr = "[" + mn + "]?", _r = "(?:" + ur + "(?:" + [
			or,
			sr,
			cr
		].join("|") + ")" + gr + hr + ")*", ei = gr + hr + _r, ti = "(?:" + [
			nr,
			sr,
			cr
		].join("|") + ")" + ei, ni = "(?:" + [
			or + tr + "?",
			tr,
			sr,
			cr,
			_n
		].join("|") + ")", ri = RegExp(gn, "g"), ii = RegExp(tr, "g"), ai = RegExp(ir + "(?=" + ir + ")|" + ni + ei, "g"), oi = RegExp([
			lr + "?" + O + "+" + pr + "(?=" + [
				er,
				lr,
				"$"
			].join("|") + ")",
			fr + "+" + mr + "(?=" + [
				er,
				lr + dr,
				"$"
			].join("|") + ")",
			lr + "?" + dr + "+" + pr,
			lr + "+" + mr,
			"\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])",
			"\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])",
			"\\d+",
			ti
		].join("|"), "g"), si = RegExp("[" + ur + un + D + mn + "]"), ci = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, li = /* @__PURE__ */ "Array.Buffer.DataView.Date.Error.Float32Array.Float64Array.Function.Int8Array.Int16Array.Int32Array.Map.Math.Object.Promise.RegExp.Set.String.Symbol.TypeError.Uint8Array.Uint8ClampedArray.Uint16Array.Uint32Array.WeakMap._.clearTimeout.isFinite.parseInt.setTimeout".split("."), ui = -1, k = {};
		k[ae] = k[oe] = k[se] = k[ce] = k[le] = k[ue] = k[de] = k[fe] = k[pe] = !0, k[f] = k[p] = k[re] = k[m] = k[ie] = k[h] = k[g] = k[_] = k[y] = k[b] = k[x] = k[ee] = k[C] = k[te] = k[w] = !1;
		var di = {};
		di[f] = di[p] = di[re] = di[ie] = di[m] = di[h] = di[ae] = di[oe] = di[se] = di[ce] = di[le] = di[y] = di[b] = di[x] = di[ee] = di[C] = di[te] = di[ne] = di[ue] = di[de] = di[fe] = di[pe] = !0, di[g] = di[_] = di[w] = !1;
		var fi = {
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
		}, pi = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			"\"": "&quot;",
			"'": "&#39;"
		}, mi = {
			"&amp;": "&",
			"&lt;": "<",
			"&gt;": ">",
			"&quot;": "\"",
			"&#39;": "'"
		}, hi = {
			"\\": "\\",
			"'": "'",
			"\n": "n",
			"\r": "r",
			"\u2028": "u2028",
			"\u2029": "u2029"
		}, gi = parseFloat, _i = parseInt, ea = typeof global == "object" && global && global.Object === Object && global, ta = typeof self == "object" && self && self.Object === Object && self, na = ea || ta || Function("return this")(), A = typeof e == "object" && e && !e.nodeType && e, ra = A && typeof t == "object" && t && !t.nodeType && t, ia = ra && ra.exports === A, aa = ia && ea.process, oa = function() {
			try {
				return ra && ra.require && ra.require("util").types || aa && aa.binding && aa.binding("util");
			} catch {}
		}(), sa = oa && oa.isArrayBuffer, ca = oa && oa.isDate, la = oa && oa.isMap, ua = oa && oa.isRegExp, da = oa && oa.isSet, fa = oa && oa.isTypedArray;
		function pa(e, t, n) {
			switch (n.length) {
				case 0: return e.call(t);
				case 1: return e.call(t, n[0]);
				case 2: return e.call(t, n[0], n[1]);
				case 3: return e.call(t, n[0], n[1], n[2]);
			}
			return e.apply(t, n);
		}
		function ma(e, t, n, r) {
			for (var i = -1, a = e == null ? 0 : e.length; ++i < a;) {
				var o = e[i];
				t(r, o, n(o), e);
			}
			return r;
		}
		function ha(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r && t(e[n], n, e) !== !1;);
			return e;
		}
		function ga(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r;) if (!t(e[n], n, e)) return !1;
			return !0;
		}
		function _a(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length, i = 0, a = []; ++n < r;) {
				var o = e[n];
				t(o, n, e) && (a[i++] = o);
			}
			return a;
		}
		function eo(e, t) {
			return !!(e != null && e.length) && co(e, t, 0) > -1;
		}
		function to(e, t, n) {
			for (var r = -1, i = e == null ? 0 : e.length; ++r < i;) if (n(t, e[r])) return !0;
			return !1;
		}
		function j(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length, i = Array(r); ++n < r;) i[n] = t(e[n], n, e);
			return i;
		}
		function M(e, t) {
			for (var n = -1, r = t.length, i = e.length; ++n < r;) e[i + n] = t[n];
			return e;
		}
		function no(e, t, n, r) {
			var i = -1, a = e == null ? 0 : e.length;
			for (r && a && (n = e[++i]); ++i < a;) n = t(n, e[i], i, e);
			return n;
		}
		function ro(e, t, n, r) {
			var i = e == null ? 0 : e.length;
			for (r && i && (n = e[--i]); i--;) n = t(n, e[i], i, e);
			return n;
		}
		function io(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r;) if (t(e[n], n, e)) return !0;
			return !1;
		}
		var ao = po("length");
		function oo(e, t, n) {
			var r;
			return n(e, function(e, n, i) {
				if (t(e, n, i)) return r = n, !1;
			}), r;
		}
		function so(e, t, n, r) {
			for (var i = e.length, a = n + (r ? 1 : -1); r ? a-- : ++a < i;) if (t(e[a], a, e)) return a;
			return -1;
		}
		function co(e, t, n) {
			return t === t ? function(e, t, n) {
				for (var r = n - 1, i = e.length; ++r < i;) if (e[r] === t) return r;
				return -1;
			}(e, t, n) : so(e, uo, n);
		}
		function lo(e, t, n, r) {
			for (var i = n - 1, a = e.length; ++i < a;) if (r(e[i], t)) return i;
			return -1;
		}
		function uo(e) {
			return e !== e;
		}
		function fo(e, t) {
			var n = e == null ? 0 : e.length;
			return n ? go(e, t) / n : l;
		}
		function po(e) {
			return function(t) {
				return t == null ? n : t[e];
			};
		}
		function mo(e) {
			return function(t) {
				return e == null ? n : e[t];
			};
		}
		function ho(e, t, n, r, i) {
			return i(e, function(e, i, a) {
				n = r ? (r = !1, e) : t(n, e, i, a);
			}), n;
		}
		function go(e, t) {
			for (var r, i = -1, a = e.length; ++i < a;) {
				var o = t(e[i]);
				o !== n && (r = r === n ? o : r + o);
			}
			return r;
		}
		function _o(e, t) {
			for (var n = -1, r = Array(e); ++n < e;) r[n] = t(n);
			return r;
		}
		function es(e) {
			return e && e.slice(0, _s(e) + 1).replace(lt, "");
		}
		function ts(e) {
			return function(t) {
				return e(t);
			};
		}
		function ns(e, t) {
			return j(t, function(t) {
				return e[t];
			});
		}
		function rs(e, t) {
			return e.has(t);
		}
		function is(e, t) {
			for (var n = -1, r = e.length; ++n < r && co(t, e[n], 0) > -1;);
			return n;
		}
		function as(e, t) {
			for (var n = e.length; n-- && co(t, e[n], 0) > -1;);
			return n;
		}
		var os = mo(fi), ss = mo(pi);
		function cs(e) {
			return "\\" + hi[e];
		}
		function ls(e) {
			return si.test(e);
		}
		function us(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e, r) {
				n[++t] = [r, e];
			}), n;
		}
		function ds(e, t) {
			return function(n) {
				return e(t(n));
			};
		}
		function fs(e, t) {
			for (var n = -1, r = e.length, i = 0, a = []; ++n < r;) {
				var s = e[n];
				(s === t || s === o) && (e[n] = o, a[i++] = n);
			}
			return a;
		}
		function ps(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e) {
				n[++t] = e;
			}), n;
		}
		function ms(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e) {
				n[++t] = [e, e];
			}), n;
		}
		function hs(e) {
			return ls(e) ? function(e) {
				for (var t = ai.lastIndex = 0; ai.test(e);) ++t;
				return t;
			}(e) : ao(e);
		}
		function gs(e) {
			return ls(e) ? e.match(ai) || [] : e.split("");
		}
		function _s(e) {
			for (var t = e.length; t-- && ut.test(e.charAt(t)););
			return t;
		}
		var ec = mo(mi), tc = (function e(t) {
			t = t == null ? na : tc.defaults(na.Object(), t, tc.pick(na, li));
			var r = t.Array, ut = t.Date, un = t.Error, D = t.Function, dn = t.Math, fn = t.Object, pn = t.RegExp, mn = t.String, hn = t.TypeError, gn = r.prototype, _n = D.prototype, er = fn.prototype, tr = t["__core-js_shared__"], nr = _n.toString, O = er.hasOwnProperty, rr = 0, ir = function() {
				var e = /[^.]+$/.exec(tr && tr.keys && tr.keys.IE_PROTO || "");
				return e ? "Symbol(src)_1." + e : "";
			}(), ar = er.toString, or = nr.call(fn), sr = na._, cr = pn("^" + nr.call(O).replace(st, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"), lr = ia ? t.Buffer : n, ur = t.Symbol, dr = t.Uint8Array, fr = lr ? lr.allocUnsafe : n, pr = ds(fn.getPrototypeOf, fn), mr = fn.create, hr = er.propertyIsEnumerable, gr = gn.splice, _r = ur ? ur.isConcatSpreadable : n, ei = ur ? ur.iterator : n, ti = ur ? ur.toStringTag : n, ni = function() {
				try {
					var e = gh(fn, "defineProperty");
					return e({}, "", {}), e;
				} catch {}
			}(), ai = t.clearTimeout !== na.clearTimeout && t.clearTimeout, si = ut && ut.now !== na.Date.now && ut.now, fi = t.setTimeout !== na.setTimeout && t.setTimeout, pi = dn.ceil, mi = dn.floor, hi = fn.getOwnPropertySymbols, ea = lr ? lr.isBuffer : n, ta = t.isFinite, A = gn.join, ra = ds(fn.keys, fn), aa = dn.max, oa = dn.min, ao = ut.now, mo = t.parseInt, nc = dn.random, rc = gn.reverse, ic = gh(t, "DataView"), ac = gh(t, "Map"), oc = gh(t, "Promise"), sc = gh(t, "Set"), cc = gh(t, "WeakMap"), lc = gh(fn, "create"), uc = cc && new cc(), dc = {}, fc = J(ic), pc = J(ac), mc = J(oc), hc = J(sc), gc = J(cc), _c = ur ? ur.prototype : n, el = _c ? _c.valueOf : n, tl = _c ? _c.toString : n;
			function N(e) {
				if (mv(e) && !Z(e) && !(e instanceof P)) {
					if (e instanceof il) return e;
					if (O.call(e, "__wrapped__")) return Y(e);
				}
				return new il(e);
			}
			var nl = function() {
				function e() {}
				return function(t) {
					if (!pv(t)) return {};
					if (mr) return mr(t);
					e.prototype = t;
					var r = new e();
					return e.prototype = n, r;
				};
			}();
			function rl() {}
			function il(e, t) {
				this.__wrapped__ = e, this.__actions__ = [], this.__chain__ = !!t, this.__index__ = 0, this.__values__ = n;
			}
			function P(e) {
				this.__wrapped__ = e, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, this.__iteratees__ = [], this.__takeCount__ = u, this.__views__ = [];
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
				for (this.clear(); ++t < n;) {
					var r = e[t];
					this.set(r[0], r[1]);
				}
			}
			function cl(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.__data__ = new sl(); ++t < n;) this.add(e[t]);
			}
			function ll(e) {
				var t = this.__data__ = new ol(e);
				this.size = t.size;
			}
			N.templateSettings = {
				escape: tt,
				evaluate: nt,
				interpolate: rt,
				variable: "",
				imports: { _: N }
			}, N.prototype = rl.prototype, N.prototype.constructor = N, il.prototype = nl(rl.prototype), il.prototype.constructor = il, P.prototype = nl(rl.prototype), P.prototype.constructor = P, al.prototype.clear = function() {
				this.__data__ = lc ? lc(null) : {}, this.size = 0;
			}, al.prototype.delete = function(e) {
				var t = this.has(e) && delete this.__data__[e];
				return this.size -= +!!t, t;
			}, al.prototype.get = function(e) {
				var t = this.__data__;
				if (lc) {
					var r = t[e];
					return r === a ? n : r;
				}
				return O.call(t, e) ? t[e] : n;
			}, al.prototype.has = function(e) {
				var t = this.__data__;
				return lc ? t[e] !== n : O.call(t, e);
			}, al.prototype.set = function(e, t) {
				var r = this.__data__;
				return this.size += +!this.has(e), r[e] = lc && t === n ? a : t, this;
			}, ol.prototype.clear = function() {
				this.__data__ = [], this.size = 0;
			}, ol.prototype.delete = function(e) {
				var t = this.__data__, n = ml(t, e);
				return n < 0 ? !1 : (n == t.length - 1 ? t.pop() : gr.call(t, n, 1), --this.size, !0);
			}, ol.prototype.get = function(e) {
				var t = this.__data__, r = ml(t, e);
				return r < 0 ? n : t[r][1];
			}, ol.prototype.has = function(e) {
				return ml(this.__data__, e) > -1;
			}, ol.prototype.set = function(e, t) {
				var n = this.__data__, r = ml(n, e);
				return r < 0 ? (++this.size, n.push([e, t])) : n[r][1] = t, this;
			}, sl.prototype.clear = function() {
				this.size = 0, this.__data__ = {
					hash: new al(),
					map: new (ac || ol)(),
					string: new al()
				};
			}, sl.prototype.delete = function(e) {
				var t = mh(this, e).delete(e);
				return this.size -= +!!t, t;
			}, sl.prototype.get = function(e) {
				return mh(this, e).get(e);
			}, sl.prototype.has = function(e) {
				return mh(this, e).has(e);
			}, sl.prototype.set = function(e, t) {
				var n = mh(this, e), r = n.size;
				return n.set(e, t), this.size += n.size == r ? 0 : 1, this;
			}, cl.prototype.add = cl.prototype.push = function(e) {
				return this.__data__.set(e, a), this;
			}, cl.prototype.has = function(e) {
				return this.__data__.has(e);
			}, ll.prototype.clear = function() {
				this.__data__ = new ol(), this.size = 0;
			}, ll.prototype.delete = function(e) {
				var t = this.__data__, n = t.delete(e);
				return this.size = t.size, n;
			}, ll.prototype.get = function(e) {
				return this.__data__.get(e);
			}, ll.prototype.has = function(e) {
				return this.__data__.has(e);
			}, ll.prototype.set = function(e, t) {
				var n = this.__data__;
				if (n instanceof ol) {
					var r = n.__data__;
					if (!ac || r.length < 199) return r.push([e, t]), this.size = ++n.size, this;
					n = this.__data__ = new sl(r);
				}
				return n.set(e, t), this.size = n.size, this;
			};
			function ul(e, t) {
				var n = Z(e), r = !n && rv(e), i = !n && !r && sv(e), a = !n && !r && !i && iy(e), o = n || r || i || a, s = o ? _o(e.length, mn) : [], c = s.length;
				for (var l in e) (t || O.call(e, l)) && !(o && (l == "length" || i && (l == "offset" || l == "parent") || a && (l == "buffer" || l == "byteLength" || l == "byteOffset") || V(l, c))) && s.push(l);
				return s;
			}
			function dl(e) {
				var t = e.length;
				return t ? e[af(0, t - 1)] : n;
			}
			function fl(e, t, r) {
				(r !== n && !ev(e[t], r) || r === n && !(t in e)) && _l(e, t, r);
			}
			function pl(e, t, r) {
				var i = e[t];
				(!(O.call(e, t) && ev(i, r)) || r === n && !(t in e)) && _l(e, t, r);
			}
			function ml(e, t) {
				for (var n = e.length; n--;) if (ev(e[n][0], t)) return n;
				return -1;
			}
			function hl(e, t, n, r) {
				return ou(e, function(e, i, a) {
					t(r, e, n(e), a);
				}), r;
			}
			function gl(e, t) {
				return e && nm(t, $(t), e);
			}
			function _l(e, t, n) {
				t == "__proto__" && ni ? ni(e, t, {
					configurable: !0,
					enumerable: !0,
					value: n,
					writable: !0
				}) : e[t] = n;
			}
			function eu(e, t) {
				for (var i = -1, a = t.length, o = r(a), s = e == null; ++i < a;) o[i] = s ? n : n2(e, t[i]);
				return o;
			}
			function tu(e, t, r) {
				return e === e && (r !== n && (e = e <= r ? e : r), t !== n && (e = e >= t ? e : t)), e;
			}
			function nu(e, t, r, i, a, o) {
				var s, c = t & 1, l = t & 2, u = t & 4;
				if (r && (s = a ? r(e, i, a, o) : r(e)), s !== n) return s;
				if (!pv(e)) return e;
				var d = Z(e);
				if (d) {
					if (s = function(e) {
						var t = e.length, n = new e.constructor(t);
						return t && typeof e[0] == "string" && O.call(e, "index") && (n.index = e.index, n.input = e.input), n;
					}(e), !c) return tm(e, s);
				} else {
					var p = tg(e), g = p == _ || p == v;
					if (sv(e)) return up(e, c);
					if (p == x || p == f || g && !a) {
						if (s = l || g ? {} : rg(e), !c) return l ? function(e, t) {
							return nm(e, eg(e), t);
						}(e, function(e, t) {
							return e && nm(t, s2(t), e);
						}(s, e)) : function(e, t) {
							return nm(e, _h(e), t);
						}(e, gl(s, e));
					} else {
						if (!di[p]) return a ? e : {};
						s = function(e, t, n) {
							var r = e.constructor;
							switch (t) {
								case re: return dp(e);
								case m:
								case h: return new r(+e);
								case ie: return fp(e, n);
								case ae:
								case oe:
								case se:
								case ce:
								case le:
								case ue:
								case de:
								case fe:
								case pe: return hp(e, n);
								case y: return new r();
								case b:
								case te: return new r(e);
								case ee: return pp(e);
								case C: return new r();
								case ne: return mp(e);
							}
						}(e, p, c);
					}
				}
				o ||= new ll();
				var S = o.get(e);
				if (S) return S;
				o.set(e, s), ty(e) ? e.forEach(function(n) {
					s.add(nu(n, t, r, n, e, o));
				}) : hv(e) && e.forEach(function(n, i) {
					s.set(i, nu(n, t, r, i, e, o));
				});
				var w = d ? n : (u ? l ? uh : z : l ? s2 : $)(e);
				return ha(w || e, function(n, i) {
					w && (i = n, n = e[i]), pl(s, i, nu(n, t, r, i, e, o));
				}), s;
			}
			function ru(e, t, r) {
				var i = r.length;
				if (e == null) return !i;
				for (e = fn(e); i--;) {
					var a = r[i], o = t[a], s = e[a];
					if (s === n && !(a in e) || !o(s)) return !1;
				}
				return !0;
			}
			function iu(e, t, r) {
				if (typeof e != "function") throw new hn(i);
				return mg(function() {
					e.apply(n, r);
				}, t);
			}
			function au(e, t, n, r) {
				var i = -1, a = eo, o = !0, s = e.length, c = [], l = t.length;
				if (!s) return c;
				n && (t = j(t, ts(n))), r ? (a = to, o = !1) : t.length >= 200 && (a = rs, o = !1, t = new cl(t));
				e: for (; ++i < s;) {
					var u = e[i], d = n == null ? u : n(u);
					if (u = r || u !== 0 ? u : 0, o && d === d) {
						for (var f = l; f--;) if (t[f] === d) continue e;
						c.push(u);
					} else a(t, d, r) || c.push(u);
				}
				return c;
			}
			var ou = am(mu), su = am(hu, !0);
			function cu(e, t) {
				var n = !0;
				return ou(e, function(e, r, i) {
					return n = !!t(e, r, i);
				}), n;
			}
			function lu(e, t, r) {
				for (var i = -1, a = e.length; ++i < a;) {
					var o = e[i], s = t(o);
					if (s != null && (c === n ? s === s && !ry(s) : r(s, c))) var c = s, l = o;
				}
				return l;
			}
			function uu(e, t) {
				var n = [];
				return ou(e, function(e, r, i) {
					t(e, r, i) && n.push(e);
				}), n;
			}
			function du(e, t, n, r, i) {
				var a = -1, o = e.length;
				for (n ||= ig, i ||= []; ++a < o;) {
					var s = e[a];
					t > 0 && n(s) ? t > 1 ? du(s, t - 1, n, r, i) : M(i, s) : r || (i[i.length] = s);
				}
				return i;
			}
			var fu = om(), pu = om(!0);
			function mu(e, t) {
				return e && fu(e, t, $);
			}
			function hu(e, t) {
				return e && pu(e, t, $);
			}
			function gu(e, t) {
				return _a(t, function(t) {
					return uv(e[t]);
				});
			}
			function _u(e, t) {
				t = sp(t, e);
				for (var r = 0, i = t.length; e != null && r < i;) e = e[gg(t[r++])];
				return r && r == i ? e : n;
			}
			function ed(e, t, n) {
				var r = t(e);
				return Z(e) ? r : M(r, n(e));
			}
			function td(e) {
				return e == null ? e === n ? "[object Undefined]" : "[object Null]" : ti && ti in fn(e) ? function(e) {
					var t = O.call(e, ti), r = e[ti];
					try {
						e[ti] = n;
						var i = !0;
					} catch {}
					var a = ar.call(e);
					return i && (t ? e[ti] = r : delete e[ti]), a;
				}(e) : function(e) {
					return ar.call(e);
				}(e);
			}
			function nd(e, t) {
				return e > t;
			}
			function rd(e, t) {
				return e != null && O.call(e, t);
			}
			function id(e, t) {
				return e != null && t in fn(e);
			}
			function ad(e, t, i) {
				for (var a = i ? to : eo, o = e[0].length, s = e.length, c = s, l = r(s), u = 1e400, d = []; c--;) {
					var f = e[c];
					c && t && (f = j(f, ts(t))), u = oa(f.length, u), l[c] = !i && (t || o >= 120 && f.length >= 120) ? new cl(c && f) : n;
				}
				f = e[0];
				var p = -1, m = l[0];
				e: for (; ++p < o && d.length < u;) {
					var h = f[p], g = t ? t(h) : h;
					if (h = i || h !== 0 ? h : 0, !(m ? rs(m, g) : a(d, g, i))) {
						for (c = s; --c;) {
							var _ = l[c];
							if (!(_ ? rs(_, g) : a(e[c], g, i))) continue e;
						}
						m && m.push(g), d.push(h);
					}
				}
				return d;
			}
			function od(e, t, r) {
				t = sp(t, e), e = dg(e, t);
				var i = e == null ? e : e[gg(c_(t))];
				return i == null ? n : pa(i, e, r);
			}
			function sd(e) {
				return mv(e) && td(e) == f;
			}
			function cd(e, t, r, i, a) {
				return e === t ? !0 : e == null || t == null || !mv(e) && !mv(t) ? e !== e && t !== t : function(e, t, r, i, a, o) {
					var s = Z(e), c = Z(t), l = s ? p : tg(e), u = c ? p : tg(t);
					l = l == f ? x : l, u = u == f ? x : u;
					var d = l == x, _ = u == x, v = l == u;
					if (v && sv(e)) {
						if (!sv(t)) return !1;
						s = !0, d = !1;
					}
					if (v && !d) return o ||= new ll(), s || iy(e) ? ch(e, t, r, i, a, o) : function(e, t, n, r, i, a, o) {
						switch (n) {
							case ie:
								if (e.byteLength != t.byteLength || e.byteOffset != t.byteOffset) return !1;
								e = e.buffer, t = t.buffer;
							case re: return !(e.byteLength != t.byteLength || !a(new dr(e), new dr(t)));
							case m:
							case h:
							case b: return ev(+e, +t);
							case g: return e.name == t.name && e.message == t.message;
							case ee:
							case te: return e == t + "";
							case y: var s = us;
							case C:
								var c = r & 1;
								if (s ||= ps, e.size != t.size && !c) return !1;
								var l = o.get(e);
								if (l) return l == t;
								r |= 2, o.set(e, t);
								var u = ch(s(e), s(t), r, i, a, o);
								return o.delete(e), u;
							case ne: if (el) return el.call(e) == el.call(t);
						}
						return !1;
					}(e, t, l, r, i, a, o);
					if (!(r & 1)) {
						var S = d && O.call(e, "__wrapped__"), w = _ && O.call(t, "__wrapped__");
						if (S || w) {
							var ae = S ? e.value() : e, oe = w ? t.value() : t;
							return o ||= new ll(), a(ae, oe, r, i, o);
						}
					}
					return v ? (o ||= new ll(), function(e, t, r, i, a, o) {
						var s = r & 1, c = z(e), l = c.length;
						if (l != z(t).length && !s) return !1;
						for (var u = l; u--;) {
							var d = c[u];
							if (!(s ? d in t : O.call(t, d))) return !1;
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
				}(e, t, r, i, cd, a);
			}
			function ld(e, t, r, i) {
				var a = r.length, o = a, s = !i;
				if (e == null) return !o;
				for (e = fn(e); a--;) {
					var c = r[a];
					if (s && c[2] ? c[1] !== e[c[0]] : !(c[0] in e)) return !1;
				}
				for (; ++a < o;) {
					c = r[a];
					var l = c[0], u = e[l], d = c[1];
					if (s && c[2]) {
						if (u === n && !(l in e)) return !1;
					} else {
						var f = new ll();
						if (i) var p = i(u, d, l, e, t, f);
						if (!(p === n ? cd(d, u, 3, i, f) : p)) return !1;
					}
				}
				return !0;
			}
			function ud(e) {
				return !pv(e) || function(e) {
					return !!ir && ir in e;
				}(e) ? !1 : (uv(e) ? cr : rn).test(J(e));
			}
			function dd(e) {
				return typeof e == "function" ? e : e == null ? m4 : typeof e == "object" ? Z(e) ? hd(e[0], e[1]) : md(e) : a3(e);
			}
			function F(e) {
				if (!sg(e)) return ra(e);
				var t = [];
				for (var n in fn(e)) O.call(e, n) && n != "constructor" && t.push(n);
				return t;
			}
			function fd(e, t) {
				return e < t;
			}
			function pd(e, t) {
				var n = -1, i = av(e) ? r(e.length) : [];
				return ou(e, function(e, r, a) {
					i[++n] = t(e, r, a);
				}), i;
			}
			function md(e) {
				var t = hh(e);
				return t.length == 1 && t[0][2] ? lg(t[0][0], t[0][1]) : function(n) {
					return n === e || ld(n, e, t);
				};
			}
			function hd(e, t) {
				return H(e) && cg(t) ? lg(gg(e), t) : function(r) {
					var i = n2(r, e);
					return i === n && i === t ? r2(r, e) : cd(t, i, 3);
				};
			}
			function gd(e, t, r, i, a) {
				e !== t && fu(t, function(o, s) {
					if (a ||= new ll(), pv(o)) (function(e, t, r, i, a, o, s) {
						var c = fg(e, r), l = fg(t, r), u = s.get(l);
						if (u) fl(e, r, u);
						else {
							var d = o ? o(c, l, r + "", e, t, s) : n, f = d === n;
							if (f) {
								var p = Z(l), m = !p && sv(l), h = !p && !m && iy(l);
								d = l, p || m || h ? Z(c) ? d = c : ov(c) ? d = tm(c) : m ? (f = !1, d = up(l, !0)) : h ? (f = !1, d = hp(l, !0)) : d = [] : _v(l) || rv(l) ? (d = c, rv(c) ? d = dy(c) : (!pv(c) || uv(c)) && (d = rg(l))) : f = !1;
							}
							f && (s.set(l, d), a(d, l, i, o, s), s.delete(l)), fl(e, r, d);
						}
					})(e, t, s, r, gd, i, a);
					else {
						var c = i ? i(fg(e, s), o, s + "", e, t, a) : n;
						c === n && (c = o), fl(e, s, c);
					}
				}, s2);
			}
			function _d(e, t) {
				var r = e.length;
				if (r) return t += t < 0 ? r : 0, V(t, r) ? e[t] : n;
			}
			function ef(e, t, n) {
				t = t.length ? j(t, function(e) {
					return Z(e) ? function(t) {
						return _u(t, e.length === 1 ? e[0] : e);
					} : e;
				}) : [m4];
				var r = -1;
				return t = j(t, ts(B())), function(e, t) {
					var n = e.length;
					for (e.sort(t); n--;) e[n] = e[n].value;
					return e;
				}(pd(e, function(e, n, i) {
					return {
						criteria: j(t, function(t) {
							return t(e);
						}),
						index: ++r,
						value: e
					};
				}), function(e, t) {
					return function(e, t, n) {
						for (var r = -1, i = e.criteria, a = t.criteria, o = i.length, s = n.length; ++r < o;) {
							var c = gp(i[r], a[r]);
							if (c) return r >= s ? c : c * (n[r] == "desc" ? -1 : 1);
						}
						return e.index - t.index;
					}(e, t, n);
				});
			}
			function tf(e, t, n) {
				for (var r = -1, i = t.length, a = {}; ++r < i;) {
					var o = t[r], s = _u(e, o);
					n(s, o) && sf(a, sp(o, e), s);
				}
				return a;
			}
			function nf(e, t, n, r) {
				var i = r ? lo : co, a = -1, o = t.length, s = e;
				for (e === t && (t = tm(t)), n && (s = j(e, ts(n))); ++a < o;) for (var c = 0, l = t[a], u = n ? n(l) : l; (c = i(s, u, c, r)) > -1;) s !== e && gr.call(s, c, 1), gr.call(e, c, 1);
				return e;
			}
			function rf(e, t) {
				for (var n = e ? t.length : 0, r = n - 1; n--;) {
					var i = t[n];
					if (n == r || i !== a) {
						var a = i;
						V(i) ? gr.call(e, i, 1) : _f(e, i);
					}
				}
				return e;
			}
			function af(e, t) {
				return e + mi(nc() * (t - e + 1));
			}
			function of(e, t) {
				var n = "";
				if (!e || t < 1 || t > c) return n;
				do
					t % 2 && (n += e), (t = mi(t / 2)) && (e += e);
				while (t);
				return n;
			}
			function I(e, t) {
				return W(ug(e, t, m4), e + "");
			}
			function sf(e, t, r, i) {
				if (!pv(e)) return e;
				t = sp(t, e);
				for (var a = -1, o = t.length, s = o - 1, c = e; c != null && ++a < o;) {
					var l = gg(t[a]), u = r;
					if (l === "__proto__" || l === "constructor" || l === "prototype") return e;
					if (a != s) {
						var d = c[l];
						(u = i ? i(d, l, c) : n) === n && (u = pv(d) ? d : V(t[a + 1]) ? [] : {});
					}
					pl(c, l, u), c = c[l];
				}
				return e;
			}
			var cf = uc ? function(e, t) {
				return uc.set(e, t), e;
			} : m4, lf = ni ? function(e, t) {
				return ni(e, "toString", {
					configurable: !0,
					enumerable: !1,
					value: d4(t),
					writable: !0
				});
			} : m4;
			function uf(e, t, n) {
				var i = -1, a = e.length;
				t < 0 && (t = -t > a ? 0 : a + t), (n = n > a ? a : n) < 0 && (n += a), a = t > n ? 0 : n - t >>> 0, t >>>= 0;
				for (var o = r(a); ++i < a;) o[i] = e[i + t];
				return o;
			}
			function df(e, t) {
				var n;
				return ou(e, function(e, r, i) {
					return !(n = t(e, r, i));
				}), !!n;
			}
			function ff(e, t, n) {
				var r = 0, i = e == null ? r : e.length;
				if (typeof t == "number" && t === t && i <= u >>> 1) {
					for (; r < i;) {
						var a = r + i >>> 1, o = e[a];
						o !== null && !ry(o) && (n ? o <= t : o < t) ? r = a + 1 : i = a;
					}
					return i;
				}
				return pf(e, t, m4, n);
			}
			function pf(e, t, r, i) {
				var a = 0, o = e == null ? 0 : e.length;
				if (o === 0) return 0;
				t = r(t);
				for (var s = t !== t, c = t === null, l = ry(t), d = t === n; a < o;) {
					var f = mi((a + o) / 2), p = r(e[f]), m = p !== n, h = p === null, g = p === p, _ = ry(p);
					(s ? i || g : d ? g && (i || m) : c ? g && m && (i || !h) : l ? g && m && !h && (i || !_) : !(h || _) && (i ? p <= t : p < t)) ? a = f + 1 : o = f;
				}
				return oa(o, u - 1);
			}
			function mf(e, t) {
				for (var n = -1, r = e.length, i = 0, a = []; ++n < r;) {
					var o = e[n], s = t ? t(o) : o;
					if (!n || !ev(s, c)) {
						var c = s;
						a[i++] = o === 0 ? 0 : o;
					}
				}
				return a;
			}
			function hf(e) {
				return typeof e == "number" ? e : ry(e) ? l : +e;
			}
			function L(e) {
				if (typeof e == "string") return e;
				if (Z(e)) return j(e, L) + "";
				if (ry(e)) return tl ? tl.call(e) : "";
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function gf(e, t, n) {
				var r = -1, i = eo, a = e.length, o = !0, s = [], c = s;
				if (n) o = !1, i = to;
				else if (a >= 200) {
					var l = t ? null : nh(e);
					if (l) return ps(l);
					o = !1, i = rs, c = new cl();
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
			function _f(e, t) {
				return t = sp(t, e), (e = dg(e, t)) == null || delete e[gg(c_(t))];
			}
			function ep(e, t, n, r) {
				return sf(e, t, n(_u(e, t)), r);
			}
			function tp(e, t, n, r) {
				for (var i = e.length, a = r ? i : -1; (r ? a-- : ++a < i) && t(e[a], a, e););
				return n ? uf(e, r ? 0 : a, r ? a + 1 : i) : uf(e, r ? a + 1 : 0, r ? i : a);
			}
			function np(e, t) {
				var n = e;
				return n instanceof P && (n = n.value()), no(t, function(e, t) {
					return t.func.apply(t.thisArg, M([e], t.args));
				}, n);
			}
			function rp(e, t, n) {
				var i = e.length;
				if (i < 2) return i ? gf(e[0]) : [];
				for (var a = -1, o = r(i); ++a < i;) for (var s = e[a], c = -1; ++c < i;) c != a && (o[a] = au(o[a] || s, e[c], t, n));
				return gf(du(o, 1), t, n);
			}
			function ip(e, t, r) {
				for (var i = -1, a = e.length, o = t.length, s = {}; ++i < a;) {
					var c = i < o ? t[i] : n;
					r(s, e[i], c);
				}
				return s;
			}
			function ap(e) {
				return ov(e) ? e : [];
			}
			function op(e) {
				return typeof e == "function" ? e : m4;
			}
			function sp(e, t) {
				return Z(e) ? e : H(e, t) ? [e] : hg(fy(e));
			}
			function cp(e, t, r) {
				var i = e.length;
				return r = r === n ? i : r, !t && r >= i ? e : uf(e, t, r);
			}
			var lp = ai || function(e) {
				return na.clearTimeout(e);
			};
			function up(e, t) {
				if (t) return e.slice();
				var n = e.length, r = fr ? fr(n) : new e.constructor(n);
				return e.copy(r), r;
			}
			function dp(e) {
				var t = new e.constructor(e.byteLength);
				return new dr(t).set(new dr(e)), t;
			}
			function fp(e, t) {
				var n = t ? dp(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.byteLength);
			}
			function pp(e) {
				var t = new e.constructor(e.source, en.exec(e));
				return t.lastIndex = e.lastIndex, t;
			}
			function mp(e) {
				return el ? fn(el.call(e)) : {};
			}
			function hp(e, t) {
				var n = t ? dp(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.length);
			}
			function gp(e, t) {
				if (e !== t) {
					var r = e !== n, i = e === null, a = e === e, o = ry(e), s = t !== n, c = t === null, l = t === t, u = ry(t);
					if (!c && !u && !o && e > t || o && s && l && !c && !u || i && s && l || !r && l || !a) return 1;
					if (!i && !o && !u && e < t || u && r && a && !i && !o || c && r && a || !s && a || !l) return -1;
				}
				return 0;
			}
			function _p(e, t, n, i) {
				for (var a = -1, o = e.length, s = n.length, c = -1, l = t.length, u = aa(o - s, 0), d = r(l + u), f = !i; ++c < l;) d[c] = t[c];
				for (; ++a < s;) (f || a < o) && (d[n[a]] = e[a]);
				for (; u--;) d[c++] = e[a++];
				return d;
			}
			function em(e, t, n, i) {
				for (var a = -1, o = e.length, s = -1, c = n.length, l = -1, u = t.length, d = aa(o - c, 0), f = r(d + u), p = !i; ++a < d;) f[a] = e[a];
				for (var m = a; ++l < u;) f[m + l] = t[l];
				for (; ++s < c;) (p || a < o) && (f[m + n[s]] = e[a++]);
				return f;
			}
			function tm(e, t) {
				var n = -1, i = e.length;
				for (t ||= r(i); ++n < i;) t[n] = e[n];
				return t;
			}
			function nm(e, t, r, i) {
				var a = !r;
				r ||= {};
				for (var o = -1, s = t.length; ++o < s;) {
					var c = t[o], l = i ? i(r[c], e[c], c, r, e) : n;
					l === n && (l = e[c]), a ? _l(r, c, l) : pl(r, c, l);
				}
				return r;
			}
			function rm(e, t) {
				return function(n, r) {
					var i = Z(n) ? ma : hl, a = t ? t() : {};
					return i(n, e, B(r, 2), a);
				};
			}
			function im(e) {
				return I(function(t, r) {
					var i = -1, a = r.length, o = a > 1 ? r[a - 1] : n, s = a > 2 ? r[2] : n;
					for (o = e.length > 3 && typeof o == "function" ? (a--, o) : n, s && ag(r[0], r[1], s) && (o = a < 3 ? n : o, a = 1), t = fn(t); ++i < a;) {
						var c = r[i];
						c && e(t, c, i, o);
					}
					return t;
				});
			}
			function am(e, t) {
				return function(n, r) {
					if (n == null) return n;
					if (!av(n)) return e(n, r);
					for (var i = n.length, a = t ? i : -1, o = fn(n); (t ? a-- : ++a < i) && r(o[a], a, o) !== !1;);
					return n;
				};
			}
			function om(e) {
				return function(t, n, r) {
					for (var i = -1, a = fn(t), o = r(t), s = o.length; s--;) {
						var c = o[e ? s : ++i];
						if (n(a[c], c, a) === !1) break;
					}
					return t;
				};
			}
			function sm(e) {
				return function(t) {
					t = fy(t);
					var r = ls(t) ? gs(t) : n, i = r ? r[0] : t.charAt(0), a = r ? cp(r, 1).join("") : t.slice(1);
					return i[e]() + a;
				};
			}
			function cm(e) {
				return function(t) {
					return no(c4(e4(t).replace(ri, "")), e, "");
				};
			}
			function lm(e) {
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
					var n = nl(e.prototype), r = e.apply(n, t);
					return pv(r) ? r : n;
				};
			}
			function um(e) {
				return function(t, r, i) {
					var a = fn(t);
					if (!av(t)) {
						var o = B(r, 3);
						t = $(t), r = function(e) {
							return o(a[e], e, a);
						};
					}
					var s = e(t, r, i);
					return s > -1 ? a[o ? t[s] : s] : n;
				};
			}
			function dm(e) {
				return lh(function(t) {
					var r = t.length, a = r, o = il.prototype.thru;
					for (e && t.reverse(); a--;) {
						var s = t[a];
						if (typeof s != "function") throw new hn(i);
						if (o && !c && fh(s) == "wrapper") var c = new il([], !0);
					}
					for (a = c ? a : r; ++a < r;) {
						s = t[a];
						var l = fh(s), u = l == "wrapper" ? dh(s) : n;
						c = u && U(u[0]) && u[1] == 424 && !u[4].length && u[9] == 1 ? c[fh(u[0])].apply(c, u[3]) : s.length == 1 && U(s) ? c[l]() : c.thru(s);
					}
					return function() {
						var e = arguments, n = e[0];
						if (c && e.length == 1 && Z(n)) return c.plant(n).value();
						for (var i = 0, a = r ? t[i].apply(this, e) : n; ++i < r;) a = t[i].call(this, a);
						return a;
					};
				});
			}
			function fm(e, t, i, a, o, s, c, l, u, d) {
				var f = t & 128, p = t & 1, m = t & 2, h = t & 24, g = t & 512, _ = m ? n : lm(e);
				function v() {
					for (var y = arguments.length, b = r(y), x = y; x--;) b[x] = arguments[x];
					if (h) var S = ph(v), ee = function(e, t) {
						for (var n = e.length, r = 0; n--;) e[n] === t && ++r;
						return r;
					}(b, S);
					if (a && (b = _p(b, a, o, h)), s && (b = em(b, s, c, h)), y -= ee, h && y < d) {
						var C = fs(b, S);
						return eh(e, t, fm, v.placeholder, i, b, C, l, u, d - y);
					}
					var te = p ? i : this, ne = m ? te[e] : e;
					return y = b.length, l ? b = function(e, t) {
						for (var r = e.length, i = oa(t.length, r), a = tm(e); i--;) {
							var o = t[i];
							e[i] = V(o, r) ? a[o] : n;
						}
						return e;
					}(b, l) : g && y > 1 && b.reverse(), f && u < y && (b.length = u), this && this !== na && this instanceof v && (ne = _ || lm(ne)), ne.apply(te, b);
				}
				return v;
			}
			function pm(e, t) {
				return function(n, r) {
					return function(e, t, n, r) {
						return mu(e, function(e, i, a) {
							t(r, n(e), i, a);
						}), r;
					}(n, e, t(r), {});
				};
			}
			function R(e, t) {
				return function(r, i) {
					var a;
					if (r === n && i === n) return t;
					if (r !== n && (a = r), i !== n) {
						if (a === n) return i;
						typeof r == "string" || typeof i == "string" ? (r = L(r), i = L(i)) : (r = hf(r), i = hf(i)), a = e(r, i);
					}
					return a;
				};
			}
			function mm(e) {
				return lh(function(t) {
					return t = j(t, ts(B())), I(function(n) {
						var r = this;
						return e(t, function(e) {
							return pa(e, r, n);
						});
					});
				});
			}
			function hm(e, t) {
				t = t === n ? " " : L(t);
				var r = t.length;
				if (r < 2) return r ? of(t, e) : t;
				var i = of(t, pi(e / hs(t)));
				return ls(t) ? cp(gs(i), 0, e).join("") : i.slice(0, e);
			}
			function gm(e) {
				return function(t, i, a) {
					return a && typeof a != "number" && ag(t, i, a) && (i = a = n), t = cy(t), i === n ? (i = t, t = 0) : i = cy(i), a = a === n ? t < i ? 1 : -1 : cy(a), function(e, t, n, i) {
						for (var a = -1, o = aa(pi((t - e) / (n || 1)), 0), s = r(o); o--;) s[i ? o : ++a] = e, e += n;
						return s;
					}(t, i, a, e);
				};
			}
			function _m(e) {
				return function(t, n) {
					return (typeof t != "string" || typeof n != "string") && (t = uy(t), n = uy(n)), e(t, n);
				};
			}
			function eh(e, t, r, i, a, o, s, c, l, u) {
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
				return U(e) && pg(_, g), _.placeholder = i, G(_, e, t);
			}
			function th(e) {
				var t = dn[e];
				return function(e, n) {
					if (e = uy(e), (n = n == null ? 0 : oa(Q(n), 292)) && ta(e)) {
						var r = (fy(e) + "e").split("e");
						return +((r = (fy(t(r[0] + "e" + (+r[1] + n))) + "e").split("e"))[0] + "e" + (+r[1] - n));
					}
					return t(e);
				};
			}
			var nh = sc && 1 / ps(new sc([, -0]))[1] == s ? function(e) {
				return new sc(e);
			} : t3;
			function rh(e) {
				return function(t) {
					var n = tg(t);
					return n == y ? us(t) : n == C ? ms(t) : function(e, t) {
						return j(t, function(t) {
							return [t, e[t]];
						});
					}(t, e(t));
				};
			}
			function ih(e, t, a, s, c, l, u, d) {
				var f = t & 2;
				if (!f && typeof e != "function") throw new hn(i);
				var p = s ? s.length : 0;
				if (p || (t &= -97, s = c = n), u = u === n ? u : aa(Q(u), 0), d = d === n ? d : Q(d), p -= c ? c.length : 0, t & 64) {
					var m = s, h = c;
					s = c = n;
				}
				var g = f ? n : dh(e), _ = [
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
						e[3] = l ? _p(l, c, t[4]) : c, e[4] = l ? fs(e[3], o) : t[4];
					}
					return (c = t[5]) && (l = e[5], e[5] = l ? em(l, c, t[6]) : c, e[6] = l ? fs(e[5], o) : t[6]), (c = t[7]) && (e[7] = c), r & 128 && (e[8] = e[8] == null ? t[8] : oa(e[8], t[8])), e[9] ??= t[9], e[0] = t[0], e[1] = i, e;
				}(_, g), e = _[0], t = _[1], a = _[2], s = _[3], c = _[4], !(d = _[9] = _[9] === n ? f ? 0 : e.length : aa(_[9] - p, 0)) && t & 24 && (t &= -25);
				var v = !t || t == 1 ? function(e, t, n) {
					var r = t & 1, i = lm(e);
					function a() {
						return (this && this !== na && this instanceof a ? i : e).apply(r ? n : this, arguments);
					}
					return a;
				}(e, t, a) : t == 8 || t == 16 ? function(e, t, i) {
					var a = lm(e);
					function o() {
						for (var s = arguments.length, c = r(s), l = s, u = ph(o); l--;) c[l] = arguments[l];
						var d = s < 3 && c[0] !== u && c[s - 1] !== u ? [] : fs(c, u);
						return (s -= d.length) < i ? eh(e, t, fm, o.placeholder, n, c, d, n, n, i - s) : pa(this && this !== na && this instanceof o ? a : e, this, c);
					}
					return o;
				}(e, t, d) : (t == 32 || t == 33) && !c.length ? function(e, t, n, i) {
					var a = t & 1, o = lm(e);
					function s() {
						for (var t = -1, c = arguments.length, l = -1, u = i.length, d = r(u + c), f = this && this !== na && this instanceof s ? o : e; ++l < u;) d[l] = i[l];
						for (; c--;) d[l++] = arguments[++t];
						return pa(f, a ? n : this, d);
					}
					return s;
				}(e, t, a, s) : fm.apply(n, _);
				return G((g ? cf : pg)(v, _), e, t);
			}
			function ah(e, t, r, i) {
				return e === n || ev(e, er[r]) && !O.call(i, r) ? t : e;
			}
			function oh(e, t, r, i, a, o) {
				return pv(e) && pv(t) && (o.set(t, e), gd(e, t, n, oh, o), o.delete(t)), e;
			}
			function sh(e) {
				return _v(e) ? n : e;
			}
			function ch(e, t, r, i, a, o) {
				var s = r & 1, c = e.length, l = t.length;
				if (c != l && !(s && l > c)) return !1;
				var u = o.get(e), d = o.get(t);
				if (u && d) return u == t && d == e;
				var f = -1, p = !0, m = r & 2 ? new cl() : n;
				for (o.set(e, t), o.set(t, e); ++f < c;) {
					var h = e[f], g = t[f];
					if (i) var _ = s ? i(g, h, f, t, e, o) : i(h, g, f, e, t, o);
					if (_ !== n) {
						if (_) continue;
						p = !1;
						break;
					}
					if (m) {
						if (!io(t, function(e, t) {
							if (!rs(m, t) && (h === e || a(h, e, r, i, o))) return m.push(t);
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
			function lh(e) {
				return W(ug(e, n, r_), e + "");
			}
			function z(e) {
				return ed(e, $, _h);
			}
			function uh(e) {
				return ed(e, s2, eg);
			}
			var dh = uc ? function(e) {
				return uc.get(e);
			} : t3;
			function fh(e) {
				for (var t = e.name + "", n = dc[t], r = O.call(dc, t) ? n.length : 0; r--;) {
					var i = n[r], a = i.func;
					if (a == null || a == e) return i.name;
				}
				return t;
			}
			function ph(e) {
				return (O.call(N, "placeholder") ? N : e).placeholder;
			}
			function B() {
				var e = N.iteratee || h4;
				return e = e === h4 ? dd : e, arguments.length ? e(arguments[0], arguments[1]) : e;
			}
			function mh(e, t) {
				var n = e.__data__;
				return function(e) {
					var t = typeof e;
					return t == "string" || t == "number" || t == "symbol" || t == "boolean" ? e !== "__proto__" : e === null;
				}(t) ? n[typeof t == "string" ? "string" : "hash"] : n.map;
			}
			function hh(e) {
				for (var t = $(e), n = t.length; n--;) {
					var r = t[n], i = e[r];
					t[n] = [
						r,
						i,
						cg(i)
					];
				}
				return t;
			}
			function gh(e, t) {
				var r = e == null ? n : e[t];
				return ud(r) ? r : n;
			}
			var _h = hi ? function(e) {
				return e == null ? [] : (e = fn(e), _a(hi(e), function(t) {
					return hr.call(e, t);
				}));
			} : c3, eg = hi ? function(e) {
				for (var t = []; e;) M(t, _h(e)), e = pr(e);
				return t;
			} : c3, tg = td;
			(ic && tg(new ic(/* @__PURE__ */ new ArrayBuffer(1))) != ie || ac && tg(new ac()) != y || oc && tg(oc.resolve()) != S || sc && tg(new sc()) != C || cc && tg(new cc()) != w) && (tg = function(e) {
				var t = td(e), r = t == x ? e.constructor : n, i = r ? J(r) : "";
				if (i) switch (i) {
					case fc: return ie;
					case pc: return y;
					case mc: return S;
					case hc: return C;
					case gc: return w;
				}
				return t;
			});
			function ng(e, t, n) {
				t = sp(t, e);
				for (var r = -1, i = t.length, a = !1; ++r < i;) {
					var o = gg(t[r]);
					if (!(a = e != null && n(e, o))) break;
					e = e[o];
				}
				return a || ++r != i ? a : !!(i = e == null ? 0 : e.length) && fv(i) && V(o, i) && (Z(e) || rv(e));
			}
			function rg(e) {
				return typeof e.constructor == "function" && !sg(e) ? nl(pr(e)) : {};
			}
			function ig(e) {
				return Z(e) || rv(e) || !!(_r && e && e[_r]);
			}
			function V(e, t) {
				var n = typeof e;
				return !!(t ??= c) && (n == "number" || n != "symbol" && on.test(e)) && e > -1 && e % 1 == 0 && e < t;
			}
			function ag(e, t, n) {
				if (!pv(n)) return !1;
				var r = typeof t;
				return (r == "number" ? av(n) && V(t, n.length) : r == "string" && t in n) ? ev(n[t], e) : !1;
			}
			function H(e, t) {
				if (Z(e)) return !1;
				var n = typeof e;
				return n == "number" || n == "symbol" || n == "boolean" || e == null || ry(e) ? !0 : at.test(e) || !it.test(e) || t != null && e in fn(t);
			}
			function U(e) {
				var t = fh(e), n = N[t];
				if (typeof n != "function" || !(t in P.prototype)) return !1;
				if (e === n) return !0;
				var r = dh(n);
				return !!r && e === r[0];
			}
			var og = tr ? uv : l3;
			function sg(e) {
				var t = e && e.constructor;
				return e === (typeof t == "function" && t.prototype || er);
			}
			function cg(e) {
				return e === e && !pv(e);
			}
			function lg(e, t) {
				return function(r) {
					return r != null && r[e] === t && (t !== n || e in fn(r));
				};
			}
			function ug(e, t, i) {
				return t = aa(t === n ? e.length - 1 : t, 0), function() {
					for (var n = arguments, a = -1, o = aa(n.length - t, 0), s = r(o); ++a < o;) s[a] = n[t + a];
					a = -1;
					for (var c = r(t + 1); ++a < t;) c[a] = n[a];
					return c[t] = i(s), pa(e, this, c);
				};
			}
			function dg(e, t) {
				return t.length < 2 ? e : _u(e, uf(t, 0, -1));
			}
			function fg(e, t) {
				if ((t !== "constructor" || typeof e[t] != "function") && t != "__proto__") return e[t];
			}
			var pg = K(cf), mg = fi || function(e, t) {
				return na.setTimeout(e, t);
			}, W = K(lf);
			function G(e, t, n) {
				var r = t + "";
				return W(e, function(e, t) {
					var n = t.length;
					if (!n) return e;
					var r = n - 1;
					return t[r] = (n > 1 ? "& " : "") + t[r], t = t.join(n > 2 ? ", " : " "), e.replace(dt, "{\n/* [wrapped with " + t + "] */\n");
				}(r, function(e, t) {
					return ha(d, function(n) {
						var r = "_." + n[0];
						t & n[1] && !eo(e, r) && e.push(r);
					}), e.sort();
				}(function(e) {
					var t = e.match(ft);
					return t ? t[1].split(pt) : [];
				}(r), n)));
			}
			function K(e) {
				var t = 0, r = 0;
				return function() {
					var i = ao(), a = 16 - (i - r);
					if (r = i, a > 0) {
						if (++t >= 800) return arguments[0];
					} else t = 0;
					return e.apply(n, arguments);
				};
			}
			function q(e, t) {
				var r = -1, i = e.length, a = i - 1;
				for (t = t === n ? i : t; ++r < t;) {
					var o = af(r, a), s = e[o];
					e[o] = e[r], e[r] = s;
				}
				return e.length = t, e;
			}
			var hg = function(e) {
				var t = f0(e, function(e) {
					return n.size === 500 && n.clear(), e;
				}), n = t.cache;
				return t;
			}(function(e) {
				var t = [];
				return e.charCodeAt(0) === 46 && t.push(""), e.replace(ot, function(e, n, r, i) {
					t.push(r ? i.replace(gt, "$1") : n || e);
				}), t;
			});
			function gg(e) {
				if (typeof e == "string" || ry(e)) return e;
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function J(e) {
				if (e != null) {
					try {
						return nr.call(e);
					} catch {}
					try {
						return e + "";
					} catch {}
				}
				return "";
			}
			function Y(e) {
				if (e instanceof P) return e.clone();
				var t = new il(e.__wrapped__, e.__chain__);
				return t.__actions__ = tm(e.__actions__), t.__index__ = e.__index__, t.__values__ = e.__values__, t;
			}
			var _g = I(function(e, t) {
				return ov(e) ? au(e, du(t, 1, ov, !0)) : [];
			}), X = I(function(e, t) {
				var r = c_(t);
				return ov(r) && (r = n), ov(e) ? au(e, du(t, 1, ov, !0), B(r, 2)) : [];
			}), e_ = I(function(e, t) {
				var r = c_(t);
				return ov(r) && (r = n), ov(e) ? au(e, du(t, 1, ov, !0), n, r) : [];
			});
			function t_(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : Q(n);
				return i < 0 && (i = aa(r + i, 0)), so(e, B(t, 3), i);
			}
			function n_(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i - 1;
				return r !== n && (a = Q(r), a = r < 0 ? aa(i + a, 0) : oa(a, i - 1)), so(e, B(t, 3), a, !0);
			}
			function r_(e) {
				return e != null && e.length ? du(e, 1) : [];
			}
			function i_(e) {
				return e && e.length ? e[0] : n;
			}
			var a_ = I(function(e) {
				var t = j(e, ap);
				return t.length && t[0] === e[0] ? ad(t) : [];
			}), o_ = I(function(e) {
				var t = c_(e), r = j(e, ap);
				return t === c_(r) ? t = n : r.pop(), r.length && r[0] === e[0] ? ad(r, B(t, 2)) : [];
			}), s_ = I(function(e) {
				var t = c_(e), r = j(e, ap);
				return (t = typeof t == "function" ? t : n) && r.pop(), r.length && r[0] === e[0] ? ad(r, n, t) : [];
			});
			function c_(e) {
				var t = e == null ? 0 : e.length;
				return t ? e[t - 1] : n;
			}
			var l_ = I(u_);
			function u_(e, t) {
				return e && e.length && t && t.length ? nf(e, t) : e;
			}
			var d_ = lh(function(e, t) {
				var n = e == null ? 0 : e.length, r = eu(e, t);
				return rf(e, j(t, function(e) {
					return V(e, n) ? +e : e;
				}).sort(gp)), r;
			});
			function f_(e) {
				return e == null ? e : rc.call(e);
			}
			var p_ = I(function(e) {
				return gf(du(e, 1, ov, !0));
			}), m_ = I(function(e) {
				var t = c_(e);
				return ov(t) && (t = n), gf(du(e, 1, ov, !0), B(t, 2));
			}), h_ = I(function(e) {
				var t = c_(e);
				return t = typeof t == "function" ? t : n, gf(du(e, 1, ov, !0), n, t);
			});
			function g_(e) {
				if (!(e && e.length)) return [];
				var t = 0;
				return e = _a(e, function(e) {
					if (ov(e)) return t = aa(e.length, t), !0;
				}), _o(t, function(t) {
					return j(e, po(t));
				});
			}
			function __(e, t) {
				if (!(e && e.length)) return [];
				var r = g_(e);
				return t == null ? r : j(r, function(e) {
					return pa(t, n, e);
				});
			}
			var e1 = I(function(e, t) {
				return ov(e) ? au(e, t) : [];
			}), t1 = I(function(e) {
				return rp(_a(e, ov));
			}), n1 = I(function(e) {
				var t = c_(e);
				return ov(t) && (t = n), rp(_a(e, ov), B(t, 2));
			}), r1 = I(function(e) {
				var t = c_(e);
				return t = typeof t == "function" ? t : n, rp(_a(e, ov), n, t);
			}), i1 = I(g_), a1 = I(function(e) {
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
			var c1 = lh(function(e) {
				var t = e.length, r = t ? e[0] : 0, i = this.__wrapped__, a = function(t) {
					return eu(t, e);
				};
				return t > 1 || this.__actions__.length || !(i instanceof P) || !V(r) ? this.thru(a) : ((i = i.slice(r, +r + +!!t)).__actions__.push({
					func: s1,
					args: [a],
					thisArg: n
				}), new il(i, this.__chain__).thru(function(e) {
					return t && !e.length && e.push(n), e;
				}));
			}), l1 = rm(function(e, t, n) {
				O.call(e, n) ? ++e[n] : _l(e, n, 1);
			}), u1 = um(t_), d1 = um(n_);
			function f1(e, t) {
				return (Z(e) ? ha : ou)(e, B(t, 3));
			}
			function p1(e, t) {
				return (Z(e) ? function(e, t) {
					for (var n = e == null ? 0 : e.length; n-- && t(e[n], n, e) !== !1;);
					return e;
				} : su)(e, B(t, 3));
			}
			var m1 = rm(function(e, t, n) {
				O.call(e, n) ? e[n].push(t) : _l(e, n, [t]);
			}), h1 = I(function(e, t, n) {
				var i = -1, a = typeof t == "function", o = av(e) ? r(e.length) : [];
				return ou(e, function(e) {
					o[++i] = a ? pa(t, e, n) : od(e, t, n);
				}), o;
			}), g1 = rm(function(e, t, n) {
				_l(e, n, t);
			});
			function _1(e, t) {
				return (Z(e) ? j : pd)(e, B(t, 3));
			}
			var e0 = rm(function(e, t, n) {
				e[+!n].push(t);
			}, function() {
				return [[], []];
			}), t0 = I(function(e, t) {
				if (e == null) return [];
				var n = t.length;
				return n > 1 && ag(e, t[0], t[1]) ? t = [] : n > 2 && ag(t[0], t[1], t[2]) && (t = [t[0]]), ef(e, du(t, 1), []);
			}), n0 = si || function() {
				return na.Date.now();
			};
			function r0(e, t, r) {
				return t = r ? n : t, t = e && t == null ? e.length : t, ih(e, 128, n, n, n, n, t);
			}
			function i0(e, t) {
				var r;
				if (typeof t != "function") throw new hn(i);
				return e = Q(e), function() {
					return --e > 0 && (r = t.apply(this, arguments)), e <= 1 && (t = n), r;
				};
			}
			var a0 = I(function(e, t, n) {
				var r = 1;
				if (n.length) {
					var i = fs(n, ph(a0));
					r |= 32;
				}
				return ih(e, r, t, n, i);
			}), o0 = I(function(e, t, n) {
				var r = 3;
				if (n.length) {
					var i = fs(n, ph(o0));
					r |= 32;
				}
				return ih(t, r, e, n, i);
			});
			function s0(e, t, r) {
				t = r ? n : t;
				var i = ih(e, 8, n, n, n, n, n, t);
				return i.placeholder = s0.placeholder, i;
			}
			function c0(e, t, r) {
				t = r ? n : t;
				var i = ih(e, 16, n, n, n, n, n, t);
				return i.placeholder = c0.placeholder, i;
			}
			function l0(e, t, r) {
				var a, o, s, c, l, u, d = 0, f = !1, p = !1, m = !0;
				if (typeof e != "function") throw new hn(i);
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
					l = mg(_, function(e) {
						var n = e - u, r = e - d, i = t - n;
						return p ? oa(i, s - r) : i;
					}(e));
				}
				function v(e) {
					return l = n, m && a ? h(e) : (a = o = n, c);
				}
				function y() {
					var e = n0(), r = g(e);
					if (a = arguments, o = this, u = e, r) {
						if (l === n) return function(e) {
							return d = e, l = mg(_, t), f ? h(e) : c;
						}(u);
						if (p) return lp(l), l = mg(_, t), h(u);
					}
					return l === n && (l = mg(_, t)), c;
				}
				return t = uy(t) || 0, pv(r) && (f = !!r.leading, p = "maxWait" in r, s = p ? aa(uy(r.maxWait) || 0, t) : s, m = "trailing" in r ? !!r.trailing : m), y.cancel = function() {
					l !== n && lp(l), d = 0, a = u = o = l = n;
				}, y.flush = function() {
					return l === n ? c : v(n0());
				}, y;
			}
			var u0 = I(function(e, t) {
				return iu(e, 1, t);
			}), d0 = I(function(e, t, n) {
				return iu(e, uy(t) || 0, n);
			});
			function f0(e, t) {
				if (typeof e != "function" || t != null && typeof t != "function") throw new hn(i);
				var n = function() {
					var r = arguments, i = t ? t.apply(this, r) : r[0], a = n.cache;
					if (a.has(i)) return a.get(i);
					var o = e.apply(this, r);
					return n.cache = a.set(i, o) || a, o;
				};
				return n.cache = new (f0.Cache || sl)(), n;
			}
			f0.Cache = sl;
			function p0(e) {
				if (typeof e != "function") throw new hn(i);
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
			var m0 = I(function(e, t) {
				t = t.length == 1 && Z(t[0]) ? j(t[0], ts(B())) : j(du(t, 1), ts(B()));
				var n = t.length;
				return I(function(r) {
					for (var i = -1, a = oa(r.length, n); ++i < a;) r[i] = t[i].call(this, r[i]);
					return pa(e, this, r);
				});
			}), h0 = I(function(e, t) {
				return ih(e, 32, n, t, fs(t, ph(h0)));
			}), g0 = I(function(e, t) {
				return ih(e, 64, n, t, fs(t, ph(g0)));
			}), _0 = lh(function(e, t) {
				return ih(e, 256, n, n, n, t);
			});
			function ev(e, t) {
				return e === t || e !== e && t !== t;
			}
			var tv = _m(nd), nv = _m(function(e, t) {
				return e >= t;
			}), rv = sd(function() {
				return arguments;
			}()) ? sd : function(e) {
				return mv(e) && O.call(e, "callee") && !hr.call(e, "callee");
			}, Z = r.isArray, iv = sa ? ts(sa) : function(e) {
				return mv(e) && td(e) == re;
			};
			function av(e) {
				return e != null && fv(e.length) && !uv(e);
			}
			function ov(e) {
				return mv(e) && av(e);
			}
			var sv = ea || l3, cv = ca ? ts(ca) : function(e) {
				return mv(e) && td(e) == h;
			};
			function lv(e) {
				if (!mv(e)) return !1;
				var t = td(e);
				return t == g || t == "[object DOMException]" || typeof e.message == "string" && typeof e.name == "string" && !_v(e);
			}
			function uv(e) {
				if (!pv(e)) return !1;
				var t = td(e);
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
			var hv = la ? ts(la) : function(e) {
				return mv(e) && tg(e) == y;
			};
			function gv(e) {
				return typeof e == "number" || mv(e) && td(e) == b;
			}
			function _v(e) {
				if (!mv(e) || td(e) != x) return !1;
				var t = pr(e);
				if (t === null) return !0;
				var n = O.call(t, "constructor") && t.constructor;
				return typeof n == "function" && n instanceof n && nr.call(n) == or;
			}
			var ey = ua ? ts(ua) : function(e) {
				return mv(e) && td(e) == ee;
			}, ty = da ? ts(da) : function(e) {
				return mv(e) && tg(e) == C;
			};
			function ny(e) {
				return typeof e == "string" || !Z(e) && mv(e) && td(e) == te;
			}
			function ry(e) {
				return typeof e == "symbol" || mv(e) && td(e) == ne;
			}
			var iy = fa ? ts(fa) : function(e) {
				return mv(e) && fv(e.length) && !!k[td(e)];
			}, ay = _m(fd), oy = _m(function(e, t) {
				return e <= t;
			});
			function sy(e) {
				if (!e) return [];
				if (av(e)) return ny(e) ? gs(e) : tm(e);
				if (ei && e[ei]) return function(e) {
					for (var t, n = []; !(t = e.next()).done;) n.push(t.value);
					return n;
				}(e[ei]());
				var t = tg(e);
				return (t == y ? us : t == C ? ps : h2)(e);
			}
			function cy(e) {
				return e ? (e = uy(e)) === s || e === -s ? (e < 0 ? -1 : 1) * 17976931348623157e292 : e === e ? e : 0 : e === 0 ? e : 0;
			}
			function Q(e) {
				var t = cy(e), n = t % 1;
				return t === t ? n ? t - n : t : 0;
			}
			function ly(e) {
				return e ? tu(Q(e), 0, u) : 0;
			}
			function uy(e) {
				if (typeof e == "number") return e;
				if (ry(e)) return l;
				if (pv(e)) {
					var t = typeof e.valueOf == "function" ? e.valueOf() : e;
					e = pv(t) ? t + "" : t;
				}
				if (typeof e != "string") return e === 0 ? e : +e;
				e = es(e);
				var n = nn.test(e);
				return n || an.test(e) ? _i(e.slice(2), n ? 2 : 8) : tn.test(e) ? l : +e;
			}
			function dy(e) {
				return nm(e, s2(e));
			}
			function fy(e) {
				return e == null ? "" : L(e);
			}
			var py = im(function(e, t) {
				if (sg(t) || av(t)) nm(t, $(t), e);
				else for (var n in t) O.call(t, n) && pl(e, n, t[n]);
			}), my = im(function(e, t) {
				nm(t, s2(t), e);
			}), hy = im(function(e, t, n, r) {
				nm(t, s2(t), e, r);
			}), gy = im(function(e, t, n, r) {
				nm(t, $(t), e, r);
			}), _y = lh(eu), e2 = I(function(e, t) {
				e = fn(e);
				var r = -1, i = t.length, a = i > 2 ? t[2] : n;
				for (a && ag(t[0], t[1], a) && (i = 1); ++r < i;) for (var o = t[r], s = s2(o), c = -1, l = s.length; ++c < l;) {
					var u = s[c], d = e[u];
					(d === n || ev(d, er[u]) && !O.call(e, u)) && (e[u] = o[u]);
				}
				return e;
			}), t2 = I(function(e) {
				return e.push(n, oh), pa(l2, n, e);
			});
			function n2(e, t, r) {
				var i = e == null ? n : _u(e, t);
				return i === n ? r : i;
			}
			function r2(e, t) {
				return e != null && ng(e, t, id);
			}
			var i2 = pm(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = ar.call(t)), e[t] = n;
			}, d4(m4)), a2 = pm(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = ar.call(t)), O.call(e, t) ? e[t].push(n) : e[t] = [n];
			}, B), o2 = I(od);
			function $(e) {
				return av(e) ? ul(e) : F(e);
			}
			function s2(e) {
				return av(e) ? ul(e, !0) : function(e) {
					if (!pv(e)) return function(e) {
						var t = [];
						if (e != null) for (var n in fn(e)) t.push(n);
						return t;
					}(e);
					var t = sg(e), n = [];
					for (var r in e) (r != "constructor" || !t && O.call(e, r)) && n.push(r);
					return n;
				}(e);
			}
			var c2 = im(function(e, t, n) {
				gd(e, t, n);
			}), l2 = im(function(e, t, n, r) {
				gd(e, t, n, r);
			}), u2 = lh(function(e, t) {
				var n = {};
				if (e == null) return n;
				var r = !1;
				t = j(t, function(t) {
					return t = sp(t, e), r ||= t.length > 1, t;
				}), nm(e, uh(e), n), r && (n = nu(n, 7, sh));
				for (var i = t.length; i--;) _f(n, t[i]);
				return n;
			}), d2 = lh(function(e, t) {
				return e == null ? {} : function(e, t) {
					return tf(e, t, function(t, n) {
						return r2(e, n);
					});
				}(e, t);
			});
			function f2(e, t) {
				if (e == null) return {};
				var n = j(uh(e), function(e) {
					return [e];
				});
				return t = B(t), tf(e, n, function(e, n) {
					return t(e, n[0]);
				});
			}
			var p2 = rh($), m2 = rh(s2);
			function h2(e) {
				return e == null ? [] : ns(e, $(e));
			}
			var g2 = cm(function(e, t, n) {
				return t = t.toLowerCase(), e + (n ? _2(t) : t);
			});
			function _2(e) {
				return s4(fy(e).toLowerCase());
			}
			function e4(e) {
				return (e = fy(e)) && e.replace(sn, os).replace(ii, "");
			}
			var t4 = cm(function(e, t, n) {
				return e + (n ? "-" : "") + t.toLowerCase();
			}), n4 = cm(function(e, t, n) {
				return e + (n ? " " : "") + t.toLowerCase();
			}), r4 = sm("toLowerCase"), i4 = cm(function(e, t, n) {
				return e + (n ? "_" : "") + t.toLowerCase();
			}), a4 = cm(function(e, t, n) {
				return e + (n ? " " : "") + s4(t);
			}), o4 = cm(function(e, t, n) {
				return e + (n ? " " : "") + t.toUpperCase();
			}), s4 = sm("toUpperCase");
			function c4(e, t, r) {
				return e = fy(e), (t = r ? n : t) === n ? function(e) {
					return ci.test(e);
				}(e) ? e.match(oi) || [] : e.match(mt) || [] : e.match(t) || [];
			}
			var l4 = I(function(e, t) {
				try {
					return pa(e, n, t);
				} catch (e) {
					return lv(e) ? e : new un(e);
				}
			}), u4 = lh(function(e, t) {
				return ha(t, function(t) {
					t = gg(t), _l(e, t, a0(e[t], e));
				}), e;
			});
			function d4(e) {
				return function() {
					return e;
				};
			}
			var f4 = dm(), p4 = dm(!0);
			function m4(e) {
				return e;
			}
			function h4(e) {
				return dd(typeof e == "function" ? e : nu(e, 1));
			}
			var g4 = I(function(e, t) {
				return function(n) {
					return od(n, e, t);
				};
			}), _4 = I(function(e, t) {
				return function(n) {
					return od(e, n, t);
				};
			});
			function e3(e, t, n) {
				var r = $(t), i = gu(t, r);
				n == null && (!pv(t) || !i.length && r.length) && (n = t, t = e, e = this, i = gu(t, $(t)));
				var a = !(pv(n) && "chain" in n) || !!n.chain, o = uv(e);
				return ha(i, function(n) {
					var r = t[n];
					e[n] = r, o && (e.prototype[n] = function() {
						var t = this.__chain__;
						if (a || t) {
							var n = e(this.__wrapped__);
							return (n.__actions__ = tm(this.__actions__)).push({
								func: r,
								args: arguments,
								thisArg: e
							}), n.__chain__ = t, n;
						}
						return r.apply(e, M([this.value()], arguments));
					});
				}), e;
			}
			function t3() {}
			var n3 = mm(j), r3 = mm(ga), i3 = mm(io);
			function a3(e) {
				return H(e) ? po(gg(e)) : function(e) {
					return function(t) {
						return _u(t, e);
					};
				}(e);
			}
			var o3 = gm(), s3 = gm(!0);
			function c3() {
				return [];
			}
			function l3() {
				return !1;
			}
			var u3 = R(function(e, t) {
				return e + t;
			}, 0), d3 = th("ceil"), f3 = R(function(e, t) {
				return e / t;
			}, 1), p3 = th("floor"), m3 = R(function(e, t) {
				return e * t;
			}, 1), h3 = th("round"), g3 = R(function(e, t) {
				return e - t;
			}, 0);
			return N.after = function(e, t) {
				if (typeof t != "function") throw new hn(i);
				return e = Q(e), function() {
					if (--e < 1) return t.apply(this, arguments);
				};
			}, N.ary = r0, N.assign = py, N.assignIn = my, N.assignInWith = hy, N.assignWith = gy, N.at = _y, N.before = i0, N.bind = a0, N.bindAll = u4, N.bindKey = o0, N.castArray = function() {
				if (!arguments.length) return [];
				var e = arguments[0];
				return Z(e) ? e : [e];
			}, N.chain = o1, N.chunk = function(e, t, i) {
				t = (i ? ag(e, t, i) : t === n) ? 1 : aa(Q(t), 0);
				var a = e == null ? 0 : e.length;
				if (!a || t < 1) return [];
				for (var o = 0, s = 0, c = r(pi(a / t)); o < a;) c[s++] = uf(e, o, o += t);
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
				return M(Z(n) ? tm(n) : [n], du(t, 1));
			}, N.cond = function(e) {
				var t = e == null ? 0 : e.length, n = B();
				return e = t ? j(e, function(e) {
					if (typeof e[1] != "function") throw new hn(i);
					return [n(e[0]), e[1]];
				}) : [], I(function(n) {
					for (var r = -1; ++r < t;) {
						var i = e[r];
						if (pa(i[0], this, n)) return pa(i[1], this, n);
					}
				});
			}, N.conforms = function(e) {
				return function(e) {
					var t = $(e);
					return function(n) {
						return ru(n, e, t);
					};
				}(nu(e, 1));
			}, N.constant = d4, N.countBy = l1, N.create = function(e, t) {
				var n = nl(e);
				return t == null ? n : gl(n, t);
			}, N.curry = s0, N.curryRight = c0, N.debounce = l0, N.defaults = e2, N.defaultsDeep = t2, N.defer = u0, N.delay = d0, N.difference = _g, N.differenceBy = X, N.differenceWith = e_, N.drop = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Q(t), uf(e, t < 0 ? 0 : t, i)) : [];
			}, N.dropRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Q(t), t = i - t, uf(e, 0, t < 0 ? 0 : t)) : [];
			}, N.dropRightWhile = function(e, t) {
				return e && e.length ? tp(e, B(t, 3), !0, !0) : [];
			}, N.dropWhile = function(e, t) {
				return e && e.length ? tp(e, B(t, 3), !0) : [];
			}, N.fill = function(e, t, r, i) {
				var a = e == null ? 0 : e.length;
				return a ? (r && typeof r != "number" && ag(e, t, r) && (r = 0, i = a), function(e, t, r, i) {
					var a = e.length;
					for ((r = Q(r)) < 0 && (r = -r > a ? 0 : a + r), (i = i === n || i > a ? a : Q(i)) < 0 && (i += a), i = r > i ? 0 : ly(i); r < i;) e[r++] = t;
					return e;
				}(e, t, r, i)) : [];
			}, N.filter = function(e, t) {
				return (Z(e) ? _a : uu)(e, B(t, 3));
			}, N.flatMap = function(e, t) {
				return du(_1(e, t), 1);
			}, N.flatMapDeep = function(e, t) {
				return du(_1(e, t), s);
			}, N.flatMapDepth = function(e, t, r) {
				return r = r === n ? 1 : Q(r), du(_1(e, t), r);
			}, N.flatten = r_, N.flattenDeep = function(e) {
				return e != null && e.length ? du(e, s) : [];
			}, N.flattenDepth = function(e, t) {
				return e != null && e.length ? (t = t === n ? 1 : Q(t), du(e, t)) : [];
			}, N.flip = function(e) {
				return ih(e, 512);
			}, N.flow = f4, N.flowRight = p4, N.fromPairs = function(e) {
				for (var t = -1, n = e == null ? 0 : e.length, r = {}; ++t < n;) {
					var i = e[t];
					r[i[0]] = i[1];
				}
				return r;
			}, N.functions = function(e) {
				return e == null ? [] : gu(e, $(e));
			}, N.functionsIn = function(e) {
				return e == null ? [] : gu(e, s2(e));
			}, N.groupBy = m1, N.initial = function(e) {
				return e != null && e.length ? uf(e, 0, -1) : [];
			}, N.intersection = a_, N.intersectionBy = o_, N.intersectionWith = s_, N.invert = i2, N.invertBy = a2, N.invokeMap = h1, N.iteratee = h4, N.keyBy = g1, N.keys = $, N.keysIn = s2, N.map = _1, N.mapKeys = function(e, t) {
				var n = {};
				return t = B(t, 3), mu(e, function(e, r, i) {
					_l(n, t(e, r, i), e);
				}), n;
			}, N.mapValues = function(e, t) {
				var n = {};
				return t = B(t, 3), mu(e, function(e, r, i) {
					_l(n, r, t(e, r, i));
				}), n;
			}, N.matches = function(e) {
				return md(nu(e, 1));
			}, N.matchesProperty = function(e, t) {
				return hd(e, nu(t, 1));
			}, N.memoize = f0, N.merge = c2, N.mergeWith = l2, N.method = g4, N.methodOf = _4, N.mixin = e3, N.negate = p0, N.nthArg = function(e) {
				return e = Q(e), I(function(t) {
					return _d(t, e);
				});
			}, N.omit = u2, N.omitBy = function(e, t) {
				return f2(e, p0(B(t)));
			}, N.once = function(e) {
				return i0(2, e);
			}, N.orderBy = function(e, t, r, i) {
				return e == null ? [] : (Z(t) || (t = t == null ? [] : [t]), r = i ? n : r, Z(r) || (r = r == null ? [] : [r]), ef(e, t, r));
			}, N.over = n3, N.overArgs = m0, N.overEvery = r3, N.overSome = i3, N.partial = h0, N.partialRight = g0, N.partition = e0, N.pick = d2, N.pickBy = f2, N.property = a3, N.propertyOf = function(e) {
				return function(t) {
					return e == null ? n : _u(e, t);
				};
			}, N.pull = l_, N.pullAll = u_, N.pullAllBy = function(e, t, n) {
				return e && e.length && t && t.length ? nf(e, t, B(n, 2)) : e;
			}, N.pullAllWith = function(e, t, r) {
				return e && e.length && t && t.length ? nf(e, t, n, r) : e;
			}, N.pullAt = d_, N.range = o3, N.rangeRight = s3, N.rearg = _0, N.reject = function(e, t) {
				return (Z(e) ? _a : uu)(e, p0(B(t, 3)));
			}, N.remove = function(e, t) {
				var n = [];
				if (!(e && e.length)) return n;
				var r = -1, i = [], a = e.length;
				for (t = B(t, 3); ++r < a;) {
					var o = e[r];
					t(o, r, e) && (n.push(o), i.push(r));
				}
				return rf(e, i), n;
			}, N.rest = function(e, t) {
				if (typeof e != "function") throw new hn(i);
				return t = t === n ? t : Q(t), I(e, t);
			}, N.reverse = f_, N.sampleSize = function(e, t, r) {
				return t = (r ? ag(e, t, r) : t === n) ? 1 : Q(t), (Z(e) ? function(e, t) {
					return q(tm(e), tu(t, 0, e.length));
				} : function(e, t) {
					var n = h2(e);
					return q(n, tu(t, 0, n.length));
				})(e, t);
			}, N.set = function(e, t, n) {
				return e == null ? e : sf(e, t, n);
			}, N.setWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : sf(e, t, r, i);
			}, N.shuffle = function(e) {
				return (Z(e) ? function(e) {
					return q(tm(e));
				} : function(e) {
					return q(h2(e));
				})(e);
			}, N.slice = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (r && typeof r != "number" && ag(e, t, r) ? (t = 0, r = i) : (t = t == null ? 0 : Q(t), r = r === n ? i : Q(r)), uf(e, t, r)) : [];
			}, N.sortBy = t0, N.sortedUniq = function(e) {
				return e && e.length ? mf(e) : [];
			}, N.sortedUniqBy = function(e, t) {
				return e && e.length ? mf(e, B(t, 2)) : [];
			}, N.split = function(e, t, r) {
				return r && typeof r != "number" && ag(e, t, r) && (t = r = n), (r = r === n ? u : r >>> 0) ? (e = fy(e)) && (typeof t == "string" || t != null && !ey(t)) && !(t = L(t)) && ls(e) ? cp(gs(e), 0, r) : e.split(t, r) : [];
			}, N.spread = function(e, t) {
				if (typeof e != "function") throw new hn(i);
				return t = t == null ? 0 : aa(Q(t), 0), I(function(n) {
					var r = n[t], i = cp(n, 0, t);
					return r && M(i, r), pa(e, this, i);
				});
			}, N.tail = function(e) {
				var t = e == null ? 0 : e.length;
				return t ? uf(e, 1, t) : [];
			}, N.take = function(e, t, r) {
				return e && e.length ? (t = r || t === n ? 1 : Q(t), uf(e, 0, t < 0 ? 0 : t)) : [];
			}, N.takeRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Q(t), t = i - t, uf(e, t < 0 ? 0 : t, i)) : [];
			}, N.takeRightWhile = function(e, t) {
				return e && e.length ? tp(e, B(t, 3), !1, !0) : [];
			}, N.takeWhile = function(e, t) {
				return e && e.length ? tp(e, B(t, 3)) : [];
			}, N.tap = function(e, t) {
				return t(e), e;
			}, N.throttle = function(e, t, n) {
				var r = !0, a = !0;
				if (typeof e != "function") throw new hn(i);
				return pv(n) && (r = "leading" in n ? !!n.leading : r, a = "trailing" in n ? !!n.trailing : a), l0(e, t, {
					leading: r,
					maxWait: t,
					trailing: a
				});
			}, N.thru = s1, N.toArray = sy, N.toPairs = p2, N.toPairsIn = m2, N.toPath = function(e) {
				return Z(e) ? j(e, gg) : ry(e) ? [e] : tm(hg(fy(e)));
			}, N.toPlainObject = dy, N.transform = function(e, t, n) {
				var r = Z(e), i = r || sv(e) || iy(e);
				if (t = B(t, 4), n == null) {
					var a = e && e.constructor;
					n = i ? r ? new a() : [] : pv(e) && uv(a) ? nl(pr(e)) : {};
				}
				return (i ? ha : mu)(e, function(e, r, i) {
					return t(n, e, r, i);
				}), n;
			}, N.unary = function(e) {
				return r0(e, 1);
			}, N.union = p_, N.unionBy = m_, N.unionWith = h_, N.uniq = function(e) {
				return e && e.length ? gf(e) : [];
			}, N.uniqBy = function(e, t) {
				return e && e.length ? gf(e, B(t, 2)) : [];
			}, N.uniqWith = function(e, t) {
				return t = typeof t == "function" ? t : n, e && e.length ? gf(e, n, t) : [];
			}, N.unset = function(e, t) {
				return e == null || _f(e, t);
			}, N.unzip = g_, N.unzipWith = __, N.update = function(e, t, n) {
				return e == null ? e : ep(e, t, op(n));
			}, N.updateWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : ep(e, t, op(r), i);
			}, N.values = h2, N.valuesIn = function(e) {
				return e == null ? [] : ns(e, s2(e));
			}, N.without = e1, N.words = c4, N.wrap = function(e, t) {
				return h0(op(t), e);
			}, N.xor = t1, N.xorBy = n1, N.xorWith = r1, N.zip = i1, N.zipObject = function(e, t) {
				return ip(e || [], t || [], pl);
			}, N.zipObjectDeep = function(e, t) {
				return ip(e || [], t || [], sf);
			}, N.zipWith = a1, N.entries = p2, N.entriesIn = m2, N.extend = my, N.extendWith = hy, e3(N, N), N.add = u3, N.attempt = l4, N.camelCase = g2, N.capitalize = _2, N.ceil = d3, N.clamp = function(e, t, r) {
				return r === n && (r = t, t = n), r !== n && (r = uy(r), r = r === r ? r : 0), t !== n && (t = uy(t), t = t === t ? t : 0), tu(uy(e), t, r);
			}, N.clone = function(e) {
				return nu(e, 4);
			}, N.cloneDeep = function(e) {
				return nu(e, 5);
			}, N.cloneDeepWith = function(e, t) {
				return t = typeof t == "function" ? t : n, nu(e, 5, t);
			}, N.cloneWith = function(e, t) {
				return t = typeof t == "function" ? t : n, nu(e, 4, t);
			}, N.conformsTo = function(e, t) {
				return t == null || ru(e, t, $(t));
			}, N.deburr = e4, N.defaultTo = function(e, t) {
				return e == null || e !== e ? t : e;
			}, N.divide = f3, N.endsWith = function(e, t, r) {
				e = fy(e), t = L(t);
				var i = e.length;
				r = r === n ? i : tu(Q(r), 0, i);
				var a = r;
				return (r -= t.length) >= 0 && e.slice(r, a) == t;
			}, N.eq = ev, N.escape = function(e) {
				return (e = fy(e)) && et.test(e) ? e.replace(_e, ss) : e;
			}, N.escapeRegExp = function(e) {
				return (e = fy(e)) && ct.test(e) ? e.replace(st, "\\$&") : e;
			}, N.every = function(e, t, r) {
				var i = Z(e) ? ga : cu;
				return r && ag(e, t, r) && (t = n), i(e, B(t, 3));
			}, N.find = u1, N.findIndex = t_, N.findKey = function(e, t) {
				return oo(e, B(t, 3), mu);
			}, N.findLast = d1, N.findLastIndex = n_, N.findLastKey = function(e, t) {
				return oo(e, B(t, 3), hu);
			}, N.floor = p3, N.forEach = f1, N.forEachRight = p1, N.forIn = function(e, t) {
				return e == null ? e : fu(e, B(t, 3), s2);
			}, N.forInRight = function(e, t) {
				return e == null ? e : pu(e, B(t, 3), s2);
			}, N.forOwn = function(e, t) {
				return e && mu(e, B(t, 3));
			}, N.forOwnRight = function(e, t) {
				return e && hu(e, B(t, 3));
			}, N.get = n2, N.gt = tv, N.gte = nv, N.has = function(e, t) {
				return e != null && ng(e, t, rd);
			}, N.hasIn = r2, N.head = i_, N.identity = m4, N.includes = function(e, t, n, r) {
				e = av(e) ? e : h2(e), n = n && !r ? Q(n) : 0;
				var i = e.length;
				return n < 0 && (n = aa(i + n, 0)), ny(e) ? n <= i && e.indexOf(t, n) > -1 : !!i && co(e, t, n) > -1;
			}, N.indexOf = function(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : Q(n);
				return i < 0 && (i = aa(r + i, 0)), co(e, t, i);
			}, N.inRange = function(e, t, r) {
				return t = cy(t), r === n ? (r = t, t = 0) : r = cy(r), e = uy(e), function(e, t, n) {
					return e >= oa(t, n) && e < aa(t, n);
				}(e, t, r);
			}, N.invoke = o2, N.isArguments = rv, N.isArray = Z, N.isArrayBuffer = iv, N.isArrayLike = av, N.isArrayLikeObject = ov, N.isBoolean = function(e) {
				return e === !0 || e === !1 || mv(e) && td(e) == m;
			}, N.isBuffer = sv, N.isDate = cv, N.isElement = function(e) {
				return mv(e) && e.nodeType === 1 && !_v(e);
			}, N.isEmpty = function(e) {
				if (e == null) return !0;
				if (av(e) && (Z(e) || typeof e == "string" || typeof e.splice == "function" || sv(e) || iy(e) || rv(e))) return !e.length;
				var t = tg(e);
				if (t == y || t == C) return !e.size;
				if (sg(e)) return !F(e).length;
				for (var n in e) if (O.call(e, n)) return !1;
				return !0;
			}, N.isEqual = function(e, t) {
				return cd(e, t);
			}, N.isEqualWith = function(e, t, r) {
				r = typeof r == "function" ? r : n;
				var i = r ? r(e, t) : n;
				return i === n ? cd(e, t, n, r) : !!i;
			}, N.isError = lv, N.isFinite = function(e) {
				return typeof e == "number" && ta(e);
			}, N.isFunction = uv, N.isInteger = dv, N.isLength = fv, N.isMap = hv, N.isMatch = function(e, t) {
				return e === t || ld(e, t, hh(t));
			}, N.isMatchWith = function(e, t, r) {
				return r = typeof r == "function" ? r : n, ld(e, t, hh(t), r);
			}, N.isNaN = function(e) {
				return gv(e) && e != +e;
			}, N.isNative = function(e) {
				if (og(e)) throw new un("Unsupported core-js use. Try https://npms.io/search?q=ponyfill.");
				return ud(e);
			}, N.isNil = function(e) {
				return e == null;
			}, N.isNull = function(e) {
				return e === null;
			}, N.isNumber = gv, N.isObject = pv, N.isObjectLike = mv, N.isPlainObject = _v, N.isRegExp = ey, N.isSafeInteger = function(e) {
				return dv(e) && e >= -c && e <= c;
			}, N.isSet = ty, N.isString = ny, N.isSymbol = ry, N.isTypedArray = iy, N.isUndefined = function(e) {
				return e === n;
			}, N.isWeakMap = function(e) {
				return mv(e) && tg(e) == w;
			}, N.isWeakSet = function(e) {
				return mv(e) && td(e) == "[object WeakSet]";
			}, N.join = function(e, t) {
				return e == null ? "" : A.call(e, t);
			}, N.kebabCase = t4, N.last = c_, N.lastIndexOf = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i;
				return r !== n && (a = Q(r), a = a < 0 ? aa(i + a, 0) : oa(a, i - 1)), t === t ? function(e, t, n) {
					for (var r = n + 1; r--;) if (e[r] === t) return r;
					return r;
				}(e, t, a) : so(e, uo, a, !0);
			}, N.lowerCase = n4, N.lowerFirst = r4, N.lt = ay, N.lte = oy, N.max = function(e) {
				return e && e.length ? lu(e, m4, nd) : n;
			}, N.maxBy = function(e, t) {
				return e && e.length ? lu(e, B(t, 2), nd) : n;
			}, N.mean = function(e) {
				return fo(e, m4);
			}, N.meanBy = function(e, t) {
				return fo(e, B(t, 2));
			}, N.min = function(e) {
				return e && e.length ? lu(e, m4, fd) : n;
			}, N.minBy = function(e, t) {
				return e && e.length ? lu(e, B(t, 2), fd) : n;
			}, N.stubArray = c3, N.stubFalse = l3, N.stubObject = function() {
				return {};
			}, N.stubString = function() {
				return "";
			}, N.stubTrue = function() {
				return !0;
			}, N.multiply = m3, N.nth = function(e, t) {
				return e && e.length ? _d(e, Q(t)) : n;
			}, N.noConflict = function() {
				return na._ === this && (na._ = sr), this;
			}, N.noop = t3, N.now = n0, N.pad = function(e, t, n) {
				e = fy(e), t = Q(t);
				var r = t ? hs(e) : 0;
				if (!t || r >= t) return e;
				var i = (t - r) / 2;
				return hm(mi(i), n) + e + hm(pi(i), n);
			}, N.padEnd = function(e, t, n) {
				e = fy(e), t = Q(t);
				var r = t ? hs(e) : 0;
				return t && r < t ? e + hm(t - r, n) : e;
			}, N.padStart = function(e, t, n) {
				e = fy(e), t = Q(t);
				var r = t ? hs(e) : 0;
				return t && r < t ? hm(t - r, n) + e : e;
			}, N.parseInt = function(e, t, n) {
				return n || t == null ? t = 0 : t &&= +t, mo(fy(e).replace(lt, ""), t || 0);
			}, N.random = function(e, t, r) {
				if (r && typeof r != "boolean" && ag(e, t, r) && (t = r = n), r === n && (typeof t == "boolean" ? (r = t, t = n) : typeof e == "boolean" && (r = e, e = n)), e === n && t === n ? (e = 0, t = 1) : (e = cy(e), t === n ? (t = e, e = 0) : t = cy(t)), e > t) {
					var i = e;
					e = t, t = i;
				}
				if (r || e % 1 || t % 1) {
					var a = nc();
					return oa(e + a * (t - e + gi("1e-" + ((a + "").length - 1))), t);
				}
				return af(e, t);
			}, N.reduce = function(e, t, n) {
				var r = Z(e) ? no : ho, i = arguments.length < 3;
				return r(e, B(t, 4), n, i, ou);
			}, N.reduceRight = function(e, t, n) {
				var r = Z(e) ? ro : ho, i = arguments.length < 3;
				return r(e, B(t, 4), n, i, su);
			}, N.repeat = function(e, t, r) {
				return t = (r ? ag(e, t, r) : t === n) ? 1 : Q(t), of(fy(e), t);
			}, N.replace = function() {
				var e = arguments, t = fy(e[0]);
				return e.length < 3 ? t : t.replace(e[1], e[2]);
			}, N.result = function(e, t, r) {
				t = sp(t, e);
				var i = -1, a = t.length;
				for (a || (a = 1, e = n); ++i < a;) {
					var o = e == null ? n : e[gg(t[i])];
					o === n && (i = a, o = r), e = uv(o) ? o.call(e) : o;
				}
				return e;
			}, N.round = h3, N.runInContext = e, N.sample = function(e) {
				return (Z(e) ? dl : function(e) {
					return dl(h2(e));
				})(e);
			}, N.size = function(e) {
				if (e == null) return 0;
				if (av(e)) return ny(e) ? hs(e) : e.length;
				var t = tg(e);
				return t == y || t == C ? e.size : F(e).length;
			}, N.snakeCase = i4, N.some = function(e, t, r) {
				var i = Z(e) ? io : df;
				return r && ag(e, t, r) && (t = n), i(e, B(t, 3));
			}, N.sortedIndex = function(e, t) {
				return ff(e, t);
			}, N.sortedIndexBy = function(e, t, n) {
				return pf(e, t, B(n, 2));
			}, N.sortedIndexOf = function(e, t) {
				var n = e == null ? 0 : e.length;
				if (n) {
					var r = ff(e, t);
					if (r < n && ev(e[r], t)) return r;
				}
				return -1;
			}, N.sortedLastIndex = function(e, t) {
				return ff(e, t, !0);
			}, N.sortedLastIndexBy = function(e, t, n) {
				return pf(e, t, B(n, 2), !0);
			}, N.sortedLastIndexOf = function(e, t) {
				if (e != null && e.length) {
					var n = ff(e, t, !0) - 1;
					if (ev(e[n], t)) return n;
				}
				return -1;
			}, N.startCase = a4, N.startsWith = function(e, t, n) {
				return e = fy(e), n = n == null ? 0 : tu(Q(n), 0, e.length), t = L(t), e.slice(n, n + t.length) == t;
			}, N.subtract = g3, N.sum = function(e) {
				return e && e.length ? go(e, m4) : 0;
			}, N.sumBy = function(e, t) {
				return e && e.length ? go(e, B(t, 2)) : 0;
			}, N.template = function(e, t, r) {
				var i = N.templateSettings;
				r && ag(e, t, r) && (t = n), e = fy(e), t = hy({}, t, i, ah);
				var a = hy({}, t.imports, i.imports, ah), o = $(a), s = ns(a, o), c, l, u = 0, d = t.interpolate || cn, f = "__p += '", p = pn((t.escape || cn).source + "|" + d.source + "|" + (d === rt ? _t : cn).source + "|" + (t.evaluate || cn).source + "|$", "g"), m = "//# sourceURL=" + (O.call(t, "sourceURL") ? (t.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++ui + "]") + "\n";
				e.replace(p, function(t, n, r, i, a, o) {
					return r ||= i, f += e.slice(u, o).replace(ln, cs), n && (c = !0, f += "' +\n__e(" + n + ") +\n'"), a && (l = !0, f += "';\n" + a + ";\n__p += '"), r && (f += "' +\n((__t = (" + r + ")) == null ? '' : __t) +\n'"), u = o + t.length, t;
				}), f += "';\n";
				var h = O.call(t, "variable") && t.variable;
				if (!h) f = "with (obj) {\n" + f + "\n}\n";
				else if (ht.test(h)) throw new un("Invalid `variable` option passed into `_.template`");
				f = (l ? f.replace(me, "") : f).replace(T, "$1").replace(he, "$1;"), f = "function(" + (h || "obj") + ") {\n" + (h ? "" : "obj || (obj = {});\n") + "var __t, __p = ''" + (c ? ", __e = _.escape" : "") + (l ? ", __j = Array.prototype.join;\nfunction print() { __p += __j.call(arguments, '') }\n" : ";\n") + f + "return __p\n}";
				var g = l4(function() {
					return D(o, m + "return " + f).apply(n, s);
				});
				if (g.source = f, lv(g)) throw g;
				return g;
			}, N.times = function(e, t) {
				if ((e = Q(e)) < 1 || e > c) return [];
				var n = u, r = oa(e, u);
				t = B(t), e -= u;
				for (var i = _o(r, t); ++n < e;) t(n);
				return i;
			}, N.toFinite = cy, N.toInteger = Q, N.toLength = ly, N.toLower = function(e) {
				return fy(e).toLowerCase();
			}, N.toNumber = uy, N.toSafeInteger = function(e) {
				return e ? tu(Q(e), -c, c) : e === 0 ? e : 0;
			}, N.toString = fy, N.toUpper = function(e) {
				return fy(e).toUpperCase();
			}, N.trim = function(e, t, r) {
				if ((e = fy(e)) && (r || t === n)) return es(e);
				if (!e || !(t = L(t))) return e;
				var i = gs(e), a = gs(t);
				return cp(i, is(i, a), as(i, a) + 1).join("");
			}, N.trimEnd = function(e, t, r) {
				if ((e = fy(e)) && (r || t === n)) return e.slice(0, _s(e) + 1);
				if (!e || !(t = L(t))) return e;
				var i = gs(e);
				return cp(i, 0, as(i, gs(t)) + 1).join("");
			}, N.trimStart = function(e, t, r) {
				if ((e = fy(e)) && (r || t === n)) return e.replace(lt, "");
				if (!e || !(t = L(t))) return e;
				var i = gs(e);
				return cp(i, is(i, gs(t))).join("");
			}, N.truncate = function(e, t) {
				var r = 30, i = "...";
				if (pv(t)) {
					var a = "separator" in t ? t.separator : a;
					r = "length" in t ? Q(t.length) : r, i = "omission" in t ? L(t.omission) : i;
				}
				e = fy(e);
				var o = e.length;
				if (ls(e)) {
					var s = gs(e);
					o = s.length;
				}
				if (r >= o) return e;
				var c = r - hs(i);
				if (c < 1) return i;
				var l = s ? cp(s, 0, c).join("") : e.slice(0, c);
				if (a === n) return l + i;
				if (s && (c += l.length - c), ey(a)) {
					if (e.slice(c).search(a)) {
						var u, d = l;
						for (a.global || (a = pn(a.source, fy(en.exec(a)) + "g")), a.lastIndex = 0; u = a.exec(d);) var f = u.index;
						l = l.slice(0, f === n ? c : f);
					}
				} else if (e.indexOf(L(a), c) != c) {
					var p = l.lastIndexOf(a);
					p > -1 && (l = l.slice(0, p));
				}
				return l + i;
			}, N.unescape = function(e) {
				return (e = fy(e)) && E.test(e) ? e.replace(ge, ec) : e;
			}, N.uniqueId = function(e) {
				var t = ++rr;
				return fy(e) + t;
			}, N.upperCase = o4, N.upperFirst = s4, N.each = f1, N.eachRight = p1, N.first = i_, e3(N, function() {
				var e = {};
				return mu(N, function(t, n) {
					O.call(N.prototype, n) || (e[n] = t);
				}), e;
			}(), { chain: !1 }), N.VERSION = "4.17.21", ha([
				"bind",
				"bindKey",
				"curry",
				"curryRight",
				"partial",
				"partialRight"
			], function(e) {
				N[e].placeholder = N;
			}), ha(["drop", "take"], function(e, t) {
				P.prototype[e] = function(r) {
					r = r === n ? 1 : aa(Q(r), 0);
					var i = this.__filtered__ && !t ? new P(this) : this.clone();
					return i.__filtered__ ? i.__takeCount__ = oa(r, i.__takeCount__) : i.__views__.push({
						size: oa(r, u),
						type: e + (i.__dir__ < 0 ? "Right" : "")
					}), i;
				}, P.prototype[e + "Right"] = function(t) {
					return this.reverse()[e](t).reverse();
				};
			}), ha([
				"filter",
				"map",
				"takeWhile"
			], function(e, t) {
				var n = t + 1, r = n == 1 || n == 3;
				P.prototype[e] = function(e) {
					var t = this.clone();
					return t.__iteratees__.push({
						iteratee: B(e, 3),
						type: n
					}), t.__filtered__ = t.__filtered__ || r, t;
				};
			}), ha(["head", "last"], function(e, t) {
				var n = "take" + (t ? "Right" : "");
				P.prototype[e] = function() {
					return this[n](1).value()[0];
				};
			}), ha(["initial", "tail"], function(e, t) {
				var n = "drop" + (t ? "" : "Right");
				P.prototype[e] = function() {
					return this.__filtered__ ? new P(this) : this[n](1);
				};
			}), P.prototype.compact = function() {
				return this.filter(m4);
			}, P.prototype.find = function(e) {
				return this.filter(e).head();
			}, P.prototype.findLast = function(e) {
				return this.reverse().find(e);
			}, P.prototype.invokeMap = I(function(e, t) {
				return typeof e == "function" ? new P(this) : this.map(function(n) {
					return od(n, e, t);
				});
			}), P.prototype.reject = function(e) {
				return this.filter(p0(B(e)));
			}, P.prototype.slice = function(e, t) {
				e = Q(e);
				var r = this;
				return r.__filtered__ && (e > 0 || t < 0) ? new P(r) : (e < 0 ? r = r.takeRight(-e) : e && (r = r.drop(e)), t !== n && (t = Q(t), r = t < 0 ? r.dropRight(-t) : r.take(t - e)), r);
			}, P.prototype.takeRightWhile = function(e) {
				return this.reverse().takeWhile(e).reverse();
			}, P.prototype.toArray = function() {
				return this.take(u);
			}, mu(P.prototype, function(e, t) {
				var r = /^(?:filter|find|map|reject)|While$/.test(t), i = /^(?:head|last)$/.test(t), a = N[i ? "take" + (t == "last" ? "Right" : "") : t], o = i || /^find/.test(t);
				a && (N.prototype[t] = function() {
					var t = this.__wrapped__, s = i ? [1] : arguments, c = t instanceof P, l = s[0], u = c || Z(t), d = function(e) {
						var t = a.apply(N, M([e], s));
						return i && f ? t[0] : t;
					};
					u && r && typeof l == "function" && l.length != 1 && (c = u = !1);
					var f = this.__chain__, p = !!this.__actions__.length, m = o && !f, h = c && !p;
					if (!o && u) {
						t = h ? t : new P(this);
						var g = e.apply(t, s);
						return g.__actions__.push({
							func: s1,
							args: [d],
							thisArg: n
						}), new il(g, f);
					}
					return m && h ? e.apply(this, s) : (g = this.thru(d), m ? i ? g.value()[0] : g.value() : g);
				});
			}), ha([
				"pop",
				"push",
				"shift",
				"sort",
				"splice",
				"unshift"
			], function(e) {
				var t = gn[e], n = /^(?:push|sort|unshift)$/.test(e) ? "tap" : "thru", r = /^(?:pop|shift)$/.test(e);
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
			}), mu(P.prototype, function(e, t) {
				var n = N[t];
				if (n) {
					var r = n.name + "";
					O.call(dc, r) || (dc[r] = []), dc[r].push({
						name: t,
						func: n
					});
				}
			}), dc[fm(n, 2).name] = [{
				name: "wrapper",
				func: n
			}], P.prototype.clone = function() {
				var e = new P(this.__wrapped__);
				return e.__actions__ = tm(this.__actions__), e.__dir__ = this.__dir__, e.__filtered__ = this.__filtered__, e.__iteratees__ = tm(this.__iteratees__), e.__takeCount__ = this.__takeCount__, e.__views__ = tm(this.__views__), e;
			}, P.prototype.reverse = function() {
				if (this.__filtered__) {
					var e = new P(this);
					e.__dir__ = -1, e.__filtered__ = !0;
				} else e = this.clone(), e.__dir__ *= -1;
				return e;
			}, P.prototype.value = function() {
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
								t = oa(t, e + o);
								break;
							case "takeRight": e = aa(e, t - o);
						}
					}
					return {
						start: e,
						end: t
					};
				}(0, i, this.__views__), o = a.start, s = a.end, c = s - o, l = r ? s : o - 1, u = this.__iteratees__, d = u.length, f = 0, p = oa(c, this.__takeCount__);
				if (!n || !r && i == c && p == c) return np(e, this.__actions__);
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
				return new il(this.value(), this.__chain__);
			}, N.prototype.next = function() {
				this.__values__ === n && (this.__values__ = sy(this.value()));
				var e = this.__index__ >= this.__values__.length;
				return {
					done: e,
					value: e ? n : this.__values__[this.__index__++]
				};
			}, N.prototype.plant = function(e) {
				for (var t, r = this; r instanceof rl;) {
					var i = Y(r);
					i.__index__ = 0, i.__values__ = n, t ? a.__wrapped__ = i : t = i;
					var a = i;
					r = r.__wrapped__;
				}
				return a.__wrapped__ = e, t;
			}, N.prototype.reverse = function() {
				var e = this.__wrapped__;
				if (e instanceof P) {
					var t = e;
					return this.__actions__.length && (t = new P(this)), (t = t.reverse()).__actions__.push({
						func: s1,
						args: [f_],
						thisArg: n
					}), new il(t, this.__chain__);
				}
				return this.thru(f_);
			}, N.prototype.toJSON = N.prototype.valueOf = N.prototype.value = function() {
				return np(this.__wrapped__, this.__actions__);
			}, N.prototype.first = N.prototype.head, ei && (N.prototype[ei] = function() {
				return this;
			}), N;
		})();
		typeof r == "function" && typeof r.amd == "object" && r.amd ? (na._ = tc, r(function() {
			return tc;
		})) : ra ? ((ra.exports = tc)._ = tc, A._ = tc) : na._ = tc;
	}).call(n);
})))(), B = (e) => {
	let t = dh[e];
	if (!t) return;
	let n = [[t.leftXBoundary, t.lowerYBoundary], [t.rightXBoundary, t.upperYBoundary]];
	return [[n[0][0], n[0][1]], [n[1][0], n[1][1]]];
}, mh = (e) => {
	let t = B(e);
	if (!t) return;
	let n = t[1][0] - t[0][0], r = t[1][1] - t[0][1];
	return [[t[0][0] + n / 5, t[0][1] + r / 5], [t[1][0] - n / 5, t[1][1] - r / 5]];
}, 
// site-viewer/storeShim.ts
hh = function(e, t = p) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (st(e, t) && (e = t, n)) {
			let t = !ah.length;
			for (let t of r) t[1](), ah.push(t, e);
			if (t) {
				for (let e = 0; e < ah.length; e += 2) ah[e][0](ah[e + 1]);
				ah.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	return {
		set: i,
		update: a,
		subscribe: function(o, s = p) {
			let c = [o, s];
			return r.add(c), r.size === 1 && (n = t(i, a) || p), o(e), () => {
				if (r.delete(c), r.size === 0 && n) {
					let e = n;
					n = null, e();
				}
			};
		}
	};
}(null);
// src/lib/utils/watch.svelte.ts
function gh(e, t) {
	let n = /* @__PURE__ */ D(() => e());
	(function(e) {
		return cs("$effect.pre"), ls(0, e);
	})(() => {
		let e = F(n);
		return hd(() => t(e));
	});
}
// src/lib/components/obs/overlays/element/inGame/StageRender.svelte
var _h = /* @__PURE__ */ r("<rect></rect>"), eg = /* @__PURE__ */ r("<polyline></polyline>"), tg = /* @__PURE__ */ r("<rect class=\"opacity-50\"></rect>"), ng = /* @__PURE__ */ r("<!><polyline></polyline><!><!><!>", 1);
function rg(e, t) {
	rn(t, !0);
	let [n, r] = function() {
		let e = {};
		return [e, function() {
			(function(e) {
				let t = ls(0, null);
				return _t(t, 0), t.teardown = e, t;
			})(() => {
				for (var t in e) e[t].unsubscribe();
				i(e, sh, {
					enumerable: !1,
					value: !0
				});
			});
		}];
	}(), a = z(t, "showBounds", 3, !0), o = z(t, "frame", 3, void 0), s = /* @__PURE__ */ D(() => dh[t.stageId]), c = /* @__PURE__ */ D(() => mh(t.stageId)), l = /* @__PURE__ */ D(() => o() ?? function(e, t, n) {
		let r = n[t] ??= {
			store: null,
			source: /* @__PURE__ */ ta(void 0),
			unsubscribe: p
		};
		if (r.store !== e && !(sh in n)) {
			if (r.unsubscribe(), r.store = e ?? null, e == null) r.source.v = void 0, r.unsubscribe = p;
			else {
				var i = !0;
				r.unsubscribe = ih(e, (e) => {
					i ? r.source.v = e : A(r.source, e);
				}), i = !1;
			}
		}
		return e && sh in n ? function(e) {
			let t;
			return ih(e, (e) => t = e)(), t;
		}(e) : F(r.source);
	}(hh, "$gameFrame", n)), u = /* @__PURE__ */ ea(16.125), d = /* @__PURE__ */ ea(22.125), f = null;
	function m(e, t) {
		return e.map((e) => `${e.split(",")[0].trim()}, ${t}`);
	}
	let h = /* @__PURE__ */ D(() => (() => {
		if (!F(s)?.platforms) return [];
		if (t.stageId !== 2) return F(s).platforms;
		let e = F(s).platforms.map((e) => [...e]);
		return e[0] &&= m(F(s).platforms[0], F(u)), e[1] &&= m(F(s).platforms[1], F(d)), e;
	})());
	gh(() => [t.stageId, F(l)], () => {
		if (t.stageId !== 2 || !F(l)) return;
		let e = F(l).frame ?? 0;
		(f === null || e < f) && (A(u, 16.125), A(d, 22.125)), f = e;
		let n = F(l).stageEvents ?? [];
		for (let e of n) if (e && e.height != null && e.platform != null) {
			let t = e.height * .80625;
			e.platform === 1 ? A(u, t) : e.platform === 0 && A(d, t);
		}
	});
	var g = hf(), _ = to(g), v = (e) => {
		var t = ng(), n = to(t), r = (e) => {
			var t = _h();
			hs(() => {
				R(t, "x", F(s).blastZones[0][0]), R(t, "y", F(s).blastZones[0][1]), R(t, "width", F(s).blastZones[1][0] - F(s).blastZones[0][0]), R(t, "height", F(s).blastZones[1][1] - F(s).blastZones[0][1]);
			}), L(e, t);
		};
		op(n, (e) => {
			a() && e(r);
		});
		var i = M(n), o = M(i);
		nm(o, 17, () => F(h), pp, (e, t) => {
			var n = eg();
			hs((e) => R(n, "points", e), [() => F(t).join(" ")]), L(e, n);
		});
		var u = M(o), d = (e) => {
			var t = eg();
			hs((e) => R(t, "points", e), [() => F(s)?.getRandallPosition(F(l)?.frame ?? 0)?.join(" ")]), L(e, t);
		};
		op(u, (e) => {
			F(s).getRandallPosition && e(d);
		});
		var f = M(u), p = (e) => {
			var t = tg();
			hs(() => {
				R(t, "x", F(c)[0][0]), R(t, "y", F(c)[0][1]), R(t, "width", F(c)[1][0] - F(c)[0][0]), R(t, "height", F(c)[1][1] - F(c)[0][1]);
			}), L(e, t);
		};
		op(f, (e) => {
			F(c) && a() && e(p);
		}), hs((e) => R(i, "points", e), [() => F(s).mainStage.join(" ")]), L(e, t);
	}, y = /* @__PURE__ */ D(() => !(0, ph.isNil)(F(s)));
	op(_, (e) => {
		F(y) && e(v);
	}), L(e, g), an(), r();
}
// src/lib/utils/viewer/shapes.ts
var ig = (e) => `translate(${V(e.x)} ${V(e.y)}) scale(${V(e.flip ? -e.size : e.size)} ${V(e.size)}) rotate(${V(e.turn)})`, V = (e) => Math.round(e * 100) / 100, ag = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)), H = (e, t, n = 0) => Math.sin((e / t + n) * 2 * Math.PI), U = (e, t, n) => ag((e - t) / (n - t)), og = (e) => {
	let t = Math.sin(e * 127.1 + 11.7) * 43758.5453;
	return t - Math.floor(t);
}, sg = "#9ca3af", cg = (e) => [
	1,
	3,
	5
].map((t) => parseInt(e.slice(t, t + 2), 16)), lg = (e, t, n) => `#${cg(e).map((e) => Math.round(e + (t - e) * n).toString(16).padStart(2, "0")).join("")}`, ug = (e) => {
	let [t, n, r] = cg(e);
	return (.299 * t + .587 * n + .114 * r) / 255;
}, dg = /* @__PURE__ */ new Map(), fg = (e, t, n) => {
	let r = e + t + (n ?? "");
	return dg.has(r) || dg.set(r, {
		light: lg(t, 255, .72),
		color: t,
		dark: lg(t, 0, .72)
	}[n ?? (e === t ? "color" : ug(e) > .8 ? "light" : ug(e) < .25 ? "dark" : "color")]), dg.get(r);
}, pg = (e, t) => e.map(({ fill: e = "none", stroke: n, tone: r, ...i }) => ({
	...i,
	fill: e === "none" ? e : fg(e, t, r),
	stroke: n && fg(n, t, e === "none" ? r : void 0)
})), mg = "#141414", W = (e, t, n) => ({
	d: e,
	fill: t,
	stroke: mg,
	width: .3,
	opacity: n
}), G = (e, t, n) => ({
	d: e,
	fill: t,
	opacity: n
}), K = (e, t, n, r) => ({
	d: e,
	fill: "none",
	stroke: t,
	width: n,
	opacity: r
}), q = (e, t) => ({
	...t,
	tone: e
}), hg = (e, t) => [e * Math.cos(t * Math.PI / 180), e * Math.sin(t * Math.PI / 180)], gg = (e, t = !0) => `M${e.map(([e, t]) => `${V(e)} ${V(t)}`).join("L")}${t ? "Z" : ""}`, J = (e, t, n = 0, r = 0) => `M${V(n - e)} ${V(r)}a${V(e)} ${V(t)} 0 1 0 ${V(2 * e)} 0a${V(e)} ${V(t)} 0 1 0 ${V(-2 * e)} 0Z`, Y = (e, t = 0, n = 0) => J(e, e, t, n), _g = (e, t, n, r) => `M${V(e)} ${V(t)}h${V(n)}v${V(r)}h${V(-n)}Z`, X = (e, t, n, r = 90, i = 0, a = 0) => gg(Array.from({ length: e * 2 }, (i, a) => hg(a % 2 ? t * n : t, r + a * 180 / e)).map(([e, t]) => [e + i, t + a])), e_ = (e, t, n, r = 0) => {
	let i = e * .7 * H(n, 7), a = t * (1 + .18 * H(n, 5, .3));
	return `M${V(r)} ${V(-e)}A${V(e)} ${V(e)} 0 0 1 ${V(r)} ${V(e)}Q${V(r - a * .45)} ${V(e * .95 + i * .3)} ${V(r - a)} ${V(i)}Q${V(r - a * .45)} ${V(-e * .95 + i * .3)} ${V(r)} ${V(-e)}Z`;
}, t_ = (e, t, n, [r, i]) => [W(e_(e, t, n), r), q("light", G(e_(e * .58, t * .55, n + 2), i))], n_ = (e, t, n, r, i = 0, a = 0) => {
	let o = e / n, s = (e) => t * (.55 + .45 * Math.sin(Math.PI * (e + .5) / n)) * (.82 + .18 * H(r, 9, og(e))), c = (c) => {
		let l = i - e / 2 + c * o, u = l + o * (.5 + .22 * H(r, 11, og(c + 9)));
		return `Q${V(l - o * .1)} ${V(a + s(c) * .55)} ${V(u)} ${V(a + s(c))}Q${V(l + o * 1.1)} ${V(a + s(c) * .5)} ${V(l + o)} ${V(a + (c === n - 1 ? 0 : t * .22))}`;
	};
	return `M${V(i - e / 2)} ${V(a)}${Array.from({ length: n }, (e, t) => c(t)).join("")}Z`;
}, r_ = (e, t, n, r = 5) => {
	let i = Math.max(2, Math.round(e / r)), a = Math.floor(n / 2) * 31;
	return gg(Array.from({ length: i + 1 }, (n, r) => [e * r / i, r && r < i ? (og(a + r) - .5) * 2 * t : 0]), !1);
}, i_ = (e, t, n, r) => {
	let i = Math.floor(r / 2) * 17;
	return Array.from({ length: e }, (r, a) => {
		let o = 360 * (a + og(i + a)) / e, s = (e) => t + (n - t) * e;
		return gg([
			hg(s(0), o),
			hg(s(.4), o + 13),
			hg(s(.6), o - 9),
			hg(s(1), o + 5)
		], !1);
	}).join("");
}, a_ = (e, t, n, [r, i]) => {
	let a = e / t;
	if (a >= 1) return null;
	let o = n * (1 - .65 * (1 - ag(a)) ** 8), s = 1 - U(a, .3, .75);
	return {
		opacity: 1 - ag(a) ** 3,
		shapes: [...[
			0,
			1,
			2,
			3,
			4,
			5
		].map((e) => {
			let [t, n] = hg(o * (.35 + .3 * a), e * 60 + 20);
			return G(Y(o * (.42 - .2 * a), t, n + a * 3), "#57534e", .55 * U(a, .1, .5));
		}), ...s > 0 ? [
			W(X(11, o, .68, e * 2), r, s),
			q("light", G(X(9, o * .66, .7, -e * 3), i, s)),
			G(Y(o * .34 * s), "#ffffff", s)
		] : []]
	};
}, 
// src/lib/components/viewer/ViewerArt.svelte
o_ = /* @__PURE__ */ r("<path stroke-linejoin=\"round\" stroke-linecap=\"round\"></path>"), s_ = /* @__PURE__ */ r("<g></g>");
function c_(e, t) {
	rn(t, !0);
	let n = z(t, "color", 3, null), r = /* @__PURE__ */ D(() => n() ? pg(t.art.shapes, n()) : t.art.shapes);
	var i = s_();
	nm(i, 21, () => F(r), pp, (e, t) => {
		var n = o_();
		hs(() => {
			R(n, "d", F(t).d), R(n, "fill", F(t).fill ?? "none"), R(n, "stroke", F(t).stroke), R(n, "stroke-width", F(t).width), R(n, "opacity", F(t).opacity);
		}), L(e, n);
	}), nt(i), hs((e) => {
		R(i, "transform", e), R(i, "opacity", t.art.opacity);
	}, [() => ig(t.art)]), L(e, i), an();
}
// src/lib/utils/viewer/koEffects.ts
var l_ = (e) => e == null || e < 0 ? null : e <= 3 ? "blast" : e <= 5 ? "star" : null, u_ = {
	blast: 42,
	star: 42
}, d_ = .6, f_ = 1080;
function p_(e, t, n, r = 1) {
	let i = Math.min(1, Math.max(0, n / 131)), a = 1 - (1 - i) * (1 - i);
	return {
		x: e.x + (t.x - e.x) * a,
		y: e.y + (t.y - e.y) * a,
		scale: d_ + -.5 * a,
		angle: f_ * i * (r < 0 ? -1 : 1)
	};
}
var m_ = .85, h_ = (e, t, n) => Math.min(n, Math.max(t, e));
function g_(e, t, n, r = .06) {
	let i = (t.xMax - t.xMin) * r, a = (t.yMax - t.yMin) * r, o = {
		xMin: t.xMin + i,
		xMax: t.xMax - i,
		yMin: t.yMin + a,
		yMax: t.yMax - a
	};
	if (e.kind === "star") return {
		x: h_(e.x, o.xMin, o.xMax),
		y: h_(e.y, o.yMin, o.yMax),
		angle: 0
	};
	let s = n ?? t, c = {
		x: h_(e.x, s.xMin, s.xMax),
		y: h_(e.y, s.yMin, s.yMax)
	};
	return e.actionStateId === 1 || e.actionStateId === 2 ? c.y = h_(c.y, o.yMin, o.yMax) : c.x = h_(c.x, o.xMin, o.xMax), {
		...c,
		angle: e.actionStateId === 0 ? 90 : e.actionStateId === 1 ? 0 : e.actionStateId === 3 ? -90 : 180
	};
}
var __ = [
	[
		-1,
		-.62,
		.62,
		.44
	],
	[
		-.62,
		-.18,
		.87,
		.62
	],
	[
		-.18,
		.24,
		1,
		.66
	],
	[
		.24,
		.68,
		.8,
		.5
	],
	[
		.68,
		1,
		.56,
		.36
	]
], e1 = (e, t, n, r) => {
	let i = __.map(([e, t, r, i]) => ({
		low: Math.max(e, -n),
		high: Math.min(t, n),
		tip: r,
		notch: i
	})).filter(({ low: t, high: n, tip: i }) => n > t && i * e > r);
	if (!i.length) return "";
	let a = (t) => Math.max(r, t * e), o = i.flatMap(({ low: e, high: n, tip: r, notch: o }, s) => [[a(r), (e + n) / 2 * t], [a(s < i.length - 1 ? o : o * .8), n * t]]);
	return gg([
		[r - Math.min(r, 34), 0],
		[r, i[0].low * t],
		[a(.36), i[0].low * t],
		...o,
		[r, i.at(-1).high * t]
	]);
}, t1 = (e, t) => [[
	66,
	26,
	8,
	8
], [
	134,
	-23,
	6.5,
	14
]].map(([n, r, i, a]) => {
	let o = Math.sin(Math.PI * U(e, a, a + 26));
	return o > 0 ? X(4, i * o * t, .3, 90 + e * 2, n, r) : "";
}).join(""), n1 = (e, t) => [K(e, "#141414", t * 2), G(e, "#f97316")];
// src/lib/components/viewer/KoArt.svelte
function r1(e, t) {
	rn(t, !0);
	let n = /* @__PURE__ */ D(() => t.kos[0]?.frame), r = /* @__PURE__ */ ea(!1), i = /* @__PURE__ */ ea(0), a = /* @__PURE__ */ new WeakMap(), o = /* @__PURE__ */ D(() => t.kos.flatMap(({ key: e, kind: n, start: o, age: s, last: c, color: l, at: u }) => {
		let d = c || F(r) && s >= 0, f = d ? s + F(i) : s;
		t.live && a.set(o, f = Math.max(f, a.get(o) ?? f));
		let p = function(e, t) {
			if (t < 0 || t >= u_[e]) return [];
			if (e === "star") {
				let e = t < 14 ? 1 - (1 - (t + 1) / 15) ** 3 : 1 - U(t, 14, u_.star) ** 1.6, n = 90 + t;
				return [...n1(X(4, 18 * e, .3, n), 1.2), q("light", G(X(4, 10.5 * e, .32, n), "#fde047"))];
			}
			let n = 200 * (1 - (1 - U(t, -1, 6)) ** 3), r = 17 * (.55 + .45 * U(t, -1, 5)), i = 1 - U(t, 13, 38) ** .9, a = n * U(t, 20, 41) ** 1.7, o = e1(n * .88, r * .55, i - .25 * U(t, 8, 24), a) + t1(t, .5);
			return [...n1(e1(n, r, i, a) + t1(t, 1), .9), ...o ? [q("light", G(o, "#fde047"))] : []];
		}(n, f);
		return p.length ? [{
			key: e,
			onClock: d,
			color: l,
			art: {
				...u,
				shapes: p
			}
		}] : [];
	})), s = /* @__PURE__ */ D(() => F(o).some((e) => e.onClock));
	gh(() => F(n), () => {
		if (A(i, 0), A(r, !1), !t.live || F(n) === void 0) return;
		let e = setTimeout(() => {
			A(r, !0);
		}, 500);
		return () => clearTimeout(e);
	}), gh(() => F(s), (e) => t.onending(e)), us(() => {
		if (F(n), !F(s)) return;
		let e = performance.now(), t = requestAnimationFrame(function n(r) {
			A(i, Math.max(0, Math.floor((r - e) * 60 / 1e3)), !0), t = requestAnimationFrame(n);
		});
		return () => cancelAnimationFrame(t);
	});
	var c = hf();
	nm(to(c), 17, () => F(o), ({ key: e, art: t, color: n }) => e, (e, t) => {
		c_(e, {
			get art() {
				return F(t).art;
			},
			get color() {
				return F(t).color;
			}
		});
	}), L(e, c), an();
}
// node_modules/fflate/esm/browser.js
var i1 = Uint8Array, a1 = Uint16Array, o1 = Int32Array, s1 = new i1([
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
]), c1 = new i1([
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
]), l1 = new i1([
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
]), u1 = function(e, t) {
	for (var n = new a1(31), r = 0; r < 31; ++r) n[r] = t += 1 << e[r - 1];
	for (var i = new o1(n[30]), r = 1; r < 30; ++r) for (var a = n[r]; a < n[r + 1]; ++a) i[a] = a - n[r] << 5 | r;
	return {
		b: n,
		r: i
	};
}, d1 = u1(s1, 2), f1 = d1.b, p1 = d1.r;
f1[28] = 258, p1[258] = 28;
var m1 = u1(c1, 0), h1 = m1.b;
m1.r;
for (var g1 = new a1(32768), _1 = 0; _1 < 32768; ++_1) {
	var e0 = (_1 & 43690) >> 1 | (_1 & 21845) << 1;
	e0 = (e0 & 52428) >> 2 | (e0 & 13107) << 2, e0 = (e0 & 61680) >> 4 | (e0 & 3855) << 4, g1[_1] = ((e0 & 65280) >> 8 | (e0 & 255) << 8) >> 1;
}
for (var t0 = (function(e, t, n) {
	for (var r = e.length, i = 0, a = new a1(t); i < r; ++i) e[i] && ++a[e[i] - 1];
	var o = new a1(t);
	for (i = 1; i < t; ++i) o[i] = o[i - 1] + a[i - 1] << 1;
	var s;
	if (n) {
		s = new a1(1 << t);
		var c = 15 - t;
		for (i = 0; i < r; ++i) if (e[i]) for (var l = i << 4 | e[i], u = t - e[i], d = o[e[i] - 1]++ << u, f = d | (1 << u) - 1; d <= f; ++d) s[g1[d] >> c] = l;
	} else for (s = new a1(r), i = 0; i < r; ++i) e[i] && (s[i] = g1[o[e[i] - 1]++] >> 15 - e[i]);
	return s;
}), n0 = new i1(288), _1 = 0; _1 < 144; ++_1) n0[_1] = 8;
for (var _1 = 144; _1 < 256; ++_1) n0[_1] = 9;
for (var _1 = 256; _1 < 280; ++_1) n0[_1] = 7;
for (var _1 = 280; _1 < 288; ++_1) n0[_1] = 8;
for (var r0 = new i1(32), _1 = 0; _1 < 32; ++_1) r0[_1] = 5;
var i0 = /*#__PURE__*/ t0(n0, 9, 1), a0 = /*#__PURE__*/ t0(r0, 5, 1), o0 = function(e) {
	for (var t = e[0], n = 1; n < e.length; ++n) e[n] > t && (t = e[n]);
	return t;
}, s0 = function(e, t, n) {
	var r = t / 8 | 0;
	return (e[r] | e[r + 1] << 8) >> (t & 7) & n;
}, c0 = function(e, t) {
	var n = t / 8 | 0;
	return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, l0 = function(e) {
	return (e + 7) / 8 | 0;
}, u0 = function(e, t, n) {
	return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new i1(e.subarray(t, n));
}, d0 = [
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
], f0 = function(e, t, n) {
	var r = Error(t || d0[e]);
	if (r.code = e, Error.captureStackTrace && Error.captureStackTrace(r, f0), !n) throw r;
	return r;
}, p0 = function(e, t, n, r) {
	var i = e.length, a = r ? r.length : 0;
	if (!i || t.f && !t.l) return n || new i1(0);
	var o = !n, s = o || t.i != 2, c = t.i;
	o && (n = new i1(i * 3));
	var l = function(e) {
		var t = n.length;
		if (e > t) {
			var r = new i1(Math.max(t * 2, e));
			r.set(n), n = r;
		}
	}, u = t.f || 0, d = t.p || 0, f = t.b || 0, p = t.l, m = t.d, h = t.m, g = t.n, _ = i * 8;
	do {
		if (!p) {
			u = s0(e, d, 1);
			var v = s0(e, d + 1, 3);
			if (d += 3, !v) {
				var y = l0(d) + 4, b = e[y - 4] | e[y - 3] << 8, x = y + b;
				if (x > i) {
					c && f0(0);
					break;
				}
				s && l(f + b), n.set(e.subarray(y, x), f), t.b = f += b, t.p = d = x * 8, t.f = u;
				continue;
			}
			if (v == 1) p = i0, m = a0, h = 9, g = 5;
			else if (v == 2) {
				var S = s0(e, d, 31) + 257, ee = s0(e, d + 10, 15) + 4, C = S + s0(e, d + 5, 31) + 1;
				d += 14;
				for (var te = new i1(C), ne = new i1(19), w = 0; w < ee; ++w) ne[l1[w]] = s0(e, d + w * 3, 7);
				d += ee * 3;
				for (var re = o0(ne), ie = (1 << re) - 1, ae = t0(ne, re, 1), w = 0; w < C;) {
					var oe = ae[s0(e, d, ie)];
					d += oe & 15;
					var y = oe >> 4;
					if (y < 16) te[w++] = y;
					else {
						var se = 0, ce = 0;
						for (y == 16 ? (ce = 3 + s0(e, d, 3), d += 2, se = te[w - 1]) : y == 17 ? (ce = 3 + s0(e, d, 7), d += 3) : y == 18 && (ce = 11 + s0(e, d, 127), d += 7); ce--;) te[w++] = se;
					}
				}
				var le = te.subarray(0, S), ue = te.subarray(S);
				h = o0(le), g = o0(ue), p = t0(le, h, 1), m = t0(ue, g, 1);
			} else f0(1);
			if (d > _) {
				c && f0(0);
				break;
			}
		}
		s && l(f + 131072);
		for (var de = (1 << h) - 1, fe = (1 << g) - 1, pe = d;; pe = d) {
			var se = p[c0(e, d) & de], me = se >> 4;
			if ((d += se & 15) > _) {
				c && f0(0);
				break;
			}
			if (se || f0(2), me < 256) n[f++] = me;
			else if (me == 256) {
				pe = d, p = null;
				break;
			} else {
				var T = me - 254;
				if (me > 264) {
					var w = me - 257, he = s1[w];
					T = s0(e, d, (1 << he) - 1) + f1[w], d += he;
				}
				var ge = m[c0(e, d) & fe], _e = ge >> 4;
				ge || f0(3), d += ge & 15;
				var ue = h1[_e];
				if (_e > 3) {
					var he = c1[_e];
					ue += c0(e, d) & (1 << he) - 1, d += he;
				}
				if (d > _) {
					c && f0(0);
					break;
				}
				s && l(f + 131072);
				var E = f + T;
				if (f < ue) {
					var et = a - ue, tt = Math.min(ue, E);
					for (et + f < 0 && f0(3); f < tt; ++f) n[f] = r[et + f];
				}
				for (; f < E; ++f) n[f] = n[f - ue];
			}
		}
		t.l = p, t.p = pe, t.b = f, t.f = u, p && (u = 1, t.m = h, t.d = m, t.n = g);
	} while (!u);
	return f != n.length && o ? u0(n, 0, f) : n.subarray(0, f);
}, m0 = /*#__PURE__*/ new i1(0), h0 = function(e, t) {
	return e[t] | e[t + 1] << 8;
}, g0 = function(e, t) {
	return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, _0 = function(e, t) {
	return g0(e, t) + g0(e, t + 4) * 4294967296;
};
function ev(e, t) {
	return p0(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var tv = typeof TextDecoder < "u" && /*#__PURE__*/ new TextDecoder();
try {
	tv.decode(m0, { stream: !0 });
} catch {}
var nv = function(e) {
	for (var t = "", n = 0;;) {
		var r = e[n++], i = (r > 127) + (r > 223) + (r > 239);
		if (n + i > e.length) return {
			s: t,
			r: u0(e, n - 1)
		};
		i ? i == 3 ? (r = ((r & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | r >> 10, 56320 | r & 1023)) : i & 1 ? t += String.fromCharCode((r & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((r & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(r);
	}
};
function rv(e, t) {
	if (t) {
		for (var n = "", r = 0; r < e.length; r += 16384) n += String.fromCharCode.apply(null, e.subarray(r, r + 16384));
		return n;
	}
	if (tv) return tv.decode(e);
	var i = nv(e), a = i.s, n = i.r;
	return n.length && f0(8), a;
}
var Z = function(e, t) {
	return t + 30 + h0(e, t + 26) + h0(e, t + 28);
}, iv = function(e, t, n) {
	var r = h0(e, t + 28), i = h0(e, t + 30), a = rv(e.subarray(t + 46, t + 46 + r), !(h0(e, t + 8) & 2048)), o = t + 46 + r, s = av(e, o, i, n, g0(e, t + 20), g0(e, t + 24), g0(e, t + 42)), c = s[0], l = s[1], u = s[2];
	return [
		h0(e, t + 10),
		c,
		l,
		a,
		o + i + h0(e, t + 32),
		u
	];
}, av = function(e, t, n, r, i, a, o) {
	var s = i == 0xffffffff, c = a == 0xffffffff, l = o == 0xffffffff, u = t + n, d = s + c + l;
	if (r && d) {
		for (; t + 4 < u; t += 4 + h0(e, t + 2)) if (h0(e, t) == 1) return [
			s ? _0(e, t + 4 + 8 * c) : i,
			c ? _0(e, t + 4) : a,
			l ? _0(e, t + 4 + 8 * (c + s)) : o,
			1
		];
		r < 2 && f0(13);
	}
	return [
		i,
		a,
		o,
		0
	];
}, 
// src/lib/utils/viewer/assetBase.ts
ov = "", sv = (e) => ov + e, 
// src/lib/utils/viewer/animationCache.ts
cv = /* @__PURE__ */ new Map(), lv = /* @__PURE__ */ new Map(), uv = /* @__PURE__ */ "/animations/captainFalcon.zip,/animations/donkeyKong.zip,/animations/fox.zip,/animations/mrGameAndWatch.zip,/animations/kirby.zip,/animations/bowser.zip,/animations/link.zip,/animations/luigi.zip,/animations/mario.zip,/animations/marth.zip,/animations/mewtwo.zip,/animations/ness.zip,/animations/peach.zip,/animations/pikachu.zip,/animations/iceClimbers.zip,/animations/jigglypuff.zip,/animations/samus.zip,/animations/yoshi.zip,/animations/zelda.zip,/animations/sheik.zip,/animations/falco.zip,/animations/youngLink.zip,/animations/doctorMario.zip,/animations/roy.zip,/animations/pichu.zip,/animations/ganondorf.zip".split(",");
function dv(e) {
	for (let t of e) t >= 0 && !cv.has(t) && fv(t).catch(() => void 0);
}
async function fv(e) {
	let t = cv.get(e);
	if (t) return t;
	let n = lv.get(e);
	if (n) return n;
	let r = uv[e];
	if (!r) return {};
	let i = hv(sv(r)).then((t) => (cv.set(e, t), lv.delete(e), t)).catch((t) => {
		throw lv.delete(e), t;
	});
	return lv.set(e, i), i;
}
var pv;
async function mv(e) {
	return (await (pv ??= hv(sv("/animations/hands.zip")).catch(() => (pv = void 0, {}))))[uv[e]?.slice(12, -4)];
}
async function hv(e) {
	let t = await fetch(e, { headers: { "ngrok-skip-browser-warning": "true" } }), n = function(e, t) {
		for (var n = {}, r = e.length - 22; g0(e, r) != 0x6054b50; --r) (!r || e.length - r > 65558) && f0(13);
		var i = h0(e, r + 8);
		if (!i) return {};
		var a = g0(e, r + 16), o = g0(e, r - 20) == 0x7064b50;
		if (o) {
			var s = g0(e, r - 12);
			(o = g0(e, s) == 0x6064b50) && (i = g0(e, s + 32), a = g0(e, s + 48));
		}
		for (var c = 0; c < i; ++c) {
			var l = iv(e, a, o), u = l[0], d = l[1], f = l[2], p = l[3], m = l[4], h = Z(e, l[5]);
			a = m, u ? u == 8 ? n[p] = ev(e.subarray(h, h + d), { out: new i1(f) }) : f0(14, "unknown compression type " + u) : n[p] = u0(e, h, h + d);
		}
		return n;
	}(new Uint8Array(await t.arrayBuffer()));
	return Object.fromEntries(Object.entries(n).map(([e, t]) => [e.replace(".json", ""), JSON.parse(rv(t))]));
}
// src/lib/utils/viewer/ids.ts
var gv = /* @__PURE__ */ "Captain Falcon,Donkey Kong,Fox,Mr. Game & Watch,Kirby,Bowser,Link,Luigi,Mario,Marth,Mewtwo,Ness,Peach,Pikachu,Ice Climbers,Jigglypuff,Samus,Yoshi,Zelda,Sheik,Falco,Young Link,Dr. Mario,Roy,Pichu,Ganondorf,Master Hand,Wireframe Male,Wireframe Female,Giga Bowser,Crazy Hand,Sandbag,Popo".split(","), _v = /* @__PURE__ */ "Mario,Fox,Captain Falcon,Donkey Kong,Kirby,Bowser,Link,Sheik,Ness,Peach,Popo,Nana,Pikachu,Samus,Yoshi,Jigglypuff,Mewtwo,Luigi,Marth,Zelda,Young Link,Dr. Mario,Falco,Pichu,Mr. Game & Watch,Ganondorf,Roy,Master Hand,Crazy Hand,Wireframe Male (Boy),Wireframe Female (Girl),Giga Bowser,Sandbag".split(","), ey = /* @__PURE__ */ "DeadDown.DeadLeft.DeadRight.DeadUp.DeadUpStar.DeadUpStarIce.DeadUpFall.DeadUpFallHitCamera.DeadUpFallHitCameraFlat.DeadUpFallIce.DeadUpFallHitCameraIce.Sleep.Rebirth.RebirthWait.Wait.WalkSlow.WalkMiddle.WalkFast.Turn.TurnRun.Dash.Run.RunDirect.RunBrake.KneeBend.JumpF.JumpB.JumpAerialF.JumpAerialB.Fall.FallF.FallB.FallAerial.FallAerialF.FallAerialB.FallSpecial.FallSpecialF.FallSpecialB.DamageFall.Squat.SquatWait.SquatRv.Landing.LandingFallSpecial.Attack11.Attack12.Attack13.Attack100Start.Attack100Loop.Attack100End.AttackDash.AttackS3Hi.AttackS3HiS.AttackS3S.AttackS3LwS.AttackS3Lw.AttackHi3.AttackLw3.AttackS4Hi.AttackS4HiS.AttackS4S.AttackS4LwS.AttackS4Lw.AttackHi4.AttackLw4.AttackAirN.AttackAirF.AttackAirB.AttackAirHi.AttackAirLw.LandingAirN.LandingAirF.LandingAirB.LandingAirHi.LandingAirLw.DamageHi1.DamageHi2.DamageHi3.DamageN1.DamageN2.DamageN3.DamageLw1.DamageLw2.DamageLw3.DamageAir1.DamageAir2.DamageAir3.DamageFlyHi.DamageFlyN.DamageFlyLw.DamageFlyTop.DamageFlyRoll.LightGet.HeavyGet.LightThrowF.LightThrowB.LightThrowHi.LightThrowLw.LightThrowDash.LightThrowDrop.LightThrowAirF.LightThrowAirB.LightThrowAirHi.LightThrowAirLw.HeavyThrowF.HeavyThrowB.HeavyThrowHi.HeavyThrowLw.LightThrowF4.LightThrowB4.LightThrowHi4.LightThrowLw4.LightThrowAirF4.LightThrowAirB4.LightThrowAirHi4.LightThrowAirLw4.HeavyThrowF4.HeavyThrowB4.HeavyThrowHi4.HeavyThrowLw4.SwordSwing1.SwordSwing3.SwordSwing4.SwordSwingDash.BatSwing1.BatSwing3.BatSwing4.BatSwingDash.ParasolSwing1.ParasolSwing3.ParasolSwing4.ParasolSwingDash.HarisenSwing1.HarisenSwing3.HarisenSwing4.HarisenSwingDash.StarRodSwing1.StarRodSwing3.StarRodSwing4.StarRodSwingDash.LipStickSwing1.LipStickSwing3.LipStickSwing4.LipStickSwingDash.ItemParasolOpen.ItemParasolFall.ItemParasolFallSpecial.ItemParasolDamageFall.LGunShoot.LGunShootAir.LGunShootEmpty.LGunShootAirEmpty.FireFlowerShoot.FireFlowerShootAir.ItemScrew.ItemScrewAir.DamageScrew.DamageScrewAir.ItemScopeStart.ItemScopeRapid.ItemScopeFire.ItemScopeEnd.ItemScopeAirStart.ItemScopeAirRapid.ItemScopeAirFire.ItemScopeAirEnd.ItemScopeStartEmpty.ItemScopeRapidEmpty.ItemScopeFireEmpty.ItemScopeEndEmpty.ItemScopeAirStartEmpty.ItemScopeAirRapidEmpty.ItemScopeAirFireEmpty.ItemScopeAirEndEmpty.LiftWait.LiftWalk1.LiftWalk2.LiftTurn.GuardOn.Guard.GuardOff.GuardSetOff.GuardReflect.DownBoundU.DownWaitU.DownDamageU.DownStandU.DownAttackU.DownFowardU.DownBackU.DownSpotU.DownBoundD.DownWaitD.DownDamageD.DownStandD.DownAttackD.DownFowardD.DownBackD.DownSpotD.Passive.PassiveStandF.PassiveStandB.PassiveWall.PassiveWallJump.PassiveCeil.ShieldBreakFly.ShieldBreakFall.ShieldBreakDownU.ShieldBreakDownD.ShieldBreakStandU.ShieldBreakStandD.FuraFura.Catch.CatchPull.CatchDash.CatchDashPull.CatchWait.CatchAttack.CatchCut.ThrowF.ThrowB.ThrowHi.ThrowLw.CapturePulledHi.CaptureWaitHi.CaptureDamageHi.CapturePulledLw.CaptureWaitLw.CaptureDamageLw.CaptureCut.CaptureJump.CaptureNeck.CaptureFoot.EscapeF.EscapeB.Escape.EscapeAir.ReboundStop.Rebound.ThrownF.ThrownB.ThrownHi.ThrownLw.ThrownLwWomen.Pass.Ottotto.OttottoWait.FlyReflectWall.FlyReflectCeil.StopWall.StopCeil.MissFoot.CliffCatch.CliffWait.CliffClimbSlow.CliffClimbQuick.CliffAttackSlow.CliffAttackQuick.CliffEscapeSlow.CliffEscapeQuick.CliffJumpSlow1.CliffJumpSlow2.CliffJumpQuick1.CliffJumpQuick2.AppealR.AppealL.ShoulderedWait.ShoulderedWalkSlow.ShoulderedWalkMiddle.ShoulderedWalkFast.ShoulderedTurn.ThrownFF.ThrownFB.ThrownFHi.ThrownFLw.CaptureCaptain.CaptureYoshi.YoshiEgg.CaptureKoopa.CaptureDamageKoopa.CaptureWaitKoopa.ThrownKoopaF.ThrownKoopaB.CaptureKoopaAir.CaptureDamageKoopaAir.CaptureWaitKoopaAir.ThrownKoopaAirF.ThrownKoopaAirB.CaptureKirby.CaptureWaitKirby.ThrownKirbyStar.ThrownCopyStar.ThrownKirby.BarrelWait.Bury.BuryWait.BuryJump.DamageSong.DamageSongWait.DamageSongRv.DamageBind.CaptureMewtwo.CaptureMewtwoAir.ThrownMewtwo.ThrownMewtwoAir.WarpStarJump.WarpStarFall.HammerWait.HammerWalk.HammerTurn.HammerKneeBend.HammerFall.HammerJump.HammerLanding.KinokoGiantStart.KinokoGiantStartAir.KinokoGiantEnd.KinokoGiantEndAir.KinokoSmallStart.KinokoSmallStartAir.KinokoSmallEnd.KinokoSmallEndAir.Entry.EntryStart.EntryEnd.DamageIce.DamageIceJump.CaptureMasterhand.CapturedamageMasterhand.CapturewaitMasterhand.ThrownMasterhand.CaptureKirbyYoshi.KirbyYoshiEgg.CaptureLeadead.CaptureLikelike.DownReflect.CaptureCrazyhand.CapturedamageCrazyhand.CapturewaitCrazyhand.ThrownCrazyhand.BarrelCannonWait".split("."), 
// src/lib/utils/viewer/characters/bowser.ts
ty = {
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
ny = {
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
ry = {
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
iy = {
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
ay = {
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
oy = {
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
sy = {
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
cy = {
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
Q = {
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
ly = "SpecialNStart SpecialNLoop SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd", uy = "SpecialN SpecialAirN", dy = "SpecialNStart SpecialNLoop SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd SpecialAirNEnd", fy = [
	["Mr", uy],
	["Lk", ly],
	["Ss", "SpecialNStart SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialAirN"],
	["Ys", "SpecialN1 SpecialN2 SpecialN2 SpecialN2 SpecialN2 SpecialAirN1 SpecialAirN2 SpecialAirN2 SpecialAirN2 SpecialAirN2"],
	["Fx", ly],
	["Pk", uy],
	["Lg", uy],
	["Ca", uy],
	["Ns", "SpecialNStart SpecialNHold SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNHold SpecialAirNEnd SpecialAirNEnd"],
	["Kp", "SpecialNStart SpecialN SpecialNEnd SpecialAirNStart SpecialAirN SpecialAirNEnd"],
	["Pe", "SpecialLw SpecialLwHit SpecialAirLw SpecialAirLwHit"],
	["Pp", uy],
	["Dk", "SpecialNStart SpecialNLoop SpecialNCansel SpecialN SpecialN SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirN SpecialAirN"],
	["Zd", uy],
	["Sk", "SpecialNStart SpecialNLoop SpecialNCancel SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirNEnd"],
	["", "- - - - - - - - - - - - - - - - -"],
	["Ms", dy],
	["Ss", "SpecialNStart SpecialNHold SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialNHold SpecialNHold SpecialNCancel SpecialAirN"],
	["Gw", uy],
	["Mr", uy],
	["Lk", ly],
	["Fc", ly],
	["Pk", uy],
	["Gn", uy],
	["Ms", dy]
].flatMap(([e, t]) => t.split(" ").map((t) => e + t)).map((e, t) => [399 + t, e]), py = {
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
		...fy
	])
}, 
// src/lib/utils/viewer/characters/index.ts
my = [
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
	oy,
	ny,
	iy,
	py,
	ty,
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
	cy,
	cy,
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
	Q,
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
	ry,
	ay,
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
	sy,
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
hy = ["#f97316", "#fde047"], gy = ["#16a34a", "#bbf7d0"], _y = ["#6d28d9", "#c4b5fd"], e2 = "#facc15", t2 = "#bae6fd", n2 = "#ffffff", r2 = "#cbd5e1", i2 = "#a16207", a2 = (e, t, n = t / 4) => e.left == null || e.left > t ? n : t - e.left, o2 = (e) => {
	let t = Math.cos(e.dir * Math.PI / 180) < -.001;
	return {
		flip: t,
		turn: t ? 180 - e.dir : e.dir
	};
}, $ = (e, t) => ({
	flip: !1,
	turn: -(e.frame * t + e.id * 40) * (Math.cos(e.dir * Math.PI / 180) < 0 ? -1 : 1)
}), s2 = (e, t, n, r = 0) => e.owner ? {
	x: e.owner.x + e.owner.facing * t,
	y: e.owner.y + n,
	flip: e.owner.facing < 0,
	turn: r
} : {
	x: e.x,
	y: e.y,
	flip: e.facing < 0,
	turn: r
}, c2 = (e, t, n, r = 0, i = 0) => ({
	...s2(e, t, n, r),
	...e.owner?.hands?.[i] ?? e.owner?.hands?.[0]
}), l2 = (e, t, n) => {
	let r = e.owner?.hands?.[t], i = e.owner?.hands?.[n];
	return r && i ? {
		far: Math.hypot(i.x - r.x, i.y - r.y),
		turn: Math.atan2(i.y - r.y, (i.x - r.x) * e.owner.facing) * 180 / Math.PI
	} : null;
}, u2 = (e, t, n, r) => c2(e, t, n, l2(e, 0, 2)?.turn ?? r), d2 = (e, t, n = 0) => {
	let r = Math.cos(e.turn * Math.PI / 180), i = Math.sin(e.turn * Math.PI / 180);
	return {
		...e,
		x: e.x + (e.flip ? -1 : 1) * (t * r - n * i),
		y: e.y + t * i + n * r
	};
}, f2 = (e, t, n, r, i) => r + (i - r) * U(e.owner?.counter ?? n, t, n), p2 = (e, ...t) => !!e.owner && t.includes(e.owner.action), m2 = (e, t, n, r) => [
	G(Y(e * (1.3 + .1 * H(r, 8))), t, .35),
	W(Y(e), t),
	q("light", G(Y(e * .62, -e * .1, e * .1), n)),
	G(Y(e * .3, -e * .2, e * .2), n2)
], h2 = (e, t) => (n) => ({
	turn: n.dir,
	shapes: [G(`M${-e} 0L-2 -1.1H0.4L1.6 0L0.4 1.1H-2Z`, t), G(`M${-e * .75} 0L-2 -0.45H0.2L0.8 0L0.2 0.45H-2Z`, n2)]
}), g2 = (e) => (t) => {
	if (t.state === 5) return a_(a2(t, 80, 5), 34, 10, hy);
	let n = t.left != null && t.left < 60 && t.frame % 8 < 4, r = t.state === 0 && p2(t, 358, 359);
	return {
		...t.state === 0 ? c2(t, r ? 1 : 4, r ? 13 : 8) : t.state === 4 ? $(t, 9) : $(t, t.still ? 0 : 6),
		shapes: [
			K("M0 2Q0.4 3.8 1.8 3.9", i2, .6),
			W(_g(-.8, 1.6, 1.6, 1), "#64748b"),
			n ? q("light", W(Y(2.2), "#dc2626")) : W(Y(2.2), e),
			G(J(.6, .9, -.8, .8), n2, .6),
			G(X(5, 1.1, .45, t.frame * 25, 1.9, 4), t.frame % 6 < 3 ? e2 : "#f97316")
		]
	};
}, _2 = (e, t) => (n) => ({
	...n.state === 0 ? d2(c2(n, -4, 9, 0, 1), 2.5 * e, 2.4 * e) : $(n, 38),
	size: e,
	shapes: [W("M-3.2 -2.6L-0.9 1.7Q0 3 0.9 1.7L3.2 -2.6L1.9 -3.1L0 0.2L-1.9 -3.1Z", t), q("light", K("M-2.5 -2.7L-1.9 -1.5M2.5 -2.7L1.9 -1.5", "#b91c1c", .7))]
}), e4 = [
	K("M-6.6 0H-0.6", i2, .6),
	W("M1.4 0L-1 1L-0.4 0L-1 -1Z", r2),
	q("light", G("M-6.8 0L-7.8 1.1H-6L-5 0L-6 -1.1H-7.8Z", "#e2e8f0"))
], t4 = (e) => (t) => {
	let n = e && (t.state !== 4 || (t.left ?? 0) > 0);
	return {
		...t.state === 0 ? d2(c2(t, 1.5, 9.5, l2(t, 1, 0)?.turn ?? 0, 1), 6.8) : t.state === 4 ? {
			flip: t.facing < 0,
			turn: -28
		} : o2(t),
		opacity: t.state === 4 ? .8 : 1,
		shapes: [...e4, ...n ? t_(1.4, 5, t.frame, hy) : []]
	};
}, n4 = (e) => (t) => {
	let n = t.state % 3, r = t.owner?.counter ?? 0, i = n === 1 || n === 0 && r >= 10 ? l2(t, 1, 0) : null, a = i ? i.far / e : 0, o = U(a, 3, 10), s = -2.4 - 2.2 * o, c = 5.6 - 1.1 * o, l = i ? -a : s + (n === 2 ? 1.6 * Math.cos(r * Math.PI / 2) * (1 - U(r, 0, 10)) : 0);
	return {
		...c2(t, 3.5, 9.5, i?.turn ?? 0),
		size: e,
		shapes: [K(`M${V(s)} ${V(c)}Q${V(.9 + .5 * o)} ${V(c * .62)} 0 0Q${V(.9 + .5 * o)} ${V(-c * .62)} ${V(s)} ${V(-c)}`, i2, .9), q("light", K(`M${V(s)} ${V(c)}${i ? "L" : "Q"}${V(i ? l : 2 * l - s)} 0${i ? "L" : " "}${V(s)} ${V(-c)}`, "#e2e8f0", .25))]
	};
}, r4 = (e, t, n, r = 0) => (i) => {
	let a = i.owner?.counter ?? 14, o = i.state >= 6, s = p2(i, 357, 358, 360, 361);
	if (i.state === 0) return null;
	let c = o ? e * .6 : i.state === 1 ? e * U(a, s ? 7 : 9, s ? 13 : 15) : i.state === 3 ? e * (1 - .75 * U(a, 17, 50)) : e * .25;
	if (c < 1.5) return null;
	let l = Array.from({ length: Math.floor(c / 2.2) }, (e, t) => J(.95, t % 2 ? .25 : .65, t * 2.2 + 1, .5 * H(i.frame, 10, t / 9))).join("");
	return {
		...c2(i, 4, 9, o ? 15 : 0, r),
		shapes: [q("color", K(l, t, .45)), n(c)]
	};
}, i4 = (e) => W(`M${V(e + 2.4)} 0L${V(e - .4)} 1.2L${V(e + .3)} 0L${V(e - .4)} -1.2Z`, "#e2e8f0"), a4 = (e) => (t) => ({
	...u2(t, 5, 10, p2(t, 221) ? 80 : p2(t, 222) ? -80 : p2(t, 220) ? 160 : 0),
	shapes: [W("M-0.9 -0.8H0.5L0.9 0.4H4.6V2H-1.1Z", "#94a3b8"), G(_g(2.4, 1, 2, .5), e)]
}), o4 = W("M2.4 0L-1.6 0.5L-2.4 0L-1.6 -0.5Z", "#e2e8f0"), s4 = (e) => e.state === 2 ? {
	flip: e.facing < 0,
	turn: -50,
	y: e.y + 1.2,
	opacity: .4 + .6 * ag((e.left ?? 120) / 40),
	shapes: [o4]
} : e.state === 4 ? {
	...$(e, 33),
	shapes: [o4]
} : {
	...o2(e),
	shapes: [G("M-8 0L-2 0.3V-0.3Z", n2, .5), o4]
}, c4 = (e) => {
	let t = ag(e.owner?.needles ?? 1, 1, 6), n = Math.min(28, 95 / Math.max(1, t - 1));
	return {
		...c2(e, -8, 11, l2(e, 1, 2)?.turn ?? 110, 1),
		size: .85,
		shapes: Array.from({ length: t }, (e, r) => {
			let i = (r - (t - 1) / 2) * n;
			return {
				...o4,
				d: gg([
					hg(5, i),
					hg(1.6, i + 14),
					hg(.6, i),
					hg(1.6, i - 14)
				])
			};
		})
	};
}, l4 = (e, t) => (n) => {
	if (n.state === 0) return { shapes: [G(J(9, 3.4, -4, 0) + J(7, 4.6, 4, 1.6) + J(9, 3, 7, -.6), "#475569", .9), q("light", K(i_(4, 3, 8, n.frame), t, .6))] };
	let r = r_(n.state === 1 ? Math.min(a2(n, e, 8) * 5, 40) : 40, 3.2, n.frame + n.id, 7);
	return {
		turn: 90,
		opacity: n.state === 2 ? .35 + .65 * ag((n.left ?? 8) / 8) : 1,
		shapes: [
			K(r, t, 3.4, .45),
			K(r, t, 1.8),
			K(r, n2, .8),
			G(X(6, 4.4, .45, n.frame * 17), t, .8),
			G(Y(1.8), n2)
		]
	};
}, u4 = (e) => (t) => ({
	size: e,
	shapes: [
		G(Y(2.4 + .4 * H(t.frame, 6)), e2, .4),
		K(i_(6, .8, 3.6, t.frame), "#eab308", .9),
		K(i_(6, .8, 3.4, t.frame), n2, .35),
		G(Y(1.1), n2)
	]
}), d4 = (e) => (t) => ({
	size: e,
	shapes: [K(gg([
		[-2.4, 0],
		[-1.1, 2.4 + H(t.frame, 5)],
		[0, .6],
		[1, 3.4 + H(t.frame, 7)],
		[2.4, 0]
	], !1), "#eab308", 1), K(gg([
		[-2.4, 0],
		[-1.1, 2.2 + H(t.frame, 5)],
		[0, .6],
		[1, 3 + H(t.frame, 7)],
		[2.4, 0]
	], !1), n2, .4)]
}), f4 = (e) => (t) => {
	let n = t.owner?.counter ?? 14, r = U(n, 5, 11) * (1 - .7 * U(n, 24, 34));
	if (r < .1) return null;
	let i = 9 * r, a = H(t.frame, 12);
	return {
		...c2(t, 2.5, 10.5),
		shapes: [W(`M0 0.6Q${V(i * .5)} ${V(2 + a)} ${V(i)} ${V(1 + a * .8)}Q${V(i * 1.12)} -4 ${V(i * .92)} ${V(-8 - a)}Q${V(i * .55)} -6.4 ${V(i * .3)} -7.6Q${V(i * .1)} -4 0 0.6Z`, e), K(`M${V(i * .45)} ${V(1 + a * .6)}Q${V(i * .6)} -3.4 ${V(i * .52)} -6.6`, "#000000", .35, .25)]
	};
}, p4 = (e) => {
	let t = a2(e, 80) / 45;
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
			let [n, r] = hg(e === 7 ? 0 : 2.5 + 6 * Math.sqrt(t) * (.6 + .6 * og(e)), e * 52 + 15);
			return G(Y(2.2 + 2.6 * Math.sqrt(t) * (.6 + .6 * og(e + 7)), n, r + 5), e % 2 ? "#e7e5e4" : "#d6d3d1");
		})
	};
}, m4 = (e) => {
	let t = e / 4;
	return [W(((e, t) => `M0 ${t}C${V(e * .85)} ${t} ${e} ${V(t * .1)} ${e} ${V(-t * .25)}A${e} ${V(t * .75)} 0 0 0 ${-e} ${V(-t * .25)}C${-e} ${V(t * .1)} ${V(-e * .85)} ${t} 0 ${t}Z`)(V(3.1 * t), e), "#fefce8"), ...[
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
	].map(([e, n, r]) => G(Y(r * t, e * t, n * t), "#22c55e"))];
}, h4 = (e) => {
	if (e.state !== 2) return e.state === 0 ? {
		...d2(c2(e, 0, 12, 0, 1), .8, 2),
		shapes: m4(3.4)
	} : {
		...$(e, 14),
		shapes: m4(3.4)
	};
	let t = a2(e, 20, 4) / 20;
	return {
		opacity: 1 - t ** 3,
		shapes: [G(X(9, 8.5 * (.5 + .5 * Math.sqrt(t)), .65, e.id * 9), "#fef08a", .8 * (1 - U(t, .1, .5))), ...[
			0,
			1,
			2,
			3,
			4,
			5,
			6
		].map((e) => {
			let [n, r] = hg(2 + 7 * Math.sqrt(t), e * 51 + 12);
			return W(gg([
				hg(1.5, e * 70 + t * 200),
				hg(1.5, e * 70 + 110 + t * 200),
				hg(1.3, e * 70 + 230 + t * 200)
			].map(([e, i]) => [e + n, i + r - 4 * t * t])), e % 3 ? "#fefce8" : "#22c55e");
		})]
	};
}, g4 = [
	1.2,
	1.6,
	2,
	2.4,
	2.8,
	3.2,
	3.6,
	4.7
], _4 = (e) => {
	let t = g4[Math.min(7, e.charge)] ?? 1.2, n = e.state === 0 ? 1 + .12 * H(e.frame, 6) : 1;
	return {
		...e.state === 0 ? c2(e, 7.5, 9, 0, 1) : { turn: e.dir },
		shapes: [
			...e.state ? [G(e_(t * 1.15, t * 4, e.frame), "#0ea5e9", .45)] : [],
			...m2(t * n, "#0ea5e9", "#a5f3fc", e.frame),
			...e.charge > 5 ? [q("color", K(i_(5, t, t * 1.7, e.frame), n2, .4))] : []
		]
	};
}, e3 = (e) => {
	let t = (900 + Math.min(7, e.charge) * 220) / 256, n = e.state === 9 ? 2 : t, r = e.state === 0 ? 0 : 1.2 * H(e.frame, 14);
	return {
		...e.state === 0 ? c2(e, -7, 8, 0, 1) : {
			turn: e.dir,
			y: e.y + r
		},
		shapes: [
			G(X(11, n * 1.22, .8, e.frame * 13), "#7c3aed", .5),
			q("color", W(Y(n), "#4c1d95")),
			...[
				0,
				120,
				240
			].map((t) => q("light", K(gg([
				0,
				25,
				50,
				75,
				100
			].map((r) => hg(n * (.8 - r / 160), t + r - e.frame * 15)), !1), _y[1], n * .13, .85))),
			G(Y(n * .16), n2, .9)
		]
	};
}, t3 = (e) => {
	let t = e.state === 1 || e.state === 3;
	return e.state >= 2 ? a_(a2(e, 80, 5), 32, t ? 9 : 6.5, hy) : {
		...o2(e),
		size: t ? 1.25 : 1,
		shapes: [
			G(e_(.9, 5, e.frame, -2.6), "#f97316"),
			W("M-2.8 -1.1H1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1H-2.8Z", t ? "#16a34a" : "#cbd5e1"),
			W("M-2.8 1.1L-3.9 2.2H-2.2L-1.2 1.1ZM-2.8 -1.1L-3.9 -2.2H-2.2L-1.2 -1.1Z", "#dc2626"),
			W("M1 -1.1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1Z", "#dc2626")
		]
	};
}, n3 = "M-1.2 -2.3Q0 -3.2 1.2 -2.3", r3 = "M0 -2.4V-2.9", i3 = J(.45, .4, 0, -2.7), a3 = [
	`M-0.8 0.3V-1.4M0.8 0.3V-1.4${n3}`,
	`M-1.9 0H-0.7M-1.2 0V-1.5M0.7 0H1.9M1.2 0V-1.5${r3}`,
	`M-2.1 -0.7H-0.6M0.6 -0.7H2.1${r3}`,
	`${J(.85, 1.05, -1.2, -.7)}${J(.85, 1.05, 1.2, -.7)}${i3}`,
	`M-1.9 -1.4Q-1.2 1.6 -0.5 -1.4M0.5 -1.4Q1.2 1.6 1.9 -1.4${i3}`,
	`M-1 0.3V-1.4M2.1 -0.1L0.7 -0.8L2.1 -1.4${r3}`,
	`M-1.1 -0.6V-0.8M1.1 -0.6V-0.8${n3}`,
	"M-2.1 -0.4L-0.8 0M-2.2 -1.4L-0.7 -0.9M2.1 -0.4L0.8 0M2.2 -1.4L0.7 -0.9M-1.3 -3Q0 -2 1.3 -3M-0.7 -2.1V-2.9M0 -1.9V-2.8M0.7 -2.1V-2.9"
], o3 = (e) => ({
	...e.state === 0 ? c2(e, 4.5, 8.5) : $(e, e.still ? 0 : e.state === 4 ? 4 : 11),
	shapes: [
		W("M-0.3 1Q-3.1 2.1 -3 4.3Q-1 4 0 1.9Q0.5 4.7 2.5 4.7Q3 2.5 0.4 1Z", "#22c55e"),
		W("M0 -4.6Q-3.5 -3.2 -3.3 -0.7Q-2.9 1.5 0 1.4Q2.9 1.5 3.3 -0.7Q3.5 -3.2 0 -4.6Z", "#fdf2f8"),
		K(a3[e.face] ?? a3[0], "#1c1917", .5)
	]
}), s3 = (e) => {
	let t = e.state === 1 ? p2(e, 369) ? U(e.owner.counter, 5, 13) : 1 : 0, n = .8 + 5.4 * t, r = 5 + 2.6 * t, i = r - .9 * t;
	return {
		...u2(e, 3.4, 10, 75),
		shapes: [
			K("M-1.6 0H11.8", i2, .6),
			W(`M${V(r)} ${V(-n)}Q${V(r + 3.4 * t)} ${V(-n * .9)} 11.4 0Q${V(r + 3.4 * t)} ${V(n * .9)} ${V(r)} ${V(n)}Q${V(i)} ${V(n * .66)} ${V(r)} ${V(n * .33)}Q${V(i)} 0 ${V(r)} ${V(-n * .33)}Q${V(i)} ${V(-n * .66)} ${V(r)} ${V(-n)}Z`, "#f472b6"),
			G(`M${V(r)} ${V(-n * .33)}Q${V(r + 3 * t)} ${V(-n * .3)} 11.2 0Q${V(r + 3 * t)} ${V(n * .3)} ${V(r)} ${V(n * .33)}Q${V(i)} 0 ${V(r)} ${V(-n * .33)}Z`, "#fce7f3", .9)
		]
	};
}, c3 = (e) => ({
	...c2(e, 6.5, 4.5 + (p2(e, 366, 368) ? .5 * H(e.frame, 4) : 0)),
	shapes: [
		W("M-1.7 0.4L-1.9 -3.6H1.9L1.7 0.4Z", "#3b82f6"),
		W(J(2.2, 1.9, 0, 1), "#fde2c8"),
		W("M-3.4 2.1Q-3.4 5.8 0 5.8Q3.4 5.8 3.4 2.1Q0 1 -3.4 2.1Z", "#fafafa"),
		G(Y(1.1, 0, 4) + Y(.7, -2.4, 3.2) + Y(.7, 2.4, 3.2), "#dc2626"),
		G(J(.25, .45, -.7, 1) + J(.25, .45, .7, 1), "#1c1917")
	]
}), l3 = (e, ...t) => (n) => ({
	...e(n),
	shapes: t.map((e) => ({
		d: e(n),
		fill: n.owner?.color ?? "#18181b",
		stroke: "#000000",
		width: .2
	}))
}), u3 = l3((e) => c2(e, 6.5, 7), () => "M-1.6 -2.4H1.6V1.4H-1.6ZM-0.6 1.4H0.6V2.6H1.8V3.6H-0.6Z", (e) => [
	0,
	1,
	2,
	3
].map((t) => {
	let n = (e.frame + t * 3) % 12 / 12;
	return Y(.35 + n * .7, 2.6 + n * 5, 3.1 + (t - 1.5) * n * 1.5);
}).join("")), d3 = l3((e) => c2(e, 11, 1 + 3.5 * U(e.owner?.counter ?? 8, 3, 6) * (1 - U(e.owner?.counter ?? 8, 9, 18)), 20 * U(e.owner?.counter ?? 8, 3, 6) * (1 - U(e.owner?.counter ?? 8, 9, 18))), () => J(5, 1.1)), f3 = l3((e) => u2(e, 5, 9, f2(e, 14, 18, 110, 0)), () => "M-0.4 -0.6H6.5V0.6H-0.4Z", (e) => n_(3.6, 5.5, 3, e.frame, 6.8, -.8)), p3 = l3((e) => s2(e, 0, 15), () => "M-7 0Q-7 7 0 7.2Q7 7 7 0Q5 1.4 3.4 0Q1.7 1.4 0 0Q-1.7 1.4 -3.4 0Q-5 1.4 -7 0Z", () => "M-6.6 0L0 -6L0.3 -6L-3.2 0ZM6.6 0L0 -6L-0.3 -6L3.2 0Z"), m3 = l3((e) => c2(e, -7, 7, 0, 1), () => "M-3.6 -1.6Q-3.4 2.4 0.4 2.4Q3.6 2.2 3.6 -1.6Z", () => "M-3.4 -0.8L-6.6 0.9Q-7.2 -0.4 -6 -1.1L-3.4 -1.8Z", (e) => {
	let t = H(e.frame, 10) * .6;
	return _g(-2.4 + t, -3, 1.4, 1.6) + _g(1.4 - t, -3, 1.4, 1.6);
}), h3 = l3((e) => s2(e, 0, 17), (e) => X(8, 3.6, .6, e.frame * 9), (e) => X(8, 6, .18, e.frame * -13)), g3 = l3((e) => c2(e, 3, 9, f2(e, 12, 16, 120, -20), 1), () => "M0 -0.45H8V0.45H0Z", () => "M7 -2.6H10.4V2.6H7Z"), _3 = l3((e) => e.state === 1 ? {
	turn: 0,
	y: e.y + .8
} : $(e, 16), () => "M-1.8 -1.2H1.8A1.2 1.2 0 0 1 1.8 1.2H-1.8A1.2 1.2 0 0 1 -1.8 -1.2Z"), e6 = l3(() => ({ turn: 0 }), (e) => {
	let t = -1.6 * H(ag(e.owner?.counter ?? 0, 0, 12), 24);
	return `M-5.5 1.8Q0 ${V(1.8 + 2 * t)} 5.5 1.8V2.5Q0 ${V(2.5 + 2 * t)} -5.5 2.5Z`;
}, () => [-6.6, 6.6].map((e) => Y(1.1, e, 4.4) + _g(e - .8, -.4, 1.6, 3.8) + _g(e - 1, -2.6, .8, 2.4) + _g(e + .2, -2.6, .8, 2.4)).join("")), t6 = (e) => {
	if (e.state === 11) return a_(a2(e, 80, 5), 40, 13, hy);
	let t = e.state === 5, n = e.state === 2, r = t && e.frame % 12 < 6, i = (t, r) => W(J(1.15, .65, n ? .35 + 1.8 * H(e.frame, 24, r) : t, -3.25 + (n ? .7 * Math.max(0, H(e.frame, 24, r + .25)) : 0)), e2);
	return {
		...e.state === 7 ? c2(e, 4.5, 8) : e.state === 9 ? $(e, 9) : {
			flip: e.facing < 0,
			turn: n ? 4 * H(e.frame, 24) : 0
		},
		size: t ? 1.08 + .1 * H(e.frame, 12) : 1,
		shapes: [
			i(-.7, 0),
			K("M0 3.2Q-0.5 4 0.1 4.7", "#d6d3d1", .7),
			{
				...r ? q("light", W(Y(3), "#dc2626")) : W(Y(3), "#1c1f24"),
				stroke: "#6b7280"
			},
			W(_g(-1.3, 2.6, 2.6, .8), r2),
			G(J(.5, 1, .9, .6) + J(.42, 1, 2.1, .55), n2),
			i(1.6, .5),
			q("light", G(X(5, 1.1, .45, e.frame * 25, .2, 5), e.frame % 6 < 3 ? e2 : "#f97316"))
		]
	};
}, n6 = (e) => {
	let t = e.state === 1 ? .7 * H(e.frame, 20) : e.state === 3 ? .7 * H(e.frame, 8) : 0;
	return {
		...e.state === 4 ? c2(e, 4.5, 8) : e.state === 5 ? $(e, 9) : {
			flip: e.facing < 0,
			y: e.y + .25 * Math.abs(t)
		},
		shapes: [
			K("M-0.4 2.8Q-0.7 4.2 -1.8 5", "#44403c", .35),
			W("M-0.9 4.1L-2.6 4.3L-2.2 3ZM-0.9 4.1L0.6 5L0.7 3.6Z", "#dc2626"),
			W(J(1.3, .6, -1 + t, -2.8) + J(1.3, .6, 1.5 - t, -2.8), "#fbdcc2"),
			W("M-3.1 -0.8Q-3.2 3.1 -0.2 3.1Q2.7 3.1 2.8 -0.2Q2.8 -2.7 0.8 -2.7H-1.6Q-3.1 -2.6 -3.1 -0.8Z", "#fbdcc2"),
			W(J(1.6, 1.3, 3.1, -.3), "#e8a87c"),
			K("M-0.4 1.9L0.8 1.7M1.7 1.8L2.6 1.6", "#1c1917", .6),
			K("M0.4 0.9V0.7M2 0.8V0.6", "#1c1917", .6),
			K("M-0.4 -0.5L-3.9 0.1M-0.4 -1.2L-3.8 -1.6", "#44403c", .3)
		]
	};
}, r6 = (e) => {
	let t = e.state === 3 || e.state === 4;
	return {
		flip: e.facing < 0,
		turn: t ? e.frame * 14 : 6 * H(e.frame, 60, e.id / 7),
		y: e.y + 1,
		shapes: [
			...t ? [] : [K(`M0 3.6V5.2M${V(-3.2 * H(e.frame, 6))} 5.4H${V(3.2 * H(e.frame, 6))}`, "#a1a1aa", .7)],
			W("M-3 -3.4Q-3.6 3.8 0 3.9Q3.6 3.8 3 -3.4Q0 -4.4 -3 -3.4Z", "#dc2626"),
			W(J(1.9, 2.1, .5, 1), "#fafafa"),
			G(J(.42, .6, -.2, 1.6) + J(.42, .6, 1.3, 1.6) + J(.4, .5, .55, .1), "#18181b")
		]
	};
}, i6 = (e) => ({
	flip: e.facing < 0,
	y: e.y + 6,
	opacity: .25 + .45 * ag((e.left ?? 2) / 4),
	shapes: [G("M9 0Q4 6 -14 4.6Q-6 2.4 -20 0.6Q-6 -0.6 -16 -3.6Q4 -6 9 0Z", "#60a5fa", .7), G("M7 0Q2 3.2 -9 2.2Q-2 0.6 -11 -1.4Q2 -3.2 7 0Z", "#dbeafe")]
}), a6 = {
	6: t6,
	7: n6,
	12: (e) => ({
		...e.state === 2 ? u2(e, 4.5, 8, 55) : e.state === 3 ? $(e, 16) : {
			x: e.x - 7,
			y: e.y - 6
		},
		shapes: [
			G("M1 -1H15.6L16.6 0L15.6 1H1Z", "#f472b6", .55),
			G("M1 -0.45H15.2V0.45H1Z", n2),
			W("M-2.2 -0.7H1V0.7H-2.2Z", "#71717a")
		]
	}),
	48: (e) => ({
		turn: e.dir,
		shapes: t_(2.3, 6, e.frame, hy)
	}),
	49: (e) => {
		let [t, n] = [
			["#dc2626", "#fafafa"],
			["#2563eb", "#facc15"],
			["#16a34a", "#fafafa"],
			["#facc15", "#dc2626"]
		][e.id % 4];
		return {
			...$(e, 17),
			shapes: [
				W("M0 -1.35H1.4A1.35 1.35 0 0 1 1.4 1.35H0Z", t),
				q("light", W("M0 -1.35H-1.4A1.35 1.35 0 0 0 -1.4 1.35H0Z", n)),
				G("M-1.6 0.5H1.6V0.9H-1.6Z", n2, .5)
			]
		};
	},
	50: (e) => ({
		...o2(e),
		y: e.y + 5,
		opacity: .25 + .75 * ag((e.left ?? 14) / 14),
		shapes: [W("M-1.6 -6.6Q5.4 0 -1.6 6.6Q1.4 0 -1.6 -6.6Z", "#7dd3fc"), G("M-0.2 -4.4Q3.6 0 -0.2 4.4Q1.8 0 -0.2 -4.4Z", n2)]
	}),
	51: (e) => ({
		...u2(e, 2, 5.5, f2(e, 10, 17, 150, -10)),
		shapes: [
			W(_g(-1, -.5, 9, 1), i2),
			W("M7.4 -3.9H12.4V3.9H7.4Z", "#d97706"),
			G(_g(7.4, -3.2, 1, 6.4) + _g(11.4, -3.2, 1, 6.4), "#fbbf24")
		]
	}),
	52: (e) => ({
		...$(e, 12),
		opacity: ag((e.left ?? 20) / 12),
		shapes: [W(X(5, 3.6, .5), e2), G(J(.35, .7, -.7, .5) + J(.35, .7, .7, .5), "#1c1917")]
	}),
	54: h2(9, "#ef4444"),
	55: h2(11, "#3b82f6"),
	56: i6,
	57: i6,
	58: g2("#2f55c9"),
	59: g2("#2f55c9"),
	60: _2(1.1, "#eab308"),
	61: _2(.95, "#eab308"),
	62: r4(29, "#cbd5e1", i4),
	63: r4(25, "#cbd5e1", i4),
	64: t4(!1),
	65: t4(!0),
	66: (e) => ({
		turn: e.dir,
		shapes: [
			K(r_(5, 1.4, e.frame, 1.6), e2, 1.2),
			K(r_(5, 1.4, e.frame, 1.6), n2, .4),
			G(X(4, 1.7, .4, e.frame * 21, 5), "#f97316")
		]
	}),
	67: (e) => {
		let t = 5 + 10 * Math.min(1, (e.left ?? 60) / 25);
		return {
			y: e.y - 1.5,
			shapes: [
				W(n_(9, t, 3, e.frame), hy[0]),
				G(n_(6, t * .68, 3, e.frame + 4), hy[1]),
				G(n_(3, t * .35, 2, e.frame + 8), n2, .8)
			]
		};
	},
	68: (e) => ({
		size: e.state === 0 ? .6 + .9 * ag(a2(e, 119, 60) / 119) : 1.5,
		shapes: [
			G(X(8, 5, .55, e.frame * 7), gy[0], .45),
			...m2(2.4, "#22c55e", "#dcfce7", e.frame),
			K(i_(5, 2.6, 5, e.frame), gy[1], .35)
		]
	}),
	78: (e) => ({ shapes: [
		G(Y(13 + H(e.frame, 6)), "#22c55e", .35),
		W(X(12, 11, .7, e.frame * 6), "#4ade80"),
		G(X(9, 7.5, .7, -e.frame * 9), "#dcfce7"),
		G(Y(3.6), n2)
	] }),
	69: (e) => ({ shapes: [
		G(Y(3 + .4 * H(e.frame, 6)), "#60a5fa", .5),
		K(i_(6, 1.4, 4.4, e.frame), "#93c5fd", .7),
		W(Y(1.8), "#3b82f6"),
		G(Y(1.1), n2)
	] }),
	...Object.fromEntries([
		70,
		71,
		72,
		73
	].map((e, t) => [e, ((e) => ({ shapes: [
		G(Y(2.2 - t * .35), "#60a5fa", .55 - t * .08),
		K(i_(4, .4, 3 - t * .4, e.frame + t), "#bfdbfe", .5),
		G(Y(1 - t * .15), n2, .9)
	] }))])),
	74: a4("#ef4444"),
	75: a4("#3b82f6"),
	76: n4(1),
	77: n4(.8),
	79: s4,
	80: c4,
	81: l4(60, "#facc15"),
	82: l4(40, "#facc15"),
	83: f4("#facc15"),
	84: f4("#f8fafc"),
	85: p4,
	86: h4,
	88: (e) => ({
		...$(e, 18),
		shapes: [W(X(5, 2.4, .5), e2)]
	}),
	89: u4(1.15),
	90: d4(1.15),
	91: u4(1),
	92: d4(1),
	93: (e) => e.state === 3 ? a_(a2(e, 80, 5), 26, 6, ["#38bdf8", "#e0f2fe"]) : { shapes: [G(Y(2.4 + .4 * H(e.frame, e.left != null && e.left < 20 ? 6 : 18)), "#38bdf8", .4), ...m2(1.7, "#0284c7", "#a5f3fc", e.frame)] },
	94: _4,
	95: t3,
	96: r4(38, "#38bdf8", (e) => G(Y(1.3, e), "#e0f2fe"), 1),
	97: (e) => {
		let t = e.state === 0 ? 4 : e.state === 1 ? 22 * U(e.owner?.counter ?? 25, 16, 26) || 8 : e.state === 4 ? 9 : 26;
		return {
			...c2(e, 4, 9.5, 0, 1),
			shapes: [q("color", K(`M0 0${Array.from({ length: 16 }, (n, r) => `L${V(t * (r + 1) / 16)} ${V((r + 1) / 16 * 2.6 * H(e.frame, 16, -r / 10))}`).join("")}`, "#cbd5e1", .7))]
		};
	},
	98: (e) => ({ shapes: [W(X(10, 6.5, .65, e.frame * 9), "#f472b6"), G(X(8, 4, .65, -e.frame * 9), "#fce7f3")] }),
	99: o3,
	100: (e) => {
		let t = a2(e, 28, 12) / 28, n = 1.4 + 2.6 * Math.sqrt(t);
		return {
			turn: e.dir,
			opacity: 1 - t ** 4,
			shapes: t_(n, n * 2, e.frame + e.id * 3, hy)
		};
	},
	101: (e) => ({
		...u2(e, 3, 6, f2(e, 18, 23, 140, -10)),
		shapes: [W("M-0.4 -0.4H3L9 -1.1A1.1 1.1 0 0 1 9 1.1L3 0.4H-0.4Z", "#d6a35c"), G(_g(0, -.42, 1.6, .84), "#b91c1c")]
	}),
	102: (e) => {
		let t = e.owner?.counter ?? 20, n = l2(e, 0, 1), [r, i] = n ? hg(n.far, n.turn) : p2(e, 345, 346, 347) ? [-9 + 18 * U(t, 18, 34), -4.6] : hg(10, -20 + 200 * U(t, 6, 34));
		return {
			...c2(e, 1.5, 7),
			shapes: [
				q("color", K(`M0 0L${V(r)} ${V(i)}`, "#e2e8f0", .3)),
				W(Y(1.9, r, i), "#dc2626"),
				G(X(4, 1.5, .4, e.frame * 30, r, i), "#fecaca")
			]
		};
	},
	103: s3,
	104: c3,
	105: (e) => ({
		turn: e.dir,
		shapes: t_(2, 5, e.frame, gy)
	}),
	106: (e) => ({
		...e.state === 1 ? { flip: e.facing < 0 } : $(e, e.state === 3 ? 7 : 0),
		opacity: e.left != null && e.left < 8 && e.state > 1 ? .5 : 1,
		shapes: [W("M-2.6 -1.9L-1.8 1.9L1.4 2.4L2.7 0.4L2.1 -2Z", t2), G("M-1.8 1.9L-0.4 0.3L2.7 0.4L1.4 2.4Z", "#f0f9ff")]
	}),
	107: (e) => {
		let t = a2(e, 10, 4) / 11;
		return {
			turn: e.dir,
			opacity: .9 * (1 - t ** 3),
			shapes: [
				0,
				1,
				2
			].map((n) => q(n % 2 ? "light" : "color", G(Y(1.2 + t * 1.8, (n - 1) * 2.2, (og(e.id + n) - .5) * 3), n % 2 ? n2 : t2, .75))).concat(G(X(6, 1.4, .35, e.frame * 12), n2))
		};
	},
	108: (e) => {
		let t = e.state === 1 ? 2.4 : 1.2 + 1.4 * ag(a2(e, 64, 30) / 64);
		return { shapes: [G(X(7, t * 1.9, .6, e.frame * 11), "#f97316", .6), ...m2(t, "#dc2626", "#fdba74", e.frame)] };
	},
	109: (e) => a_(a2(e, 58, 6), 34, 8, ["#dc2626", "#fdba74"]),
	110: (e) => ({
		turn: e.dir,
		shapes: [G(J(3, 1.1), "#a3e635", .5), W(X(4, 1.9, .35, e.frame * 24), "#ecfccb")]
	}),
	111: (e) => ({
		turn: e.dir,
		shapes: [
			0,
			1,
			2,
			3,
			4
		].map((t) => G(Y(.7 + .5 * og(t), (t - 2) * 1.8, 3 * (og(t + e.id) - .5)), t % 2 ? "#fef08a" : "#facc15", .85))
	}),
	112: e3,
	113: (e) => {
		let t = e.owner, n = t?.partner;
		if (!t || !n) return null;
		let r = n.x - t.x, i = n.y - t.y;
		return {
			x: t.x,
			y: t.y + 5,
			shapes: [q("color", K(`M0 0Q${V(r / 2)} ${V(i / 2 - 3)} ${V(r)} ${V(i)}`, "#fde68a", .6))]
		};
	},
	114: u3,
	115: d3,
	116: f3,
	117: p3,
	118: m3,
	119: h3,
	120: g3,
	122: _3,
	124: e6,
	210: r6
}, o6 = {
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
function s6(e, { frame: t, owner: n }) {
	let r = e.typeId ?? -1, i = a6[o6[r] ?? r];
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
var c6 = ["#f97316", "#fde047"], l6 = ["#7e22ce", "#e879f9"], u6 = "#ffffff", d6 = (e, t, n, r = 4) => U(e, t - 1, t + r - 1) * (1 - U(e, n - r, n)), f6 = (e, t, n, r) => (i) => {
	let a = d6(i.c, e, t, r);
	return a > 0 ? n(i, a) : null;
}, p6 = (e, t, n, r, i, a = 0) => Array.from({ length: e }, (e, o) => {
	let s = (r / 22 + og(o)) % 1, c = Math.floor(r / 22 + og(o));
	return G(X(4, 1.7 * Math.sin(Math.PI * s), .28, 90, (og(o * 7 + c) - .5) * t, a + (og(o * 3 + c * 5) - .5) * n + s * 2), o % 2 ? u6 : i);
}), m6 = (e, t) => ({ c: n, frame: r }) => n < e - 3 ? n < 14 ? null : {
	x: -5,
	y: 9,
	turn: 90,
	opacity: .9,
	shapes: t_(.8 + 1.8 * U(n, 14, e - 3), 5, r, t)
} : n < e + 22 ? {
	x: 9 + 6 * U(n, e - 3, e + 2),
	y: 9.5,
	behind: !0,
	opacity: 1 - U(n, e + 12, e + 22),
	shapes: t_(4.6, 17, r, t)
} : null, h6 = (e, t, n, r, i) => f6(r, 60, ({ frame: r }, a) => ({
	x: e,
	y: t,
	turn: n,
	opacity: a,
	behind: !0,
	shapes: t_(4.2, 17, r, i)
})), g6 = (e) => f6(1, 20, ({ c: t, frame: n }, r) => ({
	x: 6,
	y: 8 + 9 * U(t, 0, 9),
	turn: 75,
	opacity: r,
	shapes: t_(2.8, 9, n, e)
})), _6 = ({ c: e, frame: t }) => ({
	behind: !0,
	opacity: U(e, 0, 8),
	shapes: [W(n_(15, 13 + 7 * U(e, 0, 40), 4, t, 0, -2), c6[0]), G(n_(10, 10 + 4 * U(e, 0, 40), 3, t + 4, 0, -1), c6[1], .9)]
}), eb = ({ frame: e, rotation: t }) => {
	let [n, r] = hg(3, t - 90);
	return {
		x: n,
		y: 8 + r,
		turn: t,
		behind: !0,
		shapes: t_(6.8, 23, e, c6)
	};
}, tb = gg([
	90,
	30,
	-30,
	-90,
	-150,
	150
].map((e) => hg(7, e))), nb = ({ middle: e }) => ({
	y: e,
	shapes: [{
		d: tb,
		fill: "#8abce9",
		opacity: .35
	}, q("light", K(tb, "#8abce9", 1.8))]
}), rb = f6(5, 20, ({ c: e }, t) => ({
	x: 16,
	y: 5,
	opacity: t,
	shapes: [q("color", G("M-13 0L4 -1.6L9 0L4 1.6Z", "#bae6fd", .8)), G(X(4, 3 + 5 * U(e, 2, 7), .2, 45), u6)]
})), ib = f6(3, 24, ({ c: e, frame: t }, n) => ({
	x: 14,
	y: 8,
	opacity: n,
	shapes: [W(X(10, 4 + 5 * U(e, 2, 8), .65, t * 5), c6[0]), G(X(8, 2.5 + 3.5 * U(e, 2, 8), .65, -t * 7), c6[1])]
})), ab = (e, t, n = 0, r = 0) => [W(X(11, e, .84, t * 7, n, r), l6[0]), ...[
	0,
	1,
	2
].map((i) => q("light", K(gg(Array.from({ length: 7 }, (a, o) => {
	let [s, c] = hg(e * (.12 + o * .1), -t * 15 + i * 120 + o * 24);
	return [n + s, r + c];
}), !1), l6[1], e * .13)))], ob = (e, t, n, r, i = 11) => f6(e, e + i, ({ c: a }) => {
	let o = U(a, e + 3, e + i);
	return {
		x: t + 1.5 * o,
		y: n,
		shapes: ab(r * (1 - .75 * o) * (.7 + .3 * U(a, e - 1, e + 1)), a)
	};
}), sb = f6(18, 30, ({ c: e, frame: t }) => {
	let n = U(e, 22, 30);
	return {
		x: 19.5 + 2 * n,
		y: 8,
		behind: !0,
		shapes: [...t_(5.4 * (1 - .6 * n), 10, t, l6), ...ab(4.4 * (1 - .7 * n), e)]
	};
}), cb = f6(6, 36, ({ c: e, frame: t }, n) => {
	let r = (t) => Array.from({ length: 12 }, (n, r) => {
		let [i, a] = hg(1.2 + r * .85, e * 17 + t * 120 - r * 21);
		return [i, a * .42];
	});
	return {
		y: 20.5,
		opacity: n,
		shapes: [
			q("color", G(J(11, 4.8), l6[0], .4)),
			...[
				0,
				1,
				2
			].flatMap((e) => [
				q("dark", K(gg(r(e), !1), l6[0], 2.1)),
				K(gg(r(e), !1), l6[0], 1.6),
				q("light", K(gg(r(e).slice(0, 8), !1), l6[1], .5))
			]),
			W(J(1.9, 1.3), u6),
			...p6(6, 22, 9, t, l6[1])
		]
	};
}), lb = (e, t) => e <= 59 ? t : e >= 61 ? -t : 0, ub = (e, t, n, r, i = 0) => f6(e, e + 9, ({ action: a, c: o, frame: s }) => {
	let c = U(o, e + 2, e + 9), l = r * (1 - .7 * c) * (.7 + .3 * U(o, e - 1, e + 1));
	return {
		x: t + 1.5 * c,
		y: n + lb(a, i),
		shapes: [W(X(10, l, .62, s * 5), c6[0]), q("light", G(X(8, l * .6, .62, -s * 7), c6[1]))]
	};
}), db = (e, t) => {
	let n = e.map(([e, n, r]) => ub(e, n, r, t));
	return (t) => {
		for (let r = n.length - 1; r >= 0; r--) if (t.c >= e[r][0]) return n[r](t);
		return null;
	};
}, fb = (e, t, n, r, i, a = 0) => f6(e, t, ({ action: e, frame: t }, o) => ({
	x: n,
	y: r + lb(e, a),
	opacity: o,
	shapes: [-1.6, 1.6].flatMap((e, n) => {
		let r = r_(i, 2.6, t + n * 8).replace(/[ML]([-\d.]+) ([-\d.]+)/g, (t, n, r) => `${t[0]}${n} ${V(+r + e)}`);
		return [K(r, "#facc15", 1.3), K(r, u6, .45)];
	})
})), pb = (e, t, n, r, i, a) => f6(e, t, ({ c: e }, t) => ({
	x: n,
	y: r,
	opacity: t,
	shapes: [G(J(i / 2, a / 2), "#c4b5fd", .28), ...[
		0,
		1,
		2,
		3,
		4
	].map((t) => {
		let n = Math.floor(e / 4) * 5 + t;
		return q(t % 2 ? "light" : "color", G(X(4, 2.6 - e % 4 * .35, .25, t % 2 * 45, (og(n) - .5) * i * .85, (og(n + 60) - .5) * a * .85), t % 2 ? u6 : "#a78bfa"));
	})]
}), 2), mb = (e, t, n, r) => f6(e, t, ({ frame: e, middle: t }, i) => ({
	y: r ?? t,
	opacity: i,
	shapes: [
		G(Y(n * .75), "#60a5fa", .25),
		K(i_(8, n * .4, n, e), "#93c5fd", 1),
		K(i_(8, n * .4, n * .9, e), u6, .4)
	]
})), hb = f6(3, 14, ({ c: e, middle: t }, n) => ({
	x: 8,
	y: t - 1,
	turn: 30 - 60 * U(e, 4, 9),
	opacity: n,
	shapes: [W("M-4 -9Q9 -4 2 10Q4 0 -4 -9Z", l6[0]), q("light", G("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", l6[1]))]
})), gb = f6(1, 20, ({ c: e, frame: t, middle: n }, r) => ({
	y: n,
	opacity: r,
	shapes: [
		G(Y(8 + 6 * U(e, 0, 5)), "#facc15", .3),
		K(i_(8, 4, 15, t), "#facc15", 1.1),
		K(i_(8, 4, 14, t), u6, .4)
	]
})), _b = ({ frame: e, middle: t }) => ({
	y: t,
	behind: !0,
	shapes: [q("color", G(Y(7), "#fde047", .35)), K(i_(6, 5, 10, e), "#facc15", .6)]
}), e8 = ({ c: e, frame: t, middle: n }) => {
	let r = U(e, 4, 40);
	return r ? {
		y: n,
		opacity: .9,
		shapes: [
			G(J(9 * r, 12 * r), "#c4b5fd", .35 * r),
			K(J(13 - 6 * r, 15 - 5 * r), "#a78bfa", .7, r),
			...p6(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, t8 = ({ c: e, frame: t, middle: n }) => {
	let r = U(e, 0, 24);
	return r < 1 ? {
		y: n,
		opacity: 1 - r,
		shapes: [
			G(J(9, 12), "#c4b5fd", .4),
			K(J(8 + 8 * r, 11 + 8 * r), "#a78bfa", .7),
			...p6(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, n8 = (e, t) => f6(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [G(J(8, 11), "#4ade80", .25), ...p6(7, 16, 20, e, "#86efac")]
})), r8 = f6(4, 42, ({ c: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [
		G("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#38bdf8", .35),
		K("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#e0f2fe", .7),
		K([
			0,
			1,
			2,
			3,
			4,
			5
		].map((t) => ((e) => `M0 13L${V(e)} 5V-5L0 -13`)(((t) => 10 * Math.cos((e / 24 + t / 6) * Math.PI))(t))).join(""), "#7dd3fc", .4, .8)
	]
})), i8 = (e, t) => [e, q("light", {
	...e,
	...t
})], a8 = ({ c: e, frame: t, middle: n }) => e < 44 ? {
	y: n,
	opacity: 1 - U(e, 34, 44),
	shapes: [
		G(Y(8.5), "#60a5fa", .35),
		K(i_(8, 4, 12, t), "#93c5fd", .9),
		K(i_(8, 4, 11, t), u6, .35)
	]
} : null, o8 = ({ frame: e, middle: t }) => ({
	y: t,
	shapes: [G(Y(9), "#3b82f6", .25), ...[
		0,
		1,
		2
	].map((t) => {
		let n = 1 - (e + t * 8) % 24 / 24;
		return i8(K(Y(2 + 8 * n), t % 2 ? "#22c55e" : "#60a5fa", .6, .9 - .6 * n), { width: .25 });
	}).flat()]
}), s8 = f6(3, 40, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [K(i_(7, 6, 12, e), "#facc15", .8), K(J(11, 3 + H(e, 6)), "#fde68a", .5, .7)]
})), c8 = f6(11, 38, ({ c: e, frame: t, middle: n }, r) => ({
	x: 11,
	y: n,
	opacity: r,
	shapes: [G(Y(6 + .6 * H(t, 8)), "#a855f7", .35), ...[
		0,
		1,
		2
	].map((t) => K(gg(Array.from({ length: 9 }, (n, r) => hg(1 + r * .7, e * 16 + t * 120 + r * 26)), !1), t ? "#d8b4fe" : u6, .6))]
})), l8 = (e, t) => f6(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [G(J(7, 11), "#7e22ce", .3), ...p6(6, 16, 20, e, "#c084fc")]
})), u8 = (e, t) => [
	0,
	1,
	2
].map((n) => {
	let r = (t / 66 + n / 3) % 1;
	return i8(q("color", K(((e, t, n) => `M${V(e)} ${V(t + n)}h${V(n)}L${V(e)} ${V(t)}h${V(n)}`)(3 + r * 5 + .6 * H(t, 40, n / 3), e + r * 9, 1 + 1.6 * r), u6, .55, Math.sin(Math.PI * r))), { width: .25 });
}).flat(), d8 = ({ c: e, frame: t, middle: n }) => e < 10 ? {
	y: n,
	behind: !0,
	opacity: 1 - U(e, 5, 10),
	shapes: [W(X(10, 6 + 5 * U(e, 0, 4), .55, 0), "#f472b6"), G(X(8, 4 + 3 * U(e, 0, 4), .55, 20), u6)]
} : { shapes: u8(9, t) }, f8 = ({ frame: e }) => ({ shapes: [
	0,
	1,
	2,
	3
].map((t) => {
	let n = (e / 56 + t / 4) % 1, [r, i] = hg(6 + 9 * n, 25 + t * 45);
	return i8(q("color", G(((e, t) => Y(.9, e, t) + _g(e + .5, t, .4, 3.4) + `M${V(e + .5)} ${V(t + 3.4)}l1.8 -0.8v-0.9l-1.8 0.8Z`)(r, i + 6), [
		"#f9a8d4",
		"#93c5fd",
		"#fde047",
		"#86efac"
	][t], Math.sin(Math.PI * n))), { d: Y(.55, r, i + 6) });
}).flat() }), p8 = f6(6, 62, ({ c: e, middle: t }, n) => ({
	y: t - 1,
	opacity: .9 * n,
	shapes: [0, 1].map((t) => {
		let n = e * 24 + t * 180, r = (e, t = 1) => {
			let [r, i] = hg(14 * t, n - e);
			return [r, i * .26];
		};
		return q(t ? "color" : "light", G(gg([...[
			0,
			25,
			50,
			75,
			100
		].map((e) => r(e)), ...[
			75,
			50,
			25
		].map((e) => r(e, .55 + e / 260))]), t ? "#bae6fd" : u6, .75));
	})
})), m8 = (e) => ({ c: t, middle: n }) => {
	let r = d6(t, 1, 18, 5);
	return r > 0 ? {
		x: 7,
		y: n + (e ? 6 : -4),
		turn: e ? 25 : -25,
		opacity: r,
		shapes: [W("M-4 -10Q9 -4 2 11Q4 0 -4 -10Z", "#7dd3fc"), G("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", u6)]
	} : null;
}, h8 = ({ action: e, before: t, frame: n, c: r }) => [348, 354].includes(e) || t !== void 0 && [348, 354].includes(t) ? {
	x: -4,
	y: 5,
	behind: !0,
	shapes: t_(5, 20, n, c6)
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
		return G(Y(1.4 + 1.6 * t, -8 * t, (og(e) - .5) * 4), "#e7e5e4", .6 * (1 - t));
	})
}, g8 = f6(3, 26, ({ c: e }, t) => ({
	x: 5,
	opacity: t,
	shapes: [
		0,
		1,
		2
	].map((t) => {
		let n = (e + t * 5) % 15 / 15;
		return W(J(.35 + 1.1 * Math.abs(H(e, 12, t / 3)), 1.5, t * 1.6 - 1, 15 + 7 * n - 5 * n * n), "#facc15");
	})
})), _8 = ({ frame: e }) => ({
	behind: !0,
	opacity: .6,
	shapes: p6(4, 11, 3, e, "#f9a8d4", -1)
}), ex = [W(_g(-1.2, -.35, 10, .7), "#cbd5e1"), W("M8.2 -0.7H10L11 2.8Q9 3.6 8.2 1.6Z", "#57534e")], tx = [
	W(_g(-1.2, -.45, 4.6, .9), "#a16207"),
	W(Y(3.3, 6.2), "#57534e"),
	K(Y(2.4, 6.2), "#141414", .35),
	q("light", K("M4.8 1Q5.6 1.9 6.8 1.8", "#d6d3d1", .5))
], nx = [
	W(_g(-1.2, -.45, 4.6, .9), "#a16207"),
	K("M4.6 -1.9V1.9M6 -2.5V2.5M7.4 -2.5V2.5M8.8 -1.9V1.9M3.4 0H10M4 -1.3H9.4M4 1.3H9.4", "#f5f5f4", .3),
	K(J(3.4, 2.7, 6.7), "#141414", 1.4),
	K(J(3.4, 2.7, 6.7), "#dc2626", .8)
], rx = (e) => f6(1, 46, ({ hand: t }, n) => t && {
	...t,
	opacity: n,
	shapes: e
}), ix = [
	"ct cb",
	"lt rt rm lm lb rb",
	"lt rt rb lb|lm rm",
	"lt lm rm|rt rb",
	"rt lt lm rm rb lb",
	"rt lt lb rb rm lm",
	"lt rt rb",
	"lm lt rt rb lb lm rm",
	"rm lm lt rt rb lb"
].map((e) => e.split("|").map((e) => gg(e.split(" ").map(([e, t]) => [{
	l: -1.5,
	c: 0,
	r: 1.5
}[e], {
	b: 2.3,
	m: 4.9,
	t: 7.5
}[t]]), !1)).join("")), ax = Array.from({ length: 18 }, (e, t) => 355 + t), ox = f6(16, 49, ({ action: e, hand: t, color: n }, r) => t && {
	x: t.x,
	y: t.y,
	flip: !1,
	behind: !0,
	opacity: r,
	shapes: [{
		d: _g(-.4, -1, .8, 2.2) + _g(-3.1, 1, 6.2, 7.8),
		fill: n,
		stroke: "#000000",
		width: .2
	}, K(ix[(e - ax[0]) % 9], u6, 1.05)]
}, 2), sx = (e) => ({ c: t }) => ({
	y: e,
	turn: 5 * H(t, 16),
	shapes: m4(e)
}), cx = ({ frame: e }) => ({
	y: 7,
	turn: -e * 13,
	shapes: m4(7)
}), lx = ({ middle: e }) => ({
	y: e,
	shapes: [W("M-7 -6L-8 1L-5 6L1 7.5L6 5.5L8 0L7 -6Z", "#78716c"), q("light", G("M-5 1L-4 5L0.5 6.3L3 4L-1 2Z", "#a8a29e"))]
}), ux = ({ middle: e }) => ({
	y: e,
	shapes: [{
		...W("M-7 -9L-8 6L-3 10.5L5 9.5L8.5 3L7 -9Z", "#bae6fd"),
		opacity: .6
	}, G("M-5 4L-2 8L0 7.4L-4 0Z", u6, .7)]
}), dx = ({ frame: e, middle: t }) => ({
	y: t * 2,
	shapes: [
		0,
		1,
		2
	].map((t) => {
		let [n, r] = hg(5.5, e * 6 + t * 120);
		return i8(W(X(5, 1.3, .5, 90, n, r * .28), "#facc15"), {
			d: X(5, .8, .5, 90, n, r * .28),
			stroke: void 0
		});
	}).flat()
}), fx = [
	[[353, 354], _6],
	[[355, 356], eb],
	[[
		360,
		361,
		362,
		364,
		365,
		366,
		367,
		369
	], nb]
], px = (e, t, n) => [
	[[369, 371], ((e) => f6(3, 30, ({ c: t, frame: n, middle: r }, i) => ({
		y: r,
		opacity: i,
		shapes: [
			G(Y(9 + 1.5 * H(t, 12)), e, .25),
			K(Y(9 + 1.5 * H(t, 12)), e, .7, .8),
			G(X(4, 5, .18, t * 3, 4, 7), u6),
			K(i_(4, 9, 11.5, n), u6, .4)
		]
	})))(e)],
	[[370, 372], ((e) => f6(1, 16, ({ c: t }, n) => ({
		x: 9,
		y: 9,
		opacity: n,
		turn: -20,
		shapes: [W(X(8, 4 + 6 * U(t, 0, 6), .35, 0), e), G(X(8, 2 + 4 * U(t, 0, 6), .35, 22), u6)]
	})))(e)],
	[[342, 346], ((e) => ({ c: t, frame: n, middle: r }) => ({
		y: r,
		opacity: .8,
		shapes: p6(4, 14, 12, t + n * .5, e)
	}))(n)],
	[[
		343,
		344,
		347,
		348
	], t]
], mx = [
	58,
	59,
	60,
	61,
	62
], hx = [[[362, 366], gb], [[354, 357], _b]], gx = [[[347, 348], g8]], _x = [[[356, 357], p8]], e5 = {
	"Captain Falcon": [
		[[347, 348], m6(53, c6)],
		[[350, 352], g6(c6)],
		[[357], h6(9, 5, 0, 13, c6)],
		[[359], h6(6, 0, -42, 13, c6)]
	],
	Ganondorf: [
		[[56], ({ c: e }) => {
			let t = e >= 81 ? a_(e - 81, 24, 9, c6) : null;
			return t && {
				...t,
				x: 18,
				y: 3
			};
		}],
		[[347, 348], m6(71, l6)],
		[[350, 352], g6(l6)],
		[[357], h6(9, 5, 0, 13, l6)],
		[[359], h6(6, 0, -42, 13, l6)]
	],
	Fox: fx,
	Falco: fx,
	Marth: px("#93c5fd", rb, "#93c5fd"),
	Roy: px("#fb923c", ib, "#fb923c"),
	Pikachu: [
		[mx, fb(15, 25, 7, 4.5, 18)],
		[[64], mb(4, 27, 11, 5)],
		...hx
	],
	Pichu: [[mx, fb(15, 36, 6, 5, 20)], ...hx],
	Zelda: [
		[mx, pb(15, 28, 11, 8, 15, 9)],
		[[44], pb(10, 19, 12, 10, 10, 8)],
		[[63], pb(4, 37, 0, 15, 15, 9)],
		[[66], pb(7, 14, 11, 6, 7, 6)],
		[[67], pb(4, 11, -11, 5.5, 7, 6)],
		[[68], ub(14, 2, 18, 6.5)],
		[[341, 342], r8],
		[[349, 352], n8(10, 36)],
		[[351, 354], n8(1, 18)],
		[[355, 357], e8],
		[[356, 358], t8]
	],
	Sheik: [[[361, 363], e8], [[362, 364], t8]],
	Ness: [
		[[50], ((e) => (t) => {
			for (let [n, r, i] of [...e].reverse()) if (t.c >= n) return pb(n - 1, n + 7, r, i, 9, 9)(t);
			return null;
		})([
			[
				8,
				9,
				5
			],
			[
				15,
				17,
				5
			],
			[
				22,
				23.5,
				5
			]
		])],
		[[66], pb(7, 24, 10, 5, 12, 10)],
		[[67], pb(9, 16, -9, 2.5, 7, 6)],
		[[361, 365], a8],
		[[
			368,
			369,
			373,
			374
		], o8]
	],
	Samus: [
		[[57], ub(6, 18, 2.5, 6)],
		[[63], db([
			[
				12,
				14,
				23
			],
			[
				16,
				7,
				27
			],
			[
				20,
				0,
				28
			],
			[
				24,
				-8,
				27
			],
			[
				28,
				-14,
				24
			]
		], 6)],
		[[66], db([
			[
				5,
				12,
				18
			],
			[
				12,
				14,
				14
			],
			[
				19,
				14,
				10
			],
			[
				26,
				11,
				5
			],
			[
				31,
				6,
				-1
			]
		], 5.5)],
		[[353, 354], s8]
	],
	Mewtwo: [
		[[44], ob(8, 12.5, 11, 4.2, 8)],
		[[48], ((e, t, n, r) => ({ c: i }) => {
			let a = Math.floor((i + 1) / e), o = (i + 1) % e / e;
			return a ? {
				x: t + 3 * (og(a) - .5),
				y: n + 4 * (og(a + 40) - .5),
				shapes: ab(r * (1 - .6 * o), i)
			} : null;
		})(7, 12, 10, 4.4)],
		[[50], ({ c: e, frame: t }) => {
			let n = d6(e, 7, 31);
			return n > 0 ? {
				x: 14,
				y: 9,
				opacity: n,
				shapes: t_(3.8, 11, t, l6)
			} : null;
		}],
		[mx, sb],
		[[63], cb],
		[[64], ob(20, 13.5, 5.5, 7)],
		[[65], mb(3, 40, 11)],
		[[66], hb],
		[[351, 352], c8],
		[[353, 356], l8(1, 12)],
		[[355, 358], l8(1, 14)]
	],
	Jigglypuff: [[[
		369,
		370,
		371,
		372
	], d8], [[
		365,
		366,
		367,
		368
	], f8]],
	Mario: [[mx, ub(12, 14.5, 7.6, 5, 4)], ...gx],
	"Dr. Mario": [[mx, fb(11, 20, 8, 7.4, 9, 2.6)], ...gx],
	Luigi: [[[
		347,
		348,
		351,
		353,
		354
	], h8]],
	Link: _x,
	"Young Link": _x,
	Kirby: [
		[[50], f6(9, 40, ({ frame: e, middle: t }, n) => ({
			x: 3,
			y: t,
			opacity: n,
			behind: !0,
			shapes: t_(7, 21, e, c6)
		}))],
		[[386, 390], m8(!0)],
		[[387, 391], m8(!1)],
		[[394, 397], lx]
	],
	Yoshi: [[[
		341,
		342,
		344
	], sx(8.5)], [[
		357,
		358,
		361,
		362
	], cx]],
	Peach: [
		[[66], pb(15, 22, 9, 8, 9, 10)],
		[[349], rx(ex)],
		[[350], rx(tx)],
		[[351], rx(nx)],
		[[
			341,
			344,
			345,
			346,
			347,
			348
		], _8]
	],
	"Mr. Game & Watch": [[ax, ox]]
}, t5 = [
	[[277, 332], sx(7)],
	[[325], ux],
	[[297, 298], ({ frame: e, middle: t }) => ({ shapes: u8(t * 1.5, e) })],
	[[211], dx]
], n5 = (e) => new Map(e.flatMap(([e, t]) => e.map((e) => [e, t]))), r5 = n5(t5), i5 = Object.fromEntries(Object.entries(e5).map(([e, t]) => [e, n5(t)]));
function a5(e, { facing: t, middle: n, rotation: r, before: i, hands: a, color: o = sg }) {
	let s = i5[_v[e.internalCharacterId]]?.get(e.actionStateId) ?? r5.get(e.actionStateId), [c, , l] = a ?? [], u = c ? {
		x: (c.x - e.xPosition) * t,
		y: c.y - e.yPosition,
		turn: l ? Math.atan2(l.y - c.y, (l.x - c.x) * t) * 180 / Math.PI : 0
	} : null, d = s?.({
		action: e.actionStateId,
		before: i,
		c: Math.max(0, e.actionStateFrameCounter),
		frame: e.frameNumber,
		rotation: r,
		middle: n,
		hand: u,
		color: o
	});
	if (!d) return null;
	let { x: f = 0, y: p = 0, flip: m = t < 0, turn: h = 0, size: g = 1, opacity: _ = 1, behind: v = !1, shapes: y } = d;
	return {
		x: e.xPosition + f * t,
		y: e.yPosition + p,
		flip: m,
		turn: h,
		size: g,
		opacity: ag(_),
		behind: v,
		shapes: y
	};
}
function o5(e) {
	return [[e.followers, 10], [e.players, 0]].flatMap(([e, t]) => Object.entries(e ?? {}).flatMap(([e, n]) => n?.post ? [{
		key: Number(e) + t,
		playerIndex: Number(e),
		post: n.post,
		pre: n.pre ?? void 0
	}] : []));
}
function s5(e, t, n) {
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
var c5 = _v.indexOf("Zelda"), l5 = _v.indexOf("Sheik"), u5 = gv.indexOf("Zelda"), d5 = gv.indexOf("Sheik");
function f5(e, t) {
	return e === c5 ? u5 : e === l5 ? d5 : t;
}
function p5(e, t, n = {}) {
	let r = my[e.internalCharacterId];
	if (!r) return null;
	let { start: i, before: a } = a7(e, n), o = ey[e.actionStateId], s = (o === void 0 ? void 0 : r.animationMap.get(o)) ?? r.specialsMap.get(e.actionStateId) ?? o ?? "", c = m5(e, o) ? "" : t[s] ? s : function(e, t, n) {
		return [
			e?.startsWith("Thrown") && n !== void 0 ? `T${_5[_v[n]]}${e.replace("Thrown", "Throw")}` : "",
			e === "CaptureCaptain" ? "TCaptainSpecialHi" : "",
			e === "DamageBind" ? "FuraFura" : "",
			e === "DownReflect" ? "DownBoundU" : "",
			e === "FlyReflectCeil" ? "WallDamage" : ""
		].find((e) => t[e]) ?? (e && /^(Thrown|Capture|Shouldered|DamageIce|Bury|DownReflect|FlyReflect)/.test(e) ? h5 : "Fall");
	}(o, t, n.thrownBy), l = t[c], u = (c === h5 && s !== h5 ? g5 : Math.floor(Math.max(0, e.actionStateFrameCounter))) % (l?.length ?? 1), d = l?.[u], f = d !== void 0 && d.startsWith("frame") ? l?.[Number(d.slice(5))] : d, p = c === "DamageFlyRoll" ? function(e, t) {
		if (!t) return 0;
		let n = e.xPosition - t.xPosition, r = e.yPosition - t.yPosition;
		return Math.atan2(r, n) * 180 / Math.PI - 90;
	}(e, n.since?.previous ?? n.getStateOnFrame?.(e.playerIndex, e.frameNumber - 1)) : s7(e) ? function(e) {
		let t = e.joystickX ?? 0, n = e.joystickY ?? 0;
		return (t === 0 && n === 0 ? Math.PI / 2 : Math.atan2(n, t)) * 180 / Math.PI - (e.facingDirection === -1 ? 180 : 0);
	}(i) : 0, m = c.includes("Jump") || ["SpecialHi", "SpecialAirHi"].includes(c) ? e.facingDirection : i.facingDirection, h = c7(e.playerIndex, n), g = function(e, t, n, r, i) {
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
	}(n.hands?.[c], u, e, m, p);
	return {
		playerState: e,
		path: f,
		innerColor: h,
		shield: function(e, t, n, r, i) {
			if (!n7.includes(r)) return null;
			let a = r === "GuardDamage" ? t.trigger ?? e.trigger ?? 0 : e.trigger ?? 0, o = 1 - .5 * ((a === 0 ? 1 : a) - .3) / .7, s = e.shieldSize * o / 60 * .85 + .15;
			return {
				cx: e.xPosition + n.shieldOffset[0] * e.facingDirection,
				cy: e.yPosition + n.shieldOffset[1],
				r: n.shieldSize * s,
				color: i
			};
		}(e, i, r, c, h),
		effect: a5(e, {
			facing: m,
			middle: r.shieldOffset[1] * r.scale,
			rotation: s7(e) ? p * m : 0,
			before: a,
			hands: g,
			color: h
		}),
		outerColor: i.lCancelStatus === 2 ? "red" : e.hurtboxCollisionState === 0 ? "black" : "blue",
		transforms: [
			`translate(${e.xPosition} ${e.yPosition})`,
			`rotate(${p} 0 8)`,
			`scale(${r.scale} ${r.scale})`,
			`scale(${m} 1)`,
			"scale(.1 -.1) translate(-500 -500)"
		],
		animationName: c,
		characterData: r,
		facing: m,
		hands: g,
		invulnerable: e.hurtboxCollisionState !== 0
	};
}
var m5 = (e, t = "") => e.actionStateId <= 10 || [
	"YoshiEgg",
	"KirbyYoshiEgg",
	"CaptureWaitKirby",
	"ThrownKirby",
	"ThrownKirbyStar",
	"ThrownCopyStar"
].includes(t) || e.internalCharacterId === l5 && [356, 359].includes(e.actionStateId) || e.internalCharacterId === c5 && [350, 353].includes(e.actionStateId) || _v[e.internalCharacterId] === "Yoshi" && [
	341,
	342,
	344,
	357,
	358,
	361,
	362
].includes(e.actionStateId), h5 = "DamageFlyHi", g5 = 15, _5 = {
	"Captain Falcon": "Captain",
	Fox: "Fox",
	Falco: "Falco",
	Sheik: "Seak",
	Marth: "Mars",
	Peach: "Peach"
};
function e7(e, { actionStateId: t }) {
	return t != null && t >= 239 && t <= 242 ? o5(e).find((e) => e.post.actionStateId === t - 20)?.post.internalCharacterId ?? void 0 : void 0;
}
function t7(e, t, n = "#18181b", r, i) {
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
var n7 = [
	"GuardOn",
	"Guard",
	"GuardReflect",
	"GuardDamage"
], r7 = (e, t) => e.actionStateId === t.actionStateId && (t.actionStateId <= 10 || e.actionStateFrameCounter <= t.actionStateFrameCounter);
function i7(e, { internalCharacterId: t, actionStateId: n, actionStateFrameCounter: r, frameNumber: i }) {
	if (e && e.frame >= i && e.frame - i < 15) return e;
	let a = /^(?:Sk)?Special(?:Air)?N(Start|Loop|Can|End)/.exec(my[t]?.specialsMap.get(n) ?? "")?.[1] ?? "", o = e && e.frame < i ? e : {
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
function a7(e, t) {
	let n = t.since?.start ?? function(e, t) {
		if (!t.getStateOnFrame) return;
		let n = e;
		for (;;) {
			let r = t.getStateOnFrame(e.playerIndex, n.frameNumber - 1);
			if (!r || !r7(r, n)) return n;
			n = r;
		}
	}(e, t) ?? e;
	return {
		start: n,
		before: t.since?.before ?? t.getStateOnFrame?.(e.playerIndex, n.frameNumber - 1)?.actionStateId
	};
}
var o7 = (e) => ["Fox", "Falco"].includes(_v[e.internalCharacterId]);
function s7(e) {
	return o7(e) && [355, 356].includes(e.actionStateId);
}
function c7(e, t) {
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
var l7 = (e, t) => e == null || e < 0 ? sg : c7(e, {
	isTeams: t?.isTeams ?? !1,
	teamId: t?.players?.find((t) => t?.playerIndex === e)?.teamId ?? void 0
}), 
// src/lib/components/viewer/GameStateRender.svelte
u7 = /* @__PURE__ */ r("<g class=\"viewer-stage edge svelte-1bcaflu\"><!></g>"), d7 = /* @__PURE__ */ r("<!><g class=\"viewer-stage svelte-1bcaflu\"><!></g>", 1), f7 = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><ellipse cx=\"0\" cy=\"-1.5\" rx=\"13\" ry=\"3.2\" opacity=\"0.35\" class=\"svelte-1bcaflu\"></ellipse><rect x=\"-11\" y=\"-2.6\" width=\"22\" height=\"2.6\" rx=\"1.3\" fill=\"#ffffff\" opacity=\"0.9\" class=\"svelte-1bcaflu\"></rect><rect x=\"-11\" y=\"-2.6\" width=\"22\" height=\"1\" rx=\"0.5\" opacity=\"0.8\" class=\"svelte-1bcaflu\"></rect></g>"), p7 = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><g class=\"star-spin svelte-1bcaflu\"><path stroke-width=\"2\" class=\"svelte-1bcaflu\"></path></g></g>"), m7 = /* @__PURE__ */ r("<path stroke-width=\"2\"></path>"), h7 = /* @__PURE__ */ r("<circle opacity=\"0.6\" class=\"svelte-1bcaflu\"></circle>"), g7 = /* @__PURE__ */ r("<!><!><!><!><!>", 1), _7 = /* @__PURE__ */ r("<g class=\"magnifier svelte-1bcaflu\"><clipPath class=\"svelte-1bcaflu\"><circle class=\"svelte-1bcaflu\"></circle></clipPath><circle fill=\"#0b1220\" opacity=\"0.55\" class=\"svelte-1bcaflu\"></circle><g class=\"svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"><path stroke-width=\"2\" class=\"svelte-1bcaflu\"></path></g></g><circle fill=\"none\" stroke=\"#ffffff\" class=\"svelte-1bcaflu\"></circle><g class=\"svelte-1bcaflu\"><path fill=\"#ffffff\" class=\"svelte-1bcaflu\"></path></g></g>"), e9 = /* @__PURE__ */ r("<svg class=\"w-full h-full svelte-1bcaflu\" stroke=\"none\" stroke-width=\"1\"><g class=\"-scale-y-100 svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"></g><!><!><!><!></g></g></svg>"), t9 = {
	hash: "svelte-1bcaflu",
	code: "\n	/* Invulnerable / intangible (e.g. respawn platform) — vague opacity blink. */.char-invuln.svelte-1bcaflu { animation: svelte-1bcaflu-invuln-blink 0.5s ease-in-out infinite;}\n	@keyframes svelte-1bcaflu-invuln-blink {\n		0%, 100% { opacity: 1; }\n		50% { opacity: 0.45; }\n	}\n\n	/* A star-KO'd player spins around the middle of what is drawn (its bounding box), whatever the character. */.star-spin.svelte-1bcaflu {transform-box:fill-box;transform-origin:center;}\n\n	/* Stage rendered as thin outlines so the character renders read clearly. The radar shows the whole stage in a\n	   small box: it asks for wider, solid lines (--stage-width, --stage-solid). An element has its own color (--stage-color). */.viewer-stage.svelte-1bcaflu polyline {fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 1.5);opacity:var(--stage-solid, 0.55);}.edge.svelte-1bcaflu polyline {stroke:#2a0714;stroke-width:calc(var(--stage-width, 1.5) + 0.8);}.viewer-stage.svelte-1bcaflu rect {fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 0.5);opacity:var(--stage-solid, 0.2);}\n	/* The off-stage zone, inside the blast zones. */.viewer-stage.svelte-1bcaflu rect:last-child {opacity:calc(var(--stage-solid, 0.4) / 2);}"
}, 
// src/lib/components/viewer/LiveHud.svelte
n9 = /* @__PURE__ */ n("<div class=\"hud-score svelte-14r75ge\"> </div>"), r9 = /* @__PURE__ */ n("<div class=\"hud-countdown svelte-14r75ge\"> </div>"), i9 = /* @__PURE__ */ n("<img alt=\"\"/>"), a9 = /* @__PURE__ */ n("<span></span>"), o9 = /* @__PURE__ */ n("<span class=\"hud-percent svelte-14r75ge\"> <span class=\"hud-pct-sign svelte-14r75ge\">%</span></span>"), s9 = /* @__PURE__ */ n("<span class=\"hud-name svelte-14r75ge\"> </span>"), c9 = /* @__PURE__ */ n("<span class=\"hud-rank svelte-14r75ge\"><img alt=\"\" class=\"svelte-14r75ge\"/> </span>"), l9 = /* @__PURE__ */ n("<div class=\"hud-player svelte-14r75ge\"><span class=\"hud-stocks svelte-14r75ge\"></span> <!> <!> <!></div>"), u9 = /* @__PURE__ */ n("<div class=\"live-hud-container svelte-14r75ge\"><div class=\"hud-top svelte-14r75ge\"><div class=\"hud-timer svelte-14r75ge\"> </div> <!></div> <!> <div class=\"hud-bottom svelte-14r75ge\"></div></div>"), d9 = {
	hash: "svelte-14r75ge",
	code: "\n	/* As large as the live window it's placed in, and not the viewport. */.live-hud-container.svelte-14r75ge {position:absolute;inset:0;pointer-events:none;\n		/* An overlay element's text outline (-webkit-text-stroke) is inherited — on fonts whose glyphs overlap\n		   inside (6, 9 …) it draws lines through the numbers. The HUD has its own shadows instead. */-webkit-text-stroke:0;\n		/* The look of Froggi's HUD overlays, close to the game's own: white numbers with a black edge and a hard shadow. */--edge: 0.05em 0 #000, -0.05em 0 #000, 0 0.05em #000, 0 -0.05em #000, 0.035em 0.035em #000, -0.035em 0.035em #000,\n			0.035em -0.035em #000, -0.035em -0.035em #000, 0.1em 0.09em #000;font-family:'Roboto Bold Italic', system-ui, sans-serif;font-weight:800;font-synthesis:none;color:#fff;line-height:1;text-shadow:var(--edge);}.hud-top.svelte-14r75ge {position:absolute;top:calc(2 * var(--u));left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:calc(0.8 * var(--u));}\n	/* Players stay within a 73:60 (the game's) width in the middle — a wide box doesn't scatter them. */.hud-bottom.svelte-14r75ge {position:absolute;left:50%;transform:translateX(-50%);width:var(--game);bottom:calc(2.5 * var(--u));height:calc(15 * var(--u));}.hud-player.svelte-14r75ge {position:absolute;bottom:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:calc(0.4 * var(--u));}.hud-name.svelte-14r75ge {font-size:calc(var(--name, 2.4) * var(--u));color:var(--c);padding:0.15em 0.2em;text-shadow:var(--edge);max-width:9.2em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.hud-rank.svelte-14r75ge {display:flex;align-items:center;gap:0.35em;font-size:calc(var(--name, 2.4) * var(--u));white-space:nowrap;}.hud-rank.svelte-14r75ge img:where(.svelte-14r75ge) {width:1.6em;height:1.6em;}.hud-percent.svelte-14r75ge {font-size:calc(7 * var(--u));text-shadow:var(--edge);display:inline-block;transform-origin:center; animation: svelte-14r75ge-pct-pop 0.32s ease-out;}.hud-pct-sign.svelte-14r75ge {font-size:0.55em;text-shadow:var(--edge);}.hud-stocks.svelte-14r75ge {display:flex;gap:calc(0.5 * var(--u));}.stock-icon.svelte-14r75ge {width:calc(2.6 * var(--u));height:calc(2.6 * var(--u));object-fit:contain;}.stock-icon--lost.svelte-14r75ge {opacity:0.2;filter:grayscale(1);}.stock-dot.svelte-14r75ge {width:calc(1.4 * var(--u));height:calc(1.4 * var(--u));border-radius:50%;background:rgba(255,255,255,0.15);}.stock-dot--on.svelte-14r75ge {background:var(--c);box-shadow:0 0 calc(1.2 * var(--u)) var(--c);}.hud-timer.svelte-14r75ge {font-size:calc(5 * var(--u));font-variant-numeric:tabular-nums;text-shadow:var(--edge);}.hud-score.svelte-14r75ge {font-size:calc(3 * var(--u));font-variant-numeric:tabular-nums;text-shadow:var(--edge);}.hud-countdown.svelte-14r75ge {position:absolute;left:50%;top:42%;transform:translate(-50%, -50%);font-size:calc(18 * var(--u));text-shadow:var(--edge);\n		animation: svelte-14r75ge-countdown-pop 1s ease-out forwards;}\n	@keyframes svelte-14r75ge-countdown-pop {\n		0% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }\n		15% { transform: translate(-50%, -50%) scale(1); opacity: 1; }\n		80% { opacity: 1; }\n		100% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; }\n	}\n\n	/* Quick pop + shake when the percent changes (re-mounted via {#key}). */\n	@keyframes svelte-14r75ge-pct-pop {\n		0% { transform: scale(1); }\n		25% { transform: scale(1.28) translateX(calc(-0.5 * var(--u))); }\n		50% { transform: scale(1.16) translateX(calc(0.5 * var(--u))); }\n		75% { transform: scale(1.08) translateX(calc(-0.3 * var(--u))); }\n		100% { transform: scale(1); }\n	}"
}, 
// src/lib/components/viewer/StageBehind.svelte
f9 = /* @__PURE__ */ n("<div class=\"layer svelte-1eeymft\"><div class=\"picture svelte-1eeymft\"></div></div>"), p9 = /* @__PURE__ */ n("<div class=\"behind svelte-1eeymft\"><!></div>"), m9 = {
	hash: "svelte-1eeymft",
	code: "\n	/* The box cuts it, so it reaches a pixel further: nothing shines through between the ground and the box's border. */.behind.svelte-1eeymft {position:absolute;inset:-1px;background:#0b0e13;}\n	/* will-change: a layer of its own, so the blur is drawn once and not with every frame of the game. */.layer.svelte-1eeymft {height:100%;overflow:hidden;will-change:transform;}\n	/* A background and not an <img>: a stage without a picture must not show the sign of a broken one. */.picture.svelte-1eeymft {width:100%;height:100%;background-position:center;background-size:cover;filter:blur(var(--blur)) brightness(var(--light)) saturate(1.25);transform:scale(1.06);}\n	/* The game lies on top of it. */.behind.svelte-1eeymft + svg {position:absolute;inset:0;}\n	/* The picture fills the box, so the thin lines around the game's zone would only be lines across it. */.behind.svelte-1eeymft + svg .viewer-stage rect {display:none;}"
}, 
// src/lib/utils/viewer/recording.ts
h9 = [
	"playerIndex",
	"internalCharacterId",
	"actionStateId",
	"actionStateCounter",
	"positionX",
	"positionY",
	"facingDirection",
	"shieldSize",
	"lCancelStatus",
	"hurtboxCollisionState",
	"percent",
	"stocksRemaining"
], g9 = [
	"joystickX",
	"joystickY",
	"trigger"
], _9 = [
	"typeId",
	"state",
	"facingDirection",
	"velocityX",
	"velocityY",
	"positionX",
	"positionY",
	"expirationTimer",
	"turnipFace",
	"chargePower",
	"owner",
	"spawnId"
], eS = ["platform", "height"], tS = (e, t) => t.map((t) => {
	let n = e[t];
	return typeof n == "number" ? Math.round(n * 1e3) / 1e3 : null;
}), nS = (e, t) => Object.fromEntries(e.map((e, n) => [e, t[n] ?? null])), rS = class {
	lines = /* @__PURE__ */ new Map();
	read = /* @__PURE__ */ new Map();
	first = 1e400;
	last = -1e400;
	isNext(e) {
		return Math.abs((e.frame ?? 0) - this.last) <= 30;
	}
	add(e) {
		this.put(e.frame ?? 0, function(e) {
			let t = (e) => Object.values(e ?? {}).flatMap((e) => e?.post ? [[...tS(e.post, h9), ...e.pre ? tS(e.pre, g9) : []]] : []);
			return JSON.stringify([
				e.frame,
				t(e.players),
				t(e.followers),
				(e.items ?? []).map((e) => tS(e, _9)),
				(e.stageEvents ?? []).map((e) => tS(e, eS))
			]);
		}(e));
	}
	put(e, t) {
		this.lines.set(e, t), this.read.delete(e), this.first = Math.min(this.first, e), this.last = Math.max(this.last, e);
	}
	text(e) {
		return [JSON.stringify(e), ...this.lines.values()].join("\n");
	}
	fill(e) {
		let [t, ...n] = e.split("\n"), r = JSON.parse(t), i = this.last > -1e400 ? this.last : 1e400;
		for (let e of n) {
			let t = parseInt(e.slice(1, 9));
			t <= i && this.put(t, e);
		}
		return r;
	}
	frame(e) {
		for (; e > this.first && !this.lines.has(e);) e--;
		let t = this.lines.get(e);
		if (t) return this.read.size > 1e3 && this.read.clear(), this.read.has(e) || this.read.set(e, function(e) {
			let [t, n, r, i, a] = JSON.parse(e), o = (e) => Object.fromEntries(e.map((e) => [e[0], {
				post: nS(h9, e),
				pre: e.length > h9.length ? nS(g9, e.slice(h9.length)) : null
			}]));
			return {
				frame: t,
				players: o(n),
				followers: o(r),
				items: i.map((e) => nS(_9, e)),
				stageEvents: a.map((e) => nS(eS, e))
			};
		}(t)), this.read.get(e);
	}
	stateOn = (e, t) => {
		let n = this.frame(t)?.players[e];
		return n?.post ? s5(n.post, n.pre ?? void 0, t) : void 0;
	};
}, 
// src/lib/components/viewer/ReplayDemo.svelte
iS = /* @__PURE__ */ n("<!> <!>", 1), aS = /* @__PURE__ */ n("<div class=\"replay-loading svelte-1grn34r\">Loading demo…</div>"), oS = /* @__PURE__ */ n("<div class=\"replay-controls svelte-1grn34r\"><button class=\"btn text-sm h-8 px-4 border-secondary rounded\"> </button> <input type=\"range\" class=\"replay-scrub svelte-1grn34r\"/> <span class=\"replay-frame svelte-1grn34r\"> </span></div>"), sS = /* @__PURE__ */ n("<div class=\"replay-demo svelte-1grn34r\"><div><!> <!></div> <!></div>"), cS = {
	hash: "svelte-1grn34r",
	code: ".replay-demo.svelte-1grn34r {display:flex;flex-direction:column;gap:0.6rem;width:100%;height:100%;}.replay-stage.svelte-1grn34r {position:relative;flex:1;min-height:0;}\n	/* Light words and lines on the dark ground, in both looks. */.dark.svelte-1grn34r {--secondary-color: #d1d1d1;color:#d1d1d1;}.replay-loading.svelte-1grn34r {position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;opacity:0.5;font-size:0.85rem;}.replay-controls.svelte-1grn34r {display:flex;align-items:center;gap:0.75rem;}.replay-scrub.svelte-1grn34r {flex:1;}.replay-frame.svelte-1grn34r {font-size:0.75rem;opacity:0.5;min-width:3rem;text-align:right;}"
};
function lS(e, t) {
	rn(t, !0), sm(e, cS);
	let n = z(t, "src", 3, "/demo/sample-game.txt"), r = z(t, "autoplay", 3, !0), i = z(t, "loop", 3, !0), a = z(t, "controls", 3, !1), o = z(t, "camera", 3, "static"), s = z(t, "hud", 3, !1), c = z(t, "ownColors", 3, !1), l = z(t, "stageEdge", 3, !1), u = z(t, "stageBehind", 3, !0), d = /* @__PURE__ */ ea(void 0), f = /* @__PURE__ */ D(() => t.only ?? [F(d)?.game.first ?? 0, F(d)?.game.last ?? 0]), p = /* @__PURE__ */ D(() => function(e, t) {
		if (Array.isArray(e)) return e;
		if (!(Symbol.iterator in Object(e))) {
			let n = Math.min(t, e.length);
			return Array.from({ length: n }, (t, n) => e[n]);
		}
		let n = [];
		for (let r of e) if (n.push(r), n.length === t) break;
		return n;
	}(F(f), 2)), m = /* @__PURE__ */ D(() => F(p)[0]), h = /* @__PURE__ */ D(() => F(p)[1]), g = /* @__PURE__ */ ea(0), _ = /* @__PURE__ */ ea(!1), v = /* @__PURE__ */ ea(16), y = /* @__PURE__ */ ea(9), b = null, x = 0, S = 0, ee = 1e3 / 60, C = {
		p1Name: "Nova",
		p2Name: "Kite",
		ranks: {
			0: {
				rank: "DIAMOND 2",
				rating: 2104
			},
			1: {
				rank: "MASTER 1",
				rating: 2232
			}
		}
	};
	function te(e) {
		if (F(d)) {
			for (x ||= e, S += e - x, x = e; S >= ee;) if (S -= ee, oa(g), F(g) > F(h)) {
				if (i()) A(g, F(m), !0);
				else {
					A(g, F(h), !0), w();
					return;
				}
			}
			b = requestAnimationFrame(te);
		}
	}
	function ne() {
		!F(_) && F(d) && (A(_, !0), x = 0, S = 0, b = requestAnimationFrame(te));
	}
	function w() {
		A(_, !1), b != null && cancelAnimationFrame(b), b = null;
	}
	function re() {
		F(_) ? w() : ne();
	}
	uh(async () => {
		try {
			let e = new rS(), i = e.fill(await (await fetch(n())).text());
			A(d, {
				settings: i,
				game: e
			}), A(g, t.start ?? F(m), !0), dv(i.players.map((e) => f5(e?.characterId ?? 0, e?.characterId ?? 0))), r() && ne();
		} catch (e) {
			console.warn("[ReplayDemo] failed to load", n(), e);
		}
	}), function(e) {
		tn === null && lt({ name: "onDestroy" }), uh(() => () => hd(e));
	}(w);
	let ie = /* @__PURE__ */ D(() => F(d)?.game.frame(F(g)));
	var ae = sS(), oe = eo(ae);
	let se;
	var ce = eo(oe), le = (e) => {
		{
			let t = /* @__PURE__ */ D(() => F(d)?.settings.stageId);
			(function(e, t) {
				rn(t, !0), sm(e, m9);
				let n = {
					3: .8,
					12: .8,
					15: 1.25,
					18: .8,
					30: 1.1,
					31: 1.25,
					32: 1.1
				}, r = /* @__PURE__ */ ea(0), i = /* @__PURE__ */ ea(0);
				var a = p9(), o = eo(a), s = (e) => {
					var a = f9(), o = j(a);
					hs((e, r) => um(o, `--blur: ${e ?? ""}px; --light: ${n[t.stageId] ?? .5}; background-image: url(${r ?? ""})`), [() => Math.max(F(r), F(i)) * .0065, () => sv(`/image/stages/${t.stageId}.png`)]), L(e, a);
				};
				op(o, (e) => {
					t.stageId && t.stageId > 0 && e(s);
				}), nt(a), th(a, "clientWidth", (e) => A(r, e)), th(a, "clientHeight", (e) => A(i, e)), L(e, a), an();
			})(e, { get stageId() {
				return F(t);
			} });
		}
	};
	op(ce, (e) => {
		u() && e(le);
	});
	var de = M(ce, 2), fe = (e) => {
		var t = iS(), n = to(t);
		{
			let e = /* @__PURE__ */ D(() => l() || u());
			(function(e, t) {
				rn(t, !0), sm(e, t9);
				let n = /* @__PURE__ */ ea(void 0), r = /* @__PURE__ */ ea(0), i = /* @__PURE__ */ ea(0);
				uh(() => {
					let e = new ResizeObserver(() => (A(r, F(n)?.clientWidth ?? 0, !0), A(i, F(n)?.clientHeight ?? 0, !0))), t = () => F(n)?.parentElement && e.observe(F(n).parentElement);
					t();
					let a = setInterval(() => F(n) && (t(), clearInterval(a)), 200);
					return () => (e.disconnect(), clearInterval(a));
				});
				let a = (e, t, n) => e + (t - e) * n, o = (e) => e != null && e >= 0 && e <= 10, s = /* @__PURE__ */ ea(null), c = /* @__PURE__ */ ea(null), l = [0, 0], u = null, d = 0, f = /* @__PURE__ */ ea({}), p = /* @__PURE__ */ ea({}), m = {};
				function h(e, t, n) {
					let r = f5(t, n ?? function(e) {
						let t = _v[e], n = gv.indexOf(t);
						return n >= 0 ? n : 0;
					}(t));
					m[e] !== r && (m = {
						...m,
						[e]: r
					}, fv(r).then((t) => {
						A(f, {
							...F(f),
							[e]: t
						});
					}).catch(() => setTimeout(() => {
						m[e] === r && (m = {
							...m,
							[e]: -1
						});
					}, 3e3)), mv(r).then((t) => A(p, {
						...F(p),
						[e]: t
					})));
				}
				function g(e) {
					return t.settings?.players?.find((t) => t?.playerIndex === e)?.characterId ?? void 0;
				}
				let _ = {}, v = {}, y = z(t, "showStage", 3, !0), b = z(t, "getStateOnFrame", 3, void 0), x = z(t, "camera", 3, "static"), S = z(t, "zoom", 3, 1), ee = z(t, "fit", 3, "contain"), C = z(t, "ownColors", 3, !1), te = z(t, "stageEdge", 3, !1), ne = z(t, "koEffects", 3, !0), w = z(t, "lastFrame", 3, null), re = z(t, "ending", 15, !1), ie = z(t, "seeks", 3, !1), ae = {
					halfWidth: 10,
					height: 22
				}, oe = Math.random().toString(36).slice(2, 8), se = /* @__PURE__ */ D(() => x() === "live" || ee() === "contain" ? "xMidYMid meet" : "xMidYMid slice"), ce = /* @__PURE__ */ D(() => t.settings?.stageId ?? null), le = /* @__PURE__ */ D(() => F(ce) == null ? void 0 : dh[F(ce)]), ue = ([[e, t], [n, r]]) => ({
					xMin: e,
					yMin: t,
					xMax: n,
					yMax: r
				}), de = /* @__PURE__ */ D(() => F(le)?.blastZones ? ue(F(le).blastZones) : null), fe = /* @__PURE__ */ D(() => ue(mh(F(ce) ?? fh.BATTLEFIELD) ?? mh(fh.BATTLEFIELD))), pe = /* @__PURE__ */ D(() => x() === "live" ? "-365 -300 730 600" : F(le)?.viewbox ?? "-365 -300 730 600"), me = /* @__PURE__ */ D(() => x() === "live" && F(s) && F(c) != null ? `scale(${F(c)}) translate(${-F(s)[0]} ${-F(s)[1]})` : ""), T = /* @__PURE__ */ D(() => ({
					isTeams: t.settings?.isTeams ?? !1,
					getStateOnFrame: b()
				})), he = /* @__PURE__ */ D(() => (t.frame ? o5(t.frame) : []).map(({ key: e, playerIndex: n, post: r, pre: i }) => {
					let a = s5(r, i, t.frame?.frame ?? 0), o = (e >= 10 || !b()) && {
						getStateOnFrame: void 0,
						since: _[e] = function(e, t) {
							if (e?.state.frameNumber === t.frameNumber) return e;
							if (!e || t.frameNumber < e.start.frameNumber || t.frameNumber > e.state.frameNumber + 120) return {
								state: t,
								start: t
							};
							let n = t.frameNumber < e.state.frameNumber ? e.state.actionStateId === t.actionStateId : r7(e.state, t);
							return {
								state: t,
								previous: [e.state, e.previous].find((e) => e && e.frameNumber < t.frameNumber),
								...n ? {
									start: e.start,
									before: e.before
								} : {
									start: t,
									before: e.state.actionStateId
								}
							};
						}(_[e], a)
					}, s = t.settings?.players?.find((e) => e?.playerIndex === n)?.teamId ?? void 0;
					return {
						key: e,
						playerIndex: n,
						post: r,
						raw: a,
						options: {
							...F(T),
							teamId: s,
							...o
						}
					};
				})), ge = /* @__PURE__ */ D(() => new Set(F(he).filter((e) => e.post.stocksRemaining).map((e) => t.settings?.isTeams ? e.options.teamId : e.playerIndex)).size < 2), _e = /* @__PURE__ */ D(() => (ne() ? F(he) : []).flatMap(({ key: e, playerIndex: t, post: n, raw: r, options: i }) => {
					let a = l_(r.actionStateId);
					if (!a) return [];
					let { start: o, before: s } = a7(r, i);
					if (s === void 0) return [];
					let c = {
						x: o.xPosition,
						y: o.yPosition
					}, l = r.frameNumber - o.frameNumber, u = w() != null && r.frameNumber >= w(), d = a === "star" ? p_(c, function(e, t) {
						let n = (t.xMin + t.xMax) / 2, r = (t.yMin + t.yMax) / 2, i = r + (t.yMax - r) * m_, a = Math.max(0, e.y - i) * Math.tan(30 * Math.PI / 180), o = e.x > n ? Math.max(n, e.x - a) : Math.min(n, e.x + a);
						return {
							x: Math.min(t.xMax, Math.max(t.xMin, o)),
							y: i
						};
					}(c, F(fe)), l, o.facingDirection) : {
						...c,
						scale: 1,
						angle: 0
					}, f = a === "blast" ? l : u ? Math.max(0, l - 131) : l - 131;
					return [{
						key: e,
						playerIndex: t,
						ko: {
							kind: a,
							actionStateId: r.actionStateId,
							x: d.x,
							y: d.y
						},
						start: o,
						frame: r.frameNumber,
						age: f,
						at: d,
						last: u || F(ge) && n.stocksRemaining === 0
					}];
				})), E = /* @__PURE__ */ D(() => F(he).flatMap(({ key: e, playerIndex: n, post: r, raw: i, options: a }) => {
					let o = F(f)[n];
					if (!o || !t.frame) return [];
					let s = l_(i.actionStateId) === "star", c = F(_e).find((t) => t.key === e);
					if (s && !(c && c.age < 0)) return [];
					v[e] = i7(v[e], i);
					let l = p5(s ? {
						...i,
						actionStateId: 88,
						actionStateFrameCounter: 0
					} : i, o, {
						...a,
						thrownBy: e7(t.frame, r),
						hands: F(p)[n]
					});
					if (!l) return [];
					if (!s || !c) return [{
						...l,
						key: e
					}];
					let { x: u, y: d, scale: m, angle: h } = c.at;
					return [{
						...l,
						key: e,
						starPlace: `translate(${u} ${d}) scale(${m}) translate(${-i.xPosition} ${-i.yPosition})`,
						starSpin: h
					}];
				})), et = /* @__PURE__ */ D(() => (t.frame?.items ?? []).flatMap((e) => {
					let n = l7(e.owner, t.settings), r = s6(e, {
						frame: t.frame?.frame ?? 0,
						owner: t7(e, t.frame, n, F(E).find((t) => t.key === e.owner), v[e.owner ?? -1]?.count)
					});
					return r ? {
						art: r,
						color: C() ? null : n
					} : [];
				})), tt = /* @__PURE__ */ D(() => F(pe).split(" ").map(Number)), rt = /* @__PURE__ */ D(() => (() => {
					if (x() === "live" && F(s) && F(c)) {
						let e = F(r) && F(i) ? Math.min(F(r) / 730, F(i) / 600) : 1, t = (F(r) && F(i) ? F(r) / e / 2 : 365) / F(c), n = (F(r) && F(i) ? F(i) / e / 2 : 300) / F(c);
						return {
							xMin: F(s)[0] - t,
							xMax: F(s)[0] + t,
							yMin: F(s)[1] - n,
							yMax: F(s)[1] + n
						};
					}
					let [e, t, n, a] = F(tt);
					return {
						xMin: e,
						xMax: e + n,
						yMin: -(t + a),
						yMax: -t
					};
				})()), it = /* @__PURE__ */ D(() => F(_e).map(({ playerIndex: e, ko: n, ...r }) => {
					let { x: i, y: a, angle: o } = g_(n, F(rt), F(de)), s = n.kind === "blast" ? 1 : (F(rt).xMax - F(rt).xMin) / 700;
					return {
						...r,
						kind: n.kind,
						color: l7(e, t.settings),
						at: {
							x: i,
							y: a,
							turn: o,
							flip: !1,
							size: s,
							opacity: 1
						}
					};
				})), at = (e) => {
					let t = Promise.resolve().then(() => tp(r1, {
						target: e,
						props: {
							get kos() {
								return F(it);
							},
							get live() {
								return !b();
							},
							onending: (e) => {
								re(e);
							}
						}
					}));
					return () => void t.then(ip);
				}, ot = /* @__PURE__ */ D(() => (() => {
					if (x() !== "live" || !F(c)) return [];
					let e = 34 / F(c), n = e * 1.25;
					return F(E).flatMap((r) => {
						let i = r.playerState, a = t.frame?.players?.[i.playerIndex]?.post?.actionStateId;
						if (!r.path || r.key >= 10 || o(a) || a === 12 || a === 13) return [];
						let s = i.xPosition, c = i.yPosition;
						if (!(s + ae.halfWidth < F(rt).xMin || s - ae.halfWidth > F(rt).xMax || c + ae.height < F(rt).yMin || c > F(rt).yMax)) return [];
						let l = c + ae.height / 2, u = Math.min(F(rt).xMax - n, Math.max(F(rt).xMin + n, s)), d = Math.min(F(rt).yMax - n, Math.max(F(rt).yMin + n, l));
						return [{
							rd: r,
							key: i.playerIndex,
							bx: u,
							by: d,
							r: e,
							m: e * 1.3 / ae.height,
							cx: s,
							cy: l,
							angle: Math.atan2(l - d, s - u) * 180 / Math.PI
						}];
					});
				})());
				gh(() => [
					x(),
					t.frame,
					F(ce),
					S()
				], () => {
					if (x() !== "live" || !t.frame) return;
					u !== (F(ce) ?? null) && (u = F(ce) ?? null, A(s, null), A(c, null), l = [0, 0]);
					let e = [], n = [];
					for (let [r, i] of Object.entries(t.frame.players ?? {})) {
						if (!i?.post) continue;
						let t = i.post.actionStateId, a = i.post.positionX ?? 0, s = i.post.positionY ?? 0;
						if (l_(t) === "star") {
							let e = F(_e).find((e) => e.key === Number(r));
							if (!e || e.age > u_.star) continue;
							({x: a, y: s} = e.at);
						} else if (o(t)) continue;
						e.push(a), n.push(s);
					}
					if (e.length) {
						let r = Math.min(...e) - 25, i = Math.max(...e) + 25, o = Math.min(...n) - 25, u = Math.max(...n) + 25, f = (r + i) / 2, p = (o + u) / 2, m = Math.max(i - r, 100), h = Math.max(u - o, 100), g = Math.min(640 / m, 480 / h), _ = t.frame.frame ?? 0, v = _ - d, y = ie() && F(c) !== null && Math.abs(v) > 30 ? 200 : Math.min(4, Math.max(1, v));
						d = _;
						for (let e = 0; e < y; e++) {
							A(c, S() * a(F(c) ?? 5, g, .04));
							let e = null, t = F(ce) == null ? void 0 : mh(F(ce));
							if (t) {
								let [[n, r], [i, a]] = t;
								A(c, Math.max(F(c), 730 / (i - n), 600 / (a - r)), !0);
								let o = 365 / F(c), s = 300 / F(c);
								e = {
									x: [n + o, i - o],
									y: [r + s, a - s]
								};
							}
							let n = (e, [t, n]) => Math.min(n, Math.max(t, e)), r = e ? [n(f, e.x), n(p, e.y)] : [f, p], i = F(s) ?? r;
							if (l = [l[0] * .82 + (r[0] - i[0]) * .025, l[1] * .82 + (r[1] - i[1]) * .025], A(s, [i[0] + l[0], i[1] + l[1]]), e) {
								let [t, r] = F(s);
								A(s, [n(t, e.x), n(r, e.y)]), F(s)[0] !== t && (l[0] = 0), F(s)[1] !== r && (l[1] = 0);
							}
						}
					}
				}), gh(() => t.settings?.players, (e) => {
					e && dv(e.filter(Boolean).map((e) => f5(e.characterId ?? 0, e.characterId ?? 0)));
				}), gh(() => t.frame, (e) => {
					for (let [t, n] of Object.entries(e?.players ?? {})) n?.post && h(Number(t), n.post.internalCharacterId ?? 0, g(Number(t)));
				});
				var st = hf(), ct = to(st), lt = (e) => {
					var r = e9(), i = eo(r), a = eo(i), o = eo(a);
					(
					// node_modules/svelte/src/internal/client/dom/elements/attachments.js
					function(e, t) {
						var n = void 0, r;
						_s(() => {
							n !== (n = t()) && (r &&= (ac(r), null), n && (r = ec(() => {
								ps(() => n(e));
							})));
						});
					})(o, () => at);
					var s = M(o), c = (e) => {
						var n = d7(), r = to(n), i = (e) => {
							var n = u7();
							rg(eo(n), {
								get stageId() {
									return F(ce);
								},
								get frame() {
									return t.frame;
								},
								showBounds: !1
							}), nt(n), L(e, n);
						};
						op(r, (e) => {
							te() && e(i);
						});
						var a = M(r);
						rg(eo(a), {
							get stageId() {
								return F(ce);
							},
							get frame() {
								return t.frame;
							}
						}), nt(a), L(e, n);
					};
					op(s, (e) => {
						y() && e(c);
					});
					var l = M(s);
					nm(l, 17, () => F(E), (e) => e.key, (e, t) => {
						var n = g7(), r = to(n), i = (e) => {
							var n = f7(), r = eo(n), i = M(r, 2);
							nt(n), hs(() => {
								R(n, "transform", `translate(${F(t).playerState.xPosition} ${F(t).playerState.yPosition})`), R(r, "fill", F(t).innerColor), R(i, "fill", F(t).innerColor);
							}), L(e, n);
						};
						op(r, (e) => {
							(F(t).playerState.actionStateId === 12 || F(t).playerState.actionStateId === 13) && e(i);
						});
						var a = M(r), o = (e) => {
							{
								let n = /* @__PURE__ */ D(() => C() ? null : F(t).innerColor);
								c_(e, {
									get art() {
										return F(t).effect;
									},
									get color() {
										return F(n);
									}
								});
							}
						};
						op(a, (e) => {
							F(t).effect?.behind && e(o);
						});
						var s = M(a), c = (e) => {
							var n = p7(), r = eo(n), i = j(r);
							nt(n), hs((e) => {
								R(n, "transform", F(t).starPlace), um(r, `transform: rotate(${F(t).starSpin ?? 0}deg)`), R(i, "transform", e), R(i, "d", F(t).path), R(i, "fill", F(t).innerColor), R(i, "stroke", F(t).outerColor);
							}, [() => F(t).transforms.join(" ")]), L(e, n);
						}, l = (e) => {
							var n = m7();
							let r;
							hs((e) => {
								R(n, "opacity", F(t).key >= 10 ? .7 : 1), R(n, "transform", e), R(n, "d", F(t).path), R(n, "fill", F(t).innerColor), R(n, "stroke", F(t).outerColor), r = cm(n, 0, "svelte-1bcaflu", null, r, { "char-invuln": F(t).invulnerable });
							}, [() => F(t).transforms.join(" ")]), L(e, n);
						};
						op(s, (e) => {
							F(t).path && F(t).starPlace ? e(c) : F(t).path && e(l, 1);
						});
						var u = M(s), d = (e) => {
							var n = h7();
							hs(() => {
								R(n, "cx", F(t).shield.cx), R(n, "cy", F(t).shield.cy), R(n, "r", F(t).shield.r), R(n, "fill", F(t).shield.color);
							}), L(e, n);
						};
						op(u, (e) => {
							F(t).shield && e(d);
						});
						var f = M(u), p = (e) => {
							{
								let n = /* @__PURE__ */ D(() => C() ? null : F(t).innerColor);
								c_(e, {
									get art() {
										return F(t).effect;
									},
									get color() {
										return F(n);
									}
								});
							}
						};
						op(f, (e) => {
							F(t).effect && !F(t).effect.behind && e(p);
						}), L(e, n);
					});
					var u = M(l);
					nm(u, 17, () => F(et), pp, (e, t) => {
						c_(e, {
							get art() {
								return F(t).art;
							},
							get color() {
								return F(t).color;
							}
						});
					}), nm(M(u), 17, () => F(ot), (e) => e.key, (e, t) => {
						var n = _7(), r = eo(n), i = j(r), a = M(r), o = M(a), s = eo(o), c = j(s);
						nt(o);
						var l = M(o), u = M(l), d = j(u);
						nt(n), hs((e) => {
							R(r, "id", `mag-${oe}-${F(t).key}`), R(i, "cx", F(t).bx), R(i, "cy", F(t).by), R(i, "r", F(t).r), R(a, "cx", F(t).bx), R(a, "cy", F(t).by), R(a, "r", F(t).r), R(o, "clip-path", `url(#mag-${oe}-${F(t).key})`), R(s, "transform", `translate(${F(t).bx} ${F(t).by}) scale(${F(t).m}) translate(${-F(t).cx} ${-F(t).cy})`), R(c, "transform", e), R(c, "d", F(t).rd.path), R(c, "fill", F(t).rd.innerColor), R(c, "stroke", F(t).rd.outerColor), R(l, "cx", F(t).bx), R(l, "cy", F(t).by), R(l, "r", F(t).r), R(l, "stroke-width", F(t).r * .09), R(u, "transform", `translate(${F(t).bx} ${F(t).by}) rotate(${F(t).angle})`), R(d, "d", `M${F(t).r * .96} ${-F(t).r * .28} L${F(t).r * 1.32} 0 L${F(t).r * .96} ${F(t).r * .28} Z`);
						}, [() => F(t).rd.transforms.join(" ")]), L(e, n);
					}), nt(a), nt(i), nt(r), rh(r, (e) => A(n, e), () => F(n)), hs(() => {
						R(r, "viewBox", F(pe)), R(r, "preserveAspectRatio", F(se)), R(a, "transform", F(me));
					}), L(e, r);
				};
				op(ct, (e) => {
					F(ce) != null && e(lt);
				}), L(e, st), an();
			})(n, {
				get settings() {
					return F(d).settings;
				},
				get frame() {
					return F(ie);
				},
				get getStateOnFrame() {
					return F(d).game.stateOn;
				},
				get camera() {
					return o();
				},
				get ownColors() {
					return c();
				},
				get stageEdge() {
					return F(e);
				}
			});
		}
		var r = M(n, 2), i = (e) => {
			{
				let t = /* @__PURE__ */ D(() => F(d).settings.players?.[0]?.playerIndex ?? 0), n = /* @__PURE__ */ D(() => F(d).settings.players?.[1]?.playerIndex ?? 1), r = /* @__PURE__ */ D(() => F(y) > F(v));
				(function(e, t) {
					rn(t, !0), sm(e, d9);
					let n = z(t, "p1Name", 3, "Player 1"), r = z(t, "p2Name", 3, "Player 2"), i = z(t, "p1Index", 3, 0), a = z(t, "p2Index", 3, 1), o = z(t, "names", 19, () => ({})), s = z(t, "ranks", 19, () => ({})), c = z(t, "score", 19, () => [0, 0]), l = z(t, "showScore", 3, !0), u = z(t, "showNames", 3, !0), d = z(t, "size", 3, 1), f = z(t, "upright", 3, !1), p = /* @__PURE__ */ ea(0), m = /* @__PURE__ */ ea(0), h = [
						"#ef4444",
						"#3b82f6",
						"#facc15",
						"#22c55e"
					], g = [
						"#ef4444",
						"#3b82f6",
						"#22c55e"
					], _ = /* @__PURE__ */ D(() => (t.settings?.players ?? []).filter((e) => e?.playerIndex != null).map((e) => ({
						...e,
						port: e.playerIndex + 1,
						name: o()[e.playerIndex] || (e.playerIndex === i() ? n() : e.playerIndex === a() ? r() : `P${e.playerIndex + 1}`),
						color: t.settings?.isTeams && e.teamId != null ? g[e.teamId] ?? "#fff" : h[e.playerIndex] ?? "#fff",
						post: t.frame?.players?.[e.playerIndex]?.post,
						rank: s()[e.playerIndex]
					})).sort((e, t) => e.playerIndex - t.playerIndex)), v = /* @__PURE__ */ D(() => f() && F(_).length < 3 ? 1.5 : 1), y = /* @__PURE__ */ D(() => (F(_).some((e) => e.rank) ? 30 : 22) * F(v)), b = (e) => e?.percent == null ? 0 : Math.floor(e.percent), x = (e) => Math.max(0, e?.stocksRemaining ?? 0), S = /* @__PURE__ */ D(() => function(e, t) {
						return e ? !t || t <= 0 ? e : Math.max(0, e - t / 60) : 480;
					}(t.settings?.startingTimerSeconds, t.frame?.frame)), ee = /* @__PURE__ */ D(() => `${Math.floor(F(S) / 60)}:${String(Math.floor(F(S) % 60)).padStart(2, "0")}`), C = /* @__PURE__ */ D(() => t.settings?.startingTimerSeconds && F(S) > 0 && F(S) <= 5 ? Math.ceil(F(S)) : null);
					var te = u9(), ne = eo(te), w = eo(ne), re = j(w, !0), ie = M(w, 2), ae = (e) => {
						var t = n9(), n = j(t);
						hs(() => ep(n, `${c()?.[0] ?? 0} – ${c()?.[1] ?? 0}`)), L(e, t);
					};
					op(ie, (e) => {
						l() && e(ae);
					}), nt(ne);
					var oe = M(ne, 2), se = (e) => {
						var t = hf();
						cp(to(t), () => F(C), (e) => {
							var t = r9(), n = j(t, !0);
							hs(() => ep(n, F(C))), L(e, t);
						}), L(e, t);
					};
					op(oe, (e) => {
						F(C) && e(se);
					});
					var ce = M(oe, 2);
					nm(ce, 23, () => F(_), (e) => e.playerIndex, (e, t, n) => {
						var r = l9(), i = eo(r);
						nm(i, 20, () => [
							,
							,
							,
							,
						], pp, (e, n, r, i) => {
							var a = hf(), o = to(a), s = (e) => {
								var n = i9();
								let i;
								hs((e, t) => {
									i = cm(n, 1, "stock-icon svelte-14r75ge", null, i, { "stock-icon--lost": e }), R(n, "src", t);
								}, [() => r >= x(F(t).post), () => sv(`/image/characters/${F(t).characterId}/0/stock.png`)]), L(e, n);
							}, c = (e) => {
								var n = a9();
								let i;
								hs((e) => i = cm(n, 1, "stock-dot svelte-14r75ge", null, i, { "stock-dot--on": e }), [() => r < x(F(t).post)]), L(e, n);
							};
							op(o, (e) => {
								F(t).characterId == null ? e(c, -1) : e(s);
							}), L(e, a);
						}), nt(i);
						var a = M(i, 2);
						cp(a, () => b(F(t).post), (e) => {
							var n = o9(), r = eo(n, !0);
							rt(), nt(n), hs((e) => ep(r, e), [() => b(F(t).post)]), L(e, n);
						});
						var o = M(a, 2), s = (e) => {
							var n = s9(), r = j(n, !0);
							hs(() => ep(r, F(t).name)), L(e, n);
						};
						op(o, (e) => {
							u() && e(s);
						});
						var c = M(o, 2), l = (e) => {
							var n = c9(), r = eo(n), i = M(r, 1, !0);
							nt(n), hs((e, t) => {
								R(r, "src", e), ep(i, t);
							}, [() => sv(`/image/rank-icons/${F(t).rank.rank}.svg`), () => F(t).rank.rank === "UNRANKED" ? "Unranked" : `${F(t).rank.rank[0]}${F(t).rank.rank.slice(1).toLowerCase()} (${Math.round(F(t).rank.rating)})`]), L(e, n);
						};
						op(c, (e) => {
							F(t).rank && e(l);
						}), nt(r), hs(() => um(r, `left: ${50 + (F(n) - (F(_).length - 1) / 2) * F(y)}%; --c: ${F(t).color ?? ""}`)), L(e, r);
					}), nt(ce), nt(te), hs((e, t) => {
						um(te, `--u: ${e ?? ""}px; --game: ${t ?? ""}px`), ep(re, F(ee));
					}, [() => Math.min(F(p), F(m)) / 100 * d() * F(v), () => Math.min(F(p), F(m) * 73 / 60)]), th(te, "clientWidth", (e) => A(p, e)), th(te, "clientHeight", (e) => A(m, e)), L(e, te), an();
				})(e, lh({
					get settings() {
						return F(d).settings;
					},
					get frame() {
						return F(ie);
					},
					get p1Index() {
						return F(t);
					},
					get p2Index() {
						return F(n);
					},
					get upright() {
						return F(r);
					}
				}, () => s() === !0 ? C : s()));
			}
		};
		op(r, (e) => {
			s() && e(i);
		}), L(e, t);
	}, pe = (e) => {
		L(e, aS());
	};
	op(de, (e) => {
		F(d) && F(ie) ? e(fe) : e(pe, -1);
	}), nt(oe);
	var me = M(oe, 2), he = (e) => {
		var t = oS(), n = eo(t), r = j(n, !0), i = M(n, 2);
		(function(e) {
			if (T) {
				var t = !1, n = () => {
					if (!t) {
						if (t = !0, ts(e, "value")) {
							var n = e.value;
							R(e, "value", null), e.value = n;
						}
						if (ts(e, "checked")) {
							var r = e.checked;
							R(e, "checked", null), e.checked = r;
						}
					}
				};
				e[ue] = n, mt(n), mc();
			}
		})(i);
		var a = j(M(i, 2), !0);
		nt(t), hs(() => {
			ep(r, F(_) ? "Pause" : "Play"), R(i, "min", F(m)), R(i, "max", F(h)), ep(a, F(g));
		}), af("click", n, re), af("input", i, w), hm(i, () => F(g), (e) => A(g, e)), L(e, t);
	};
	op(me, (e) => {
		a() && F(d) && e(he);
	}), nt(ae), hs(() => se = cm(oe, 1, "replay-stage svelte-1grn34r", null, se, { dark: u() })), th(oe, "clientWidth", (e) => A(v, e)), th(oe, "clientHeight", (e) => A(y, e)), L(e, ae), an();
}
(function(e) {
	for (var t = 0; t < e.length; t++) nf.add(e[t]);
	for (var n of rf) n(e);
})(["click", "input"]);
// site-viewer/main.ts
var uS = import.meta.url.replace(/[^/]*$/, "");
((e) => ov = e.replace(/\/$/, ""))(uS);
var dS = (e) => {
	let { start: t, only: n } = e.dataset;
	tp(lS, {
		target: e,
		props: {
			src: `${uS}sample-game.txt`,
			camera: "live",
			controls: !1,
			...n ? {
				only: n.split("-").map(Number),
				hud: {
					p1Name: "Nova",
					p2Name: "Kite"
				}
			} : {
				start: Number(t ?? 0),
				hud: !0
			}
		}
	});
}, fS = new IntersectionObserver((e) => e.forEach(({ isIntersecting: e, target: t }) => {
	e && (fS.unobserve(t), dS(t));
}), { rootMargin: "600px" });
document.querySelectorAll("[data-froggi-viewer]").forEach((e) => fS.observe(e));
