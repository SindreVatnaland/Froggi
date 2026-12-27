// node_modules/svelte/src/internal/shared/utils.js
var fe = Array.isArray, ft = Array.prototype.indexOf, pf = Array.prototype.includes, hf = Array.from, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyDescriptors, s = Object.prototype, c = Array.prototype, l = Object.getPrototypeOf, u = Object.isExtensible, d = Object.prototype.hasOwnProperty;
function f(e) {
	return typeof e == "function";
}
var p = () => {}, 
// node_modules/svelte/src/internal/client/constants.js
m = 1 << 24, h = 2048, g = 4096, _ = 8192, v = 16384, y = 32768, b = 1 << 25, x = 65536, ee = 1 << 19, te = 1 << 28, S = 1 << 21, ne = 1 << 22, re = 1 << 23, C = 1 << 26, ie = Symbol("$state"), ae = Symbol("component"), oe = Symbol("legacy props"), se = Symbol("attributes"), ce = Symbol("class"), le = Symbol("style"), ue = Symbol("text"), de = Symbol("form reset"), e = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), 
// node_modules/svelte/src/constants.js
pe = {}, me = Symbol("uninitialized");
function he(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var w = !1;
function ge(e) {
	w = e;
}
var _e = !1;
function et(e) {
	_e = e;
}
var T;
function tt(e) {
	if (e === null) throw he(), pe;
	return T = e;
}
function nt() {
	return tt(/* @__PURE__ */ eo(T));
}
function rt(e) {
	if (w) {
		if (/* @__PURE__ */ eo(T) !== null) throw he(), pe;
		T = e;
	}
}
function it(e = 1) {
	if (w) {
		for (var t = e, n = T; t--;) n = /* @__PURE__ */ eo(n);
		T = n;
	}
}
function at(e = !0) {
	for (var t = 0, n = T;;) {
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
	if (pt.length === 0 && !fr) {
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
var _t = ~(h | g);
function en(e, t) {
	e.f = e.f & _t | t;
}
function tn(e) {
	e.f & 512 || e.edges === null ? en(e, 0) : en(e, g);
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
		r: N,
		l: null
	};
}
function on(e) {
	var t = nn, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) fs(r);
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
	var t = 2 | h;
	return N !== null && (N.f |= ee), {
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
		parent: N,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function E(e) {
	let t = /* @__PURE__ */ dn(e);
	return cl(t), t;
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
		for (var n = 0; n < t.length; n += 1) oc(t[n]);
	}
}
function mn(e) {
	var t = N, n = e.parent;
	if (!_c && n !== null && e.v !== me && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), tn(e), e.v;
	ol(n);
	try {
		return pn(e), ed(e);
	} finally {
		ol(t);
	}
}
function hn(e) {
	if (hu(e)) {
		var t = ur?.records, n = t?.get(e), r = n === void 0 ? null : pu(e);
		if (n !== void 0 && uu(n.deps, n.dv, r)) {
			if (mu(r)) return;
			t.delete(e), ad(e, n);
		} else mn(e);
	}
}
function gn(e) {
	return e;
}
function _n(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && dd(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var er = null, tr = null, nr = null, rr = null, D = null;
function ir(e) {
	D = e;
}
function ar(e) {
	var t = D = {
		reverted_values: new Map(D?.reverted_values),
		derived_cache: null,
		parent: D
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function or(e, t) {
	for (var n = D; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === cr(e)) continue;
			r.set(t, {
				v: t.v,
				wv: cu(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var sr = null;
function cr(e) {
	return (sr?.get(e) ?? e).v;
}
var lr = null, ur = null, dr = null, fr = !1, pr = null, mr = null, hr = 0, gr = 0;
function _r() {
	return ++gr;
}
var ei = 1, ti = null, ni = 0, ri = [], ii = [], ai = class e {
	id = ei++;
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
		if (nr = rr = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (D?.derived_cache?.clear(), this.started = !0, ti = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = pr = [], r = [], i = mr = [];
		for (ni + 1; this.#o.length > 0;) {
			hr++ > 1e3 && (this.#C(), ci());
			var a = ++ni, o = this.#d(a);
			ri.push(o), ii.push(a);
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
				ri.pop(), ii.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (nr = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, g);
		}
		if (mr = pr = null, this.merge_requests !== null && this.merge_requests.size > 0) {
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
		var p = li, m = ui;
		try {
			li = !0, pi(n, pi(r));
		} finally {
			li = p, ui = m;
		}
		this.#i?.resolve();
		var h = nr;
		if (this.#n?.size || this.#o.length !== 0 && h === null || this.#C(), h !== null && D !== null) for (let [e, t] of D.reverted_values) h.previous.get(e)?.wv !== t.wv && D.reverted_values.delete(e);
		return h;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : hu(i) && dd(i);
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
			r !== 0 && (this.#v(n, n.dv === null ? g : r), en(n, 0));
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
			e: (e.f & re) !== 0,
			assigned: (e.f & C) !== 0
		}), a !== void 0 && this.previous.set(e, a)), _c ? or(e) : a !== void 0 && (D?.reverted_values.set(e, a), D?.derived_cache?.clear());
		var s = {
			v: t,
			wv: n ? e.wv : cu(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & ne) !== 0
		};
		this.current.set(e, s), li && (ui ??= /* @__PURE__ */ new Set()).add(e), sr?.set(e, s), n && ou(), lr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && function(e, t) {
			ou(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | re : e.f & ~re, e.f & 2 && (e.f |= C, tn(e));
		}(e, s), n || (gr++, this.mark(e, h, i));
	}
	deactivate() {
		nr = rr = ur = null;
	}
	flush() {
		var e = ar(this.previous);
		try {
			this.#f();
		} finally {
			hr = 0, mr = pr = dr = null, D = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, O?.size ? O : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, O?.size ? O : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (gd(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = ar();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					D = t.parent;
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
		if (nr === null) {
			let t = nr = new e();
			rr === null && !fr && ht(() => {
				t.started || t.flush();
			});
		}
		return nr;
	}
	activate() {
		nr = this, ur = this, ti !== this.id && (ti = null);
	}
	with_view(e) {
		return ur === this ? e() : function(e) {
			var t = ur;
			ur = null;
			try {
				return e();
			} finally {
				ur = t;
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
			if (i || s !== N) {
				var l = (c & h) === 0;
				if (ps && c & 131072) {
					if (!this.is_fork) {
						l && en(s, t);
						var u = s;
						mi.size === 0 && ht(hi), mi.set(u, this);
					}
				} else if (c & 2) {
					l && en(s, t);
					var d = s;
					lr?.delete(d), d.mv !== gr && (d.mv = gr, this.mark(d, g, n));
				} else if (l) {
					var f = s;
					c & 16 && di !== null && (en(f, t), di.add(f)), n === null ? this.schedule(f, t) : (en(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		dr = e, rr === this || !this.started && !this.is_fork && e === M || !this.started && !this.is_fork && this.prev === null && this.next === null && ur === null ? this.#x(e, t) : (e.f & 2097152 || (t = g), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || en(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && ad(n, r), sd(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? er = t : e.next = t, t === null ? tr = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function oi(e) {
	return si(e);
}
function si(e) {
	var t = fr, n = ur === nr ? null : ur;
	fr = !0;
	try {
		var r;
		for (e && (si(), r = e());;) {
			if (gt(), nr === null) return r;
			nr.flush();
		}
	} finally {
		fr = t, ur = n;
	}
}
function ci() {
	try {
		dt();
	} catch (e) {
		cs(e, dr);
	}
}
var li = !1, ui = null, di = null, O = null;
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
		if (!(i.f & 24576) && !nr?.is_skipped(i) && !fi(i) && hu(i)) {
			di = /* @__PURE__ */ new Set();
			var a = fl;
			if (dd(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && sc(i), di?.size > 0) {
				var o = D;
				t !== null && ar(t);
				var s = O;
				O = new Map(t);
				try {
					for (let e of di) {
						if (e.f & 24576 || nr?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) di.has(n) && (di.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || nr?.is_skipped(n) || dd(n);
						}
					}
				} finally {
					O = s, di?.clear(), D = o;
				}
			}
			if (fl !== a && nr !== null && ui !== null) for (let e of ui) {
				var c = nr.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ui?.clear();
	}
	return di = null, t;
}
var mi = /* @__PURE__ */ new Map();
function hi() {
	oi(() => {
		let e = mi;
		mi = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = gi.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || en(t, g), hu(t) === !1) || ca(e);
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
	return cl(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function na(e, t = !1, n = !0) {
	let r = ea(e);
	return t || (r.equals = lt), r;
}
function ra(e) {
	if (M !== null) {
		var t = M.f;
		(t & 131072 || !il && t & 4194322) && cn() && (sl === null || !sl.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function k(e, t, n = !1) {
	return ra(e), ia(e, t, n);
}
function ia(e, t, n = !1) {
	return oa(e, n ? da(t) : t, mr);
}
function aa(e, t) {
	return ra(e), oa(e, t, mr);
}
function oa(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = sr?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = ai.ensure();
		(e.f & 67110914) == 2050 && mn(e), a.capture(e, t, r, !1, n), cn() && N !== null && !(N.f & 6240) && function(e) {
			rl !== null && (dl ??= []).push(e);
		}(e);
	} else _c && or(e);
	return t;
}
function sa(e, t = 1) {
	var n = P(e), r = t === 1 ? n++ : n--;
	return aa(e, n), r;
}
function ca(e) {
	aa(e, e.v + 1);
}
function la(e) {
	ia(e, e.v + 1);
}
function ua(e) {
	return ((_c && e.wv <= el ? D?.reverted_values.get(e) : void 0) ?? sr?.get(e) ?? e).v;
}
function da(e) {
	if (typeof e != "object" || !e || ie in e || ae in e) return e;
	let t = l(e);
	if (t !== s && t !== c) return e;
	var n = /* @__PURE__ */ new Map(), r = fe(e), i = /* @__PURE__ */ ta(0), o = null, f = eu, p = (e) => {
		if (eu === f) return e();
		var t = M, n = eu;
		al(null), tu(f);
		var r = e();
		return al(t), tu(n), r;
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
			} else if (cr(r) === me) return _c && or(r, i), !0;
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
				var d = P(c);
				return d === me ? Reflect.get(t, i, s) : d;
			}
			return Reflect.get(r, i, s);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i === void 0 && r === void 0 && M !== null && (i = m(t, r), n.set(t, i)), i !== void 0) {
				var a = P(i);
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
			return i !== void 0 || (N !== null || M !== null) && (!s || a(e, r)?.writable) ? (i === void 0 && (i = p(() => /* @__PURE__ */ ta(s ? da(e[r]) : me, o)), n.set(r, i)), P(i) !== me || r in t) : s;
		},
		set(e, o, c, l) {
			ra(i);
			var d = n.get(o), f = a(e, o), h = d === void 0 ? f !== void 0 : cr(d) !== me;
			if (!h && f === void 0 && o in e && (!(a(t, o) ?? a(s, o))?.writable || !u(e))) return !0;
			if (r && o === "length") for (var g = c; g < cr(d); g += 1) {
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
					Number.isInteger(b) && b >= cr(y) && ia(y, b + 1);
				}
				la(i);
			}
			return !0;
		},
		ownKeys(e) {
			P(i);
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
function to(e, t) {
	if (!w) return /* @__PURE__ */ _a(e);
	var n = /* @__PURE__ */ _a(T);
	if (n === null) n = mo(T, ha());
	else if (t && lo(n) !== 3) {
		var r = ha();
		return ho(n, r), tt(r), r;
	}
	return t && co(n), tt(n), n;
}
function no(e, t = !1) {
	if (!w) {
		var n = /* @__PURE__ */ _a(e);
		return n instanceof Comment && _o(n) === "" ? /* @__PURE__ */ eo(n) : n;
	}
	if (t) {
		if (lo(T) !== 3) {
			var r = ha();
			return T && ho(T, r), tt(r), r;
		}
		co(T);
	}
	return T;
}
function A(e, t = !1) {
	if (!w) return /* @__PURE__ */ _a(e);
	var n = to(e, t);
	return rt(e), n;
}
function j(e, t = 1, n = !1) {
	let r = w ? T : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ eo(r);
	if (!w) return r;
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
	return O !== null && (N.f & y) !== 0;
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
	var t = N;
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
	N === null && (M === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}({ rune: e }), function(e) {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), _c && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}({ rune: e });
}
function us(e, t) {
	var n = N;
	n !== null && n.f & 8192 && (e |= _);
	var r = {
		ctx: nn,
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
		r: ln
	}, i = r;
	if (e & 4) pr === null ? ai.ensure().schedule(r, h) : pr.push(r);
	else if (t !== null) {
		try {
			dd(r);
		} catch (e) {
			throw oc(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= x));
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
	ls("$effect");
	var t = N.f;
	if (!M && t & 32 && nn !== null && !nn.i) {
		var n = nn;
		(n.e ??= []).push(e);
	} else return fs(e);
}
function fs(e) {
	return us(4, e);
}
var ps = !1;
function ms(e) {
	return us(4, e);
}
function hs(e, t = 0) {
	return us(t, e);
}
function gs(e, t = [], n = [], r = []) {
	(
	// node_modules/svelte/src/internal/client/reactivity/async.js
	function(e, t, n, r) {
		r(t.map(cn() ? dn : fn));
	})(r, t, n, (t) => {
		us(0, () => {
			e(...t.map(P));
		});
	});
}
function _s(e, t = 0) {
	return us(16 | t, e);
}
function ec(e, t = 0) {
	return us(m | t, e);
}
function tc(e) {
	return us(32 | ee, e);
}
function nc(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = _c, r = el, i = D, a = M;
		tl(!0), al(null);
		try {
			t.call(null);
		} catch (t) {
			cs(t, e.parent);
		} finally {
			tl(n, r), ir(i), al(a);
		}
	}
}
function rc(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && sc(r), ac(r)) : oc(r, t), r = i;
	}
}
function ic(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (sc(t), ac(t)) : t.f & 32 || oc(t), t = n;
	}
}
function ac(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = ii.length - 1; t >= 0; t--) e.wv >= ii[t] && ri[t].push(e);
	}(e);
}
function oc(e, t = !0) {
	var n = !1;
	t && e.nodes !== null && e.nodes.end !== null && (function(e, t) {
		for (; e !== null;) {
			var n = e === t ? null : /* @__PURE__ */ eo(e);
			go(e), e = n;
		}
	}(e.nodes.start, e.nodes.end), n = !0), e.f |= b, rc(e, t && !n), ud(e);
	var r = e.nodes && e.nodes.t;
	if (r !== null) for (let e of r) e.stop();
	nc(e), e.f ^= b, e.f |= v;
	var i = e.parent;
	i !== null && i.first !== null && sc(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function sc(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function cc(e, t, n = !0) {
	var r = [];
	e.f |= 256, lc(e, r, !0);
	var i = () => {
		n && oc(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = D, s = () => {
			if (!--a) {
				var e = D;
				try {
					o && (o.derived_cache?.clear(), ir(o)), i();
				} finally {
					o && ir(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function lc(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= _;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				lc(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function uc(e) {
	if (e.f & 8448) {
		var t = (e.f & te) === 0;
		t && (e.f &= -257), dc(e, !0, t);
	}
}
function dc(e, t, n) {
	e.f &= ~_, e.f & 6144 && ai.ensure().schedule(e, g);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || dc(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function fc(e, t) {
	if (e.nodes) for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
		var i = n === r ? null : /* @__PURE__ */ eo(n);
		mo(t, n), n = i;
	}
}
// node_modules/svelte/src/internal/client/legacy.js
var pc = null, 
// node_modules/svelte/src/internal/client/dom/elements/misc.js
mc = !1;
function hc() {
	mc || (mc = !0, function(e, t, n, r) {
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
function gc(e, t, n, r = n) {
	e.addEventListener(t, () => (
	// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
	function(e) {
		var t = M, n = N;
		al(null), ol(null);
		try {
			return e();
		} finally {
			al(t), ol(n);
		}
	})(n));
	let i = e[de];
	e[de] = i ? () => {
		i(), r(!0);
	} : () => r(!0), hc();
}
// node_modules/svelte/src/internal/client/runtime.js
var _c = !1, el = 0;
function tl(e, t = fl) {
	_c = e, el = t;
}
var nl = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, M = null, rl = null, il = !1;
function al(e) {
	M = e;
}
var N = null;
function ol(e) {
	N = e;
}
var sl = null;
function cl(e) {
	M !== null && (M.f & 2097152 || M.f & 2) && (sl ??= /* @__PURE__ */ new Set()).add(e);
}
var ll = null, ul = null, dl = null, fl = 1, pl = [], ml = 1, hl = 1;
function gl() {
	return hl - ml - (ll === null ? 0 : ll.length);
}
var _l = 0, eu = 0;
function tu(e) {
	eu = e;
}
var nu = 0, ru = null, iu = 0, au = 0;
function ou() {
	(nu !== 0 || sr !== null) && (ru?.clear(), au++, iu = _r());
}
function su() {
	nu = 0, ru = null;
}
function cu(e = !1) {
	return e || ou(), ++fl;
}
function lu(e) {
	return sr === null ? (hn(e), e.wv) : e.f & 2 ? gn(e).wv : (sr.get(e) ?? e).wv;
}
function uu(e, t, n = null) {
	if (e !== null) {
		nu !== 0 && sr !== null && (nu += t.length) > 1e5 && (ru ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = lu(e[r]);
			if (mu(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function du(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (mu(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (sr === null ? hn(a) : o = gn(a), mu(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (du(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (lu(a) > t) return !0;
	}
	return !1;
}
function fu(e) {
	return !!(e.f & 4194320) && ur?.get_record(e) || e;
}
function pu(e) {
	var t = e.f & 2 ? e.parent : e;
	return mu(t) ? null : t;
}
function mu(e) {
	return e !== null && !!(e.f & 16384);
}
function hu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = pu(e);
	if (t & 67108864) {
		if (du(e.deps, e.wv, n)) return !0;
	} else {
		var r = fu(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (nu !== 0 && (t & 514) == 2 && sr === null) {
			var o = e, s = iu;
			if (o.mv === s) return !1;
			if (!uu(i, a, n)) return !0;
			s === iu && !mu(n) && (o.mv = s);
		} else if (!uu(i, a, n)) return !0;
	}
	return mu(n) || t & 512 && en(e, 0), !1;
}
function gu(e, t, n, r = h) {
	var i = e.reactions;
	if (i !== null && !(sl !== null && sl.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, gu(s, t, n, g);
		} else t === o && ai.ensure().schedule(t, r);
	}
}
var _u = null;
function ed(e) {
	var t = ll, n = ml, r = ul, i = dl, a = M, o = rl, s = sl, c = nn, l = il, u = eu, d = e.f, f = e.deps;
	ml = hl, dl = ul = ll = null, M = d & 96 ? null : e, sl = null, rl = e, rn(e.ctx), il = !1, eu = ++_l;
	var p = _u;
	_u = null;
	try {
		e.f |= S;
		var m = (0, e.fn)();
		if (e.f |= y, nd(e, d, m, !1), dl !== null && cn() && !il && hl > ml && !(e.f & 6146)) for (var h = _r(), g = 0; g < dl.length; g++) gu(dl[g], e, h);
		return dl !== null && a !== null && a === o && a !== e && (i === null ? i = dl : i.push(...dl)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = ss(t);
		} finally {
			nd(e, d, _, _ === t);
		}
		return _;
	} finally {
		_u?.signal, ll !== null && td(ll, ll.length), f !== null && td(f, gl()), e.f ^= S, hl = ml, ml = n, ll = t, ul = r, dl = i, M = a, rl = o, sl = s, rn(c), il = l, eu = u, _u = p;
	}
}
function td(e, t) {
	if (ml === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = pl.pop();
}
function nd(e, t, n, r) {
	var i = e.deps, a = hl - ml, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && _c) (function(e, t, n, r, i) {
			for (var a = 0, o = gl(), s = 0; s < t; s++) {
				var c = s < o ? e[s] : ll[s - o];
				a = Math.max(a, hd(c));
			}
			nl = {
				v: r,
				wv: a,
				e: i,
				assigned: (n & C) !== 0
			};
		})(i, a, t, n, r);
		else if (t & 2 && sr === null && er !== null && er.next !== null && id(e, t), ll === null && sr === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && rd(e, n, r);
		} else (function(e, t, n, r, i) {
			var a = !(t & 4194304) && (t & 32784) != 32784 ? !1 : ur !== null && ur === nr, o = e.deps, s = o, c = gl();
			(ll !== null || c !== o?.length) && (s = c === 0 ? ll : o.slice(0, c).concat(ll ?? []));
			var l = (!a && sr === null ? e.dv : ul) ?? [];
			if (sr === null) for (var u = 0; u < n; u++) l[u] = s[u].wv;
			else for (u = 0; u < n; u++) {
				var d = s[u];
				d.f & 2 ? l[u] ??= -1 : l[u] = (sr.get(d) ?? d).wv;
			}
			if (sr !== null && t & 2) {
				var f = e, p = sr.get(f);
				for (a = p !== void 0 && p.wv !== f.wv, u = 0; !a && u < n; u++) d = s[u], a = l[u] !== d.wv || !!(d.f & 6144);
				a || id(f, t);
			}
			l.length !== n && (l.length = n);
			var m = a || od(e), h = M !== null && !il && !!(e.f & 512), g = e.edges;
			if (a && g !== null) {
				if (ll !== null) {
					e.edges = g = g.slice();
					for (d of ll) pf.call(g, d) || (g.push(d), h && (d.reactions ??= []).push(e));
				}
			} else if (!m && g === o) {
				if (g !== null) for (u = c; u < g.length; u++) ld(e, g[u]);
				if (h && ll !== null) for (d of ll) (d.reactions ??= []).push(e);
				e.edges = s;
			} else {
				var _ = new Set(s);
				if (m) for (var v = er; v !== null; v = v.next) for (d of v.records?.get(e)?.deps ?? []) _.add(d);
				var y = m ? Array.from(_) : s;
				for (d of g ?? []) _.delete(d) || ld(e, d);
				if (h) for (d of _) (d.reactions ??= []).push(e);
				e.edges = y;
			}
			if (a) {
				var b = ur;
				(b.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
					deps: s,
					dv: l,
					v: r,
					e: i,
					wv: function(e, t, n, r) {
						return e.wv;
					}(e, b, r, i),
					ac: _u
				} : {
					deps: s,
					dv: l,
					ac: _u
				});
			} else e.deps = s, e.dv = l, t & 2 && (rd(e, r, i), ur?.records?.delete(e));
		})(e, t, a, n, r);
	}
}
function rd(e, t, n) {
	var r = e.f & ~C;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = cu(!0), r = n ? r | re : r & ~re), e.f = r, tn(e);
}
function id(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = er; i !== null; i = i.next) i !== ur && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & re) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function ad(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | re : n.f & ~re) & ~C, tn(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function od(e) {
	for (var t = er; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function sd(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || od(e))) {
		for (var r of t) n !== null && pf.call(n, r) || ld(e, r);
		e.edges = n;
	}
}
function cd(e, t) {
	var n = e.reactions ??= [];
	pf.call(n, t) || n.push(t);
}
function ld(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = ft.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (ll === null || !pf.call(ll, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512, lr?.delete(a)), a.v !== me && tn(a), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = p), ud(t), rc(t));
		}(a), ud(a);
	}
}
function ud(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) ld(e, t[n]);
}
function dd(e) {
	var t = e.f;
	if (!(t & 16384)) {
		en(e, 0);
		var n = N;
		N = e;
		try {
			if (t & 16777232 ? ic(e) : rc(e), nc(e), e.f & 16384) return;
			var r = ed(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = fl);
		} finally {
			N = n;
		}
	}
}
async function fd() {
	await Promise.resolve(), oi();
}
function P(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	pc?.add(e);
	var i = null, a = !1;
	if (M !== null && !il && !(N !== null && N.f & 16384) && (sl === null || !sl.has(e))) {
		r = n && !(e.f & 512) && !!(M.f & 512);
		var o = M.deps;
		if (M.f & 2097152) e.rv < ml && (ml !== 1 && pl.push(e.rv), e.rv = hl++, ll === null ? (o === null || o[e.rv - ml] !== e) && (ll = [e]) : ll.push(e)), a = !0;
		else {
			i = M;
			var s = M.edges;
			s !== null && pf.call(s, e) || (M.edges = s === null ? [e] : [...s, e]), cd(e, M);
		}
	}
	if (_c) {
		var c = md(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (n) {
		var u = e, d = !(t & 32768) && u.edges === null;
		if (r && (u.f |= 512), !(t & 512) && !d) {
			var f = nu === 0;
			f && (nu = 1, iu = _r());
			try {
				sr === null ? hn(u) : l = gn(u);
			} finally {
				f && su(), r && (_n(u), pd(u));
			}
		} else sr === null ? hn(u) : l = gn(u);
		if (l !== void 0 && a) {
			var p = e.rv - ml, m = ul ??= Array(p + 1), h = m[p];
			h === void 0 ? m[p] = l.wv : h !== l.wv && (m[p] = -1);
		}
	} else sr !== null && (l = sr.get(e));
	if (i !== null && function(e, t, n) {
		var r = fu(e), i = r.deps;
		r.dv === null || i !== null && pf.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
	}(i, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function pd(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) cd(t, e), t.f & 2 && !(t.f & 512) && (_n(t), pd(t));
}
function md(e) {
	var t = e.wv > el ? void 0 : D?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = (D ?? ar()).derived_cache ??= /* @__PURE__ */ new Map(), r = n.get(e);
	if (r !== void 0) return r;
	var i = t ?? sr?.get(e), a = i === void 0 ? (e.f & C) !== 0 : i.assigned, o = i === void 0 && !a ? e.dv : null, s = e.deps ?? [], c = a || o !== null, l = o?.length ?? s.length;
	i ??= {
		v: e.v,
		wv: e.wv,
		e: (e.f & re) !== 0,
		assigned: (e.f & C) !== 0
	};
	for (var u = 0; c && u < l; u++) {
		var d = hd(s[u]);
		c = o === null ? d <= i.wv : d === o[u];
	}
	return c ? r = i : (mn(e), r = nl, i.wv < r.wv && !i.e && !r.e && e.equals.call(i, r.v) && (r.wv = i.wv)), n.set(e, r), r;
}
function hd(e) {
	return (md(e) ?? sr?.get(e) ?? e).wv;
}
function gd(e) {
	var t = il;
	try {
		return il = !0, e();
	} finally {
		il = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var _d = ["touchstart", "touchmove"];
function ef(e) {
	return _d.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var tf = Symbol("events"), nf = Symbol("propagation stopped at"), rf = /* @__PURE__ */ new Set(), af = /* @__PURE__ */ new Set();
function of(e, t, n) {
	(t[tf] ??= {})[e] = n;
}
var sf = /* @__PURE__ */ new Map(), F = null, cf = !1;
function lf(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[nf] === t)) {
		n || delete e[nf];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		F = e, cf || (cf = !0, setTimeout(() => {
			cf = !1, F = null;
		}));
		var c = 0, l = F === e && e[tf];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[tf] = t;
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
			var f = M, p = N;
			al(null), ol(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[tf]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[nf] = t);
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
				s = null, e[tf] = t, delete e.currentTarget, al(f), ol(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var uf = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function df(e) {
	var t, n = io("template");
	return n.innerHTML = (t = e.replaceAll("<!>", "<!---->"), uf?.createHTML(t) ?? t), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function ff(e, t) {
	var n = N;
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
		if (w) return ff(T, null), T;
		r === void 0 && (r = df(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ _a(r)));
		var t = rs(r, !0);
		return n ? ff(/* @__PURE__ */ _a(t), fo(t)) : ff(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function mf(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (w) return ff(T, null), T;
		if (!o) {
			var e = /* @__PURE__ */ _a(df(a));
			if (i) for (o = ao(); /* @__PURE__ */ _a(e);) mo(o, /* @__PURE__ */ _a(e));
			else o = /* @__PURE__ */ _a(e);
		}
		var t = rs(o, !0);
		return i ? ff(/* @__PURE__ */ _a(t), fo(t)) : ff(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function r(e, t) {
	return /* @__PURE__ */ mf(e, t, "svg");
}
function gf() {
	if (w) return ff(T, null), T;
	var e = ao(), t = oo(""), n = ga();
	return mo(e, t), mo(e, n), ff(t, n), e;
}
function I(e, t) {
	if (w) {
		var n = N;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = T), nt();
	} else e !== null && ho(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var _f = x | ee, ep = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = w ? T : null;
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
			var t = N;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = N.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = _s(() => {
			if (w) {
				let e = ot(this.#t);
				if (nt(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, _f), w && (this.#e = T);
	}
	#u() {
		var e = w;
		try {
			this.#a = tc(() => this.#r(this.#e));
		} catch (t) {
			e && ge(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		ht(r), t && (this.#s = tc(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? console.warn("https://svelte.dev/e/svelte_boundary_reset_noop") : (t = !0, n && function(e) {
				throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
			}(), this.#s !== null && cc(this.#s, () => {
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
		return (this.#i.f & (v | b)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = tc(() => {
				this.#r(this.#e);
			}), ai.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = N, n = M, r = nn;
		ol(this.#i), al(this.#i), rn(this.#i.ctx);
		try {
			return ai.ensure().with_view(e);
		} finally {
			ol(t), al(n), rn(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		this.is_pending = !1, this.#o && cc(this.#o, () => {
			this.#o = null;
		}), this.#c &&= (ho(this.#e, this.#c), null);
	}
	queue_effects(e) {
		for (let t of this.#l) en(t, h), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function tp(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ue] ??= _o(e)) && (e[ue] = n, e.nodeValue = `${n}`);
}
function np(e, t) {
	return function(e, t) {
		var n = _e;
		et(!1);
		try {
			return rp(e, t);
		} finally {
			et(n);
		}
	}(e, t);
}
function rp(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = function(e) {
		ai.ensure();
		let t = us(64 | ee, e);
		return (e = {}) => new Promise((n) => {
			e.outro ? cc(t, () => {
				oc(t), n(void 0);
			}) : (oc(t), n(void 0));
		});
	}(() => {
		var o = n ?? mo(t, ga());
		new ep(o, { pending: () => {} }, (t) => {
			an({});
			var n = nn;
			if (a && (n.c = a), i && (r.$$events = i), w && ff(t, null), l = e(t, r) || sn(), w && (N.nodes.end = T, T === null || lo(T) !== 8 || _o(T) !== "]")) throw he(), pe;
			on();
		}, s);
		var u = c ? null : function(e) {
			var t = /* @__PURE__ */ new Set(), n = (n) => {
				for (var r = 0; r < n.length; r++) {
					var i = n[r];
					if (!t.has(i)) {
						t.add(i);
						var a = ef(i);
						for (let t of [e, document]) {
							var o = sf.get(t);
							o === void 0 && (o = /* @__PURE__ */ new Map(), sf.set(t, o));
							var s = o.get(i);
							s === void 0 ? (t.addEventListener(i, lf, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
						}
					}
				}
			};
			return n(hf(rf)), af.add(n), () => {
				for (var r of t) for (let t of [e, document]) {
					var i = sf.get(t), a = i.get(r);
					--a == 0 ? (t.removeEventListener(r, lf), i.delete(r), i.size === 0 && sf.delete(t)) : i.set(r, a);
				}
				af.delete(n);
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
	return ip.set(l, u), l;
}
var ip = /* @__PURE__ */ new WeakMap();
function ap(e, t) {
	let n = ip.get(e);
	return n ? (ip.delete(e), n(t)) : Promise.resolve();
}
// node_modules/svelte/src/internal/client/dom/blocks/branches.js
var op = class {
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
			if (e && t.is_skipped(e)) en(e, h), this.#c(t);
			else {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) uc(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), go(fo(i.fragment)), ho(this.anchor, i.fragment), r = i.effect, r.f &= ~te, uc(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = ao();
							fc(t, n), t.f |= te, uc(t), mo(n, ga()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else oc(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), cc(t, i, !1)) : i();
				}
			}
		}
	}
	#c = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (oc(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = nr, r = ro();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = ao(), a = ga();
				mo(i, a);
				var o = tc(() => t(a));
				o.f |= te, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, tc(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), w && (this.anchor = T), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, N), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function sp(e, t, n = !1) {
	var r;
	w && (r = T, nt());
	var i = new op(e);
	function a(e, t) {
		if (w) {
			var n = ot(r);
			if (e !== parseInt(n.substring(1))) {
				var a = at();
				tt(a), i.anchor = a, ge(!1), i.ensure(e, t), ge(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	_s(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? x : 0);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var cp = Symbol("NaN");
function lp(e, t, n) {
	w && nt();
	var r = new op(e), i = !cn();
	_s(() => {
		var e = t();
		e !== e && (e = cp), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/svelte/src/internal/shared/attributes.js
var up = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function dp(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || up.test(e[n - 1])) && (r === e.length || up.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function fp(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function pp(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function mp(e, t) {
	return t;
}
function hp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function gp(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? hp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= te, fc(a, ao()), uc(a), a !== e.effect.last && (sm(e, a.prev, a.next), sm(e, e.effect.last, a), sm(e, a, null))) : oc(t[i], n);
	}
}
function _p(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var em = /* @__PURE__ */ new WeakMap(), tm = {};
function nm() {
	var e = em.get(ln ?? tm);
	if (e) return e;
	var t = ga();
	return em.set(ln ?? tm, t), t;
}
function rm(e, t, n, r, i, a = null) {
	var o = e, s = /* @__PURE__ */ new Map();
	if (t & 4) {
		var c = e;
		o = w ? tt(/* @__PURE__ */ _a(c)) : mo(c, ga());
	}
	w && nt();
	var l = null, u = /* @__PURE__ */ fn(() => {
		var e = n();
		return fe(e) ? e : e == null ? [] : hf(e);
	}), d = /* @__PURE__ */ new Map(), f = 0;
	function p(e) {
		if (!(g.effect.f & 16384)) {
			if (g.pending.delete(e), f === 1) return;
			var n = P(u);
			g.fallback = l, function(e, t, n, r, i) {
				var a = !!(r & 8), o = t.length, s = e.items, c = im(e.effect.first), l, u = null, d, f = [], p = [], m, h, g, _;
				if (a) for (_ = 0; _ < o; _ += 1) m = t[_], h = i(m, _), (g = s.get(h).e).f & 268435456 || (g.nodes?.a?.measure(), (d ??= /* @__PURE__ */ new Set()).add(g));
				for (_ = 0; _ < o; _ += 1) {
					if (m = t[_], h = i(m, _), g = s.get(h).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(g), t.done.delete(g);
					if (g.f & 8192 && (uc(g), a && (g.nodes?.a?.unfix(), (d ??= /* @__PURE__ */ new Set()).delete(g))), g.f & 268435456) {
						if (g.f ^= te, a && g.nodes?.a?.unfix(), g === c) om(g, null, n), uc(g);
						else {
							var v = u ? u.next : c;
							g === e.effect.last && (e.effect.last = g.prev), g.prev && (g.prev.next = g.next), g.next && (g.next.prev = g.prev), sm(e, u, g), sm(e, g, v), om(g, v, n), uc(g), u = g, f = [], p = [], c = im(u.next);
							continue;
						}
					}
					if (g !== c) {
						if (l !== void 0 && l.has(g)) {
							if (f.length < p.length) {
								var y = p[0], b;
								u = y.prev;
								var x = f[0], ee = f[f.length - 1];
								for (b = 0; b < f.length; b += 1) om(f[b], y, n);
								for (b = 0; b < p.length; b += 1) l.delete(p[b]);
								sm(e, x.prev, ee.next), sm(e, u, x), sm(e, ee, y), c = y, u = ee, --_, f = [], p = [];
							} else l.delete(g), om(g, c, n), sm(e, g.prev, g.next), sm(e, g, u === null ? e.effect.first : u.next), sm(e, u, g), u = g;
							continue;
						}
						for (f = [], p = []; c !== null && c !== g;) (l ??= /* @__PURE__ */ new Set()).add(c), p.push(c), c = im(c.next);
						if (c === null) continue;
					}
					g.f & 268435456 || f.push(g), u = g, c = im(g.next);
				}
				if (e.outrogroups !== null) {
					for (let t of e.outrogroups) t.pending.size === 0 && (gp(e, hf(t.done)), e.outrogroups?.delete(t));
					e.outrogroups.size === 0 && (e.outrogroups = null);
				}
				if (c !== null || l !== void 0) {
					var S = [];
					if (l !== void 0) for (g of l) g.f & 8192 || S.push(g);
					for (; c !== null;) !(c.f & 268443648) && c !== e.fallback && S.push(c), c = im(c.next);
					var ne = S.length;
					if (ne > 0) {
						var re = r & 4 && o === 0 ? n : null;
						if (a) {
							for (_ = 0; _ < ne; _ += 1) {
								var C = S[_].nodes?.a;
								C?.measure(), C?.capture_size();
							}
							for (_ = 0; _ < ne; _ += 1) S[_].nodes?.a?.set_position();
							for (_ = 0; _ < ne; _ += 1) S[_].nodes?.a?.set_transform();
						}
						(function(e, t, n) {
							for (var r = [], i = t.length, a, o = 0; o < i; o++) {
								let n = t[o];
								cc(n, () => {
									if (a) {
										if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
											var t = e.outrogroups;
											gp(e, hf(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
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
								gp(e, t, !s);
							} else {
								a = {
									pending: new Set(t),
									done: new Set(r)
								};
								for (let e of r) a.pending.delete(e);
								(e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
							}
						})(e, S, re);
					}
				}
				a && ht(() => {
					if (d !== void 0) for (g of d) g.nodes?.a?.apply();
				});
			}(g, n, o, t, r), l !== null && (n.length === 0 ? l.f & 268435456 ? (l.f ^= te, om(l, null, o)) : uc(l) : cc(l, () => {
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
				!(e ??= hp(g)).has(t) && !_p(g, t) && oc(t);
			}
			t = n;
		}
	}
	var g = {
		effect: _s(() => {
			var e = ++f === 1, c = P(u), h = c.length;
			let g = !1;
			w && ot(o) === "[!" != (h === 0) && (o = at(), tt(o), ge(!1), g = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = nr, y = ro() || !1, b = 0; b < h; b += 1) {
				w && lo(T) === 8 && _o(T) === "]" && (o = T, g = !0, ge(!1));
				var x = c[b], ee = r(x, b), S = e ? null : s.get(ee);
				S ? (S.v && oa(S.v, x), S.i && oa(S.i, b), y && v.unskip_effect(S.e)) : (S = am(s, e ? o : nm(), x, ee, b, i, t, n), e || (S.e.f |= te), y && v.unskip_new_effect(S.e), s.set(ee, S)), _.add(ee);
			}
			if (h === 0 && a && !l && (e ? l = tc(() => a(o)) : (l = tc(() => a(nm())), l.f |= te, y && v.unskip_new_effect(l))), y && l !== null && (h === 0 ? v.unskip_effect(l) : v.skip_effect(l)), h > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), w && h > 0 && tt(at()), !e || y) {
				if (d.set(v, _), y) {
					if (s.size !== _.size) for (let [e, t] of s) _.has(e) || v.skip_effect(t.e);
					v.oncommit(p), v.ondiscard(m);
				} else if (p(v), v !== null && v.has_skipped_branches) {
					for (let e of _) {
						var ne = s.get(e);
						ne !== void 0 && v.unskip_effect(ne.e);
					}
					h === 0 && l !== null && v.unskip_effect(l);
				}
			}
			g && ge(!0), P(u);
		}),
		flags: t,
		items: s,
		pending: d,
		outrogroups: null,
		fallback: l
	};
	w && (o = T);
}
function im(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function am(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? ea(n) : /* @__PURE__ */ na(n, !1, !1) : null, l = o & 2 ? ea(i) : null;
	return {
		v: c,
		i: l,
		e: tc(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function om(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ eo(r);
		if (ho(a, r), r === i) return;
		r = o;
	}
}
function sm(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/css.js
function cm(e, t) {
	ms(() => {
		e = N?.parent?.nodes?.start ?? e;
		var n = e.getRootNode(), r = n.host ? n : n.head ?? n.ownerDocument.head;
		if (!r.querySelector("#" + t.hash)) {
			let e = io("style");
			e.id = t.hash, e.textContent = t.code, mo(r, e);
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function lm(e, t, n, r, i, a) {
	var o = e[ce];
	if (w || o !== n || o === void 0) {
		var s = function(e, t, n) {
			var r = e == null ? "" : "" + e;
			if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = dp(r, i));
			return r === "" ? null : r;
		}(n, r, a);
		w && s === es(e, "class") || (s == null ? ts(e, "class") : t ? e.className = s : so(e, "class", s)), e[ce] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && os(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function um(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? as(e, i) : is(e, i, a, r));
	}
}
function dm(e, t, n, r) {
	var i = e[le];
	if (w || i !== t) {
		var a = function(e, t) {
			if (t) {
				var n = "", r, i;
				if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
					e = String(e).trim();
					var a = !1, o = 0, s = [];
					r && s.push(...Object.keys(r).map(pp)), i && s.push(...Object.keys(i).map(pp));
					var c = 0, l = "", u = null;
					let t = e.length;
					for (var d = 0; d <= t; d++) {
						var f = e[d];
						if (a) a === f && (a = !1);
						else if (f === "/" && e[d + 1] === "*") {
							var p = e.indexOf("*/", d + 2);
							if (p === -1) break;
							l += e.slice(c, d), d = p + 1, c = d + 1;
						} else f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" ? o-- : o === 0 && (f === ":" && u === null ? u = pp((l + e.slice(c, d)).trim()) : (f === ";" || d === t) && (u !== null && !s.includes(u) && (l += e.slice(c, d), n += " " + l.trim() + ";"), c = d + 1, l = "", u = null));
					}
				}
				return r && (n += fp(r)), i && (n += fp(i, !0)), (n = n.trim()) === "" ? null : n;
			}
			return e == null ? null : String(e);
		}(t, r);
		w && a === es(e, "style") || (a == null ? ts(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[le] = t;
	} else r && (Array.isArray(r) ? (um(e, n?.[0], r[0]), um(e, n?.[1], r[1], "important")) : um(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var fm = Symbol("is custom element"), pm = Symbol("is html"), mm = e ? "link" : "LINK";
function L(e, t, n, r) {
	var i = e[se] ??= {
		[fm]: uo(e).includes("-"),
		[pm]: ln == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
	if (!(w && (i[t] = es(e, t), t === "src" || t === "srcset" || t === "href" && uo(e) === mm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? ts(e, t) : typeof n != "string" && function(e) {
			var t = es(e, "is"), n = t || uo(e), r = hm.get(n);
			if (r) return r;
			r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || hm.set(n, r);
			for (var i, a = e, s = Element.prototype; s !== a;) {
				for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
				a = l(a);
			}
			return r;
		}(e).has(t) ? e[t] = n : (!w || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && so(e, t, n));
	}
}
var hm = /* @__PURE__ */ new Map();
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function gm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	gc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = _m(e) ? eh(a) : a, n(a), nr !== null && r.add(nr), await fd(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (w && e.defaultValue !== e.value || gd(t) == null && e.value) && (n(_m(e) ? eh(e.value) : e.value), nr !== null && r.add(nr)), hs(() => {
		var n = t();
		e === document.activeElement && r.has(ur) || _m(e) && n === eh(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
function _m(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function eh(e) {
	return e === "" ? null : +e;
}
var th = /* @__PURE__ */ new class e {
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
function nh(e, t, n) {
	var r = th.observe(e, () => n(e[t]));
	ms(() => (gd(() => n(e[t])), r));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function rh(e, t) {
	return e === t || e?.[ie] === t;
}
function ih(e = sn(), t, n, r) {
	var i = nn.r, a = N;
	return ms(() => {
		var o, s;
		return hs(() => {
			o = s, s = r?.() || [], gd(() => {
				rh(n(...s), e) || (t(e, ...s), o && rh(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && rh(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/store/utils.js
function ah(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), p;
	let r = gd(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/svelte/src/store/shared/index.js
var oh = [], 
// node_modules/svelte/src/internal/client/reactivity/store.js
sh = !1, ch = Symbol("unmounted"), 
// node_modules/svelte/src/internal/client/reactivity/props.js
lh = {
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
		if (t === ie || t === oe) return !1;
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
function uh(...e) {
	return new Proxy({ props: e }, lh);
}
function R(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ dn(r), P(l)) : (c && (c = !1, s = o ? gd(r) : r), s);
	let d;
	if (i) {
		var f = ie in e || oe in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = function(e) {
		var t = sh;
		try {
			return sh = !1, [e(), sh];
		} finally {
			sh = t;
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
	i && P(_);
	var v = N;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? P(_) : i ? da(e) : e;
			return k(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : P(_);
	});
}
// node_modules/svelte/src/index-client.js
function dh(e) {
	nn === null && ut({ name: "onMount" }), ds(() => {
		let t = gd(e);
		if (typeof t == "function") return t;
	});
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
var fh = {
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
}, ph = /* @__PURE__ */ function(e) {
	return e[e.FOUNTAIN_OF_DREAMS = 2] = "FOUNTAIN_OF_DREAMS", e[e.POKEMON_STADIUM = 3] = "POKEMON_STADIUM", e[e.PEACHS_CASTLE = 4] = "PEACHS_CASTLE", e[e.KONGO_JUNGLE = 5] = "KONGO_JUNGLE", e[e.BRINSTAR = 6] = "BRINSTAR", e[e.CORNERIA = 7] = "CORNERIA", e[e.YOSHIS_STORY = 8] = "YOSHIS_STORY", e[e.ONETT = 9] = "ONETT", e[e.MUTE_CITY = 10] = "MUTE_CITY", e[e.RAINBOW_CRUISE = 11] = "RAINBOW_CRUISE", e[e.JUNGLE_JAPES = 12] = "JUNGLE_JAPES", e[e.GREAT_BAY = 13] = "GREAT_BAY", e[e.HYRULE_TEMPLE = 14] = "HYRULE_TEMPLE", e[e.BRINSTAR_DEPTHS = 15] = "BRINSTAR_DEPTHS", e[e.YOSHIS_ISLAND = 16] = "YOSHIS_ISLAND", e[e.GREEN_GREENS = 17] = "GREEN_GREENS", e[e.FOURSIDE = 18] = "FOURSIDE", e[e.MUSHROOM_KINGDOM = 19] = "MUSHROOM_KINGDOM", e[e.MUSHROOM_KINGDOM_2 = 20] = "MUSHROOM_KINGDOM_2", e[e.VENOM = 22] = "VENOM", e[e.POKE_FLOATS = 23] = "POKE_FLOATS", e[e.BIG_BLUE = 24] = "BIG_BLUE", e[e.ICICLE_MOUNTAIN = 25] = "ICICLE_MOUNTAIN", e[e.ICETOP = 26] = "ICETOP", e[e.FLAT_ZONE = 27] = "FLAT_ZONE", e[e.DREAMLAND = 28] = "DREAMLAND", e[e.YOSHIS_ISLAND_N64 = 29] = "YOSHIS_ISLAND_N64", e[e.KONGO_JUNGLE_N64 = 30] = "KONGO_JUNGLE_N64", e[e.BATTLEFIELD = 31] = "BATTLEFIELD", e[e.FINAL_DESTINATION = 32] = "FINAL_DESTINATION", e[e.TARGET_TEST_MARIO = 33] = "TARGET_TEST_MARIO", e[e.TARGET_TEST_CAPTAIN_FALCON = 34] = "TARGET_TEST_CAPTAIN_FALCON", e[e.TARGET_TEST_YOUNG_LINK = 35] = "TARGET_TEST_YOUNG_LINK", e[e.TARGET_TEST_DONKEY_KONG = 36] = "TARGET_TEST_DONKEY_KONG", e[e.TARGET_TEST_DR_MARIO = 37] = "TARGET_TEST_DR_MARIO", e[e.TARGET_TEST_FALCO = 38] = "TARGET_TEST_FALCO", e[e.TARGET_TEST_FOX = 39] = "TARGET_TEST_FOX", e[e.TARGET_TEST_ICE_CLIMBERS = 40] = "TARGET_TEST_ICE_CLIMBERS", e[e.TARGET_TEST_KIRBY = 41] = "TARGET_TEST_KIRBY", e[e.TARGET_TEST_BOWSER = 42] = "TARGET_TEST_BOWSER", e[e.TARGET_TEST_LINK = 43] = "TARGET_TEST_LINK", e[e.TARGET_TEST_LUIGI = 44] = "TARGET_TEST_LUIGI", e[e.TARGET_TEST_MARTH = 45] = "TARGET_TEST_MARTH", e[e.TARGET_TEST_MEWTWO = 46] = "TARGET_TEST_MEWTWO", e[e.TARGET_TEST_NESS = 47] = "TARGET_TEST_NESS", e[e.TARGET_TEST_PEACH = 48] = "TARGET_TEST_PEACH", e[e.TARGET_TEST_PICHU = 49] = "TARGET_TEST_PICHU", e[e.TARGET_TEST_PIKACHU = 50] = "TARGET_TEST_PIKACHU", e[e.TARGET_TEST_JIGGLYPUFF = 51] = "TARGET_TEST_JIGGLYPUFF", e[e.TARGET_TEST_SAMUS = 52] = "TARGET_TEST_SAMUS", e[e.TARGET_TEST_SHEIK = 53] = "TARGET_TEST_SHEIK", e[e.TARGET_TEST_YOSHI = 54] = "TARGET_TEST_YOSHI", e[e.TARGET_TEST_ZELDA = 55] = "TARGET_TEST_ZELDA", e[e.TARGET_TEST_GAME_AND_WATCH = 56] = "TARGET_TEST_GAME_AND_WATCH", e[e.TARGET_TEST_ROY = 57] = "TARGET_TEST_ROY", e[e.TARGET_TEST_GANONDORF = 58] = "TARGET_TEST_GANONDORF", e[e.RACE_TO_THE_FINISH = 82] = "RACE_TO_THE_FINISH", e[e.GRAB_THE_TROPHIES = 83] = "GRAB_THE_TROPHIES", e[e.HOME_RUN_CONTEST = 84] = "HOME_RUN_CONTEST", e[e.ALL_STAR_LOBBY = 85] = "ALL_STAR_LOBBY", e[e.EVENT_ONE = 202] = "EVENT_ONE", e[e.EVENT_EIGHTEEN = 203] = "EVENT_EIGHTEEN", e[e.EVENT_THREE = 204] = "EVENT_THREE", e[e.EVENT_FOUR = 205] = "EVENT_FOUR", e[e.EVENT_FIVE = 206] = "EVENT_FIVE", e[e.EVENT_SIX = 207] = "EVENT_SIX", e[e.EVENT_SEVEN = 208] = "EVENT_SEVEN", e[e.EVENT_EIGHT = 209] = "EVENT_EIGHT", e[e.EVENT_NINE = 210] = "EVENT_NINE", e[e.EVENT_TEN_PART_ONE = 211] = "EVENT_TEN_PART_ONE", e[e.EVENT_ELEVEN = 212] = "EVENT_ELEVEN", e[e.EVENT_TWELVE = 213] = "EVENT_TWELVE", e[e.EVENT_THIRTEEN = 214] = "EVENT_THIRTEEN", e[e.EVENT_FOURTEEN = 215] = "EVENT_FOURTEEN", e[e.EVENT_THIRTY_SEVEN = 216] = "EVENT_THIRTY_SEVEN", e[e.EVENT_SIXTEEN = 217] = "EVENT_SIXTEEN", e[e.EVENT_SEVENTEEN = 218] = "EVENT_SEVENTEEN", e[e.EVENT_TWO = 219] = "EVENT_TWO", e[e.EVENT_NINETEEN = 220] = "EVENT_NINETEEN", e[e.EVENT_TWENTY_PART_ONE = 221] = "EVENT_TWENTY_PART_ONE", e[e.EVENT_TWENTY_ONE = 222] = "EVENT_TWENTY_ONE", e[e.EVENT_TWENTY_TWO = 223] = "EVENT_TWENTY_TWO", e[e.EVENT_TWENTY_SEVEN = 224] = "EVENT_TWENTY_SEVEN", e[e.EVENT_TWENTY_FOUR = 225] = "EVENT_TWENTY_FOUR", e[e.EVENT_TWENTY_FIVE = 226] = "EVENT_TWENTY_FIVE", e[e.EVENT_TWENTY_SIX = 227] = "EVENT_TWENTY_SIX", e[e.EVENT_TWENTY_THREE = 228] = "EVENT_TWENTY_THREE", e[e.EVENT_TWENTY_EIGHT = 229] = "EVENT_TWENTY_EIGHT", e[e.EVENT_TWENTY_NINE = 230] = "EVENT_TWENTY_NINE", e[e.EVENT_THIRTY_PART_ONE = 231] = "EVENT_THIRTY_PART_ONE", e[e.EVENT_THIRTY_ONE = 232] = "EVENT_THIRTY_ONE", e[e.EVENT_THIRTY_TWO = 233] = "EVENT_THIRTY_TWO", e[e.EVENT_THIRTY_THREE = 234] = "EVENT_THIRTY_THREE", e[e.EVENT_THIRTY_FOUR = 235] = "EVENT_THIRTY_FOUR", e[e.EVENT_FORTY_EIGHT = 236] = "EVENT_FORTY_EIGHT", e[e.EVENT_THIRTY_SIX_PART_ONE = 237] = "EVENT_THIRTY_SIX_PART_ONE", e[e.EVENT_FIFTEEN = 238] = "EVENT_FIFTEEN", e[e.EVENT_THIRTY_EIGHT = 239] = "EVENT_THIRTY_EIGHT", e[e.EVENT_THIRTY_NINE = 240] = "EVENT_THIRTY_NINE", e[e.EVENT_FORTY_PART_ONE = 241] = "EVENT_FORTY_PART_ONE", e[e.EVENT_FORTY_ONE = 242] = "EVENT_FORTY_ONE", e[e.EVENT_FORTY_TWO = 243] = "EVENT_FORTY_TWO", e[e.EVENT_FORTY_THREE = 244] = "EVENT_FORTY_THREE", e[e.EVENT_FORTY_FOUR = 245] = "EVENT_FORTY_FOUR", e[e.EVENT_FORTY_FIVE = 246] = "EVENT_FORTY_FIVE", e[e.EVENT_FORTY_SIX = 247] = "EVENT_FORTY_SIX", e[e.EVENT_FORTY_SEVEN = 248] = "EVENT_FORTY_SEVEN", e[e.EVENT_THIRTY_FIVE = 249] = "EVENT_THIRTY_FIVE", e[e.EVENT_FORTY_NINE_PART_ONE = 250] = "EVENT_FORTY_NINE_PART_ONE", e[e.EVENT_FIFTY = 251] = "EVENT_FIFTY", e[e.EVENT_FIFTY_ONE = 252] = "EVENT_FIFTY_ONE", e[e.EVENT_TEN_PART_TWO = 253] = "EVENT_TEN_PART_TWO", e[e.EVENT_TEN_PART_THREE = 254] = "EVENT_TEN_PART_THREE", e[e.EVENT_TEN_PART_FOUR = 255] = "EVENT_TEN_PART_FOUR", e[e.EVENT_TEN_PART_FIVE = 256] = "EVENT_TEN_PART_FIVE", e[e.EVENT_TWENTY_PART_TWO = 257] = "EVENT_TWENTY_PART_TWO", e[e.EVENT_TWENTY_PART_THREE = 258] = "EVENT_TWENTY_PART_THREE", e[e.EVENT_TWENTY_PART_FOUR = 259] = "EVENT_TWENTY_PART_FOUR", e[e.EVENT_TWENTY_PART_FIVE = 260] = "EVENT_TWENTY_PART_FIVE", e[e.EVENT_THIRTY_PART_TWO = 261] = "EVENT_THIRTY_PART_TWO", e[e.EVENT_THIRTY_PART_THREE = 262] = "EVENT_THIRTY_PART_THREE", e[e.EVENT_THIRTY_PART_FOUR = 263] = "EVENT_THIRTY_PART_FOUR", e[e.EVENT_FORTY_PART_TWO = 264] = "EVENT_FORTY_PART_TWO", e[e.EVENT_FORTY_PART_THREE = 265] = "EVENT_FORTY_PART_THREE", e[e.EVENT_FORTY_PART_FOUR = 266] = "EVENT_FORTY_PART_FOUR", e[e.EVENT_FORTY_PART_FIVE = 267] = "EVENT_FORTY_PART_FIVE", e[e.EVENT_FORTY_NINE_PART_TWO = 268] = "EVENT_FORTY_NINE_PART_TWO", e[e.EVENT_FORTY_NINE_PART_THREE = 269] = "EVENT_FORTY_NINE_PART_THREE", e[e.EVENT_FORTY_NINE_PART_FOUR = 270] = "EVENT_FORTY_NINE_PART_FOUR", e[e.EVENT_FORTY_NINE_PART_FIVE = 271] = "EVENT_FORTY_NINE_PART_FIVE", e[e.EVENT_FORTY_NINE_PART_SIX = 272] = "EVENT_FORTY_NINE_PART_SIX", e[e.EVENT_THIRTY_SIX_PART_TWO = 273] = "EVENT_THIRTY_SIX_PART_TWO", e[e.MULTI_MAN_MELEE = 285] = "MULTI_MAN_MELEE", e;
}({}), 
// src/lib/utils/gamePredicates.ts
mh = (/* @__PURE__ */ ((e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports))(((e, t, n) => {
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
		], f = "[object Arguments]", p = "[object Array]", m = "[object Boolean]", h = "[object Date]", g = "[object Error]", _ = "[object Function]", v = "[object GeneratorFunction]", y = "[object Map]", b = "[object Number]", x = "[object Object]", ee = "[object Promise]", te = "[object RegExp]", S = "[object Set]", ne = "[object String]", re = "[object Symbol]", C = "[object WeakMap]", ie = "[object ArrayBuffer]", ae = "[object DataView]", oe = "[object Float32Array]", se = "[object Float64Array]", ce = "[object Int8Array]", le = "[object Int16Array]", ue = "[object Int32Array]", de = "[object Uint8Array]", fe = "[object Uint8ClampedArray]", pe = "[object Uint16Array]", me = "[object Uint32Array]", he = /\b__p \+= '';/g, w = /\b(__p \+=) '' \+/g, ge = /(__e\(.*?\)|\b__t\)) \+\n'';/g, _e = /&(?:amp|lt|gt|quot|#39);/g, et = /[&<>"']/g, T = RegExp(_e.source), tt = RegExp(et.source), nt = /<%-([\s\S]+?)%>/g, rt = /<%([\s\S]+?)%>/g, it = /<%=([\s\S]+?)%>/g, at = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, ot = /^\w*$/, st = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, ct = /[\\^$.*+?()[\]{}|]/g, lt = RegExp(ct.source), ut = /^\s+/, dt = /\s/, ft = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, pt = /\{\n\/\* \[wrapped with (.+)\] \*/, mt = /,? & /, ht = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, gt = /[()=,{}\[\]\/\s]/, _t = /\\(\\)?/g, en = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, tn = /\w*$/, nn = /^[-+]0x[0-9a-f]+$/i, rn = /^0b[01]+$/i, an = /^\[object .+?Constructor\]$/, on = /^0o[0-7]+$/i, sn = /^(?:0|[1-9]\d*)$/, cn = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, ln = /($^)/, un = /['\n\r\u2028\u2029\\]/g, dn = "\\ud800-\\udfff", E = "\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff", fn = "\\u2700-\\u27bf", pn = "a-z\\xdf-\\xf6\\xf8-\\xff", mn = "A-Z\\xc0-\\xd6\\xd8-\\xde", hn = "\\ufe0e\\ufe0f", gn = "\\xac\\xb1\\xd7\\xf7\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf\\u2000-\\u206f \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", _n = "['’]", er = "[" + dn + "]", tr = "[" + gn + "]", nr = "[" + E + "]", rr = "[" + fn + "]", D = "[" + pn + "]", ir = "[^" + dn + gn + "\\d+" + fn + pn + mn + "]", ar = "\\ud83c[\\udffb-\\udfff]", or = "(?:" + nr + "|" + ar + ")", sr = "[^" + dn + "]", cr = "(?:\\ud83c[\\udde6-\\uddff]){2}", lr = "[\\ud800-\\udbff][\\udc00-\\udfff]", ur = "[" + mn + "]", dr = "\\u200d", fr = "(?:" + D + "|" + ir + ")", pr = "(?:" + ur + "|" + ir + ")", mr = "(?:" + _n + "(?:d|ll|m|re|s|t|ve))?", hr = "(?:" + _n + "(?:D|LL|M|RE|S|T|VE))?", gr = or + "?", _r = "[" + hn + "]?", ei = "(?:" + dr + "(?:" + [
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
			er
		].join("|") + ")", ii = RegExp(_n, "g"), ai = RegExp(nr, "g"), oi = RegExp(ar + "(?=" + ar + ")|" + ri + ti, "g"), si = RegExp([
			ur + "?" + D + "+" + mr + "(?=" + [
				tr,
				ur,
				"$"
			].join("|") + ")",
			pr + "+" + hr + "(?=" + [
				tr,
				ur + fr,
				"$"
			].join("|") + ")",
			ur + "?" + fr + "+" + mr,
			ur + "+" + hr,
			"\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])",
			"\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])",
			"\\d+",
			ni
		].join("|"), "g"), ci = RegExp("[" + dr + dn + E + hn + "]"), li = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, ui = /* @__PURE__ */ "Array.Buffer.DataView.Date.Error.Float32Array.Float64Array.Function.Int8Array.Int16Array.Int32Array.Map.Math.Object.Promise.RegExp.Set.String.Symbol.TypeError.Uint8Array.Uint8ClampedArray.Uint16Array.Uint32Array.WeakMap._.clearTimeout.isFinite.parseInt.setTimeout".split("."), di = -1, O = {};
		O[oe] = O[se] = O[ce] = O[le] = O[ue] = O[de] = O[fe] = O[pe] = O[me] = !0, O[f] = O[p] = O[ie] = O[m] = O[ae] = O[h] = O[g] = O[_] = O[y] = O[b] = O[x] = O[te] = O[S] = O[ne] = O[C] = !1;
		var fi = {};
		fi[f] = fi[p] = fi[ie] = fi[ae] = fi[m] = fi[h] = fi[oe] = fi[se] = fi[ce] = fi[le] = fi[ue] = fi[y] = fi[b] = fi[x] = fi[te] = fi[S] = fi[ne] = fi[re] = fi[de] = fi[fe] = fi[pe] = fi[me] = !0, fi[g] = fi[_] = fi[C] = !1;
		var pi = {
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
		}, mi = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			"\"": "&quot;",
			"'": "&#39;"
		}, hi = {
			"&amp;": "&",
			"&lt;": "<",
			"&gt;": ">",
			"&quot;": "\"",
			"&#39;": "'"
		}, gi = {
			"\\": "\\",
			"'": "'",
			"\n": "n",
			"\r": "r",
			"\u2028": "u2028",
			"\u2029": "u2029"
		}, _i = parseFloat, ea = parseInt, ta = typeof global == "object" && global && global.Object === Object && global, na = typeof self == "object" && self && self.Object === Object && self, ra = ta || na || Function("return this")(), k = typeof e == "object" && e && !e.nodeType && e, ia = k && typeof t == "object" && t && !t.nodeType && t, aa = ia && ia.exports === k, oa = aa && ta.process, sa = function() {
			try {
				return ia && ia.require && ia.require("util").types || oa && oa.binding && oa.binding("util");
			} catch {}
		}(), ca = sa && sa.isArrayBuffer, la = sa && sa.isDate, ua = sa && sa.isMap, da = sa && sa.isRegExp, fa = sa && sa.isSet, pa = sa && sa.isTypedArray;
		function ma(e, t, n) {
			switch (n.length) {
				case 0: return e.call(t);
				case 1: return e.call(t, n[0]);
				case 2: return e.call(t, n[0], n[1]);
				case 3: return e.call(t, n[0], n[1], n[2]);
			}
			return e.apply(t, n);
		}
		function ha(e, t, n, r) {
			for (var i = -1, a = e == null ? 0 : e.length; ++i < a;) {
				var o = e[i];
				t(r, o, n(o), e);
			}
			return r;
		}
		function ga(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r && t(e[n], n, e) !== !1;);
			return e;
		}
		function _a(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r;) if (!t(e[n], n, e)) return !1;
			return !0;
		}
		function eo(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length, i = 0, a = []; ++n < r;) {
				var o = e[n];
				t(o, n, e) && (a[i++] = o);
			}
			return a;
		}
		function to(e, t) {
			return !!(e != null && e.length) && lo(e, t, 0) > -1;
		}
		function no(e, t, n) {
			for (var r = -1, i = e == null ? 0 : e.length; ++r < i;) if (n(t, e[r])) return !0;
			return !1;
		}
		function A(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length, i = Array(r); ++n < r;) i[n] = t(e[n], n, e);
			return i;
		}
		function j(e, t) {
			for (var n = -1, r = t.length, i = e.length; ++n < r;) e[i + n] = t[n];
			return e;
		}
		function ro(e, t, n, r) {
			var i = -1, a = e == null ? 0 : e.length;
			for (r && a && (n = e[++i]); ++i < a;) n = t(n, e[i], i, e);
			return n;
		}
		function io(e, t, n, r) {
			var i = e == null ? 0 : e.length;
			for (r && i && (n = e[--i]); i--;) n = t(n, e[i], i, e);
			return n;
		}
		function ao(e, t) {
			for (var n = -1, r = e == null ? 0 : e.length; ++n < r;) if (t(e[n], n, e)) return !0;
			return !1;
		}
		var oo = mo("length");
		function so(e, t, n) {
			var r;
			return n(e, function(e, n, i) {
				if (t(e, n, i)) return r = n, !1;
			}), r;
		}
		function co(e, t, n, r) {
			for (var i = e.length, a = n + (r ? 1 : -1); r ? a-- : ++a < i;) if (t(e[a], a, e)) return a;
			return -1;
		}
		function lo(e, t, n) {
			return t === t ? function(e, t, n) {
				for (var r = n - 1, i = e.length; ++r < i;) if (e[r] === t) return r;
				return -1;
			}(e, t, n) : co(e, fo, n);
		}
		function uo(e, t, n, r) {
			for (var i = n - 1, a = e.length; ++i < a;) if (r(e[i], t)) return i;
			return -1;
		}
		function fo(e) {
			return e !== e;
		}
		function po(e, t) {
			var n = e == null ? 0 : e.length;
			return n ? _o(e, t) / n : l;
		}
		function mo(e) {
			return function(t) {
				return t == null ? n : t[e];
			};
		}
		function ho(e) {
			return function(t) {
				return e == null ? n : e[t];
			};
		}
		function go(e, t, n, r, i) {
			return i(e, function(e, i, a) {
				n = r ? (r = !1, e) : t(n, e, i, a);
			}), n;
		}
		function _o(e, t) {
			for (var r, i = -1, a = e.length; ++i < a;) {
				var o = t(e[i]);
				o !== n && (r = r === n ? o : r + o);
			}
			return r;
		}
		function es(e, t) {
			for (var n = -1, r = Array(e); ++n < e;) r[n] = t(n);
			return r;
		}
		function ts(e) {
			return e && e.slice(0, ec(e) + 1).replace(ut, "");
		}
		function ns(e) {
			return function(t) {
				return e(t);
			};
		}
		function rs(e, t) {
			return A(t, function(t) {
				return e[t];
			});
		}
		function is(e, t) {
			return e.has(t);
		}
		function as(e, t) {
			for (var n = -1, r = e.length; ++n < r && lo(t, e[n], 0) > -1;);
			return n;
		}
		function os(e, t) {
			for (var n = e.length; n-- && lo(t, e[n], 0) > -1;);
			return n;
		}
		var ss = ho(pi), cs = ho(mi);
		function ls(e) {
			return "\\" + gi[e];
		}
		function us(e) {
			return ci.test(e);
		}
		function ds(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e, r) {
				n[++t] = [r, e];
			}), n;
		}
		function fs(e, t) {
			return function(n) {
				return e(t(n));
			};
		}
		function ps(e, t) {
			for (var n = -1, r = e.length, i = 0, a = []; ++n < r;) {
				var s = e[n];
				(s === t || s === o) && (e[n] = o, a[i++] = n);
			}
			return a;
		}
		function ms(e) {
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
			return us(e) ? function(e) {
				for (var t = oi.lastIndex = 0; oi.test(e);) ++t;
				return t;
			}(e) : oo(e);
		}
		function _s(e) {
			return us(e) ? e.match(oi) || [] : e.split("");
		}
		function ec(e) {
			for (var t = e.length; t-- && dt.test(e.charAt(t)););
			return t;
		}
		var tc = ho(hi), nc = (function e(t) {
			t = t == null ? ra : nc.defaults(ra.Object(), t, nc.pick(ra, ui));
			var r = t.Array, dt = t.Date, dn = t.Error, E = t.Function, fn = t.Math, pn = t.Object, mn = t.RegExp, hn = t.String, gn = t.TypeError, _n = r.prototype, er = E.prototype, tr = pn.prototype, nr = t["__core-js_shared__"], rr = er.toString, D = tr.hasOwnProperty, ir = 0, ar = function() {
				var e = /[^.]+$/.exec(nr && nr.keys && nr.keys.IE_PROTO || "");
				return e ? "Symbol(src)_1." + e : "";
			}(), or = tr.toString, sr = rr.call(pn), cr = ra._, lr = mn("^" + rr.call(D).replace(ct, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"), ur = aa ? t.Buffer : n, dr = t.Symbol, fr = t.Uint8Array, pr = ur ? ur.allocUnsafe : n, mr = fs(pn.getPrototypeOf, pn), hr = pn.create, gr = tr.propertyIsEnumerable, _r = _n.splice, ei = dr ? dr.isConcatSpreadable : n, ti = dr ? dr.iterator : n, ni = dr ? dr.toStringTag : n, ri = function() {
				try {
					var e = _h(pn, "defineProperty");
					return e({}, "", {}), e;
				} catch {}
			}(), oi = t.clearTimeout !== ra.clearTimeout && t.clearTimeout, ci = dt && dt.now !== ra.Date.now && dt.now, pi = t.setTimeout !== ra.setTimeout && t.setTimeout, mi = fn.ceil, hi = fn.floor, gi = pn.getOwnPropertySymbols, ta = ur ? ur.isBuffer : n, na = t.isFinite, k = _n.join, ia = fs(pn.keys, pn), oa = fn.max, sa = fn.min, oo = dt.now, ho = t.parseInt, rc = fn.random, ic = _n.reverse, ac = _h(t, "DataView"), oc = _h(t, "Map"), sc = _h(t, "Promise"), cc = _h(t, "Set"), lc = _h(t, "WeakMap"), uc = _h(pn, "create"), dc = lc && new lc(), fc = {}, pc = q(ac), mc = q(oc), hc = q(sc), gc = q(cc), _c = q(lc), el = dr ? dr.prototype : n, tl = el ? el.valueOf : n, nl = el ? el.toString : n;
			function M(e) {
				if (hv(e) && !X(e) && !(e instanceof N)) {
					if (e instanceof al) return e;
					if (D.call(e, "__wrapped__")) return J(e);
				}
				return new al(e);
			}
			var rl = function() {
				function e() {}
				return function(t) {
					if (!mv(t)) return {};
					if (hr) return hr(t);
					e.prototype = t;
					var r = new e();
					return e.prototype = n, r;
				};
			}();
			function il() {}
			function al(e, t) {
				this.__wrapped__ = e, this.__actions__ = [], this.__chain__ = !!t, this.__index__ = 0, this.__values__ = n;
			}
			function N(e) {
				this.__wrapped__ = e, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, this.__iteratees__ = [], this.__takeCount__ = u, this.__views__ = [];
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
				for (this.clear(); ++t < n;) {
					var r = e[t];
					this.set(r[0], r[1]);
				}
			}
			function ll(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.__data__ = new cl(); ++t < n;) this.add(e[t]);
			}
			function ul(e) {
				var t = this.__data__ = new sl(e);
				this.size = t.size;
			}
			M.templateSettings = {
				escape: nt,
				evaluate: rt,
				interpolate: it,
				variable: "",
				imports: { _: M }
			}, M.prototype = il.prototype, M.prototype.constructor = M, al.prototype = rl(il.prototype), al.prototype.constructor = al, N.prototype = rl(il.prototype), N.prototype.constructor = N, ol.prototype.clear = function() {
				this.__data__ = uc ? uc(null) : {}, this.size = 0;
			}, ol.prototype.delete = function(e) {
				var t = this.has(e) && delete this.__data__[e];
				return this.size -= +!!t, t;
			}, ol.prototype.get = function(e) {
				var t = this.__data__;
				if (uc) {
					var r = t[e];
					return r === a ? n : r;
				}
				return D.call(t, e) ? t[e] : n;
			}, ol.prototype.has = function(e) {
				var t = this.__data__;
				return uc ? t[e] !== n : D.call(t, e);
			}, ol.prototype.set = function(e, t) {
				var r = this.__data__;
				return this.size += +!this.has(e), r[e] = uc && t === n ? a : t, this;
			}, sl.prototype.clear = function() {
				this.__data__ = [], this.size = 0;
			}, sl.prototype.delete = function(e) {
				var t = this.__data__, n = hl(t, e);
				return n < 0 ? !1 : (n == t.length - 1 ? t.pop() : _r.call(t, n, 1), --this.size, !0);
			}, sl.prototype.get = function(e) {
				var t = this.__data__, r = hl(t, e);
				return r < 0 ? n : t[r][1];
			}, sl.prototype.has = function(e) {
				return hl(this.__data__, e) > -1;
			}, sl.prototype.set = function(e, t) {
				var n = this.__data__, r = hl(n, e);
				return r < 0 ? (++this.size, n.push([e, t])) : n[r][1] = t, this;
			}, cl.prototype.clear = function() {
				this.size = 0, this.__data__ = {
					hash: new ol(),
					map: new (oc || sl)(),
					string: new ol()
				};
			}, cl.prototype.delete = function(e) {
				var t = hh(this, e).delete(e);
				return this.size -= +!!t, t;
			}, cl.prototype.get = function(e) {
				return hh(this, e).get(e);
			}, cl.prototype.has = function(e) {
				return hh(this, e).has(e);
			}, cl.prototype.set = function(e, t) {
				var n = hh(this, e), r = n.size;
				return n.set(e, t), this.size += n.size == r ? 0 : 1, this;
			}, ll.prototype.add = ll.prototype.push = function(e) {
				return this.__data__.set(e, a), this;
			}, ll.prototype.has = function(e) {
				return this.__data__.has(e);
			}, ul.prototype.clear = function() {
				this.__data__ = new sl(), this.size = 0;
			}, ul.prototype.delete = function(e) {
				var t = this.__data__, n = t.delete(e);
				return this.size = t.size, n;
			}, ul.prototype.get = function(e) {
				return this.__data__.get(e);
			}, ul.prototype.has = function(e) {
				return this.__data__.has(e);
			}, ul.prototype.set = function(e, t) {
				var n = this.__data__;
				if (n instanceof sl) {
					var r = n.__data__;
					if (!oc || r.length < 199) return r.push([e, t]), this.size = ++n.size, this;
					n = this.__data__ = new cl(r);
				}
				return n.set(e, t), this.size = n.size, this;
			};
			function dl(e, t) {
				var n = X(e), r = !n && iv(e), i = !n && !r && cv(e), a = !n && !r && !i && ay(e), o = n || r || i || a, s = o ? es(e.length, hn) : [], c = s.length;
				for (var l in e) (t || D.call(e, l)) && !(o && (l == "length" || i && (l == "offset" || l == "parent") || a && (l == "buffer" || l == "byteLength" || l == "byteOffset") || B(l, c))) && s.push(l);
				return s;
			}
			function fl(e) {
				var t = e.length;
				return t ? e[of(0, t - 1)] : n;
			}
			function pl(e, t, r) {
				(r !== n && !tv(e[t], r) || r === n && !(t in e)) && eu(e, t, r);
			}
			function ml(e, t, r) {
				var i = e[t];
				(!(D.call(e, t) && tv(i, r)) || r === n && !(t in e)) && eu(e, t, r);
			}
			function hl(e, t) {
				for (var n = e.length; n--;) if (tv(e[n][0], t)) return n;
				return -1;
			}
			function gl(e, t, n, r) {
				return su(e, function(e, i, a) {
					t(r, e, n(e), a);
				}), r;
			}
			function _l(e, t) {
				return e && rm(t, $(t), e);
			}
			function eu(e, t, n) {
				t == "__proto__" && ri ? ri(e, t, {
					configurable: !0,
					enumerable: !0,
					value: n,
					writable: !0
				}) : e[t] = n;
			}
			function tu(e, t) {
				for (var i = -1, a = t.length, o = r(a), s = e == null; ++i < a;) o[i] = s ? n : n2(e, t[i]);
				return o;
			}
			function nu(e, t, r) {
				return e === e && (r !== n && (e = e <= r ? e : r), t !== n && (e = e >= t ? e : t)), e;
			}
			function ru(e, t, r, i, a, o) {
				var s, c = t & 1, l = t & 2, u = t & 4;
				if (r && (s = a ? r(e, i, a, o) : r(e)), s !== n) return s;
				if (!mv(e)) return e;
				var d = X(e);
				if (d) {
					if (s = function(e) {
						var t = e.length, n = new e.constructor(t);
						return t && typeof e[0] == "string" && D.call(e, "index") && (n.index = e.index, n.input = e.input), n;
					}(e), !c) return nm(e, s);
				} else {
					var p = ng(e), g = p == _ || p == v;
					if (cv(e)) return dp(e, c);
					if (p == x || p == f || g && !a) {
						if (s = l || g ? {} : ig(e), !c) return l ? function(e, t) {
							return rm(e, tg(e), t);
						}(e, function(e, t) {
							return e && rm(t, s2(t), e);
						}(s, e)) : function(e, t) {
							return rm(e, eg(e), t);
						}(e, _l(s, e));
					} else {
						if (!fi[p]) return a ? e : {};
						s = function(e, t, n) {
							var r = e.constructor;
							switch (t) {
								case ie: return fp(e);
								case m:
								case h: return new r(+e);
								case ae: return pp(e, n);
								case oe:
								case se:
								case ce:
								case le:
								case ue:
								case de:
								case fe:
								case pe:
								case me: return gp(e, n);
								case y: return new r();
								case b:
								case ne: return new r(e);
								case te: return mp(e);
								case S: return new r();
								case re: return hp(e);
							}
						}(e, p, c);
					}
				}
				o ||= new ul();
				var ee = o.get(e);
				if (ee) return ee;
				o.set(e, s), ny(e) ? e.forEach(function(n) {
					s.add(ru(n, t, r, n, e, o));
				}) : gv(e) && e.forEach(function(n, i) {
					s.set(i, ru(n, t, r, i, e, o));
				});
				var C = d ? n : (u ? l ? dh : R : l ? s2 : $)(e);
				return ga(C || e, function(n, i) {
					C && (i = n, n = e[i]), ml(s, i, ru(n, t, r, i, e, o));
				}), s;
			}
			function iu(e, t, r) {
				var i = r.length;
				if (e == null) return !i;
				for (e = pn(e); i--;) {
					var a = r[i], o = t[a], s = e[a];
					if (s === n && !(a in e) || !o(s)) return !1;
				}
				return !0;
			}
			function au(e, t, r) {
				if (typeof e != "function") throw new gn(i);
				return hg(function() {
					e.apply(n, r);
				}, t);
			}
			function ou(e, t, n, r) {
				var i = -1, a = to, o = !0, s = e.length, c = [], l = t.length;
				if (!s) return c;
				n && (t = A(t, ns(n))), r ? (a = no, o = !1) : t.length >= 200 && (a = is, o = !1, t = new ll(t));
				e: for (; ++i < s;) {
					var u = e[i], d = n == null ? u : n(u);
					if (u = r || u !== 0 ? u : 0, o && d === d) {
						for (var f = l; f--;) if (t[f] === d) continue e;
						c.push(u);
					} else a(t, d, r) || c.push(u);
				}
				return c;
			}
			var su = om(hu), cu = om(gu, !0);
			function lu(e, t) {
				var n = !0;
				return su(e, function(e, r, i) {
					return n = !!t(e, r, i);
				}), n;
			}
			function uu(e, t, r) {
				for (var i = -1, a = e.length; ++i < a;) {
					var o = e[i], s = t(o);
					if (s != null && (c === n ? s === s && !iy(s) : r(s, c))) var c = s, l = o;
				}
				return l;
			}
			function du(e, t) {
				var n = [];
				return su(e, function(e, r, i) {
					t(e, r, i) && n.push(e);
				}), n;
			}
			function fu(e, t, n, r, i) {
				var a = -1, o = e.length;
				for (n ||= ag, i ||= []; ++a < o;) {
					var s = e[a];
					t > 0 && n(s) ? t > 1 ? fu(s, t - 1, n, r, i) : j(i, s) : r || (i[i.length] = s);
				}
				return i;
			}
			var pu = sm(), mu = sm(!0);
			function hu(e, t) {
				return e && pu(e, t, $);
			}
			function gu(e, t) {
				return e && mu(e, t, $);
			}
			function _u(e, t) {
				return eo(t, function(t) {
					return dv(e[t]);
				});
			}
			function ed(e, t) {
				t = cp(t, e);
				for (var r = 0, i = t.length; e != null && r < i;) e = e[_g(t[r++])];
				return r && r == i ? e : n;
			}
			function td(e, t, n) {
				var r = t(e);
				return X(e) ? r : j(r, n(e));
			}
			function nd(e) {
				return e == null ? e === n ? "[object Undefined]" : "[object Null]" : ni && ni in pn(e) ? function(e) {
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
			function rd(e, t) {
				return e > t;
			}
			function id(e, t) {
				return e != null && D.call(e, t);
			}
			function ad(e, t) {
				return e != null && t in pn(e);
			}
			function od(e, t, i) {
				for (var a = i ? no : to, o = e[0].length, s = e.length, c = s, l = r(s), u = 1e400, d = []; c--;) {
					var f = e[c];
					c && t && (f = A(f, ns(t))), u = sa(f.length, u), l[c] = !i && (t || o >= 120 && f.length >= 120) ? new ll(c && f) : n;
				}
				f = e[0];
				var p = -1, m = l[0];
				e: for (; ++p < o && d.length < u;) {
					var h = f[p], g = t ? t(h) : h;
					if (h = i || h !== 0 ? h : 0, !(m ? is(m, g) : a(d, g, i))) {
						for (c = s; --c;) {
							var _ = l[c];
							if (!(_ ? is(_, g) : a(e[c], g, i))) continue e;
						}
						m && m.push(g), d.push(h);
					}
				}
				return d;
			}
			function sd(e, t, r) {
				t = cp(t, e), e = fg(e, t);
				var i = e == null ? e : e[_g(l_(t))];
				return i == null ? n : ma(i, e, r);
			}
			function cd(e) {
				return hv(e) && nd(e) == f;
			}
			function ld(e, t, r, i, a) {
				return e === t ? !0 : e == null || t == null || !hv(e) && !hv(t) ? e !== e && t !== t : function(e, t, r, i, a, o) {
					var s = X(e), c = X(t), l = s ? p : ng(e), u = c ? p : ng(t);
					l = l == f ? x : l, u = u == f ? x : u;
					var d = l == x, _ = u == x, v = l == u;
					if (v && cv(e)) {
						if (!cv(t)) return !1;
						s = !0, d = !1;
					}
					if (v && !d) return o ||= new ul(), s || ay(e) ? lh(e, t, r, i, a, o) : function(e, t, n, r, i, a, o) {
						switch (n) {
							case ae:
								if (e.byteLength != t.byteLength || e.byteOffset != t.byteOffset) return !1;
								e = e.buffer, t = t.buffer;
							case ie: return !(e.byteLength != t.byteLength || !a(new fr(e), new fr(t)));
							case m:
							case h:
							case b: return tv(+e, +t);
							case g: return e.name == t.name && e.message == t.message;
							case te:
							case ne: return e == t + "";
							case y: var s = ds;
							case S:
								var c = r & 1;
								if (s ||= ms, e.size != t.size && !c) return !1;
								var l = o.get(e);
								if (l) return l == t;
								r |= 2, o.set(e, t);
								var u = lh(s(e), s(t), r, i, a, o);
								return o.delete(e), u;
							case re: if (tl) return tl.call(e) == tl.call(t);
						}
						return !1;
					}(e, t, l, r, i, a, o);
					if (!(r & 1)) {
						var ee = d && D.call(e, "__wrapped__"), C = _ && D.call(t, "__wrapped__");
						if (ee || C) {
							var oe = ee ? e.value() : e, se = C ? t.value() : t;
							return o ||= new ul(), a(oe, se, r, i, o);
						}
					}
					return v ? (o ||= new ul(), function(e, t, r, i, a, o) {
						var s = r & 1, c = R(e), l = c.length;
						if (l != R(t).length && !s) return !1;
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
				}(e, t, r, i, ld, a);
			}
			function ud(e, t, r, i) {
				var a = r.length, o = a, s = !i;
				if (e == null) return !o;
				for (e = pn(e); a--;) {
					var c = r[a];
					if (s && c[2] ? c[1] !== e[c[0]] : !(c[0] in e)) return !1;
				}
				for (; ++a < o;) {
					c = r[a];
					var l = c[0], u = e[l], d = c[1];
					if (s && c[2]) {
						if (u === n && !(l in e)) return !1;
					} else {
						var f = new ul();
						if (i) var p = i(u, d, l, e, t, f);
						if (!(p === n ? ld(d, u, 3, i, f) : p)) return !1;
					}
				}
				return !0;
			}
			function dd(e) {
				return !mv(e) || function(e) {
					return !!ar && ar in e;
				}(e) ? !1 : (dv(e) ? lr : an).test(q(e));
			}
			function fd(e) {
				return typeof e == "function" ? e : e == null ? m4 : typeof e == "object" ? X(e) ? gd(e[0], e[1]) : hd(e) : a3(e);
			}
			function P(e) {
				if (!cg(e)) return ia(e);
				var t = [];
				for (var n in pn(e)) D.call(e, n) && n != "constructor" && t.push(n);
				return t;
			}
			function pd(e, t) {
				return e < t;
			}
			function md(e, t) {
				var n = -1, i = ov(e) ? r(e.length) : [];
				return su(e, function(e, r, a) {
					i[++n] = t(e, r, a);
				}), i;
			}
			function hd(e) {
				var t = gh(e);
				return t.length == 1 && t[0][2] ? ug(t[0][0], t[0][1]) : function(n) {
					return n === e || ud(n, e, t);
				};
			}
			function gd(e, t) {
				return V(e) && lg(t) ? ug(_g(e), t) : function(r) {
					var i = n2(r, e);
					return i === n && i === t ? r2(r, e) : ld(t, i, 3);
				};
			}
			function _d(e, t, r, i, a) {
				e !== t && pu(t, function(o, s) {
					if (a ||= new ul(), mv(o)) (function(e, t, r, i, a, o, s) {
						var c = pg(e, r), l = pg(t, r), u = s.get(l);
						if (u) pl(e, r, u);
						else {
							var d = o ? o(c, l, r + "", e, t, s) : n, f = d === n;
							if (f) {
								var p = X(l), m = !p && cv(l), h = !p && !m && ay(l);
								d = l, p || m || h ? X(c) ? d = c : sv(c) ? d = nm(c) : m ? (f = !1, d = dp(l, !0)) : h ? (f = !1, d = gp(l, !0)) : d = [] : ey(l) || iv(l) ? (d = c, iv(c) ? d = fy(c) : (!mv(c) || dv(c)) && (d = ig(l))) : f = !1;
							}
							f && (s.set(l, d), a(d, l, i, o, s), s.delete(l)), pl(e, r, d);
						}
					})(e, t, s, r, _d, i, a);
					else {
						var c = i ? i(pg(e, s), o, s + "", e, t, a) : n;
						c === n && (c = o), pl(e, s, c);
					}
				}, s2);
			}
			function ef(e, t) {
				var r = e.length;
				if (r) return t += t < 0 ? r : 0, B(t, r) ? e[t] : n;
			}
			function tf(e, t, n) {
				t = t.length ? A(t, function(e) {
					return X(e) ? function(t) {
						return ed(t, e.length === 1 ? e[0] : e);
					} : e;
				}) : [m4];
				var r = -1;
				return t = A(t, ns(z())), function(e, t) {
					var n = e.length;
					for (e.sort(t); n--;) e[n] = e[n].value;
					return e;
				}(md(e, function(e, n, i) {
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
							var c = _p(i[r], a[r]);
							if (c) return r >= s ? c : c * (n[r] == "desc" ? -1 : 1);
						}
						return e.index - t.index;
					}(e, t, n);
				});
			}
			function nf(e, t, n) {
				for (var r = -1, i = t.length, a = {}; ++r < i;) {
					var o = t[r], s = ed(e, o);
					n(s, o) && cf(a, cp(o, e), s);
				}
				return a;
			}
			function rf(e, t, n, r) {
				var i = r ? uo : lo, a = -1, o = t.length, s = e;
				for (e === t && (t = nm(t)), n && (s = A(e, ns(n))); ++a < o;) for (var c = 0, l = t[a], u = n ? n(l) : l; (c = i(s, u, c, r)) > -1;) s !== e && _r.call(s, c, 1), _r.call(e, c, 1);
				return e;
			}
			function af(e, t) {
				for (var n = e ? t.length : 0, r = n - 1; n--;) {
					var i = t[n];
					if (n == r || i !== a) {
						var a = i;
						B(i) ? _r.call(e, i, 1) : ep(e, i);
					}
				}
				return e;
			}
			function of(e, t) {
				return e + hi(rc() * (t - e + 1));
			}
			function sf(e, t) {
				var n = "";
				if (!e || t < 1 || t > c) return n;
				do
					t % 2 && (n += e), (t = hi(t / 2)) && (e += e);
				while (t);
				return n;
			}
			function F(e, t) {
				return U(dg(e, t, m4), e + "");
			}
			function cf(e, t, r, i) {
				if (!mv(e)) return e;
				t = cp(t, e);
				for (var a = -1, o = t.length, s = o - 1, c = e; c != null && ++a < o;) {
					var l = _g(t[a]), u = r;
					if (l === "__proto__" || l === "constructor" || l === "prototype") return e;
					if (a != s) {
						var d = c[l];
						(u = i ? i(d, l, c) : n) === n && (u = mv(d) ? d : B(t[a + 1]) ? [] : {});
					}
					ml(c, l, u), c = c[l];
				}
				return e;
			}
			var lf = dc ? function(e, t) {
				return dc.set(e, t), e;
			} : m4, uf = ri ? function(e, t) {
				return ri(e, "toString", {
					configurable: !0,
					enumerable: !1,
					value: d4(t),
					writable: !0
				});
			} : m4;
			function df(e, t, n) {
				var i = -1, a = e.length;
				t < 0 && (t = -t > a ? 0 : a + t), (n = n > a ? a : n) < 0 && (n += a), a = t > n ? 0 : n - t >>> 0, t >>>= 0;
				for (var o = r(a); ++i < a;) o[i] = e[i + t];
				return o;
			}
			function ff(e, t) {
				var n;
				return su(e, function(e, r, i) {
					return !(n = t(e, r, i));
				}), !!n;
			}
			function pf(e, t, n) {
				var r = 0, i = e == null ? r : e.length;
				if (typeof t == "number" && t === t && i <= u >>> 1) {
					for (; r < i;) {
						var a = r + i >>> 1, o = e[a];
						o !== null && !iy(o) && (n ? o <= t : o < t) ? r = a + 1 : i = a;
					}
					return i;
				}
				return mf(e, t, m4, n);
			}
			function mf(e, t, r, i) {
				var a = 0, o = e == null ? 0 : e.length;
				if (o === 0) return 0;
				t = r(t);
				for (var s = t !== t, c = t === null, l = iy(t), d = t === n; a < o;) {
					var f = hi((a + o) / 2), p = r(e[f]), m = p !== n, h = p === null, g = p === p, _ = iy(p);
					(s ? i || g : d ? g && (i || m) : c ? g && m && (i || !h) : l ? g && m && !h && (i || !_) : !(h || _) && (i ? p <= t : p < t)) ? a = f + 1 : o = f;
				}
				return sa(o, u - 1);
			}
			function hf(e, t) {
				for (var n = -1, r = e.length, i = 0, a = []; ++n < r;) {
					var o = e[n], s = t ? t(o) : o;
					if (!n || !tv(s, c)) {
						var c = s;
						a[i++] = o === 0 ? 0 : o;
					}
				}
				return a;
			}
			function gf(e) {
				return typeof e == "number" ? e : iy(e) ? l : +e;
			}
			function I(e) {
				if (typeof e == "string") return e;
				if (X(e)) return A(e, I) + "";
				if (iy(e)) return nl ? nl.call(e) : "";
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function _f(e, t, n) {
				var r = -1, i = to, a = e.length, o = !0, s = [], c = s;
				if (n) o = !1, i = no;
				else if (a >= 200) {
					var l = t ? null : rh(e);
					if (l) return ms(l);
					o = !1, i = is, c = new ll();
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
			function ep(e, t) {
				return t = cp(t, e), (e = fg(e, t)) == null || delete e[_g(l_(t))];
			}
			function tp(e, t, n, r) {
				return cf(e, t, n(ed(e, t)), r);
			}
			function np(e, t, n, r) {
				for (var i = e.length, a = r ? i : -1; (r ? a-- : ++a < i) && t(e[a], a, e););
				return n ? df(e, r ? 0 : a, r ? a + 1 : i) : df(e, r ? a + 1 : 0, r ? i : a);
			}
			function rp(e, t) {
				var n = e;
				return n instanceof N && (n = n.value()), ro(t, function(e, t) {
					return t.func.apply(t.thisArg, j([e], t.args));
				}, n);
			}
			function ip(e, t, n) {
				var i = e.length;
				if (i < 2) return i ? _f(e[0]) : [];
				for (var a = -1, o = r(i); ++a < i;) for (var s = e[a], c = -1; ++c < i;) c != a && (o[a] = ou(o[a] || s, e[c], t, n));
				return _f(fu(o, 1), t, n);
			}
			function ap(e, t, r) {
				for (var i = -1, a = e.length, o = t.length, s = {}; ++i < a;) {
					var c = i < o ? t[i] : n;
					r(s, e[i], c);
				}
				return s;
			}
			function op(e) {
				return sv(e) ? e : [];
			}
			function sp(e) {
				return typeof e == "function" ? e : m4;
			}
			function cp(e, t) {
				return X(e) ? e : V(e, t) ? [e] : gg(Q(e));
			}
			function lp(e, t, r) {
				var i = e.length;
				return r = r === n ? i : r, !t && r >= i ? e : df(e, t, r);
			}
			var up = oi || function(e) {
				return ra.clearTimeout(e);
			};
			function dp(e, t) {
				if (t) return e.slice();
				var n = e.length, r = pr ? pr(n) : new e.constructor(n);
				return e.copy(r), r;
			}
			function fp(e) {
				var t = new e.constructor(e.byteLength);
				return new fr(t).set(new fr(e)), t;
			}
			function pp(e, t) {
				var n = t ? fp(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.byteLength);
			}
			function mp(e) {
				var t = new e.constructor(e.source, tn.exec(e));
				return t.lastIndex = e.lastIndex, t;
			}
			function hp(e) {
				return tl ? pn(tl.call(e)) : {};
			}
			function gp(e, t) {
				var n = t ? fp(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.length);
			}
			function _p(e, t) {
				if (e !== t) {
					var r = e !== n, i = e === null, a = e === e, o = iy(e), s = t !== n, c = t === null, l = t === t, u = iy(t);
					if (!c && !u && !o && e > t || o && s && l && !c && !u || i && s && l || !r && l || !a) return 1;
					if (!i && !o && !u && e < t || u && r && a && !i && !o || c && r && a || !s && a || !l) return -1;
				}
				return 0;
			}
			function em(e, t, n, i) {
				for (var a = -1, o = e.length, s = n.length, c = -1, l = t.length, u = oa(o - s, 0), d = r(l + u), f = !i; ++c < l;) d[c] = t[c];
				for (; ++a < s;) (f || a < o) && (d[n[a]] = e[a]);
				for (; u--;) d[c++] = e[a++];
				return d;
			}
			function tm(e, t, n, i) {
				for (var a = -1, o = e.length, s = -1, c = n.length, l = -1, u = t.length, d = oa(o - c, 0), f = r(d + u), p = !i; ++a < d;) f[a] = e[a];
				for (var m = a; ++l < u;) f[m + l] = t[l];
				for (; ++s < c;) (p || a < o) && (f[m + n[s]] = e[a++]);
				return f;
			}
			function nm(e, t) {
				var n = -1, i = e.length;
				for (t ||= r(i); ++n < i;) t[n] = e[n];
				return t;
			}
			function rm(e, t, r, i) {
				var a = !r;
				r ||= {};
				for (var o = -1, s = t.length; ++o < s;) {
					var c = t[o], l = i ? i(r[c], e[c], c, r, e) : n;
					l === n && (l = e[c]), a ? eu(r, c, l) : ml(r, c, l);
				}
				return r;
			}
			function im(e, t) {
				return function(n, r) {
					var i = X(n) ? ha : gl, a = t ? t() : {};
					return i(n, e, z(r, 2), a);
				};
			}
			function am(e) {
				return F(function(t, r) {
					var i = -1, a = r.length, o = a > 1 ? r[a - 1] : n, s = a > 2 ? r[2] : n;
					for (o = e.length > 3 && typeof o == "function" ? (a--, o) : n, s && og(r[0], r[1], s) && (o = a < 3 ? n : o, a = 1), t = pn(t); ++i < a;) {
						var c = r[i];
						c && e(t, c, i, o);
					}
					return t;
				});
			}
			function om(e, t) {
				return function(n, r) {
					if (n == null) return n;
					if (!ov(n)) return e(n, r);
					for (var i = n.length, a = t ? i : -1, o = pn(n); (t ? a-- : ++a < i) && r(o[a], a, o) !== !1;);
					return n;
				};
			}
			function sm(e) {
				return function(t, n, r) {
					for (var i = -1, a = pn(t), o = r(t), s = o.length; s--;) {
						var c = o[e ? s : ++i];
						if (n(a[c], c, a) === !1) break;
					}
					return t;
				};
			}
			function cm(e) {
				return function(t) {
					t = Q(t);
					var r = us(t) ? _s(t) : n, i = r ? r[0] : t.charAt(0), a = r ? lp(r, 1).join("") : t.slice(1);
					return i[e]() + a;
				};
			}
			function lm(e) {
				return function(t) {
					return ro(c4(e4(t).replace(ii, "")), e, "");
				};
			}
			function um(e) {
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
					var n = rl(e.prototype), r = e.apply(n, t);
					return mv(r) ? r : n;
				};
			}
			function dm(e) {
				return function(t, r, i) {
					var a = pn(t);
					if (!ov(t)) {
						var o = z(r, 3);
						t = $(t), r = function(e) {
							return o(a[e], e, a);
						};
					}
					var s = e(t, r, i);
					return s > -1 ? a[o ? t[s] : s] : n;
				};
			}
			function fm(e) {
				return uh(function(t) {
					var r = t.length, a = r, o = al.prototype.thru;
					for (e && t.reverse(); a--;) {
						var s = t[a];
						if (typeof s != "function") throw new gn(i);
						if (o && !c && ph(s) == "wrapper") var c = new al([], !0);
					}
					for (a = c ? a : r; ++a < r;) {
						s = t[a];
						var l = ph(s), u = l == "wrapper" ? fh(s) : n;
						c = u && H(u[0]) && u[1] == 424 && !u[4].length && u[9] == 1 ? c[ph(u[0])].apply(c, u[3]) : s.length == 1 && H(s) ? c[l]() : c.thru(s);
					}
					return function() {
						var e = arguments, n = e[0];
						if (c && e.length == 1 && X(n)) return c.plant(n).value();
						for (var i = 0, a = r ? t[i].apply(this, e) : n; ++i < r;) a = t[i].call(this, a);
						return a;
					};
				});
			}
			function pm(e, t, i, a, o, s, c, l, u, d) {
				var f = t & 128, p = t & 1, m = t & 2, h = t & 24, g = t & 512, _ = m ? n : um(e);
				function v() {
					for (var y = arguments.length, b = r(y), x = y; x--;) b[x] = arguments[x];
					if (h) var ee = mh(v), te = function(e, t) {
						for (var n = e.length, r = 0; n--;) e[n] === t && ++r;
						return r;
					}(b, ee);
					if (a && (b = em(b, a, o, h)), s && (b = tm(b, s, c, h)), y -= te, h && y < d) {
						var S = ps(b, ee);
						return th(e, t, pm, v.placeholder, i, b, S, l, u, d - y);
					}
					var ne = p ? i : this, re = m ? ne[e] : e;
					return y = b.length, l ? b = function(e, t) {
						for (var r = e.length, i = sa(t.length, r), a = nm(e); i--;) {
							var o = t[i];
							e[i] = B(o, r) ? a[o] : n;
						}
						return e;
					}(b, l) : g && y > 1 && b.reverse(), f && u < y && (b.length = u), this && this !== ra && this instanceof v && (re = _ || um(re)), re.apply(ne, b);
				}
				return v;
			}
			function mm(e, t) {
				return function(n, r) {
					return function(e, t, n, r) {
						return hu(e, function(e, i, a) {
							t(r, n(e), i, a);
						}), r;
					}(n, e, t(r), {});
				};
			}
			function L(e, t) {
				return function(r, i) {
					var a;
					if (r === n && i === n) return t;
					if (r !== n && (a = r), i !== n) {
						if (a === n) return i;
						typeof r == "string" || typeof i == "string" ? (r = I(r), i = I(i)) : (r = gf(r), i = gf(i)), a = e(r, i);
					}
					return a;
				};
			}
			function hm(e) {
				return uh(function(t) {
					return t = A(t, ns(z())), F(function(n) {
						var r = this;
						return e(t, function(e) {
							return ma(e, r, n);
						});
					});
				});
			}
			function gm(e, t) {
				t = t === n ? " " : I(t);
				var r = t.length;
				if (r < 2) return r ? sf(t, e) : t;
				var i = sf(t, mi(e / gs(t)));
				return us(t) ? lp(_s(i), 0, e).join("") : i.slice(0, e);
			}
			function _m(e) {
				return function(t, i, a) {
					return a && typeof a != "number" && og(t, i, a) && (i = a = n), t = ly(t), i === n ? (i = t, t = 0) : i = ly(i), a = a === n ? t < i ? 1 : -1 : ly(a), function(e, t, n, i) {
						for (var a = -1, o = oa(mi((t - e) / (n || 1)), 0), s = r(o); o--;) s[i ? o : ++a] = e, e += n;
						return s;
					}(t, i, a, e);
				};
			}
			function eh(e) {
				return function(t, n) {
					return (typeof t != "string" || typeof n != "string") && (t = dy(t), n = dy(n)), e(t, n);
				};
			}
			function th(e, t, r, i, a, o, s, c, l, u) {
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
				return H(e) && mg(_, g), _.placeholder = i, W(_, e, t);
			}
			function nh(e) {
				var t = fn[e];
				return function(e, n) {
					if (e = dy(e), (n = n == null ? 0 : sa(Z(n), 292)) && na(e)) {
						var r = (Q(e) + "e").split("e");
						return +((r = (Q(t(r[0] + "e" + (+r[1] + n))) + "e").split("e"))[0] + "e" + (+r[1] - n));
					}
					return t(e);
				};
			}
			var rh = cc && 1 / ms(new cc([, -0]))[1] == s ? function(e) {
				return new cc(e);
			} : t3;
			function ih(e) {
				return function(t) {
					var n = ng(t);
					return n == y ? ds(t) : n == S ? hs(t) : function(e, t) {
						return A(t, function(t) {
							return [t, e[t]];
						});
					}(t, e(t));
				};
			}
			function ah(e, t, a, s, c, l, u, d) {
				var f = t & 2;
				if (!f && typeof e != "function") throw new gn(i);
				var p = s ? s.length : 0;
				if (p || (t &= -97, s = c = n), u = u === n ? u : oa(Z(u), 0), d = d === n ? d : Z(d), p -= c ? c.length : 0, t & 64) {
					var m = s, h = c;
					s = c = n;
				}
				var g = f ? n : fh(e), _ = [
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
						e[3] = l ? em(l, c, t[4]) : c, e[4] = l ? ps(e[3], o) : t[4];
					}
					return (c = t[5]) && (l = e[5], e[5] = l ? tm(l, c, t[6]) : c, e[6] = l ? ps(e[5], o) : t[6]), (c = t[7]) && (e[7] = c), r & 128 && (e[8] = e[8] == null ? t[8] : sa(e[8], t[8])), e[9] ??= t[9], e[0] = t[0], e[1] = i, e;
				}(_, g), e = _[0], t = _[1], a = _[2], s = _[3], c = _[4], !(d = _[9] = _[9] === n ? f ? 0 : e.length : oa(_[9] - p, 0)) && t & 24 && (t &= -25);
				var v = !t || t == 1 ? function(e, t, n) {
					var r = t & 1, i = um(e);
					function a() {
						return (this && this !== ra && this instanceof a ? i : e).apply(r ? n : this, arguments);
					}
					return a;
				}(e, t, a) : t == 8 || t == 16 ? function(e, t, i) {
					var a = um(e);
					function o() {
						for (var s = arguments.length, c = r(s), l = s, u = mh(o); l--;) c[l] = arguments[l];
						var d = s < 3 && c[0] !== u && c[s - 1] !== u ? [] : ps(c, u);
						return (s -= d.length) < i ? th(e, t, pm, o.placeholder, n, c, d, n, n, i - s) : ma(this && this !== ra && this instanceof o ? a : e, this, c);
					}
					return o;
				}(e, t, d) : (t == 32 || t == 33) && !c.length ? function(e, t, n, i) {
					var a = t & 1, o = um(e);
					function s() {
						for (var t = -1, c = arguments.length, l = -1, u = i.length, d = r(u + c), f = this && this !== ra && this instanceof s ? o : e; ++l < u;) d[l] = i[l];
						for (; c--;) d[l++] = arguments[++t];
						return ma(f, a ? n : this, d);
					}
					return s;
				}(e, t, a, s) : pm.apply(n, _);
				return W((g ? lf : mg)(v, _), e, t);
			}
			function oh(e, t, r, i) {
				return e === n || tv(e, tr[r]) && !D.call(i, r) ? t : e;
			}
			function sh(e, t, r, i, a, o) {
				return mv(e) && mv(t) && (o.set(t, e), _d(e, t, n, sh, o), o.delete(t)), e;
			}
			function ch(e) {
				return ey(e) ? n : e;
			}
			function lh(e, t, r, i, a, o) {
				var s = r & 1, c = e.length, l = t.length;
				if (c != l && !(s && l > c)) return !1;
				var u = o.get(e), d = o.get(t);
				if (u && d) return u == t && d == e;
				var f = -1, p = !0, m = r & 2 ? new ll() : n;
				for (o.set(e, t), o.set(t, e); ++f < c;) {
					var h = e[f], g = t[f];
					if (i) var _ = s ? i(g, h, f, t, e, o) : i(h, g, f, e, t, o);
					if (_ !== n) {
						if (_) continue;
						p = !1;
						break;
					}
					if (m) {
						if (!ao(t, function(e, t) {
							if (!is(m, t) && (h === e || a(h, e, r, i, o))) return m.push(t);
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
			function uh(e) {
				return U(dg(e, n, i_), e + "");
			}
			function R(e) {
				return td(e, $, eg);
			}
			function dh(e) {
				return td(e, s2, tg);
			}
			var fh = dc ? function(e) {
				return dc.get(e);
			} : t3;
			function ph(e) {
				for (var t = e.name + "", n = fc[t], r = D.call(fc, t) ? n.length : 0; r--;) {
					var i = n[r], a = i.func;
					if (a == null || a == e) return i.name;
				}
				return t;
			}
			function mh(e) {
				return (D.call(M, "placeholder") ? M : e).placeholder;
			}
			function z() {
				var e = M.iteratee || h4;
				return e = e === h4 ? fd : e, arguments.length ? e(arguments[0], arguments[1]) : e;
			}
			function hh(e, t) {
				var n = e.__data__;
				return function(e) {
					var t = typeof e;
					return t == "string" || t == "number" || t == "symbol" || t == "boolean" ? e !== "__proto__" : e === null;
				}(t) ? n[typeof t == "string" ? "string" : "hash"] : n.map;
			}
			function gh(e) {
				for (var t = $(e), n = t.length; n--;) {
					var r = t[n], i = e[r];
					t[n] = [
						r,
						i,
						lg(i)
					];
				}
				return t;
			}
			function _h(e, t) {
				var r = e == null ? n : e[t];
				return dd(r) ? r : n;
			}
			var eg = gi ? function(e) {
				return e == null ? [] : (e = pn(e), eo(gi(e), function(t) {
					return gr.call(e, t);
				}));
			} : c3, tg = gi ? function(e) {
				for (var t = []; e;) j(t, eg(e)), e = mr(e);
				return t;
			} : c3, ng = nd;
			(ac && ng(new ac(/* @__PURE__ */ new ArrayBuffer(1))) != ae || oc && ng(new oc()) != y || sc && ng(sc.resolve()) != ee || cc && ng(new cc()) != S || lc && ng(new lc()) != C) && (ng = function(e) {
				var t = nd(e), r = t == x ? e.constructor : n, i = r ? q(r) : "";
				if (i) switch (i) {
					case pc: return ae;
					case mc: return y;
					case hc: return ee;
					case gc: return S;
					case _c: return C;
				}
				return t;
			});
			function rg(e, t, n) {
				t = cp(t, e);
				for (var r = -1, i = t.length, a = !1; ++r < i;) {
					var o = _g(t[r]);
					if (!(a = e != null && n(e, o))) break;
					e = e[o];
				}
				return a || ++r != i ? a : !!(i = e == null ? 0 : e.length) && pv(i) && B(o, i) && (X(e) || iv(e));
			}
			function ig(e) {
				return typeof e.constructor == "function" && !cg(e) ? rl(mr(e)) : {};
			}
			function ag(e) {
				return X(e) || iv(e) || !!(ei && e && e[ei]);
			}
			function B(e, t) {
				var n = typeof e;
				return !!(t ??= c) && (n == "number" || n != "symbol" && sn.test(e)) && e > -1 && e % 1 == 0 && e < t;
			}
			function og(e, t, n) {
				if (!mv(n)) return !1;
				var r = typeof t;
				return (r == "number" ? ov(n) && B(t, n.length) : r == "string" && t in n) ? tv(n[t], e) : !1;
			}
			function V(e, t) {
				if (X(e)) return !1;
				var n = typeof e;
				return n == "number" || n == "symbol" || n == "boolean" || e == null || iy(e) ? !0 : ot.test(e) || !at.test(e) || t != null && e in pn(t);
			}
			function H(e) {
				var t = ph(e), n = M[t];
				if (typeof n != "function" || !(t in N.prototype)) return !1;
				if (e === n) return !0;
				var r = fh(n);
				return !!r && e === r[0];
			}
			var sg = nr ? dv : l3;
			function cg(e) {
				var t = e && e.constructor;
				return e === (typeof t == "function" && t.prototype || tr);
			}
			function lg(e) {
				return e === e && !mv(e);
			}
			function ug(e, t) {
				return function(r) {
					return r != null && r[e] === t && (t !== n || e in pn(r));
				};
			}
			function dg(e, t, i) {
				return t = oa(t === n ? e.length - 1 : t, 0), function() {
					for (var n = arguments, a = -1, o = oa(n.length - t, 0), s = r(o); ++a < o;) s[a] = n[t + a];
					a = -1;
					for (var c = r(t + 1); ++a < t;) c[a] = n[a];
					return c[t] = i(s), ma(e, this, c);
				};
			}
			function fg(e, t) {
				return t.length < 2 ? e : ed(e, df(t, 0, -1));
			}
			function pg(e, t) {
				if ((t !== "constructor" || typeof e[t] != "function") && t != "__proto__") return e[t];
			}
			var mg = G(lf), hg = pi || function(e, t) {
				return ra.setTimeout(e, t);
			}, U = G(uf);
			function W(e, t, n) {
				var r = t + "";
				return U(e, function(e, t) {
					var n = t.length;
					if (!n) return e;
					var r = n - 1;
					return t[r] = (n > 1 ? "& " : "") + t[r], t = t.join(n > 2 ? ", " : " "), e.replace(ft, "{\n/* [wrapped with " + t + "] */\n");
				}(r, function(e, t) {
					return ga(d, function(n) {
						var r = "_." + n[0];
						t & n[1] && !to(e, r) && e.push(r);
					}), e.sort();
				}(function(e) {
					var t = e.match(pt);
					return t ? t[1].split(mt) : [];
				}(r), n)));
			}
			function G(e) {
				var t = 0, r = 0;
				return function() {
					var i = oo(), a = 16 - (i - r);
					if (r = i, a > 0) {
						if (++t >= 800) return arguments[0];
					} else t = 0;
					return e.apply(n, arguments);
				};
			}
			function K(e, t) {
				var r = -1, i = e.length, a = i - 1;
				for (t = t === n ? i : t; ++r < t;) {
					var o = of(r, a), s = e[o];
					e[o] = e[r], e[r] = s;
				}
				return e.length = t, e;
			}
			var gg = function(e) {
				var t = p0(e, function(e) {
					return n.size === 500 && n.clear(), e;
				}), n = t.cache;
				return t;
			}(function(e) {
				var t = [];
				return e.charCodeAt(0) === 46 && t.push(""), e.replace(st, function(e, n, r, i) {
					t.push(r ? i.replace(_t, "$1") : n || e);
				}), t;
			});
			function _g(e) {
				if (typeof e == "string" || iy(e)) return e;
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function q(e) {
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
			function J(e) {
				if (e instanceof N) return e.clone();
				var t = new al(e.__wrapped__, e.__chain__);
				return t.__actions__ = nm(e.__actions__), t.__index__ = e.__index__, t.__values__ = e.__values__, t;
			}
			var e_ = F(function(e, t) {
				return sv(e) ? ou(e, fu(t, 1, sv, !0)) : [];
			}), Y = F(function(e, t) {
				var r = l_(t);
				return sv(r) && (r = n), sv(e) ? ou(e, fu(t, 1, sv, !0), z(r, 2)) : [];
			}), t_ = F(function(e, t) {
				var r = l_(t);
				return sv(r) && (r = n), sv(e) ? ou(e, fu(t, 1, sv, !0), n, r) : [];
			});
			function n_(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : Z(n);
				return i < 0 && (i = oa(r + i, 0)), co(e, z(t, 3), i);
			}
			function r_(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i - 1;
				return r !== n && (a = Z(r), a = r < 0 ? oa(i + a, 0) : sa(a, i - 1)), co(e, z(t, 3), a, !0);
			}
			function i_(e) {
				return e != null && e.length ? fu(e, 1) : [];
			}
			function a_(e) {
				return e && e.length ? e[0] : n;
			}
			var o_ = F(function(e) {
				var t = A(e, op);
				return t.length && t[0] === e[0] ? od(t) : [];
			}), s_ = F(function(e) {
				var t = l_(e), r = A(e, op);
				return t === l_(r) ? t = n : r.pop(), r.length && r[0] === e[0] ? od(r, z(t, 2)) : [];
			}), c_ = F(function(e) {
				var t = l_(e), r = A(e, op);
				return (t = typeof t == "function" ? t : n) && r.pop(), r.length && r[0] === e[0] ? od(r, n, t) : [];
			});
			function l_(e) {
				var t = e == null ? 0 : e.length;
				return t ? e[t - 1] : n;
			}
			var u_ = F(d_);
			function d_(e, t) {
				return e && e.length && t && t.length ? rf(e, t) : e;
			}
			var f_ = uh(function(e, t) {
				var n = e == null ? 0 : e.length, r = tu(e, t);
				return af(e, A(t, function(e) {
					return B(e, n) ? +e : e;
				}).sort(_p)), r;
			});
			function p_(e) {
				return e == null ? e : ic.call(e);
			}
			var m_ = F(function(e) {
				return _f(fu(e, 1, sv, !0));
			}), h_ = F(function(e) {
				var t = l_(e);
				return sv(t) && (t = n), _f(fu(e, 1, sv, !0), z(t, 2));
			}), g_ = F(function(e) {
				var t = l_(e);
				return t = typeof t == "function" ? t : n, _f(fu(e, 1, sv, !0), n, t);
			});
			function __(e) {
				if (!(e && e.length)) return [];
				var t = 0;
				return e = eo(e, function(e) {
					if (sv(e)) return t = oa(e.length, t), !0;
				}), es(t, function(t) {
					return A(e, mo(t));
				});
			}
			function e1(e, t) {
				if (!(e && e.length)) return [];
				var r = __(e);
				return t == null ? r : A(r, function(e) {
					return ma(t, n, e);
				});
			}
			var t1 = F(function(e, t) {
				return sv(e) ? ou(e, t) : [];
			}), n1 = F(function(e) {
				return ip(eo(e, sv));
			}), r1 = F(function(e) {
				var t = l_(e);
				return sv(t) && (t = n), ip(eo(e, sv), z(t, 2));
			}), i1 = F(function(e) {
				var t = l_(e);
				return t = typeof t == "function" ? t : n, ip(eo(e, sv), n, t);
			}), a1 = F(__), o1 = F(function(e) {
				var t = e.length, r = t > 1 ? e[t - 1] : n;
				return r = typeof r == "function" ? (e.pop(), r) : n, e1(e, r);
			});
			function s1(e) {
				var t = M(e);
				return t.__chain__ = !0, t;
			}
			function c1(e, t) {
				return t(e);
			}
			var l1 = uh(function(e) {
				var t = e.length, r = t ? e[0] : 0, i = this.__wrapped__, a = function(t) {
					return tu(t, e);
				};
				return t > 1 || this.__actions__.length || !(i instanceof N) || !B(r) ? this.thru(a) : ((i = i.slice(r, +r + +!!t)).__actions__.push({
					func: c1,
					args: [a],
					thisArg: n
				}), new al(i, this.__chain__).thru(function(e) {
					return t && !e.length && e.push(n), e;
				}));
			}), u1 = im(function(e, t, n) {
				D.call(e, n) ? ++e[n] : eu(e, n, 1);
			}), d1 = dm(n_), f1 = dm(r_);
			function p1(e, t) {
				return (X(e) ? ga : su)(e, z(t, 3));
			}
			function m1(e, t) {
				return (X(e) ? function(e, t) {
					for (var n = e == null ? 0 : e.length; n-- && t(e[n], n, e) !== !1;);
					return e;
				} : cu)(e, z(t, 3));
			}
			var h1 = im(function(e, t, n) {
				D.call(e, n) ? e[n].push(t) : eu(e, n, [t]);
			}), g1 = F(function(e, t, n) {
				var i = -1, a = typeof t == "function", o = ov(e) ? r(e.length) : [];
				return su(e, function(e) {
					o[++i] = a ? ma(t, e, n) : sd(e, t, n);
				}), o;
			}), _1 = im(function(e, t, n) {
				eu(e, n, t);
			});
			function e0(e, t) {
				return (X(e) ? A : md)(e, z(t, 3));
			}
			var t0 = im(function(e, t, n) {
				e[+!n].push(t);
			}, function() {
				return [[], []];
			}), n0 = F(function(e, t) {
				if (e == null) return [];
				var n = t.length;
				return n > 1 && og(e, t[0], t[1]) ? t = [] : n > 2 && og(t[0], t[1], t[2]) && (t = [t[0]]), tf(e, fu(t, 1), []);
			}), r0 = ci || function() {
				return ra.Date.now();
			};
			function i0(e, t, r) {
				return t = r ? n : t, t = e && t == null ? e.length : t, ah(e, 128, n, n, n, n, t);
			}
			function a0(e, t) {
				var r;
				if (typeof t != "function") throw new gn(i);
				return e = Z(e), function() {
					return --e > 0 && (r = t.apply(this, arguments)), e <= 1 && (t = n), r;
				};
			}
			var o0 = F(function(e, t, n) {
				var r = 1;
				if (n.length) {
					var i = ps(n, mh(o0));
					r |= 32;
				}
				return ah(e, r, t, n, i);
			}), s0 = F(function(e, t, n) {
				var r = 3;
				if (n.length) {
					var i = ps(n, mh(s0));
					r |= 32;
				}
				return ah(t, r, e, n, i);
			});
			function c0(e, t, r) {
				t = r ? n : t;
				var i = ah(e, 8, n, n, n, n, n, t);
				return i.placeholder = c0.placeholder, i;
			}
			function l0(e, t, r) {
				t = r ? n : t;
				var i = ah(e, 16, n, n, n, n, n, t);
				return i.placeholder = l0.placeholder, i;
			}
			function u0(e, t, r) {
				var a, o, s, c, l, u, d = 0, f = !1, p = !1, m = !0;
				if (typeof e != "function") throw new gn(i);
				function h(t) {
					var r = a, i = o;
					return a = o = n, d = t, c = e.apply(i, r);
				}
				function g(e) {
					var r = e - u, i = e - d;
					return u === n || r >= t || r < 0 || p && i >= s;
				}
				function _() {
					var e = r0();
					if (g(e)) return v(e);
					l = hg(_, function(e) {
						var n = e - u, r = e - d, i = t - n;
						return p ? sa(i, s - r) : i;
					}(e));
				}
				function v(e) {
					return l = n, m && a ? h(e) : (a = o = n, c);
				}
				function y() {
					var e = r0(), r = g(e);
					if (a = arguments, o = this, u = e, r) {
						if (l === n) return function(e) {
							return d = e, l = hg(_, t), f ? h(e) : c;
						}(u);
						if (p) return up(l), l = hg(_, t), h(u);
					}
					return l === n && (l = hg(_, t)), c;
				}
				return t = dy(t) || 0, mv(r) && (f = !!r.leading, p = "maxWait" in r, s = p ? oa(dy(r.maxWait) || 0, t) : s, m = "trailing" in r ? !!r.trailing : m), y.cancel = function() {
					l !== n && up(l), d = 0, a = u = o = l = n;
				}, y.flush = function() {
					return l === n ? c : v(r0());
				}, y;
			}
			var d0 = F(function(e, t) {
				return au(e, 1, t);
			}), f0 = F(function(e, t, n) {
				return au(e, dy(t) || 0, n);
			});
			function p0(e, t) {
				if (typeof e != "function" || t != null && typeof t != "function") throw new gn(i);
				var n = function() {
					var r = arguments, i = t ? t.apply(this, r) : r[0], a = n.cache;
					if (a.has(i)) return a.get(i);
					var o = e.apply(this, r);
					return n.cache = a.set(i, o) || a, o;
				};
				return n.cache = new (p0.Cache || cl)(), n;
			}
			p0.Cache = cl;
			function m0(e) {
				if (typeof e != "function") throw new gn(i);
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
			var h0 = F(function(e, t) {
				t = t.length == 1 && X(t[0]) ? A(t[0], ns(z())) : A(fu(t, 1), ns(z()));
				var n = t.length;
				return F(function(r) {
					for (var i = -1, a = sa(r.length, n); ++i < a;) r[i] = t[i].call(this, r[i]);
					return ma(e, this, r);
				});
			}), g0 = F(function(e, t) {
				return ah(e, 32, n, t, ps(t, mh(g0)));
			}), _0 = F(function(e, t) {
				return ah(e, 64, n, t, ps(t, mh(_0)));
			}), ev = uh(function(e, t) {
				return ah(e, 256, n, n, n, t);
			});
			function tv(e, t) {
				return e === t || e !== e && t !== t;
			}
			var nv = eh(rd), rv = eh(function(e, t) {
				return e >= t;
			}), iv = cd(function() {
				return arguments;
			}()) ? cd : function(e) {
				return hv(e) && D.call(e, "callee") && !gr.call(e, "callee");
			}, X = r.isArray, av = ca ? ns(ca) : function(e) {
				return hv(e) && nd(e) == ie;
			};
			function ov(e) {
				return e != null && pv(e.length) && !dv(e);
			}
			function sv(e) {
				return hv(e) && ov(e);
			}
			var cv = ta || l3, lv = la ? ns(la) : function(e) {
				return hv(e) && nd(e) == h;
			};
			function uv(e) {
				if (!hv(e)) return !1;
				var t = nd(e);
				return t == g || t == "[object DOMException]" || typeof e.message == "string" && typeof e.name == "string" && !ey(e);
			}
			function dv(e) {
				if (!mv(e)) return !1;
				var t = nd(e);
				return t == _ || t == v || t == "[object AsyncFunction]" || t == "[object Proxy]";
			}
			function fv(e) {
				return typeof e == "number" && e == Z(e);
			}
			function pv(e) {
				return typeof e == "number" && e > -1 && e % 1 == 0 && e <= c;
			}
			function mv(e) {
				var t = typeof e;
				return e != null && (t == "object" || t == "function");
			}
			function hv(e) {
				return typeof e == "object" && !!e;
			}
			var gv = ua ? ns(ua) : function(e) {
				return hv(e) && ng(e) == y;
			};
			function _v(e) {
				return typeof e == "number" || hv(e) && nd(e) == b;
			}
			function ey(e) {
				if (!hv(e) || nd(e) != x) return !1;
				var t = mr(e);
				if (t === null) return !0;
				var n = D.call(t, "constructor") && t.constructor;
				return typeof n == "function" && n instanceof n && rr.call(n) == sr;
			}
			var ty = da ? ns(da) : function(e) {
				return hv(e) && nd(e) == te;
			}, ny = fa ? ns(fa) : function(e) {
				return hv(e) && ng(e) == S;
			};
			function ry(e) {
				return typeof e == "string" || !X(e) && hv(e) && nd(e) == ne;
			}
			function iy(e) {
				return typeof e == "symbol" || hv(e) && nd(e) == re;
			}
			var ay = pa ? ns(pa) : function(e) {
				return hv(e) && pv(e.length) && !!O[nd(e)];
			}, oy = eh(pd), sy = eh(function(e, t) {
				return e <= t;
			});
			function cy(e) {
				if (!e) return [];
				if (ov(e)) return ry(e) ? _s(e) : nm(e);
				if (ti && e[ti]) return function(e) {
					for (var t, n = []; !(t = e.next()).done;) n.push(t.value);
					return n;
				}(e[ti]());
				var t = ng(e);
				return (t == y ? ds : t == S ? ms : h2)(e);
			}
			function ly(e) {
				return e ? (e = dy(e)) === s || e === -s ? (e < 0 ? -1 : 1) * 17976931348623157e292 : e === e ? e : 0 : e === 0 ? e : 0;
			}
			function Z(e) {
				var t = ly(e), n = t % 1;
				return t === t ? n ? t - n : t : 0;
			}
			function uy(e) {
				return e ? nu(Z(e), 0, u) : 0;
			}
			function dy(e) {
				if (typeof e == "number") return e;
				if (iy(e)) return l;
				if (mv(e)) {
					var t = typeof e.valueOf == "function" ? e.valueOf() : e;
					e = mv(t) ? t + "" : t;
				}
				if (typeof e != "string") return e === 0 ? e : +e;
				e = ts(e);
				var n = rn.test(e);
				return n || on.test(e) ? ea(e.slice(2), n ? 2 : 8) : nn.test(e) ? l : +e;
			}
			function fy(e) {
				return rm(e, s2(e));
			}
			function Q(e) {
				return e == null ? "" : I(e);
			}
			var py = am(function(e, t) {
				if (cg(t) || ov(t)) rm(t, $(t), e);
				else for (var n in t) D.call(t, n) && ml(e, n, t[n]);
			}), my = am(function(e, t) {
				rm(t, s2(t), e);
			}), hy = am(function(e, t, n, r) {
				rm(t, s2(t), e, r);
			}), gy = am(function(e, t, n, r) {
				rm(t, $(t), e, r);
			}), _y = uh(tu), e2 = F(function(e, t) {
				e = pn(e);
				var r = -1, i = t.length, a = i > 2 ? t[2] : n;
				for (a && og(t[0], t[1], a) && (i = 1); ++r < i;) for (var o = t[r], s = s2(o), c = -1, l = s.length; ++c < l;) {
					var u = s[c], d = e[u];
					(d === n || tv(d, tr[u]) && !D.call(e, u)) && (e[u] = o[u]);
				}
				return e;
			}), t2 = F(function(e) {
				return e.push(n, sh), ma(l2, n, e);
			});
			function n2(e, t, r) {
				var i = e == null ? n : ed(e, t);
				return i === n ? r : i;
			}
			function r2(e, t) {
				return e != null && rg(e, t, ad);
			}
			var i2 = mm(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = or.call(t)), e[t] = n;
			}, d4(m4)), a2 = mm(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = or.call(t)), D.call(e, t) ? e[t].push(n) : e[t] = [n];
			}, z), o2 = F(sd);
			function $(e) {
				return ov(e) ? dl(e) : P(e);
			}
			function s2(e) {
				return ov(e) ? dl(e, !0) : function(e) {
					if (!mv(e)) return function(e) {
						var t = [];
						if (e != null) for (var n in pn(e)) t.push(n);
						return t;
					}(e);
					var t = cg(e), n = [];
					for (var r in e) (r != "constructor" || !t && D.call(e, r)) && n.push(r);
					return n;
				}(e);
			}
			var c2 = am(function(e, t, n) {
				_d(e, t, n);
			}), l2 = am(function(e, t, n, r) {
				_d(e, t, n, r);
			}), u2 = uh(function(e, t) {
				var n = {};
				if (e == null) return n;
				var r = !1;
				t = A(t, function(t) {
					return t = cp(t, e), r ||= t.length > 1, t;
				}), rm(e, dh(e), n), r && (n = ru(n, 7, ch));
				for (var i = t.length; i--;) ep(n, t[i]);
				return n;
			}), d2 = uh(function(e, t) {
				return e == null ? {} : function(e, t) {
					return nf(e, t, function(t, n) {
						return r2(e, n);
					});
				}(e, t);
			});
			function f2(e, t) {
				if (e == null) return {};
				var n = A(dh(e), function(e) {
					return [e];
				});
				return t = z(t), nf(e, n, function(e, n) {
					return t(e, n[0]);
				});
			}
			var p2 = ih($), m2 = ih(s2);
			function h2(e) {
				return e == null ? [] : rs(e, $(e));
			}
			var g2 = lm(function(e, t, n) {
				return t = t.toLowerCase(), e + (n ? _2(t) : t);
			});
			function _2(e) {
				return s4(Q(e).toLowerCase());
			}
			function e4(e) {
				return (e = Q(e)) && e.replace(cn, ss).replace(ai, "");
			}
			var t4 = lm(function(e, t, n) {
				return e + (n ? "-" : "") + t.toLowerCase();
			}), n4 = lm(function(e, t, n) {
				return e + (n ? " " : "") + t.toLowerCase();
			}), r4 = cm("toLowerCase"), i4 = lm(function(e, t, n) {
				return e + (n ? "_" : "") + t.toLowerCase();
			}), a4 = lm(function(e, t, n) {
				return e + (n ? " " : "") + s4(t);
			}), o4 = lm(function(e, t, n) {
				return e + (n ? " " : "") + t.toUpperCase();
			}), s4 = cm("toUpperCase");
			function c4(e, t, r) {
				return e = Q(e), (t = r ? n : t) === n ? function(e) {
					return li.test(e);
				}(e) ? e.match(si) || [] : e.match(ht) || [] : e.match(t) || [];
			}
			var l4 = F(function(e, t) {
				try {
					return ma(e, n, t);
				} catch (e) {
					return uv(e) ? e : new dn(e);
				}
			}), u4 = uh(function(e, t) {
				return ga(t, function(t) {
					t = _g(t), eu(e, t, o0(e[t], e));
				}), e;
			});
			function d4(e) {
				return function() {
					return e;
				};
			}
			var f4 = fm(), p4 = fm(!0);
			function m4(e) {
				return e;
			}
			function h4(e) {
				return fd(typeof e == "function" ? e : ru(e, 1));
			}
			var g4 = F(function(e, t) {
				return function(n) {
					return sd(n, e, t);
				};
			}), _4 = F(function(e, t) {
				return function(n) {
					return sd(e, n, t);
				};
			});
			function e3(e, t, n) {
				var r = $(t), i = _u(t, r);
				n == null && (!mv(t) || !i.length && r.length) && (n = t, t = e, e = this, i = _u(t, $(t)));
				var a = !(mv(n) && "chain" in n) || !!n.chain, o = dv(e);
				return ga(i, function(n) {
					var r = t[n];
					e[n] = r, o && (e.prototype[n] = function() {
						var t = this.__chain__;
						if (a || t) {
							var n = e(this.__wrapped__);
							return (n.__actions__ = nm(this.__actions__)).push({
								func: r,
								args: arguments,
								thisArg: e
							}), n.__chain__ = t, n;
						}
						return r.apply(e, j([this.value()], arguments));
					});
				}), e;
			}
			function t3() {}
			var n3 = hm(A), r3 = hm(_a), i3 = hm(ao);
			function a3(e) {
				return V(e) ? mo(_g(e)) : function(e) {
					return function(t) {
						return ed(t, e);
					};
				}(e);
			}
			var o3 = _m(), s3 = _m(!0);
			function c3() {
				return [];
			}
			function l3() {
				return !1;
			}
			var u3 = L(function(e, t) {
				return e + t;
			}, 0), d3 = nh("ceil"), f3 = L(function(e, t) {
				return e / t;
			}, 1), p3 = nh("floor"), m3 = L(function(e, t) {
				return e * t;
			}, 1), h3 = nh("round"), g3 = L(function(e, t) {
				return e - t;
			}, 0);
			return M.after = function(e, t) {
				if (typeof t != "function") throw new gn(i);
				return e = Z(e), function() {
					if (--e < 1) return t.apply(this, arguments);
				};
			}, M.ary = i0, M.assign = py, M.assignIn = my, M.assignInWith = hy, M.assignWith = gy, M.at = _y, M.before = a0, M.bind = o0, M.bindAll = u4, M.bindKey = s0, M.castArray = function() {
				if (!arguments.length) return [];
				var e = arguments[0];
				return X(e) ? e : [e];
			}, M.chain = s1, M.chunk = function(e, t, i) {
				t = (i ? og(e, t, i) : t === n) ? 1 : oa(Z(t), 0);
				var a = e == null ? 0 : e.length;
				if (!a || t < 1) return [];
				for (var o = 0, s = 0, c = r(mi(a / t)); o < a;) c[s++] = df(e, o, o += t);
				return c;
			}, M.compact = function(e) {
				for (var t = -1, n = e == null ? 0 : e.length, r = 0, i = []; ++t < n;) {
					var a = e[t];
					a && (i[r++] = a);
				}
				return i;
			}, M.concat = function() {
				var e = arguments.length;
				if (!e) return [];
				for (var t = r(e - 1), n = arguments[0], i = e; i--;) t[i - 1] = arguments[i];
				return j(X(n) ? nm(n) : [n], fu(t, 1));
			}, M.cond = function(e) {
				var t = e == null ? 0 : e.length, n = z();
				return e = t ? A(e, function(e) {
					if (typeof e[1] != "function") throw new gn(i);
					return [n(e[0]), e[1]];
				}) : [], F(function(n) {
					for (var r = -1; ++r < t;) {
						var i = e[r];
						if (ma(i[0], this, n)) return ma(i[1], this, n);
					}
				});
			}, M.conforms = function(e) {
				return function(e) {
					var t = $(e);
					return function(n) {
						return iu(n, e, t);
					};
				}(ru(e, 1));
			}, M.constant = d4, M.countBy = u1, M.create = function(e, t) {
				var n = rl(e);
				return t == null ? n : _l(n, t);
			}, M.curry = c0, M.curryRight = l0, M.debounce = u0, M.defaults = e2, M.defaultsDeep = t2, M.defer = d0, M.delay = f0, M.difference = e_, M.differenceBy = Y, M.differenceWith = t_, M.drop = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Z(t), df(e, t < 0 ? 0 : t, i)) : [];
			}, M.dropRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Z(t), t = i - t, df(e, 0, t < 0 ? 0 : t)) : [];
			}, M.dropRightWhile = function(e, t) {
				return e && e.length ? np(e, z(t, 3), !0, !0) : [];
			}, M.dropWhile = function(e, t) {
				return e && e.length ? np(e, z(t, 3), !0) : [];
			}, M.fill = function(e, t, r, i) {
				var a = e == null ? 0 : e.length;
				return a ? (r && typeof r != "number" && og(e, t, r) && (r = 0, i = a), function(e, t, r, i) {
					var a = e.length;
					for ((r = Z(r)) < 0 && (r = -r > a ? 0 : a + r), (i = i === n || i > a ? a : Z(i)) < 0 && (i += a), i = r > i ? 0 : uy(i); r < i;) e[r++] = t;
					return e;
				}(e, t, r, i)) : [];
			}, M.filter = function(e, t) {
				return (X(e) ? eo : du)(e, z(t, 3));
			}, M.flatMap = function(e, t) {
				return fu(e0(e, t), 1);
			}, M.flatMapDeep = function(e, t) {
				return fu(e0(e, t), s);
			}, M.flatMapDepth = function(e, t, r) {
				return r = r === n ? 1 : Z(r), fu(e0(e, t), r);
			}, M.flatten = i_, M.flattenDeep = function(e) {
				return e != null && e.length ? fu(e, s) : [];
			}, M.flattenDepth = function(e, t) {
				return e != null && e.length ? (t = t === n ? 1 : Z(t), fu(e, t)) : [];
			}, M.flip = function(e) {
				return ah(e, 512);
			}, M.flow = f4, M.flowRight = p4, M.fromPairs = function(e) {
				for (var t = -1, n = e == null ? 0 : e.length, r = {}; ++t < n;) {
					var i = e[t];
					r[i[0]] = i[1];
				}
				return r;
			}, M.functions = function(e) {
				return e == null ? [] : _u(e, $(e));
			}, M.functionsIn = function(e) {
				return e == null ? [] : _u(e, s2(e));
			}, M.groupBy = h1, M.initial = function(e) {
				return e != null && e.length ? df(e, 0, -1) : [];
			}, M.intersection = o_, M.intersectionBy = s_, M.intersectionWith = c_, M.invert = i2, M.invertBy = a2, M.invokeMap = g1, M.iteratee = h4, M.keyBy = _1, M.keys = $, M.keysIn = s2, M.map = e0, M.mapKeys = function(e, t) {
				var n = {};
				return t = z(t, 3), hu(e, function(e, r, i) {
					eu(n, t(e, r, i), e);
				}), n;
			}, M.mapValues = function(e, t) {
				var n = {};
				return t = z(t, 3), hu(e, function(e, r, i) {
					eu(n, r, t(e, r, i));
				}), n;
			}, M.matches = function(e) {
				return hd(ru(e, 1));
			}, M.matchesProperty = function(e, t) {
				return gd(e, ru(t, 1));
			}, M.memoize = p0, M.merge = c2, M.mergeWith = l2, M.method = g4, M.methodOf = _4, M.mixin = e3, M.negate = m0, M.nthArg = function(e) {
				return e = Z(e), F(function(t) {
					return ef(t, e);
				});
			}, M.omit = u2, M.omitBy = function(e, t) {
				return f2(e, m0(z(t)));
			}, M.once = function(e) {
				return a0(2, e);
			}, M.orderBy = function(e, t, r, i) {
				return e == null ? [] : (X(t) || (t = t == null ? [] : [t]), r = i ? n : r, X(r) || (r = r == null ? [] : [r]), tf(e, t, r));
			}, M.over = n3, M.overArgs = h0, M.overEvery = r3, M.overSome = i3, M.partial = g0, M.partialRight = _0, M.partition = t0, M.pick = d2, M.pickBy = f2, M.property = a3, M.propertyOf = function(e) {
				return function(t) {
					return e == null ? n : ed(e, t);
				};
			}, M.pull = u_, M.pullAll = d_, M.pullAllBy = function(e, t, n) {
				return e && e.length && t && t.length ? rf(e, t, z(n, 2)) : e;
			}, M.pullAllWith = function(e, t, r) {
				return e && e.length && t && t.length ? rf(e, t, n, r) : e;
			}, M.pullAt = f_, M.range = o3, M.rangeRight = s3, M.rearg = ev, M.reject = function(e, t) {
				return (X(e) ? eo : du)(e, m0(z(t, 3)));
			}, M.remove = function(e, t) {
				var n = [];
				if (!(e && e.length)) return n;
				var r = -1, i = [], a = e.length;
				for (t = z(t, 3); ++r < a;) {
					var o = e[r];
					t(o, r, e) && (n.push(o), i.push(r));
				}
				return af(e, i), n;
			}, M.rest = function(e, t) {
				if (typeof e != "function") throw new gn(i);
				return t = t === n ? t : Z(t), F(e, t);
			}, M.reverse = p_, M.sampleSize = function(e, t, r) {
				return t = (r ? og(e, t, r) : t === n) ? 1 : Z(t), (X(e) ? function(e, t) {
					return K(nm(e), nu(t, 0, e.length));
				} : function(e, t) {
					var n = h2(e);
					return K(n, nu(t, 0, n.length));
				})(e, t);
			}, M.set = function(e, t, n) {
				return e == null ? e : cf(e, t, n);
			}, M.setWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : cf(e, t, r, i);
			}, M.shuffle = function(e) {
				return (X(e) ? function(e) {
					return K(nm(e));
				} : function(e) {
					return K(h2(e));
				})(e);
			}, M.slice = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (r && typeof r != "number" && og(e, t, r) ? (t = 0, r = i) : (t = t == null ? 0 : Z(t), r = r === n ? i : Z(r)), df(e, t, r)) : [];
			}, M.sortBy = n0, M.sortedUniq = function(e) {
				return e && e.length ? hf(e) : [];
			}, M.sortedUniqBy = function(e, t) {
				return e && e.length ? hf(e, z(t, 2)) : [];
			}, M.split = function(e, t, r) {
				return r && typeof r != "number" && og(e, t, r) && (t = r = n), (r = r === n ? u : r >>> 0) ? (e = Q(e)) && (typeof t == "string" || t != null && !ty(t)) && !(t = I(t)) && us(e) ? lp(_s(e), 0, r) : e.split(t, r) : [];
			}, M.spread = function(e, t) {
				if (typeof e != "function") throw new gn(i);
				return t = t == null ? 0 : oa(Z(t), 0), F(function(n) {
					var r = n[t], i = lp(n, 0, t);
					return r && j(i, r), ma(e, this, i);
				});
			}, M.tail = function(e) {
				var t = e == null ? 0 : e.length;
				return t ? df(e, 1, t) : [];
			}, M.take = function(e, t, r) {
				return e && e.length ? (t = r || t === n ? 1 : Z(t), df(e, 0, t < 0 ? 0 : t)) : [];
			}, M.takeRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : Z(t), t = i - t, df(e, t < 0 ? 0 : t, i)) : [];
			}, M.takeRightWhile = function(e, t) {
				return e && e.length ? np(e, z(t, 3), !1, !0) : [];
			}, M.takeWhile = function(e, t) {
				return e && e.length ? np(e, z(t, 3)) : [];
			}, M.tap = function(e, t) {
				return t(e), e;
			}, M.throttle = function(e, t, n) {
				var r = !0, a = !0;
				if (typeof e != "function") throw new gn(i);
				return mv(n) && (r = "leading" in n ? !!n.leading : r, a = "trailing" in n ? !!n.trailing : a), u0(e, t, {
					leading: r,
					maxWait: t,
					trailing: a
				});
			}, M.thru = c1, M.toArray = cy, M.toPairs = p2, M.toPairsIn = m2, M.toPath = function(e) {
				return X(e) ? A(e, _g) : iy(e) ? [e] : nm(gg(Q(e)));
			}, M.toPlainObject = fy, M.transform = function(e, t, n) {
				var r = X(e), i = r || cv(e) || ay(e);
				if (t = z(t, 4), n == null) {
					var a = e && e.constructor;
					n = i ? r ? new a() : [] : mv(e) && dv(a) ? rl(mr(e)) : {};
				}
				return (i ? ga : hu)(e, function(e, r, i) {
					return t(n, e, r, i);
				}), n;
			}, M.unary = function(e) {
				return i0(e, 1);
			}, M.union = m_, M.unionBy = h_, M.unionWith = g_, M.uniq = function(e) {
				return e && e.length ? _f(e) : [];
			}, M.uniqBy = function(e, t) {
				return e && e.length ? _f(e, z(t, 2)) : [];
			}, M.uniqWith = function(e, t) {
				return t = typeof t == "function" ? t : n, e && e.length ? _f(e, n, t) : [];
			}, M.unset = function(e, t) {
				return e == null || ep(e, t);
			}, M.unzip = __, M.unzipWith = e1, M.update = function(e, t, n) {
				return e == null ? e : tp(e, t, sp(n));
			}, M.updateWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : tp(e, t, sp(r), i);
			}, M.values = h2, M.valuesIn = function(e) {
				return e == null ? [] : rs(e, s2(e));
			}, M.without = t1, M.words = c4, M.wrap = function(e, t) {
				return g0(sp(t), e);
			}, M.xor = n1, M.xorBy = r1, M.xorWith = i1, M.zip = a1, M.zipObject = function(e, t) {
				return ap(e || [], t || [], ml);
			}, M.zipObjectDeep = function(e, t) {
				return ap(e || [], t || [], cf);
			}, M.zipWith = o1, M.entries = p2, M.entriesIn = m2, M.extend = my, M.extendWith = hy, e3(M, M), M.add = u3, M.attempt = l4, M.camelCase = g2, M.capitalize = _2, M.ceil = d3, M.clamp = function(e, t, r) {
				return r === n && (r = t, t = n), r !== n && (r = dy(r), r = r === r ? r : 0), t !== n && (t = dy(t), t = t === t ? t : 0), nu(dy(e), t, r);
			}, M.clone = function(e) {
				return ru(e, 4);
			}, M.cloneDeep = function(e) {
				return ru(e, 5);
			}, M.cloneDeepWith = function(e, t) {
				return t = typeof t == "function" ? t : n, ru(e, 5, t);
			}, M.cloneWith = function(e, t) {
				return t = typeof t == "function" ? t : n, ru(e, 4, t);
			}, M.conformsTo = function(e, t) {
				return t == null || iu(e, t, $(t));
			}, M.deburr = e4, M.defaultTo = function(e, t) {
				return e == null || e !== e ? t : e;
			}, M.divide = f3, M.endsWith = function(e, t, r) {
				e = Q(e), t = I(t);
				var i = e.length;
				r = r === n ? i : nu(Z(r), 0, i);
				var a = r;
				return (r -= t.length) >= 0 && e.slice(r, a) == t;
			}, M.eq = tv, M.escape = function(e) {
				return (e = Q(e)) && tt.test(e) ? e.replace(et, cs) : e;
			}, M.escapeRegExp = function(e) {
				return (e = Q(e)) && lt.test(e) ? e.replace(ct, "\\$&") : e;
			}, M.every = function(e, t, r) {
				var i = X(e) ? _a : lu;
				return r && og(e, t, r) && (t = n), i(e, z(t, 3));
			}, M.find = d1, M.findIndex = n_, M.findKey = function(e, t) {
				return so(e, z(t, 3), hu);
			}, M.findLast = f1, M.findLastIndex = r_, M.findLastKey = function(e, t) {
				return so(e, z(t, 3), gu);
			}, M.floor = p3, M.forEach = p1, M.forEachRight = m1, M.forIn = function(e, t) {
				return e == null ? e : pu(e, z(t, 3), s2);
			}, M.forInRight = function(e, t) {
				return e == null ? e : mu(e, z(t, 3), s2);
			}, M.forOwn = function(e, t) {
				return e && hu(e, z(t, 3));
			}, M.forOwnRight = function(e, t) {
				return e && gu(e, z(t, 3));
			}, M.get = n2, M.gt = nv, M.gte = rv, M.has = function(e, t) {
				return e != null && rg(e, t, id);
			}, M.hasIn = r2, M.head = a_, M.identity = m4, M.includes = function(e, t, n, r) {
				e = ov(e) ? e : h2(e), n = n && !r ? Z(n) : 0;
				var i = e.length;
				return n < 0 && (n = oa(i + n, 0)), ry(e) ? n <= i && e.indexOf(t, n) > -1 : !!i && lo(e, t, n) > -1;
			}, M.indexOf = function(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : Z(n);
				return i < 0 && (i = oa(r + i, 0)), lo(e, t, i);
			}, M.inRange = function(e, t, r) {
				return t = ly(t), r === n ? (r = t, t = 0) : r = ly(r), e = dy(e), function(e, t, n) {
					return e >= sa(t, n) && e < oa(t, n);
				}(e, t, r);
			}, M.invoke = o2, M.isArguments = iv, M.isArray = X, M.isArrayBuffer = av, M.isArrayLike = ov, M.isArrayLikeObject = sv, M.isBoolean = function(e) {
				return e === !0 || e === !1 || hv(e) && nd(e) == m;
			}, M.isBuffer = cv, M.isDate = lv, M.isElement = function(e) {
				return hv(e) && e.nodeType === 1 && !ey(e);
			}, M.isEmpty = function(e) {
				if (e == null) return !0;
				if (ov(e) && (X(e) || typeof e == "string" || typeof e.splice == "function" || cv(e) || ay(e) || iv(e))) return !e.length;
				var t = ng(e);
				if (t == y || t == S) return !e.size;
				if (cg(e)) return !P(e).length;
				for (var n in e) if (D.call(e, n)) return !1;
				return !0;
			}, M.isEqual = function(e, t) {
				return ld(e, t);
			}, M.isEqualWith = function(e, t, r) {
				r = typeof r == "function" ? r : n;
				var i = r ? r(e, t) : n;
				return i === n ? ld(e, t, n, r) : !!i;
			}, M.isError = uv, M.isFinite = function(e) {
				return typeof e == "number" && na(e);
			}, M.isFunction = dv, M.isInteger = fv, M.isLength = pv, M.isMap = gv, M.isMatch = function(e, t) {
				return e === t || ud(e, t, gh(t));
			}, M.isMatchWith = function(e, t, r) {
				return r = typeof r == "function" ? r : n, ud(e, t, gh(t), r);
			}, M.isNaN = function(e) {
				return _v(e) && e != +e;
			}, M.isNative = function(e) {
				if (sg(e)) throw new dn("Unsupported core-js use. Try https://npms.io/search?q=ponyfill.");
				return dd(e);
			}, M.isNil = function(e) {
				return e == null;
			}, M.isNull = function(e) {
				return e === null;
			}, M.isNumber = _v, M.isObject = mv, M.isObjectLike = hv, M.isPlainObject = ey, M.isRegExp = ty, M.isSafeInteger = function(e) {
				return fv(e) && e >= -c && e <= c;
			}, M.isSet = ny, M.isString = ry, M.isSymbol = iy, M.isTypedArray = ay, M.isUndefined = function(e) {
				return e === n;
			}, M.isWeakMap = function(e) {
				return hv(e) && ng(e) == C;
			}, M.isWeakSet = function(e) {
				return hv(e) && nd(e) == "[object WeakSet]";
			}, M.join = function(e, t) {
				return e == null ? "" : k.call(e, t);
			}, M.kebabCase = t4, M.last = l_, M.lastIndexOf = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i;
				return r !== n && (a = Z(r), a = a < 0 ? oa(i + a, 0) : sa(a, i - 1)), t === t ? function(e, t, n) {
					for (var r = n + 1; r--;) if (e[r] === t) return r;
					return r;
				}(e, t, a) : co(e, fo, a, !0);
			}, M.lowerCase = n4, M.lowerFirst = r4, M.lt = oy, M.lte = sy, M.max = function(e) {
				return e && e.length ? uu(e, m4, rd) : n;
			}, M.maxBy = function(e, t) {
				return e && e.length ? uu(e, z(t, 2), rd) : n;
			}, M.mean = function(e) {
				return po(e, m4);
			}, M.meanBy = function(e, t) {
				return po(e, z(t, 2));
			}, M.min = function(e) {
				return e && e.length ? uu(e, m4, pd) : n;
			}, M.minBy = function(e, t) {
				return e && e.length ? uu(e, z(t, 2), pd) : n;
			}, M.stubArray = c3, M.stubFalse = l3, M.stubObject = function() {
				return {};
			}, M.stubString = function() {
				return "";
			}, M.stubTrue = function() {
				return !0;
			}, M.multiply = m3, M.nth = function(e, t) {
				return e && e.length ? ef(e, Z(t)) : n;
			}, M.noConflict = function() {
				return ra._ === this && (ra._ = cr), this;
			}, M.noop = t3, M.now = r0, M.pad = function(e, t, n) {
				e = Q(e), t = Z(t);
				var r = t ? gs(e) : 0;
				if (!t || r >= t) return e;
				var i = (t - r) / 2;
				return gm(hi(i), n) + e + gm(mi(i), n);
			}, M.padEnd = function(e, t, n) {
				e = Q(e), t = Z(t);
				var r = t ? gs(e) : 0;
				return t && r < t ? e + gm(t - r, n) : e;
			}, M.padStart = function(e, t, n) {
				e = Q(e), t = Z(t);
				var r = t ? gs(e) : 0;
				return t && r < t ? gm(t - r, n) + e : e;
			}, M.parseInt = function(e, t, n) {
				return n || t == null ? t = 0 : t &&= +t, ho(Q(e).replace(ut, ""), t || 0);
			}, M.random = function(e, t, r) {
				if (r && typeof r != "boolean" && og(e, t, r) && (t = r = n), r === n && (typeof t == "boolean" ? (r = t, t = n) : typeof e == "boolean" && (r = e, e = n)), e === n && t === n ? (e = 0, t = 1) : (e = ly(e), t === n ? (t = e, e = 0) : t = ly(t)), e > t) {
					var i = e;
					e = t, t = i;
				}
				if (r || e % 1 || t % 1) {
					var a = rc();
					return sa(e + a * (t - e + _i("1e-" + ((a + "").length - 1))), t);
				}
				return of(e, t);
			}, M.reduce = function(e, t, n) {
				var r = X(e) ? ro : go, i = arguments.length < 3;
				return r(e, z(t, 4), n, i, su);
			}, M.reduceRight = function(e, t, n) {
				var r = X(e) ? io : go, i = arguments.length < 3;
				return r(e, z(t, 4), n, i, cu);
			}, M.repeat = function(e, t, r) {
				return t = (r ? og(e, t, r) : t === n) ? 1 : Z(t), sf(Q(e), t);
			}, M.replace = function() {
				var e = arguments, t = Q(e[0]);
				return e.length < 3 ? t : t.replace(e[1], e[2]);
			}, M.result = function(e, t, r) {
				t = cp(t, e);
				var i = -1, a = t.length;
				for (a || (a = 1, e = n); ++i < a;) {
					var o = e == null ? n : e[_g(t[i])];
					o === n && (i = a, o = r), e = dv(o) ? o.call(e) : o;
				}
				return e;
			}, M.round = h3, M.runInContext = e, M.sample = function(e) {
				return (X(e) ? fl : function(e) {
					return fl(h2(e));
				})(e);
			}, M.size = function(e) {
				if (e == null) return 0;
				if (ov(e)) return ry(e) ? gs(e) : e.length;
				var t = ng(e);
				return t == y || t == S ? e.size : P(e).length;
			}, M.snakeCase = i4, M.some = function(e, t, r) {
				var i = X(e) ? ao : ff;
				return r && og(e, t, r) && (t = n), i(e, z(t, 3));
			}, M.sortedIndex = function(e, t) {
				return pf(e, t);
			}, M.sortedIndexBy = function(e, t, n) {
				return mf(e, t, z(n, 2));
			}, M.sortedIndexOf = function(e, t) {
				var n = e == null ? 0 : e.length;
				if (n) {
					var r = pf(e, t);
					if (r < n && tv(e[r], t)) return r;
				}
				return -1;
			}, M.sortedLastIndex = function(e, t) {
				return pf(e, t, !0);
			}, M.sortedLastIndexBy = function(e, t, n) {
				return mf(e, t, z(n, 2), !0);
			}, M.sortedLastIndexOf = function(e, t) {
				if (e != null && e.length) {
					var n = pf(e, t, !0) - 1;
					if (tv(e[n], t)) return n;
				}
				return -1;
			}, M.startCase = a4, M.startsWith = function(e, t, n) {
				return e = Q(e), n = n == null ? 0 : nu(Z(n), 0, e.length), t = I(t), e.slice(n, n + t.length) == t;
			}, M.subtract = g3, M.sum = function(e) {
				return e && e.length ? _o(e, m4) : 0;
			}, M.sumBy = function(e, t) {
				return e && e.length ? _o(e, z(t, 2)) : 0;
			}, M.template = function(e, t, r) {
				var i = M.templateSettings;
				r && og(e, t, r) && (t = n), e = Q(e), t = hy({}, t, i, oh);
				var a = hy({}, t.imports, i.imports, oh), o = $(a), s = rs(a, o), c, l, u = 0, d = t.interpolate || ln, f = "__p += '", p = mn((t.escape || ln).source + "|" + d.source + "|" + (d === it ? en : ln).source + "|" + (t.evaluate || ln).source + "|$", "g"), m = "//# sourceURL=" + (D.call(t, "sourceURL") ? (t.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++di + "]") + "\n";
				e.replace(p, function(t, n, r, i, a, o) {
					return r ||= i, f += e.slice(u, o).replace(un, ls), n && (c = !0, f += "' +\n__e(" + n + ") +\n'"), a && (l = !0, f += "';\n" + a + ";\n__p += '"), r && (f += "' +\n((__t = (" + r + ")) == null ? '' : __t) +\n'"), u = o + t.length, t;
				}), f += "';\n";
				var h = D.call(t, "variable") && t.variable;
				if (!h) f = "with (obj) {\n" + f + "\n}\n";
				else if (gt.test(h)) throw new dn("Invalid `variable` option passed into `_.template`");
				f = (l ? f.replace(he, "") : f).replace(w, "$1").replace(ge, "$1;"), f = "function(" + (h || "obj") + ") {\n" + (h ? "" : "obj || (obj = {});\n") + "var __t, __p = ''" + (c ? ", __e = _.escape" : "") + (l ? ", __j = Array.prototype.join;\nfunction print() { __p += __j.call(arguments, '') }\n" : ";\n") + f + "return __p\n}";
				var g = l4(function() {
					return E(o, m + "return " + f).apply(n, s);
				});
				if (g.source = f, uv(g)) throw g;
				return g;
			}, M.times = function(e, t) {
				if ((e = Z(e)) < 1 || e > c) return [];
				var n = u, r = sa(e, u);
				t = z(t), e -= u;
				for (var i = es(r, t); ++n < e;) t(n);
				return i;
			}, M.toFinite = ly, M.toInteger = Z, M.toLength = uy, M.toLower = function(e) {
				return Q(e).toLowerCase();
			}, M.toNumber = dy, M.toSafeInteger = function(e) {
				return e ? nu(Z(e), -c, c) : e === 0 ? e : 0;
			}, M.toString = Q, M.toUpper = function(e) {
				return Q(e).toUpperCase();
			}, M.trim = function(e, t, r) {
				if ((e = Q(e)) && (r || t === n)) return ts(e);
				if (!e || !(t = I(t))) return e;
				var i = _s(e), a = _s(t);
				return lp(i, as(i, a), os(i, a) + 1).join("");
			}, M.trimEnd = function(e, t, r) {
				if ((e = Q(e)) && (r || t === n)) return e.slice(0, ec(e) + 1);
				if (!e || !(t = I(t))) return e;
				var i = _s(e);
				return lp(i, 0, os(i, _s(t)) + 1).join("");
			}, M.trimStart = function(e, t, r) {
				if ((e = Q(e)) && (r || t === n)) return e.replace(ut, "");
				if (!e || !(t = I(t))) return e;
				var i = _s(e);
				return lp(i, as(i, _s(t))).join("");
			}, M.truncate = function(e, t) {
				var r = 30, i = "...";
				if (mv(t)) {
					var a = "separator" in t ? t.separator : a;
					r = "length" in t ? Z(t.length) : r, i = "omission" in t ? I(t.omission) : i;
				}
				e = Q(e);
				var o = e.length;
				if (us(e)) {
					var s = _s(e);
					o = s.length;
				}
				if (r >= o) return e;
				var c = r - gs(i);
				if (c < 1) return i;
				var l = s ? lp(s, 0, c).join("") : e.slice(0, c);
				if (a === n) return l + i;
				if (s && (c += l.length - c), ty(a)) {
					if (e.slice(c).search(a)) {
						var u, d = l;
						for (a.global || (a = mn(a.source, Q(tn.exec(a)) + "g")), a.lastIndex = 0; u = a.exec(d);) var f = u.index;
						l = l.slice(0, f === n ? c : f);
					}
				} else if (e.indexOf(I(a), c) != c) {
					var p = l.lastIndexOf(a);
					p > -1 && (l = l.slice(0, p));
				}
				return l + i;
			}, M.unescape = function(e) {
				return (e = Q(e)) && T.test(e) ? e.replace(_e, tc) : e;
			}, M.uniqueId = function(e) {
				var t = ++ir;
				return Q(e) + t;
			}, M.upperCase = o4, M.upperFirst = s4, M.each = p1, M.eachRight = m1, M.first = a_, e3(M, function() {
				var e = {};
				return hu(M, function(t, n) {
					D.call(M.prototype, n) || (e[n] = t);
				}), e;
			}(), { chain: !1 }), M.VERSION = "4.17.21", ga([
				"bind",
				"bindKey",
				"curry",
				"curryRight",
				"partial",
				"partialRight"
			], function(e) {
				M[e].placeholder = M;
			}), ga(["drop", "take"], function(e, t) {
				N.prototype[e] = function(r) {
					r = r === n ? 1 : oa(Z(r), 0);
					var i = this.__filtered__ && !t ? new N(this) : this.clone();
					return i.__filtered__ ? i.__takeCount__ = sa(r, i.__takeCount__) : i.__views__.push({
						size: sa(r, u),
						type: e + (i.__dir__ < 0 ? "Right" : "")
					}), i;
				}, N.prototype[e + "Right"] = function(t) {
					return this.reverse()[e](t).reverse();
				};
			}), ga([
				"filter",
				"map",
				"takeWhile"
			], function(e, t) {
				var n = t + 1, r = n == 1 || n == 3;
				N.prototype[e] = function(e) {
					var t = this.clone();
					return t.__iteratees__.push({
						iteratee: z(e, 3),
						type: n
					}), t.__filtered__ = t.__filtered__ || r, t;
				};
			}), ga(["head", "last"], function(e, t) {
				var n = "take" + (t ? "Right" : "");
				N.prototype[e] = function() {
					return this[n](1).value()[0];
				};
			}), ga(["initial", "tail"], function(e, t) {
				var n = "drop" + (t ? "" : "Right");
				N.prototype[e] = function() {
					return this.__filtered__ ? new N(this) : this[n](1);
				};
			}), N.prototype.compact = function() {
				return this.filter(m4);
			}, N.prototype.find = function(e) {
				return this.filter(e).head();
			}, N.prototype.findLast = function(e) {
				return this.reverse().find(e);
			}, N.prototype.invokeMap = F(function(e, t) {
				return typeof e == "function" ? new N(this) : this.map(function(n) {
					return sd(n, e, t);
				});
			}), N.prototype.reject = function(e) {
				return this.filter(m0(z(e)));
			}, N.prototype.slice = function(e, t) {
				e = Z(e);
				var r = this;
				return r.__filtered__ && (e > 0 || t < 0) ? new N(r) : (e < 0 ? r = r.takeRight(-e) : e && (r = r.drop(e)), t !== n && (t = Z(t), r = t < 0 ? r.dropRight(-t) : r.take(t - e)), r);
			}, N.prototype.takeRightWhile = function(e) {
				return this.reverse().takeWhile(e).reverse();
			}, N.prototype.toArray = function() {
				return this.take(u);
			}, hu(N.prototype, function(e, t) {
				var r = /^(?:filter|find|map|reject)|While$/.test(t), i = /^(?:head|last)$/.test(t), a = M[i ? "take" + (t == "last" ? "Right" : "") : t], o = i || /^find/.test(t);
				a && (M.prototype[t] = function() {
					var t = this.__wrapped__, s = i ? [1] : arguments, c = t instanceof N, l = s[0], u = c || X(t), d = function(e) {
						var t = a.apply(M, j([e], s));
						return i && f ? t[0] : t;
					};
					u && r && typeof l == "function" && l.length != 1 && (c = u = !1);
					var f = this.__chain__, p = !!this.__actions__.length, m = o && !f, h = c && !p;
					if (!o && u) {
						t = h ? t : new N(this);
						var g = e.apply(t, s);
						return g.__actions__.push({
							func: c1,
							args: [d],
							thisArg: n
						}), new al(g, f);
					}
					return m && h ? e.apply(this, s) : (g = this.thru(d), m ? i ? g.value()[0] : g.value() : g);
				});
			}), ga([
				"pop",
				"push",
				"shift",
				"sort",
				"splice",
				"unshift"
			], function(e) {
				var t = _n[e], n = /^(?:push|sort|unshift)$/.test(e) ? "tap" : "thru", r = /^(?:pop|shift)$/.test(e);
				M.prototype[e] = function() {
					var e = arguments;
					if (r && !this.__chain__) {
						var i = this.value();
						return t.apply(X(i) ? i : [], e);
					}
					return this[n](function(n) {
						return t.apply(X(n) ? n : [], e);
					});
				};
			}), hu(N.prototype, function(e, t) {
				var n = M[t];
				if (n) {
					var r = n.name + "";
					D.call(fc, r) || (fc[r] = []), fc[r].push({
						name: t,
						func: n
					});
				}
			}), fc[pm(n, 2).name] = [{
				name: "wrapper",
				func: n
			}], N.prototype.clone = function() {
				var e = new N(this.__wrapped__);
				return e.__actions__ = nm(this.__actions__), e.__dir__ = this.__dir__, e.__filtered__ = this.__filtered__, e.__iteratees__ = nm(this.__iteratees__), e.__takeCount__ = this.__takeCount__, e.__views__ = nm(this.__views__), e;
			}, N.prototype.reverse = function() {
				if (this.__filtered__) {
					var e = new N(this);
					e.__dir__ = -1, e.__filtered__ = !0;
				} else e = this.clone(), e.__dir__ *= -1;
				return e;
			}, N.prototype.value = function() {
				var e = this.__wrapped__.value(), t = this.__dir__, n = X(e), r = t < 0, i = n ? e.length : 0, a = function(e, t, n) {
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
								t = sa(t, e + o);
								break;
							case "takeRight": e = oa(e, t - o);
						}
					}
					return {
						start: e,
						end: t
					};
				}(0, i, this.__views__), o = a.start, s = a.end, c = s - o, l = r ? s : o - 1, u = this.__iteratees__, d = u.length, f = 0, p = sa(c, this.__takeCount__);
				if (!n || !r && i == c && p == c) return rp(e, this.__actions__);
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
			}, M.prototype.at = l1, M.prototype.chain = function() {
				return s1(this);
			}, M.prototype.commit = function() {
				return new al(this.value(), this.__chain__);
			}, M.prototype.next = function() {
				this.__values__ === n && (this.__values__ = cy(this.value()));
				var e = this.__index__ >= this.__values__.length;
				return {
					done: e,
					value: e ? n : this.__values__[this.__index__++]
				};
			}, M.prototype.plant = function(e) {
				for (var t, r = this; r instanceof il;) {
					var i = J(r);
					i.__index__ = 0, i.__values__ = n, t ? a.__wrapped__ = i : t = i;
					var a = i;
					r = r.__wrapped__;
				}
				return a.__wrapped__ = e, t;
			}, M.prototype.reverse = function() {
				var e = this.__wrapped__;
				if (e instanceof N) {
					var t = e;
					return this.__actions__.length && (t = new N(this)), (t = t.reverse()).__actions__.push({
						func: c1,
						args: [p_],
						thisArg: n
					}), new al(t, this.__chain__);
				}
				return this.thru(p_);
			}, M.prototype.toJSON = M.prototype.valueOf = M.prototype.value = function() {
				return rp(this.__wrapped__, this.__actions__);
			}, M.prototype.first = M.prototype.head, ti && (M.prototype[ti] = function() {
				return this;
			}), M;
		})();
		typeof r == "function" && typeof r.amd == "object" && r.amd ? (ra._ = nc, r(function() {
			return nc;
		})) : ia ? ((ia.exports = nc)._ = nc, k._ = nc) : ra._ = nc;
	}).call(n);
})))(), z = (e) => {
	let t = fh[e];
	if (!t) return;
	let n = [[t.leftXBoundary, t.lowerYBoundary], [t.rightXBoundary, t.upperYBoundary]];
	return [[n[0][0], n[0][1]], [n[1][0], n[1][1]]];
}, hh = (e) => {
	let t = z(e);
	if (!t) return;
	let n = t[1][0] - t[0][0], r = t[1][1] - t[0][1];
	return [[t[0][0] + n / 5, t[0][1] + r / 5], [t[1][0] - n / 5, t[1][1] - r / 5]];
}, 
// site-viewer/storeShim.ts
gh = function(e, t = p) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (ct(e, t) && (e = t, n)) {
			let t = !oh.length;
			for (let t of r) t[1](), oh.push(t, e);
			if (t) {
				for (let e = 0; e < oh.length; e += 2) oh[e][0](oh[e + 1]);
				oh.length = 0;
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
function _h(e, t) {
	let n = /* @__PURE__ */ E(() => e());
	(function(e) {
		return ls("$effect.pre"), us(0, e);
	})(() => {
		let e = P(n);
		return gd(() => t(e));
	});
}
// src/lib/components/obs/overlays/element/inGame/StageRender.svelte
var eg = /* @__PURE__ */ r("<rect></rect>"), tg = /* @__PURE__ */ r("<polyline></polyline>"), ng = /* @__PURE__ */ r("<rect class=\"opacity-50\"></rect>"), rg = /* @__PURE__ */ r("<!><polyline></polyline><!><!><!>", 1);
function ig(e, t) {
	an(t, !0);
	let [n, r] = function() {
		let e = {};
		return [e, function() {
			(function(e) {
				let t = us(0, null);
				return en(t, 0), t.teardown = e, t;
			})(() => {
				for (var t in e) e[t].unsubscribe();
				i(e, ch, {
					enumerable: !1,
					value: !0
				});
			});
		}];
	}(), a = R(t, "showBounds", 3, !0), o = R(t, "frame", 3, void 0), s = /* @__PURE__ */ E(() => fh[t.stageId]), c = /* @__PURE__ */ E(() => hh(t.stageId)), l = /* @__PURE__ */ E(() => o() ?? function(e, t, n) {
		let r = n[t] ??= {
			store: null,
			source: /* @__PURE__ */ na(void 0),
			unsubscribe: p
		};
		if (r.store !== e && !(ch in n)) {
			if (r.unsubscribe(), r.store = e ?? null, e == null) r.source.v = void 0, r.unsubscribe = p;
			else {
				var i = !0;
				r.unsubscribe = ah(e, (e) => {
					i ? r.source.v = e : k(r.source, e);
				}), i = !1;
			}
		}
		return e && ch in n ? function(e) {
			let t;
			return ah(e, (e) => t = e)(), t;
		}(e) : P(r.source);
	}(gh, "$gameFrame", n)), u = /* @__PURE__ */ ta(16.125), d = /* @__PURE__ */ ta(22.125), f = null;
	function m(e, t) {
		return e.map((e) => `${e.split(",")[0].trim()}, ${t}`);
	}
	let h = /* @__PURE__ */ E(() => (() => {
		if (!P(s)?.platforms) return [];
		if (t.stageId !== 2) return P(s).platforms;
		let e = P(s).platforms.map((e) => [...e]);
		return e[0] &&= m(P(s).platforms[0], P(u)), e[1] &&= m(P(s).platforms[1], P(d)), e;
	})());
	_h(() => [t.stageId, P(l)], () => {
		if (t.stageId !== 2 || !P(l)) return;
		let e = P(l).frame ?? 0;
		(f === null || e < f) && (k(u, 16.125), k(d, 22.125)), f = e;
		let n = P(l).stageEvents ?? [];
		for (let e of n) if (e && e.height != null && e.platform != null) {
			let t = e.height * .80625;
			e.platform === 1 ? k(u, t) : e.platform === 0 && k(d, t);
		}
	});
	var g = gf(), _ = no(g), v = (e) => {
		var t = rg(), n = no(t), r = (e) => {
			var t = eg();
			gs(() => {
				L(t, "x", P(s).blastZones[0][0]), L(t, "y", P(s).blastZones[0][1]), L(t, "width", P(s).blastZones[1][0] - P(s).blastZones[0][0]), L(t, "height", P(s).blastZones[1][1] - P(s).blastZones[0][1]);
			}), I(e, t);
		};
		sp(n, (e) => {
			a() && e(r);
		});
		var i = j(n), o = j(i);
		rm(o, 17, () => P(h), mp, (e, t) => {
			var n = tg();
			gs((e) => L(n, "points", e), [() => P(t).join(" ")]), I(e, n);
		});
		var u = j(o), d = (e) => {
			var t = tg();
			gs((e) => L(t, "points", e), [() => P(s)?.getRandallPosition(P(l)?.frame ?? 0)?.join(" ")]), I(e, t);
		};
		sp(u, (e) => {
			P(s).getRandallPosition && e(d);
		});
		var f = j(u), p = (e) => {
			var t = ng();
			gs(() => {
				L(t, "x", P(c)[0][0]), L(t, "y", P(c)[0][1]), L(t, "width", P(c)[1][0] - P(c)[0][0]), L(t, "height", P(c)[1][1] - P(c)[0][1]);
			}), I(e, t);
		};
		sp(f, (e) => {
			P(c) && a() && e(p);
		}), gs((e) => L(i, "points", e), [() => P(s).mainStage.join(" ")]), I(e, t);
	}, y = /* @__PURE__ */ E(() => !(0, mh.isNil)(P(s)));
	sp(_, (e) => {
		P(y) && e(v);
	}), I(e, g), on(), r();
}
// src/lib/utils/viewer/shapes.ts
var ag = (e) => `translate(${B(e.x)} ${B(e.y)}) scale(${B(e.flip ? -e.size : e.size)} ${B(e.size)}) rotate(${B(e.turn)})`, B = (e) => Math.round(e * 100) / 100, og = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)), V = (e, t, n = 0) => Math.sin((e / t + n) * 2 * Math.PI), H = (e, t, n) => og((e - t) / (n - t)), sg = (e) => {
	let t = Math.sin(e * 127.1 + 11.7) * 43758.5453;
	return t - Math.floor(t);
}, cg = "#9ca3af", lg = (e) => [
	1,
	3,
	5
].map((t) => parseInt(e.slice(t, t + 2), 16)), ug = (e, t, n) => `#${lg(e).map((e) => Math.round(e + (t - e) * n).toString(16).padStart(2, "0")).join("")}`, dg = (e) => {
	let [t, n, r] = lg(e);
	return (.299 * t + .587 * n + .114 * r) / 255;
}, fg = /* @__PURE__ */ new Map(), pg = (e, t, n) => {
	let r = e + t + (n ?? "");
	return fg.has(r) || fg.set(r, {
		light: ug(t, 255, .72),
		color: t,
		dark: ug(t, 0, .72)
	}[n ?? (e === t ? "color" : dg(e) > .8 ? "light" : dg(e) < .25 ? "dark" : "color")]), fg.get(r);
}, mg = (e, t) => e.map(({ fill: e = "none", stroke: n, tone: r, ...i }) => ({
	...i,
	fill: e === "none" ? e : pg(e, t, r),
	stroke: n && pg(n, t, e === "none" ? r : void 0)
})), hg = "#141414", U = (e, t, n) => ({
	d: e,
	fill: t,
	stroke: hg,
	width: .3,
	opacity: n
}), W = (e, t, n) => ({
	d: e,
	fill: t,
	opacity: n
}), G = (e, t, n, r) => ({
	d: e,
	fill: "none",
	stroke: t,
	width: n,
	opacity: r
}), K = (e, t) => ({
	...t,
	tone: e
}), gg = (e, t) => [e * Math.cos(t * Math.PI / 180), e * Math.sin(t * Math.PI / 180)], _g = (e, t = !0) => `M${e.map(([e, t]) => `${B(e)} ${B(t)}`).join("L")}${t ? "Z" : ""}`, q = (e, t, n = 0, r = 0) => `M${B(n - e)} ${B(r)}a${B(e)} ${B(t)} 0 1 0 ${B(2 * e)} 0a${B(e)} ${B(t)} 0 1 0 ${B(-2 * e)} 0Z`, J = (e, t = 0, n = 0) => q(e, e, t, n), e_ = (e, t, n, r) => `M${B(e)} ${B(t)}h${B(n)}v${B(r)}h${B(-n)}Z`, Y = (e, t, n, r = 90, i = 0, a = 0) => _g(Array.from({ length: e * 2 }, (i, a) => gg(a % 2 ? t * n : t, r + a * 180 / e)).map(([e, t]) => [e + i, t + a])), t_ = (e, t, n, r = 0) => {
	let i = e * .7 * V(n, 7), a = t * (1 + .18 * V(n, 5, .3));
	return `M${B(r)} ${B(-e)}A${B(e)} ${B(e)} 0 0 1 ${B(r)} ${B(e)}Q${B(r - a * .45)} ${B(e * .95 + i * .3)} ${B(r - a)} ${B(i)}Q${B(r - a * .45)} ${B(-e * .95 + i * .3)} ${B(r)} ${B(-e)}Z`;
}, n_ = (e, t, n, [r, i]) => [U(t_(e, t, n), r), K("light", W(t_(e * .58, t * .55, n + 2), i))], r_ = (e, t, n, r, i = 0, a = 0) => {
	let o = e / n, s = (e) => t * (.55 + .45 * Math.sin(Math.PI * (e + .5) / n)) * (.82 + .18 * V(r, 9, sg(e))), c = (c) => {
		let l = i - e / 2 + c * o, u = l + o * (.5 + .22 * V(r, 11, sg(c + 9)));
		return `Q${B(l - o * .1)} ${B(a + s(c) * .55)} ${B(u)} ${B(a + s(c))}Q${B(l + o * 1.1)} ${B(a + s(c) * .5)} ${B(l + o)} ${B(a + (c === n - 1 ? 0 : t * .22))}`;
	};
	return `M${B(i - e / 2)} ${B(a)}${Array.from({ length: n }, (e, t) => c(t)).join("")}Z`;
}, i_ = (e, t, n, r = 5) => {
	let i = Math.max(2, Math.round(e / r)), a = Math.floor(n / 2) * 31;
	return _g(Array.from({ length: i + 1 }, (n, r) => [e * r / i, r && r < i ? (sg(a + r) - .5) * 2 * t : 0]), !1);
}, a_ = (e, t, n, r) => {
	let i = Math.floor(r / 2) * 17;
	return Array.from({ length: e }, (r, a) => {
		let o = 360 * (a + sg(i + a)) / e, s = (e) => t + (n - t) * e;
		return _g([
			gg(s(0), o),
			gg(s(.4), o + 13),
			gg(s(.6), o - 9),
			gg(s(1), o + 5)
		], !1);
	}).join("");
}, o_ = (e, t, n, [r, i]) => {
	let a = e / t;
	if (a >= 1) return null;
	let o = n * (1 - .65 * (1 - og(a)) ** 8), s = 1 - H(a, .3, .75);
	return {
		opacity: 1 - og(a) ** 3,
		shapes: [...[
			0,
			1,
			2,
			3,
			4,
			5
		].map((e) => {
			let [t, n] = gg(o * (.35 + .3 * a), e * 60 + 20);
			return W(J(o * (.42 - .2 * a), t, n + a * 3), "#57534e", .55 * H(a, .1, .5));
		}), ...s > 0 ? [
			U(Y(11, o, .68, e * 2), r, s),
			K("light", W(Y(9, o * .66, .7, -e * 3), i, s)),
			W(J(o * .34 * s), "#ffffff", s)
		] : []]
	};
}, 
// src/lib/components/viewer/ViewerArt.svelte
s_ = /* @__PURE__ */ r("<path stroke-linejoin=\"round\" stroke-linecap=\"round\"></path>"), c_ = /* @__PURE__ */ r("<g></g>");
function l_(e, t) {
	an(t, !0);
	let n = R(t, "color", 3, null), r = /* @__PURE__ */ E(() => n() ? mg(t.art.shapes, n()) : t.art.shapes);
	var i = c_();
	rm(i, 21, () => P(r), mp, (e, t) => {
		var n = s_();
		gs(() => {
			L(n, "d", P(t).d), L(n, "fill", P(t).fill ?? "none"), L(n, "stroke", P(t).stroke), L(n, "stroke-width", P(t).width), L(n, "opacity", P(t).opacity);
		}), I(e, n);
	}), rt(i), gs((e) => {
		L(i, "transform", e), L(i, "opacity", t.art.opacity);
	}, [() => ag(t.art)]), I(e, i), on();
}
// src/lib/utils/viewer/koEffects.ts
var u_ = (e) => e == null || e < 0 ? null : e <= 3 ? "blast" : e <= 5 ? "star" : null, d_ = {
	blast: 42,
	star: 42
}, f_ = .6, p_ = 1080;
function m_(e, t, n, r = 1) {
	let i = Math.min(1, Math.max(0, n / 131)), a = 1 - (1 - i) * (1 - i);
	return {
		x: e.x + (t.x - e.x) * a,
		y: e.y + (t.y - e.y) * a,
		scale: f_ + -.5 * a,
		angle: p_ * i * (r < 0 ? -1 : 1)
	};
}
var h_ = .85, g_ = (e, t, n) => Math.min(n, Math.max(t, e));
function __(e, t, n, r = .06) {
	let i = (t.xMax - t.xMin) * r, a = (t.yMax - t.yMin) * r, o = {
		xMin: t.xMin + i,
		xMax: t.xMax - i,
		yMin: t.yMin + a,
		yMax: t.yMax - a
	};
	if (e.kind === "star") return {
		x: g_(e.x, o.xMin, o.xMax),
		y: g_(e.y, o.yMin, o.yMax),
		angle: 0
	};
	let s = n ?? t, c = {
		x: g_(e.x, s.xMin, s.xMax),
		y: g_(e.y, s.yMin, s.yMax)
	};
	return e.actionStateId === 1 || e.actionStateId === 2 ? c.y = g_(c.y, o.yMin, o.yMax) : c.x = g_(c.x, o.xMin, o.xMax), {
		...c,
		angle: e.actionStateId === 0 ? 90 : e.actionStateId === 1 ? 0 : e.actionStateId === 3 ? -90 : 180
	};
}
var e1 = [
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
], t1 = (e, t, n, r) => {
	let i = e1.map(([e, t, r, i]) => ({
		low: Math.max(e, -n),
		high: Math.min(t, n),
		tip: r,
		notch: i
	})).filter(({ low: t, high: n, tip: i }) => n > t && i * e > r);
	if (!i.length) return "";
	let a = (t) => Math.max(r, t * e), o = i.flatMap(({ low: e, high: n, tip: r, notch: o }, s) => [[a(r), (e + n) / 2 * t], [a(s < i.length - 1 ? o : o * .8), n * t]]);
	return _g([
		[r - Math.min(r, 34), 0],
		[r, i[0].low * t],
		[a(.36), i[0].low * t],
		...o,
		[r, i.at(-1).high * t]
	]);
}, n1 = (e, t) => [[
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
	let o = Math.sin(Math.PI * H(e, a, a + 26));
	return o > 0 ? Y(4, i * o * t, .3, 90 + e * 2, n, r) : "";
}).join(""), r1 = (e, t) => [G(e, "#141414", t * 2), W(e, "#f97316")];
// src/lib/components/viewer/KoArt.svelte
function i1(e, t) {
	an(t, !0);
	let n = /* @__PURE__ */ E(() => t.kos[0]?.frame), r = /* @__PURE__ */ ta(!1), i = /* @__PURE__ */ ta(0), a = /* @__PURE__ */ new WeakMap(), o = /* @__PURE__ */ E(() => t.kos.flatMap(({ key: e, kind: n, start: o, age: s, last: c, color: l, at: u }) => {
		let d = c || P(r) && s >= 0, f = d ? s + P(i) : s;
		t.live && a.set(o, f = Math.max(f, a.get(o) ?? f));
		let p = function(e, t) {
			if (t < 0 || t >= d_[e]) return [];
			if (e === "star") {
				let e = t < 14 ? 1 - (1 - (t + 1) / 15) ** 3 : 1 - H(t, 14, d_.star) ** 1.6, n = 90 + t;
				return [...r1(Y(4, 18 * e, .3, n), 1.2), K("light", W(Y(4, 10.5 * e, .32, n), "#fde047"))];
			}
			let n = 200 * (1 - (1 - H(t, -1, 6)) ** 3), r = 17 * (.55 + .45 * H(t, -1, 5)), i = 1 - H(t, 13, 38) ** .9, a = n * H(t, 20, 41) ** 1.7, o = t1(n * .88, r * .55, i - .25 * H(t, 8, 24), a) + n1(t, .5);
			return [...r1(t1(n, r, i, a) + n1(t, 1), .9), ...o ? [K("light", W(o, "#fde047"))] : []];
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
	})), s = /* @__PURE__ */ E(() => P(o).some((e) => e.onClock));
	_h(() => P(n), () => {
		if (k(i, 0), k(r, !1), !t.live || P(n) === void 0) return;
		let e = setTimeout(() => {
			k(r, !0);
		}, 500);
		return () => clearTimeout(e);
	}), _h(() => P(s), (e) => t.onending(e)), ds(() => {
		if (P(n), !P(s)) return;
		let e = performance.now(), t = requestAnimationFrame(function n(r) {
			k(i, Math.max(0, Math.floor((r - e) * 60 / 1e3)), !0), t = requestAnimationFrame(n);
		});
		return () => cancelAnimationFrame(t);
	});
	var c = gf();
	rm(no(c), 17, () => P(o), ({ key: e, art: t, color: n }) => e, (e, t) => {
		l_(e, {
			get art() {
				return P(t).art;
			},
			get color() {
				return P(t).color;
			}
		});
	}), I(e, c), on();
}
// node_modules/fflate/esm/browser.js
var a1 = Uint8Array, o1 = Uint16Array, s1 = Int32Array, c1 = new a1([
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
]), l1 = new a1([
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
]), u1 = new a1([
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
]), d1 = function(e, t) {
	for (var n = new o1(31), r = 0; r < 31; ++r) n[r] = t += 1 << e[r - 1];
	for (var i = new s1(n[30]), r = 1; r < 30; ++r) for (var a = n[r]; a < n[r + 1]; ++a) i[a] = a - n[r] << 5 | r;
	return {
		b: n,
		r: i
	};
}, f1 = d1(c1, 2), p1 = f1.b, m1 = f1.r;
p1[28] = 258, m1[258] = 28;
var h1 = d1(l1, 0), g1 = h1.b;
h1.r;
for (var _1 = new o1(32768), e0 = 0; e0 < 32768; ++e0) {
	var t0 = (e0 & 43690) >> 1 | (e0 & 21845) << 1;
	t0 = (t0 & 52428) >> 2 | (t0 & 13107) << 2, t0 = (t0 & 61680) >> 4 | (t0 & 3855) << 4, _1[e0] = ((t0 & 65280) >> 8 | (t0 & 255) << 8) >> 1;
}
for (var n0 = (function(e, t, n) {
	for (var r = e.length, i = 0, a = new o1(t); i < r; ++i) e[i] && ++a[e[i] - 1];
	var o = new o1(t);
	for (i = 1; i < t; ++i) o[i] = o[i - 1] + a[i - 1] << 1;
	var s;
	if (n) {
		s = new o1(1 << t);
		var c = 15 - t;
		for (i = 0; i < r; ++i) if (e[i]) for (var l = i << 4 | e[i], u = t - e[i], d = o[e[i] - 1]++ << u, f = d | (1 << u) - 1; d <= f; ++d) s[_1[d] >> c] = l;
	} else for (s = new o1(r), i = 0; i < r; ++i) e[i] && (s[i] = _1[o[e[i] - 1]++] >> 15 - e[i]);
	return s;
}), r0 = new a1(288), e0 = 0; e0 < 144; ++e0) r0[e0] = 8;
for (var e0 = 144; e0 < 256; ++e0) r0[e0] = 9;
for (var e0 = 256; e0 < 280; ++e0) r0[e0] = 7;
for (var e0 = 280; e0 < 288; ++e0) r0[e0] = 8;
for (var i0 = new a1(32), e0 = 0; e0 < 32; ++e0) i0[e0] = 5;
var a0 = /*#__PURE__*/ n0(r0, 9, 1), o0 = /*#__PURE__*/ n0(i0, 5, 1), s0 = function(e) {
	for (var t = e[0], n = 1; n < e.length; ++n) e[n] > t && (t = e[n]);
	return t;
}, c0 = function(e, t, n) {
	var r = t / 8 | 0;
	return (e[r] | e[r + 1] << 8) >> (t & 7) & n;
}, l0 = function(e, t) {
	var n = t / 8 | 0;
	return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, u0 = function(e) {
	return (e + 7) / 8 | 0;
}, d0 = function(e, t, n) {
	return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new a1(e.subarray(t, n));
}, f0 = [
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
], p0 = function(e, t, n) {
	var r = Error(t || f0[e]);
	if (r.code = e, Error.captureStackTrace && Error.captureStackTrace(r, p0), !n) throw r;
	return r;
}, m0 = function(e, t, n, r) {
	var i = e.length, a = r ? r.length : 0;
	if (!i || t.f && !t.l) return n || new a1(0);
	var o = !n, s = o || t.i != 2, c = t.i;
	o && (n = new a1(i * 3));
	var l = function(e) {
		var t = n.length;
		if (e > t) {
			var r = new a1(Math.max(t * 2, e));
			r.set(n), n = r;
		}
	}, u = t.f || 0, d = t.p || 0, f = t.b || 0, p = t.l, m = t.d, h = t.m, g = t.n, _ = i * 8;
	do {
		if (!p) {
			u = c0(e, d, 1);
			var v = c0(e, d + 1, 3);
			if (d += 3, !v) {
				var y = u0(d) + 4, b = e[y - 4] | e[y - 3] << 8, x = y + b;
				if (x > i) {
					c && p0(0);
					break;
				}
				s && l(f + b), n.set(e.subarray(y, x), f), t.b = f += b, t.p = d = x * 8, t.f = u;
				continue;
			}
			if (v == 1) p = a0, m = o0, h = 9, g = 5;
			else if (v == 2) {
				var ee = c0(e, d, 31) + 257, te = c0(e, d + 10, 15) + 4, S = ee + c0(e, d + 5, 31) + 1;
				d += 14;
				for (var ne = new a1(S), re = new a1(19), C = 0; C < te; ++C) re[u1[C]] = c0(e, d + C * 3, 7);
				d += te * 3;
				for (var ie = s0(re), ae = (1 << ie) - 1, oe = n0(re, ie, 1), C = 0; C < S;) {
					var se = oe[c0(e, d, ae)];
					d += se & 15;
					var y = se >> 4;
					if (y < 16) ne[C++] = y;
					else {
						var ce = 0, le = 0;
						for (y == 16 ? (le = 3 + c0(e, d, 3), d += 2, ce = ne[C - 1]) : y == 17 ? (le = 3 + c0(e, d, 7), d += 3) : y == 18 && (le = 11 + c0(e, d, 127), d += 7); le--;) ne[C++] = ce;
					}
				}
				var ue = ne.subarray(0, ee), de = ne.subarray(ee);
				h = s0(ue), g = s0(de), p = n0(ue, h, 1), m = n0(de, g, 1);
			} else p0(1);
			if (d > _) {
				c && p0(0);
				break;
			}
		}
		s && l(f + 131072);
		for (var fe = (1 << h) - 1, pe = (1 << g) - 1, me = d;; me = d) {
			var ce = p[l0(e, d) & fe], he = ce >> 4;
			if ((d += ce & 15) > _) {
				c && p0(0);
				break;
			}
			if (ce || p0(2), he < 256) n[f++] = he;
			else if (he == 256) {
				me = d, p = null;
				break;
			} else {
				var w = he - 254;
				if (he > 264) {
					var C = he - 257, ge = c1[C];
					w = c0(e, d, (1 << ge) - 1) + p1[C], d += ge;
				}
				var _e = m[l0(e, d) & pe], et = _e >> 4;
				_e || p0(3), d += _e & 15;
				var de = g1[et];
				if (et > 3) {
					var ge = l1[et];
					de += l0(e, d) & (1 << ge) - 1, d += ge;
				}
				if (d > _) {
					c && p0(0);
					break;
				}
				s && l(f + 131072);
				var T = f + w;
				if (f < de) {
					var tt = a - de, nt = Math.min(de, T);
					for (tt + f < 0 && p0(3); f < nt; ++f) n[f] = r[tt + f];
				}
				for (; f < T; ++f) n[f] = n[f - de];
			}
		}
		t.l = p, t.p = me, t.b = f, t.f = u, p && (u = 1, t.m = h, t.d = m, t.n = g);
	} while (!u);
	return f != n.length && o ? d0(n, 0, f) : n.subarray(0, f);
}, h0 = /*#__PURE__*/ new a1(0), g0 = function(e, t) {
	return e[t] | e[t + 1] << 8;
}, _0 = function(e, t) {
	return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, ev = function(e, t) {
	return _0(e, t) + _0(e, t + 4) * 4294967296;
};
function tv(e, t) {
	return m0(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var nv = typeof TextDecoder < "u" && /*#__PURE__*/ new TextDecoder();
try {
	nv.decode(h0, { stream: !0 });
} catch {}
var rv = function(e) {
	for (var t = "", n = 0;;) {
		var r = e[n++], i = (r > 127) + (r > 223) + (r > 239);
		if (n + i > e.length) return {
			s: t,
			r: d0(e, n - 1)
		};
		i ? i == 3 ? (r = ((r & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | r >> 10, 56320 | r & 1023)) : i & 1 ? t += String.fromCharCode((r & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((r & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(r);
	}
};
function iv(e, t) {
	if (t) {
		for (var n = "", r = 0; r < e.length; r += 16384) n += String.fromCharCode.apply(null, e.subarray(r, r + 16384));
		return n;
	}
	if (nv) return nv.decode(e);
	var i = rv(e), a = i.s, n = i.r;
	return n.length && p0(8), a;
}
var X = function(e, t) {
	return t + 30 + g0(e, t + 26) + g0(e, t + 28);
}, av = function(e, t, n) {
	var r = g0(e, t + 28), i = g0(e, t + 30), a = iv(e.subarray(t + 46, t + 46 + r), !(g0(e, t + 8) & 2048)), o = t + 46 + r, s = ov(e, o, i, n, _0(e, t + 20), _0(e, t + 24), _0(e, t + 42)), c = s[0], l = s[1], u = s[2];
	return [
		g0(e, t + 10),
		c,
		l,
		a,
		o + i + g0(e, t + 32),
		u
	];
}, ov = function(e, t, n, r, i, a, o) {
	var s = i == 0xffffffff, c = a == 0xffffffff, l = o == 0xffffffff, u = t + n, d = s + c + l;
	if (r && d) {
		for (; t + 4 < u; t += 4 + g0(e, t + 2)) if (g0(e, t) == 1) return [
			s ? ev(e, t + 4 + 8 * c) : i,
			c ? ev(e, t + 4) : a,
			l ? ev(e, t + 4 + 8 * (c + s)) : o,
			1
		];
		r < 2 && p0(13);
	}
	return [
		i,
		a,
		o,
		0
	];
}, 
// src/lib/utils/viewer/assetBase.ts
sv = "", cv = (e) => sv + e, 
// src/lib/utils/viewer/animationCache.ts
lv = /* @__PURE__ */ new Map(), uv = /* @__PURE__ */ new Map(), dv = /* @__PURE__ */ "/animations/captainFalcon.zip,/animations/donkeyKong.zip,/animations/fox.zip,/animations/mrGameAndWatch.zip,/animations/kirby.zip,/animations/bowser.zip,/animations/link.zip,/animations/luigi.zip,/animations/mario.zip,/animations/marth.zip,/animations/mewtwo.zip,/animations/ness.zip,/animations/peach.zip,/animations/pikachu.zip,/animations/iceClimbers.zip,/animations/jigglypuff.zip,/animations/samus.zip,/animations/yoshi.zip,/animations/zelda.zip,/animations/sheik.zip,/animations/falco.zip,/animations/youngLink.zip,/animations/doctorMario.zip,/animations/roy.zip,/animations/pichu.zip,/animations/ganondorf.zip".split(",");
function fv(e) {
	for (let t of e) t >= 0 && !lv.has(t) && pv(t).catch(() => void 0);
}
async function pv(e) {
	let t = lv.get(e);
	if (t) return t;
	let n = uv.get(e);
	if (n) return n;
	let r = dv[e];
	if (!r) return {};
	let i = gv(cv(r)).then((t) => (lv.set(e, t), uv.delete(e), t)).catch((t) => {
		throw uv.delete(e), t;
	});
	return uv.set(e, i), i;
}
var mv;
async function hv(e) {
	return (await (mv ??= gv(cv("/animations/hands.zip")).catch(() => (mv = void 0, {}))))[dv[e]?.slice(12, -4)];
}
async function gv(e) {
	let t = await fetch(e, { headers: { "ngrok-skip-browser-warning": "true" } }), n = function(e, t) {
		for (var n = {}, r = e.length - 22; _0(e, r) != 0x6054b50; --r) (!r || e.length - r > 65558) && p0(13);
		var i = g0(e, r + 8);
		if (!i) return {};
		var a = _0(e, r + 16), o = _0(e, r - 20) == 0x7064b50;
		if (o) {
			var s = _0(e, r - 12);
			(o = _0(e, s) == 0x6064b50) && (i = _0(e, s + 32), a = _0(e, s + 48));
		}
		for (var c = 0; c < i; ++c) {
			var l = av(e, a, o), u = l[0], d = l[1], f = l[2], p = l[3], m = l[4], h = X(e, l[5]);
			a = m, u ? u == 8 ? n[p] = tv(e.subarray(h, h + d), { out: new a1(f) }) : p0(14, "unknown compression type " + u) : n[p] = d0(e, h, h + d);
		}
		return n;
	}(new Uint8Array(await t.arrayBuffer()));
	return Object.fromEntries(Object.entries(n).map(([e, t]) => [e.replace(".json", ""), JSON.parse(iv(t))]));
}
// src/lib/utils/viewer/ids.ts
var _v = /* @__PURE__ */ "Captain Falcon,Donkey Kong,Fox,Mr. Game & Watch,Kirby,Bowser,Link,Luigi,Mario,Marth,Mewtwo,Ness,Peach,Pikachu,Ice Climbers,Jigglypuff,Samus,Yoshi,Zelda,Sheik,Falco,Young Link,Dr. Mario,Roy,Pichu,Ganondorf,Master Hand,Wireframe Male,Wireframe Female,Giga Bowser,Crazy Hand,Sandbag,Popo".split(","), ey = /* @__PURE__ */ "Mario,Fox,Captain Falcon,Donkey Kong,Kirby,Bowser,Link,Sheik,Ness,Peach,Popo,Nana,Pikachu,Samus,Yoshi,Jigglypuff,Mewtwo,Luigi,Marth,Zelda,Young Link,Dr. Mario,Falco,Pichu,Mr. Game & Watch,Ganondorf,Roy,Master Hand,Crazy Hand,Wireframe Male (Boy),Wireframe Female (Girl),Giga Bowser,Sandbag".split(","), ty = /* @__PURE__ */ "DeadDown.DeadLeft.DeadRight.DeadUp.DeadUpStar.DeadUpStarIce.DeadUpFall.DeadUpFallHitCamera.DeadUpFallHitCameraFlat.DeadUpFallIce.DeadUpFallHitCameraIce.Sleep.Rebirth.RebirthWait.Wait.WalkSlow.WalkMiddle.WalkFast.Turn.TurnRun.Dash.Run.RunDirect.RunBrake.KneeBend.JumpF.JumpB.JumpAerialF.JumpAerialB.Fall.FallF.FallB.FallAerial.FallAerialF.FallAerialB.FallSpecial.FallSpecialF.FallSpecialB.DamageFall.Squat.SquatWait.SquatRv.Landing.LandingFallSpecial.Attack11.Attack12.Attack13.Attack100Start.Attack100Loop.Attack100End.AttackDash.AttackS3Hi.AttackS3HiS.AttackS3S.AttackS3LwS.AttackS3Lw.AttackHi3.AttackLw3.AttackS4Hi.AttackS4HiS.AttackS4S.AttackS4LwS.AttackS4Lw.AttackHi4.AttackLw4.AttackAirN.AttackAirF.AttackAirB.AttackAirHi.AttackAirLw.LandingAirN.LandingAirF.LandingAirB.LandingAirHi.LandingAirLw.DamageHi1.DamageHi2.DamageHi3.DamageN1.DamageN2.DamageN3.DamageLw1.DamageLw2.DamageLw3.DamageAir1.DamageAir2.DamageAir3.DamageFlyHi.DamageFlyN.DamageFlyLw.DamageFlyTop.DamageFlyRoll.LightGet.HeavyGet.LightThrowF.LightThrowB.LightThrowHi.LightThrowLw.LightThrowDash.LightThrowDrop.LightThrowAirF.LightThrowAirB.LightThrowAirHi.LightThrowAirLw.HeavyThrowF.HeavyThrowB.HeavyThrowHi.HeavyThrowLw.LightThrowF4.LightThrowB4.LightThrowHi4.LightThrowLw4.LightThrowAirF4.LightThrowAirB4.LightThrowAirHi4.LightThrowAirLw4.HeavyThrowF4.HeavyThrowB4.HeavyThrowHi4.HeavyThrowLw4.SwordSwing1.SwordSwing3.SwordSwing4.SwordSwingDash.BatSwing1.BatSwing3.BatSwing4.BatSwingDash.ParasolSwing1.ParasolSwing3.ParasolSwing4.ParasolSwingDash.HarisenSwing1.HarisenSwing3.HarisenSwing4.HarisenSwingDash.StarRodSwing1.StarRodSwing3.StarRodSwing4.StarRodSwingDash.LipStickSwing1.LipStickSwing3.LipStickSwing4.LipStickSwingDash.ItemParasolOpen.ItemParasolFall.ItemParasolFallSpecial.ItemParasolDamageFall.LGunShoot.LGunShootAir.LGunShootEmpty.LGunShootAirEmpty.FireFlowerShoot.FireFlowerShootAir.ItemScrew.ItemScrewAir.DamageScrew.DamageScrewAir.ItemScopeStart.ItemScopeRapid.ItemScopeFire.ItemScopeEnd.ItemScopeAirStart.ItemScopeAirRapid.ItemScopeAirFire.ItemScopeAirEnd.ItemScopeStartEmpty.ItemScopeRapidEmpty.ItemScopeFireEmpty.ItemScopeEndEmpty.ItemScopeAirStartEmpty.ItemScopeAirRapidEmpty.ItemScopeAirFireEmpty.ItemScopeAirEndEmpty.LiftWait.LiftWalk1.LiftWalk2.LiftTurn.GuardOn.Guard.GuardOff.GuardSetOff.GuardReflect.DownBoundU.DownWaitU.DownDamageU.DownStandU.DownAttackU.DownFowardU.DownBackU.DownSpotU.DownBoundD.DownWaitD.DownDamageD.DownStandD.DownAttackD.DownFowardD.DownBackD.DownSpotD.Passive.PassiveStandF.PassiveStandB.PassiveWall.PassiveWallJump.PassiveCeil.ShieldBreakFly.ShieldBreakFall.ShieldBreakDownU.ShieldBreakDownD.ShieldBreakStandU.ShieldBreakStandD.FuraFura.Catch.CatchPull.CatchDash.CatchDashPull.CatchWait.CatchAttack.CatchCut.ThrowF.ThrowB.ThrowHi.ThrowLw.CapturePulledHi.CaptureWaitHi.CaptureDamageHi.CapturePulledLw.CaptureWaitLw.CaptureDamageLw.CaptureCut.CaptureJump.CaptureNeck.CaptureFoot.EscapeF.EscapeB.Escape.EscapeAir.ReboundStop.Rebound.ThrownF.ThrownB.ThrownHi.ThrownLw.ThrownLwWomen.Pass.Ottotto.OttottoWait.FlyReflectWall.FlyReflectCeil.StopWall.StopCeil.MissFoot.CliffCatch.CliffWait.CliffClimbSlow.CliffClimbQuick.CliffAttackSlow.CliffAttackQuick.CliffEscapeSlow.CliffEscapeQuick.CliffJumpSlow1.CliffJumpSlow2.CliffJumpQuick1.CliffJumpQuick2.AppealR.AppealL.ShoulderedWait.ShoulderedWalkSlow.ShoulderedWalkMiddle.ShoulderedWalkFast.ShoulderedTurn.ThrownFF.ThrownFB.ThrownFHi.ThrownFLw.CaptureCaptain.CaptureYoshi.YoshiEgg.CaptureKoopa.CaptureDamageKoopa.CaptureWaitKoopa.ThrownKoopaF.ThrownKoopaB.CaptureKoopaAir.CaptureDamageKoopaAir.CaptureWaitKoopaAir.ThrownKoopaAirF.ThrownKoopaAirB.CaptureKirby.CaptureWaitKirby.ThrownKirbyStar.ThrownCopyStar.ThrownKirby.BarrelWait.Bury.BuryWait.BuryJump.DamageSong.DamageSongWait.DamageSongRv.DamageBind.CaptureMewtwo.CaptureMewtwoAir.ThrownMewtwo.ThrownMewtwoAir.WarpStarJump.WarpStarFall.HammerWait.HammerWalk.HammerTurn.HammerKneeBend.HammerFall.HammerJump.HammerLanding.KinokoGiantStart.KinokoGiantStartAir.KinokoGiantEnd.KinokoGiantEndAir.KinokoSmallStart.KinokoSmallStartAir.KinokoSmallEnd.KinokoSmallEndAir.Entry.EntryStart.EntryEnd.DamageIce.DamageIceJump.CaptureMasterhand.CapturedamageMasterhand.CapturewaitMasterhand.ThrownMasterhand.CaptureKirbyYoshi.KirbyYoshiEgg.CaptureLeadead.CaptureLikelike.DownReflect.CaptureCrazyhand.CapturedamageCrazyhand.CapturewaitCrazyhand.ThrownCrazyhand.BarrelCannonWait".split("."), 
// src/lib/utils/viewer/characters/bowser.ts
ny = {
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
ry = {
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
iy = {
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
ay = {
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
oy = {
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
sy = {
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
cy = {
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
ly = {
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
Z = {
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
uy = "SpecialNStart SpecialNLoop SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd", dy = "SpecialN SpecialAirN", fy = "SpecialNStart SpecialNLoop SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd SpecialAirNEnd", Q = [
	["Mr", dy],
	["Lk", uy],
	["Ss", "SpecialNStart SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialAirN"],
	["Ys", "SpecialN1 SpecialN2 SpecialN2 SpecialN2 SpecialN2 SpecialAirN1 SpecialAirN2 SpecialAirN2 SpecialAirN2 SpecialAirN2"],
	["Fx", uy],
	["Pk", dy],
	["Lg", dy],
	["Ca", dy],
	["Ns", "SpecialNStart SpecialNHold SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNHold SpecialAirNEnd SpecialAirNEnd"],
	["Kp", "SpecialNStart SpecialN SpecialNEnd SpecialAirNStart SpecialAirN SpecialAirNEnd"],
	["Pe", "SpecialLw SpecialLwHit SpecialAirLw SpecialAirLwHit"],
	["Pp", dy],
	["Dk", "SpecialNStart SpecialNLoop SpecialNCansel SpecialN SpecialN SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirN SpecialAirN"],
	["Zd", dy],
	["Sk", "SpecialNStart SpecialNLoop SpecialNCancel SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirNEnd"],
	["", "- - - - - - - - - - - - - - - - -"],
	["Ms", fy],
	["Ss", "SpecialNStart SpecialNHold SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialNHold SpecialNHold SpecialNCancel SpecialAirN"],
	["Gw", dy],
	["Mr", dy],
	["Lk", uy],
	["Fc", uy],
	["Pk", dy],
	["Gn", dy],
	["Ms", fy]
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
		...Q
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
	sy,
	ry,
	ay,
	py,
	ny,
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
	ly,
	ly,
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
	Z,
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
	iy,
	oy,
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
	cy,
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
}, f2 = (e, t, n, r, i) => r + (i - r) * H(e.owner?.counter ?? n, t, n), p2 = (e, ...t) => !!e.owner && t.includes(e.owner.action), m2 = (e, t, n, r) => [
	W(J(e * (1.3 + .1 * V(r, 8))), t, .35),
	U(J(e), t),
	K("light", W(J(e * .62, -e * .1, e * .1), n)),
	W(J(e * .3, -e * .2, e * .2), n2)
], h2 = (e, t) => (n) => ({
	turn: n.dir,
	shapes: [W(`M${-e} 0L-2 -1.1H0.4L1.6 0L0.4 1.1H-2Z`, t), W(`M${-e * .75} 0L-2 -0.45H0.2L0.8 0L0.2 0.45H-2Z`, n2)]
}), g2 = (e) => (t) => {
	if (t.state === 5) return o_(a2(t, 80, 5), 34, 10, hy);
	let n = t.left != null && t.left < 60 && t.frame % 8 < 4, r = t.state === 0 && p2(t, 358, 359);
	return {
		...t.state === 0 ? c2(t, r ? 1 : 4, r ? 13 : 8) : t.state === 4 ? $(t, 9) : $(t, t.still ? 0 : 6),
		shapes: [
			G("M0 2Q0.4 3.8 1.8 3.9", i2, .6),
			U(e_(-.8, 1.6, 1.6, 1), "#64748b"),
			n ? K("light", U(J(2.2), "#dc2626")) : U(J(2.2), e),
			W(q(.6, .9, -.8, .8), n2, .6),
			W(Y(5, 1.1, .45, t.frame * 25, 1.9, 4), t.frame % 6 < 3 ? e2 : "#f97316")
		]
	};
}, _2 = (e, t) => (n) => ({
	...n.state === 0 ? d2(c2(n, -4, 9, 0, 1), 2.5 * e, 2.4 * e) : $(n, 38),
	size: e,
	shapes: [U("M-3.2 -2.6L-0.9 1.7Q0 3 0.9 1.7L3.2 -2.6L1.9 -3.1L0 0.2L-1.9 -3.1Z", t), K("light", G("M-2.5 -2.7L-1.9 -1.5M2.5 -2.7L1.9 -1.5", "#b91c1c", .7))]
}), e4 = [
	G("M-6.6 0H-0.6", i2, .6),
	U("M1.4 0L-1 1L-0.4 0L-1 -1Z", r2),
	K("light", W("M-6.8 0L-7.8 1.1H-6L-5 0L-6 -1.1H-7.8Z", "#e2e8f0"))
], t4 = (e) => (t) => {
	let n = e && (t.state !== 4 || (t.left ?? 0) > 0);
	return {
		...t.state === 0 ? d2(c2(t, 1.5, 9.5, l2(t, 1, 0)?.turn ?? 0, 1), 6.8) : t.state === 4 ? {
			flip: t.facing < 0,
			turn: -28
		} : o2(t),
		opacity: t.state === 4 ? .8 : 1,
		shapes: [...e4, ...n ? n_(1.4, 5, t.frame, hy) : []]
	};
}, n4 = (e) => (t) => {
	let n = t.state % 3, r = t.owner?.counter ?? 0, i = n === 1 || n === 0 && r >= 10 ? l2(t, 1, 0) : null, a = i ? i.far / e : 0, o = H(a, 3, 10), s = -2.4 - 2.2 * o, c = 5.6 - 1.1 * o, l = i ? -a : s + (n === 2 ? 1.6 * Math.cos(r * Math.PI / 2) * (1 - H(r, 0, 10)) : 0);
	return {
		...c2(t, 3.5, 9.5, i?.turn ?? 0),
		size: e,
		shapes: [G(`M${B(s)} ${B(c)}Q${B(.9 + .5 * o)} ${B(c * .62)} 0 0Q${B(.9 + .5 * o)} ${B(-c * .62)} ${B(s)} ${B(-c)}`, i2, .9), K("light", G(`M${B(s)} ${B(c)}${i ? "L" : "Q"}${B(i ? l : 2 * l - s)} 0${i ? "L" : " "}${B(s)} ${B(-c)}`, "#e2e8f0", .25))]
	};
}, r4 = (e, t, n, r = 0) => (i) => {
	let a = i.owner?.counter ?? 14, o = i.state >= 6, s = p2(i, 357, 358, 360, 361);
	if (i.state === 0) return null;
	let c = o ? e * .6 : i.state === 1 ? e * H(a, s ? 7 : 9, s ? 13 : 15) : i.state === 3 ? e * (1 - .75 * H(a, 17, 50)) : e * .25;
	if (c < 1.5) return null;
	let l = Array.from({ length: Math.floor(c / 2.2) }, (e, t) => q(.95, t % 2 ? .25 : .65, t * 2.2 + 1, .5 * V(i.frame, 10, t / 9))).join("");
	return {
		...c2(i, 4, 9, o ? 15 : 0, r),
		shapes: [K("color", G(l, t, .45)), n(c)]
	};
}, i4 = (e) => U(`M${B(e + 2.4)} 0L${B(e - .4)} 1.2L${B(e + .3)} 0L${B(e - .4)} -1.2Z`, "#e2e8f0"), a4 = (e) => (t) => ({
	...u2(t, 5, 10, p2(t, 221) ? 80 : p2(t, 222) ? -80 : p2(t, 220) ? 160 : 0),
	shapes: [U("M-0.9 -0.8H0.5L0.9 0.4H4.6V2H-1.1Z", "#94a3b8"), W(e_(2.4, 1, 2, .5), e)]
}), o4 = U("M2.4 0L-1.6 0.5L-2.4 0L-1.6 -0.5Z", "#e2e8f0"), s4 = (e) => e.state === 2 ? {
	flip: e.facing < 0,
	turn: -50,
	y: e.y + 1.2,
	opacity: .4 + .6 * og((e.left ?? 120) / 40),
	shapes: [o4]
} : e.state === 4 ? {
	...$(e, 33),
	shapes: [o4]
} : {
	...o2(e),
	shapes: [W("M-8 0L-2 0.3V-0.3Z", n2, .5), o4]
}, c4 = (e) => {
	let t = og(e.owner?.needles ?? 1, 1, 6), n = Math.min(28, 95 / Math.max(1, t - 1));
	return {
		...c2(e, -8, 11, l2(e, 1, 2)?.turn ?? 110, 1),
		size: .85,
		shapes: Array.from({ length: t }, (e, r) => {
			let i = (r - (t - 1) / 2) * n;
			return {
				...o4,
				d: _g([
					gg(5, i),
					gg(1.6, i + 14),
					gg(.6, i),
					gg(1.6, i - 14)
				])
			};
		})
	};
}, l4 = (e, t) => (n) => {
	if (n.state === 0) return { shapes: [W(q(9, 3.4, -4, 0) + q(7, 4.6, 4, 1.6) + q(9, 3, 7, -.6), "#475569", .9), K("light", G(a_(4, 3, 8, n.frame), t, .6))] };
	let r = i_(n.state === 1 ? Math.min(a2(n, e, 8) * 5, 40) : 40, 3.2, n.frame + n.id, 7);
	return {
		turn: 90,
		opacity: n.state === 2 ? .35 + .65 * og((n.left ?? 8) / 8) : 1,
		shapes: [
			G(r, t, 3.4, .45),
			G(r, t, 1.8),
			G(r, n2, .8),
			W(Y(6, 4.4, .45, n.frame * 17), t, .8),
			W(J(1.8), n2)
		]
	};
}, u4 = (e) => (t) => ({
	size: e,
	shapes: [
		W(J(2.4 + .4 * V(t.frame, 6)), e2, .4),
		G(a_(6, .8, 3.6, t.frame), "#eab308", .9),
		G(a_(6, .8, 3.4, t.frame), n2, .35),
		W(J(1.1), n2)
	]
}), d4 = (e) => (t) => ({
	size: e,
	shapes: [G(_g([
		[-2.4, 0],
		[-1.1, 2.4 + V(t.frame, 5)],
		[0, .6],
		[1, 3.4 + V(t.frame, 7)],
		[2.4, 0]
	], !1), "#eab308", 1), G(_g([
		[-2.4, 0],
		[-1.1, 2.2 + V(t.frame, 5)],
		[0, .6],
		[1, 3 + V(t.frame, 7)],
		[2.4, 0]
	], !1), n2, .4)]
}), f4 = (e) => (t) => {
	let n = t.owner?.counter ?? 14, r = H(n, 5, 11) * (1 - .7 * H(n, 24, 34));
	if (r < .1) return null;
	let i = 9 * r, a = V(t.frame, 12);
	return {
		...c2(t, 2.5, 10.5),
		shapes: [U(`M0 0.6Q${B(i * .5)} ${B(2 + a)} ${B(i)} ${B(1 + a * .8)}Q${B(i * 1.12)} -4 ${B(i * .92)} ${B(-8 - a)}Q${B(i * .55)} -6.4 ${B(i * .3)} -7.6Q${B(i * .1)} -4 0 0.6Z`, e), G(`M${B(i * .45)} ${B(1 + a * .6)}Q${B(i * .6)} -3.4 ${B(i * .52)} -6.6`, "#000000", .35, .25)]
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
			let [n, r] = gg(e === 7 ? 0 : 2.5 + 6 * Math.sqrt(t) * (.6 + .6 * sg(e)), e * 52 + 15);
			return W(J(2.2 + 2.6 * Math.sqrt(t) * (.6 + .6 * sg(e + 7)), n, r + 5), e % 2 ? "#e7e5e4" : "#d6d3d1");
		})
	};
}, m4 = (e) => {
	let t = e / 4;
	return [U(((e, t) => `M0 ${t}C${B(e * .85)} ${t} ${e} ${B(t * .1)} ${e} ${B(-t * .25)}A${e} ${B(t * .75)} 0 0 0 ${-e} ${B(-t * .25)}C${-e} ${B(t * .1)} ${B(-e * .85)} ${t} 0 ${t}Z`)(B(3.1 * t), e), "#fefce8"), ...[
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
	].map(([e, n, r]) => W(J(r * t, e * t, n * t), "#22c55e"))];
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
		shapes: [W(Y(9, 8.5 * (.5 + .5 * Math.sqrt(t)), .65, e.id * 9), "#fef08a", .8 * (1 - H(t, .1, .5))), ...[
			0,
			1,
			2,
			3,
			4,
			5,
			6
		].map((e) => {
			let [n, r] = gg(2 + 7 * Math.sqrt(t), e * 51 + 12);
			return U(_g([
				gg(1.5, e * 70 + t * 200),
				gg(1.5, e * 70 + 110 + t * 200),
				gg(1.3, e * 70 + 230 + t * 200)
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
	let t = g4[Math.min(7, e.charge)] ?? 1.2, n = e.state === 0 ? 1 + .12 * V(e.frame, 6) : 1;
	return {
		...e.state === 0 ? c2(e, 7.5, 9, 0, 1) : { turn: e.dir },
		shapes: [
			...e.state ? [W(t_(t * 1.15, t * 4, e.frame), "#0ea5e9", .45)] : [],
			...m2(t * n, "#0ea5e9", "#a5f3fc", e.frame),
			...e.charge > 5 ? [K("color", G(a_(5, t, t * 1.7, e.frame), n2, .4))] : []
		]
	};
}, e3 = (e) => {
	let t = (900 + Math.min(7, e.charge) * 220) / 256, n = e.state === 9 ? 2 : t, r = e.state === 0 ? 0 : 1.2 * V(e.frame, 14);
	return {
		...e.state === 0 ? c2(e, -7, 8, 0, 1) : {
			turn: e.dir,
			y: e.y + r
		},
		shapes: [
			W(Y(11, n * 1.22, .8, e.frame * 13), "#7c3aed", .5),
			K("color", U(J(n), "#4c1d95")),
			...[
				0,
				120,
				240
			].map((t) => K("light", G(_g([
				0,
				25,
				50,
				75,
				100
			].map((r) => gg(n * (.8 - r / 160), t + r - e.frame * 15)), !1), _y[1], n * .13, .85))),
			W(J(n * .16), n2, .9)
		]
	};
}, t3 = (e) => {
	let t = e.state === 1 || e.state === 3;
	return e.state >= 2 ? o_(a2(e, 80, 5), 32, t ? 9 : 6.5, hy) : {
		...o2(e),
		size: t ? 1.25 : 1,
		shapes: [
			W(t_(.9, 5, e.frame, -2.6), "#f97316"),
			U("M-2.8 -1.1H1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1H-2.8Z", t ? "#16a34a" : "#cbd5e1"),
			U("M-2.8 1.1L-3.9 2.2H-2.2L-1.2 1.1ZM-2.8 -1.1L-3.9 -2.2H-2.2L-1.2 -1.1Z", "#dc2626"),
			U("M1 -1.1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1Z", "#dc2626")
		]
	};
}, n3 = "M-1.2 -2.3Q0 -3.2 1.2 -2.3", r3 = "M0 -2.4V-2.9", i3 = q(.45, .4, 0, -2.7), a3 = [
	`M-0.8 0.3V-1.4M0.8 0.3V-1.4${n3}`,
	`M-1.9 0H-0.7M-1.2 0V-1.5M0.7 0H1.9M1.2 0V-1.5${r3}`,
	`M-2.1 -0.7H-0.6M0.6 -0.7H2.1${r3}`,
	`${q(.85, 1.05, -1.2, -.7)}${q(.85, 1.05, 1.2, -.7)}${i3}`,
	`M-1.9 -1.4Q-1.2 1.6 -0.5 -1.4M0.5 -1.4Q1.2 1.6 1.9 -1.4${i3}`,
	`M-1 0.3V-1.4M2.1 -0.1L0.7 -0.8L2.1 -1.4${r3}`,
	`M-1.1 -0.6V-0.8M1.1 -0.6V-0.8${n3}`,
	"M-2.1 -0.4L-0.8 0M-2.2 -1.4L-0.7 -0.9M2.1 -0.4L0.8 0M2.2 -1.4L0.7 -0.9M-1.3 -3Q0 -2 1.3 -3M-0.7 -2.1V-2.9M0 -1.9V-2.8M0.7 -2.1V-2.9"
], o3 = (e) => ({
	...e.state === 0 ? c2(e, 4.5, 8.5) : $(e, e.still ? 0 : e.state === 4 ? 4 : 11),
	shapes: [
		U("M-0.3 1Q-3.1 2.1 -3 4.3Q-1 4 0 1.9Q0.5 4.7 2.5 4.7Q3 2.5 0.4 1Z", "#22c55e"),
		U("M0 -4.6Q-3.5 -3.2 -3.3 -0.7Q-2.9 1.5 0 1.4Q2.9 1.5 3.3 -0.7Q3.5 -3.2 0 -4.6Z", "#fdf2f8"),
		G(a3[e.face] ?? a3[0], "#1c1917", .5)
	]
}), s3 = (e) => {
	let t = e.state === 1 ? p2(e, 369) ? H(e.owner.counter, 5, 13) : 1 : 0, n = .8 + 5.4 * t, r = 5 + 2.6 * t, i = r - .9 * t;
	return {
		...u2(e, 3.4, 10, 75),
		shapes: [
			G("M-1.6 0H11.8", i2, .6),
			U(`M${B(r)} ${B(-n)}Q${B(r + 3.4 * t)} ${B(-n * .9)} 11.4 0Q${B(r + 3.4 * t)} ${B(n * .9)} ${B(r)} ${B(n)}Q${B(i)} ${B(n * .66)} ${B(r)} ${B(n * .33)}Q${B(i)} 0 ${B(r)} ${B(-n * .33)}Q${B(i)} ${B(-n * .66)} ${B(r)} ${B(-n)}Z`, "#f472b6"),
			W(`M${B(r)} ${B(-n * .33)}Q${B(r + 3 * t)} ${B(-n * .3)} 11.2 0Q${B(r + 3 * t)} ${B(n * .3)} ${B(r)} ${B(n * .33)}Q${B(i)} 0 ${B(r)} ${B(-n * .33)}Z`, "#fce7f3", .9)
		]
	};
}, c3 = (e) => ({
	...c2(e, 6.5, 4.5 + (p2(e, 366, 368) ? .5 * V(e.frame, 4) : 0)),
	shapes: [
		U("M-1.7 0.4L-1.9 -3.6H1.9L1.7 0.4Z", "#3b82f6"),
		U(q(2.2, 1.9, 0, 1), "#fde2c8"),
		U("M-3.4 2.1Q-3.4 5.8 0 5.8Q3.4 5.8 3.4 2.1Q0 1 -3.4 2.1Z", "#fafafa"),
		W(J(1.1, 0, 4) + J(.7, -2.4, 3.2) + J(.7, 2.4, 3.2), "#dc2626"),
		W(q(.25, .45, -.7, 1) + q(.25, .45, .7, 1), "#1c1917")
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
	return J(.35 + n * .7, 2.6 + n * 5, 3.1 + (t - 1.5) * n * 1.5);
}).join("")), d3 = l3((e) => c2(e, 11, 1 + 3.5 * H(e.owner?.counter ?? 8, 3, 6) * (1 - H(e.owner?.counter ?? 8, 9, 18)), 20 * H(e.owner?.counter ?? 8, 3, 6) * (1 - H(e.owner?.counter ?? 8, 9, 18))), () => q(5, 1.1)), f3 = l3((e) => u2(e, 5, 9, f2(e, 14, 18, 110, 0)), () => "M-0.4 -0.6H6.5V0.6H-0.4Z", (e) => r_(3.6, 5.5, 3, e.frame, 6.8, -.8)), p3 = l3((e) => s2(e, 0, 15), () => "M-7 0Q-7 7 0 7.2Q7 7 7 0Q5 1.4 3.4 0Q1.7 1.4 0 0Q-1.7 1.4 -3.4 0Q-5 1.4 -7 0Z", () => "M-6.6 0L0 -6L0.3 -6L-3.2 0ZM6.6 0L0 -6L-0.3 -6L3.2 0Z"), m3 = l3((e) => c2(e, -7, 7, 0, 1), () => "M-3.6 -1.6Q-3.4 2.4 0.4 2.4Q3.6 2.2 3.6 -1.6Z", () => "M-3.4 -0.8L-6.6 0.9Q-7.2 -0.4 -6 -1.1L-3.4 -1.8Z", (e) => {
	let t = V(e.frame, 10) * .6;
	return e_(-2.4 + t, -3, 1.4, 1.6) + e_(1.4 - t, -3, 1.4, 1.6);
}), h3 = l3((e) => s2(e, 0, 17), (e) => Y(8, 3.6, .6, e.frame * 9), (e) => Y(8, 6, .18, e.frame * -13)), g3 = l3((e) => c2(e, 3, 9, f2(e, 12, 16, 120, -20), 1), () => "M0 -0.45H8V0.45H0Z", () => "M7 -2.6H10.4V2.6H7Z"), _3 = l3((e) => e.state === 1 ? {
	turn: 0,
	y: e.y + .8
} : $(e, 16), () => "M-1.8 -1.2H1.8A1.2 1.2 0 0 1 1.8 1.2H-1.8A1.2 1.2 0 0 1 -1.8 -1.2Z"), e6 = l3(() => ({ turn: 0 }), (e) => {
	let t = -1.6 * V(og(e.owner?.counter ?? 0, 0, 12), 24);
	return `M-5.5 1.8Q0 ${B(1.8 + 2 * t)} 5.5 1.8V2.5Q0 ${B(2.5 + 2 * t)} -5.5 2.5Z`;
}, () => [-6.6, 6.6].map((e) => J(1.1, e, 4.4) + e_(e - .8, -.4, 1.6, 3.8) + e_(e - 1, -2.6, .8, 2.4) + e_(e + .2, -2.6, .8, 2.4)).join("")), t6 = (e) => {
	if (e.state === 11) return o_(a2(e, 80, 5), 40, 13, hy);
	let t = e.state === 5, n = e.state === 2, r = t && e.frame % 12 < 6, i = (t, r) => U(q(1.15, .65, n ? .35 + 1.8 * V(e.frame, 24, r) : t, -3.25 + (n ? .7 * Math.max(0, V(e.frame, 24, r + .25)) : 0)), e2);
	return {
		...e.state === 7 ? c2(e, 4.5, 8) : e.state === 9 ? $(e, 9) : {
			flip: e.facing < 0,
			turn: n ? 4 * V(e.frame, 24) : 0
		},
		size: t ? 1.08 + .1 * V(e.frame, 12) : 1,
		shapes: [
			i(-.7, 0),
			G("M0 3.2Q-0.5 4 0.1 4.7", "#d6d3d1", .7),
			{
				...r ? K("light", U(J(3), "#dc2626")) : U(J(3), "#1c1f24"),
				stroke: "#6b7280"
			},
			U(e_(-1.3, 2.6, 2.6, .8), r2),
			W(q(.5, 1, .9, .6) + q(.42, 1, 2.1, .55), n2),
			i(1.6, .5),
			K("light", W(Y(5, 1.1, .45, e.frame * 25, .2, 5), e.frame % 6 < 3 ? e2 : "#f97316"))
		]
	};
}, n6 = (e) => {
	let t = e.state === 1 ? .7 * V(e.frame, 20) : e.state === 3 ? .7 * V(e.frame, 8) : 0;
	return {
		...e.state === 4 ? c2(e, 4.5, 8) : e.state === 5 ? $(e, 9) : {
			flip: e.facing < 0,
			y: e.y + .25 * Math.abs(t)
		},
		shapes: [
			G("M-0.4 2.8Q-0.7 4.2 -1.8 5", "#44403c", .35),
			U("M-0.9 4.1L-2.6 4.3L-2.2 3ZM-0.9 4.1L0.6 5L0.7 3.6Z", "#dc2626"),
			U(q(1.3, .6, -1 + t, -2.8) + q(1.3, .6, 1.5 - t, -2.8), "#fbdcc2"),
			U("M-3.1 -0.8Q-3.2 3.1 -0.2 3.1Q2.7 3.1 2.8 -0.2Q2.8 -2.7 0.8 -2.7H-1.6Q-3.1 -2.6 -3.1 -0.8Z", "#fbdcc2"),
			U(q(1.6, 1.3, 3.1, -.3), "#e8a87c"),
			G("M-0.4 1.9L0.8 1.7M1.7 1.8L2.6 1.6", "#1c1917", .6),
			G("M0.4 0.9V0.7M2 0.8V0.6", "#1c1917", .6),
			G("M-0.4 -0.5L-3.9 0.1M-0.4 -1.2L-3.8 -1.6", "#44403c", .3)
		]
	};
}, r6 = (e) => {
	let t = e.state === 3 || e.state === 4;
	return {
		flip: e.facing < 0,
		turn: t ? e.frame * 14 : 6 * V(e.frame, 60, e.id / 7),
		y: e.y + 1,
		shapes: [
			...t ? [] : [G(`M0 3.6V5.2M${B(-3.2 * V(e.frame, 6))} 5.4H${B(3.2 * V(e.frame, 6))}`, "#a1a1aa", .7)],
			U("M-3 -3.4Q-3.6 3.8 0 3.9Q3.6 3.8 3 -3.4Q0 -4.4 -3 -3.4Z", "#dc2626"),
			U(q(1.9, 2.1, .5, 1), "#fafafa"),
			W(q(.42, .6, -.2, 1.6) + q(.42, .6, 1.3, 1.6) + q(.4, .5, .55, .1), "#18181b")
		]
	};
}, i6 = (e) => ({
	flip: e.facing < 0,
	y: e.y + 6,
	opacity: .25 + .45 * og((e.left ?? 2) / 4),
	shapes: [W("M9 0Q4 6 -14 4.6Q-6 2.4 -20 0.6Q-6 -0.6 -16 -3.6Q4 -6 9 0Z", "#60a5fa", .7), W("M7 0Q2 3.2 -9 2.2Q-2 0.6 -11 -1.4Q2 -3.2 7 0Z", "#dbeafe")]
}), a6 = {
	6: t6,
	7: n6,
	12: (e) => ({
		...e.state === 2 ? u2(e, 4.5, 8, 55) : e.state === 3 ? $(e, 16) : {
			x: e.x - 7,
			y: e.y - 6
		},
		shapes: [
			W("M1 -1H15.6L16.6 0L15.6 1H1Z", "#f472b6", .55),
			W("M1 -0.45H15.2V0.45H1Z", n2),
			U("M-2.2 -0.7H1V0.7H-2.2Z", "#71717a")
		]
	}),
	48: (e) => ({
		turn: e.dir,
		shapes: n_(2.3, 6, e.frame, hy)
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
				U("M0 -1.35H1.4A1.35 1.35 0 0 1 1.4 1.35H0Z", t),
				K("light", U("M0 -1.35H-1.4A1.35 1.35 0 0 0 -1.4 1.35H0Z", n)),
				W("M-1.6 0.5H1.6V0.9H-1.6Z", n2, .5)
			]
		};
	},
	50: (e) => ({
		...o2(e),
		y: e.y + 5,
		opacity: .25 + .75 * og((e.left ?? 14) / 14),
		shapes: [U("M-1.6 -6.6Q5.4 0 -1.6 6.6Q1.4 0 -1.6 -6.6Z", "#7dd3fc"), W("M-0.2 -4.4Q3.6 0 -0.2 4.4Q1.8 0 -0.2 -4.4Z", n2)]
	}),
	51: (e) => ({
		...u2(e, 2, 5.5, f2(e, 10, 17, 150, -10)),
		shapes: [
			U(e_(-1, -.5, 9, 1), i2),
			U("M7.4 -3.9H12.4V3.9H7.4Z", "#d97706"),
			W(e_(7.4, -3.2, 1, 6.4) + e_(11.4, -3.2, 1, 6.4), "#fbbf24")
		]
	}),
	52: (e) => ({
		...$(e, 12),
		opacity: og((e.left ?? 20) / 12),
		shapes: [U(Y(5, 3.6, .5), e2), W(q(.35, .7, -.7, .5) + q(.35, .7, .7, .5), "#1c1917")]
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
			G(i_(5, 1.4, e.frame, 1.6), e2, 1.2),
			G(i_(5, 1.4, e.frame, 1.6), n2, .4),
			W(Y(4, 1.7, .4, e.frame * 21, 5), "#f97316")
		]
	}),
	67: (e) => {
		let t = 5 + 10 * Math.min(1, (e.left ?? 60) / 25);
		return {
			y: e.y - 1.5,
			shapes: [
				U(r_(9, t, 3, e.frame), hy[0]),
				W(r_(6, t * .68, 3, e.frame + 4), hy[1]),
				W(r_(3, t * .35, 2, e.frame + 8), n2, .8)
			]
		};
	},
	68: (e) => ({
		size: e.state === 0 ? .6 + .9 * og(a2(e, 119, 60) / 119) : 1.5,
		shapes: [
			W(Y(8, 5, .55, e.frame * 7), gy[0], .45),
			...m2(2.4, "#22c55e", "#dcfce7", e.frame),
			G(a_(5, 2.6, 5, e.frame), gy[1], .35)
		]
	}),
	78: (e) => ({ shapes: [
		W(J(13 + V(e.frame, 6)), "#22c55e", .35),
		U(Y(12, 11, .7, e.frame * 6), "#4ade80"),
		W(Y(9, 7.5, .7, -e.frame * 9), "#dcfce7"),
		W(J(3.6), n2)
	] }),
	69: (e) => ({ shapes: [
		W(J(3 + .4 * V(e.frame, 6)), "#60a5fa", .5),
		G(a_(6, 1.4, 4.4, e.frame), "#93c5fd", .7),
		U(J(1.8), "#3b82f6"),
		W(J(1.1), n2)
	] }),
	...Object.fromEntries([
		70,
		71,
		72,
		73
	].map((e, t) => [e, ((e) => ({ shapes: [
		W(J(2.2 - t * .35), "#60a5fa", .55 - t * .08),
		G(a_(4, .4, 3 - t * .4, e.frame + t), "#bfdbfe", .5),
		W(J(1 - t * .15), n2, .9)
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
		shapes: [U(Y(5, 2.4, .5), e2)]
	}),
	89: u4(1.15),
	90: d4(1.15),
	91: u4(1),
	92: d4(1),
	93: (e) => e.state === 3 ? o_(a2(e, 80, 5), 26, 6, ["#38bdf8", "#e0f2fe"]) : { shapes: [W(J(2.4 + .4 * V(e.frame, e.left != null && e.left < 20 ? 6 : 18)), "#38bdf8", .4), ...m2(1.7, "#0284c7", "#a5f3fc", e.frame)] },
	94: _4,
	95: t3,
	96: r4(38, "#38bdf8", (e) => W(J(1.3, e), "#e0f2fe"), 1),
	97: (e) => {
		let t = e.state === 0 ? 4 : e.state === 1 ? 22 * H(e.owner?.counter ?? 25, 16, 26) || 8 : e.state === 4 ? 9 : 26;
		return {
			...c2(e, 4, 9.5, 0, 1),
			shapes: [K("color", G(`M0 0${Array.from({ length: 16 }, (n, r) => `L${B(t * (r + 1) / 16)} ${B((r + 1) / 16 * 2.6 * V(e.frame, 16, -r / 10))}`).join("")}`, "#cbd5e1", .7))]
		};
	},
	98: (e) => ({ shapes: [U(Y(10, 6.5, .65, e.frame * 9), "#f472b6"), W(Y(8, 4, .65, -e.frame * 9), "#fce7f3")] }),
	99: o3,
	100: (e) => {
		let t = a2(e, 28, 12) / 28, n = 1.4 + 2.6 * Math.sqrt(t);
		return {
			turn: e.dir,
			opacity: 1 - t ** 4,
			shapes: n_(n, n * 2, e.frame + e.id * 3, hy)
		};
	},
	101: (e) => ({
		...u2(e, 3, 6, f2(e, 18, 23, 140, -10)),
		shapes: [U("M-0.4 -0.4H3L9 -1.1A1.1 1.1 0 0 1 9 1.1L3 0.4H-0.4Z", "#d6a35c"), W(e_(0, -.42, 1.6, .84), "#b91c1c")]
	}),
	102: (e) => {
		let t = e.owner?.counter ?? 20, n = l2(e, 0, 1), [r, i] = n ? gg(n.far, n.turn) : p2(e, 345, 346, 347) ? [-9 + 18 * H(t, 18, 34), -4.6] : gg(10, -20 + 200 * H(t, 6, 34));
		return {
			...c2(e, 1.5, 7),
			shapes: [
				K("color", G(`M0 0L${B(r)} ${B(i)}`, "#e2e8f0", .3)),
				U(J(1.9, r, i), "#dc2626"),
				W(Y(4, 1.5, .4, e.frame * 30, r, i), "#fecaca")
			]
		};
	},
	103: s3,
	104: c3,
	105: (e) => ({
		turn: e.dir,
		shapes: n_(2, 5, e.frame, gy)
	}),
	106: (e) => ({
		...e.state === 1 ? { flip: e.facing < 0 } : $(e, e.state === 3 ? 7 : 0),
		opacity: e.left != null && e.left < 8 && e.state > 1 ? .5 : 1,
		shapes: [U("M-2.6 -1.9L-1.8 1.9L1.4 2.4L2.7 0.4L2.1 -2Z", t2), W("M-1.8 1.9L-0.4 0.3L2.7 0.4L1.4 2.4Z", "#f0f9ff")]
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
			].map((n) => K(n % 2 ? "light" : "color", W(J(1.2 + t * 1.8, (n - 1) * 2.2, (sg(e.id + n) - .5) * 3), n % 2 ? n2 : t2, .75))).concat(W(Y(6, 1.4, .35, e.frame * 12), n2))
		};
	},
	108: (e) => {
		let t = e.state === 1 ? 2.4 : 1.2 + 1.4 * og(a2(e, 64, 30) / 64);
		return { shapes: [W(Y(7, t * 1.9, .6, e.frame * 11), "#f97316", .6), ...m2(t, "#dc2626", "#fdba74", e.frame)] };
	},
	109: (e) => o_(a2(e, 58, 6), 34, 8, ["#dc2626", "#fdba74"]),
	110: (e) => ({
		turn: e.dir,
		shapes: [W(q(3, 1.1), "#a3e635", .5), U(Y(4, 1.9, .35, e.frame * 24), "#ecfccb")]
	}),
	111: (e) => ({
		turn: e.dir,
		shapes: [
			0,
			1,
			2,
			3,
			4
		].map((t) => W(J(.7 + .5 * sg(t), (t - 2) * 1.8, 3 * (sg(t + e.id) - .5)), t % 2 ? "#fef08a" : "#facc15", .85))
	}),
	112: e3,
	113: (e) => {
		let t = e.owner, n = t?.partner;
		if (!t || !n) return null;
		let r = n.x - t.x, i = n.y - t.y;
		return {
			x: t.x,
			y: t.y + 5,
			shapes: [K("color", G(`M0 0Q${B(r / 2)} ${B(i / 2 - 3)} ${B(r)} ${B(i)}`, "#fde68a", .6))]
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
var c6 = ["#f97316", "#fde047"], l6 = ["#7e22ce", "#e879f9"], u6 = "#ffffff", d6 = (e, t, n, r = 4) => H(e, t - 1, t + r - 1) * (1 - H(e, n - r, n)), f6 = (e, t, n, r) => (i) => {
	let a = d6(i.c, e, t, r);
	return a > 0 ? n(i, a) : null;
}, p6 = (e, t, n, r, i, a = 0) => Array.from({ length: e }, (e, o) => {
	let s = (r / 22 + sg(o)) % 1, c = Math.floor(r / 22 + sg(o));
	return W(Y(4, 1.7 * Math.sin(Math.PI * s), .28, 90, (sg(o * 7 + c) - .5) * t, a + (sg(o * 3 + c * 5) - .5) * n + s * 2), o % 2 ? u6 : i);
}), m6 = (e, t) => ({ c: n, frame: r }) => n < e - 3 ? n < 14 ? null : {
	x: -5,
	y: 9,
	turn: 90,
	opacity: .9,
	shapes: n_(.8 + 1.8 * H(n, 14, e - 3), 5, r, t)
} : n < e + 22 ? {
	x: 9 + 6 * H(n, e - 3, e + 2),
	y: 9.5,
	behind: !0,
	opacity: 1 - H(n, e + 12, e + 22),
	shapes: n_(4.6, 17, r, t)
} : null, h6 = (e, t, n, r, i) => f6(r, 60, ({ frame: r }, a) => ({
	x: e,
	y: t,
	turn: n,
	opacity: a,
	behind: !0,
	shapes: n_(4.2, 17, r, i)
})), g6 = (e) => f6(1, 20, ({ c: t, frame: n }, r) => ({
	x: 6,
	y: 8 + 9 * H(t, 0, 9),
	turn: 75,
	opacity: r,
	shapes: n_(2.8, 9, n, e)
})), _6 = ({ c: e, frame: t }) => ({
	behind: !0,
	opacity: H(e, 0, 8),
	shapes: [U(r_(15, 13 + 7 * H(e, 0, 40), 4, t, 0, -2), c6[0]), W(r_(10, 10 + 4 * H(e, 0, 40), 3, t + 4, 0, -1), c6[1], .9)]
}), eb = ({ frame: e, rotation: t }) => {
	let [n, r] = gg(3, t - 90);
	return {
		x: n,
		y: 8 + r,
		turn: t,
		behind: !0,
		shapes: n_(6.8, 23, e, c6)
	};
}, tb = _g([
	90,
	30,
	-30,
	-90,
	-150,
	150
].map((e) => gg(7, e))), nb = ({ middle: e }) => ({
	y: e,
	shapes: [{
		d: tb,
		fill: "#8abce9",
		opacity: .35
	}, K("light", G(tb, "#8abce9", 1.8))]
}), rb = f6(5, 20, ({ c: e }, t) => ({
	x: 16,
	y: 5,
	opacity: t,
	shapes: [K("color", W("M-13 0L4 -1.6L9 0L4 1.6Z", "#bae6fd", .8)), W(Y(4, 3 + 5 * H(e, 2, 7), .2, 45), u6)]
})), ib = f6(3, 24, ({ c: e, frame: t }, n) => ({
	x: 14,
	y: 8,
	opacity: n,
	shapes: [U(Y(10, 4 + 5 * H(e, 2, 8), .65, t * 5), c6[0]), W(Y(8, 2.5 + 3.5 * H(e, 2, 8), .65, -t * 7), c6[1])]
})), ab = (e, t, n = 0, r = 0) => [U(Y(11, e, .84, t * 7, n, r), l6[0]), ...[
	0,
	1,
	2
].map((i) => K("light", G(_g(Array.from({ length: 7 }, (a, o) => {
	let [s, c] = gg(e * (.12 + o * .1), -t * 15 + i * 120 + o * 24);
	return [n + s, r + c];
}), !1), l6[1], e * .13)))], ob = (e, t, n, r, i = 11) => f6(e, e + i, ({ c: a }) => {
	let o = H(a, e + 3, e + i);
	return {
		x: t + 1.5 * o,
		y: n,
		shapes: ab(r * (1 - .75 * o) * (.7 + .3 * H(a, e - 1, e + 1)), a)
	};
}), sb = f6(18, 30, ({ c: e, frame: t }) => {
	let n = H(e, 22, 30);
	return {
		x: 19.5 + 2 * n,
		y: 8,
		behind: !0,
		shapes: [...n_(5.4 * (1 - .6 * n), 10, t, l6), ...ab(4.4 * (1 - .7 * n), e)]
	};
}), cb = f6(6, 36, ({ c: e, frame: t }, n) => {
	let r = (t) => Array.from({ length: 12 }, (n, r) => {
		let [i, a] = gg(1.2 + r * .85, e * 17 + t * 120 - r * 21);
		return [i, a * .42];
	});
	return {
		y: 20.5,
		opacity: n,
		shapes: [
			K("color", W(q(11, 4.8), l6[0], .4)),
			...[
				0,
				1,
				2
			].flatMap((e) => [
				K("dark", G(_g(r(e), !1), l6[0], 2.1)),
				G(_g(r(e), !1), l6[0], 1.6),
				K("light", G(_g(r(e).slice(0, 8), !1), l6[1], .5))
			]),
			U(q(1.9, 1.3), u6),
			...p6(6, 22, 9, t, l6[1])
		]
	};
}), lb = (e, t) => e <= 59 ? t : e >= 61 ? -t : 0, ub = (e, t, n, r, i = 0) => f6(e, e + 9, ({ action: a, c: o, frame: s }) => {
	let c = H(o, e + 2, e + 9), l = r * (1 - .7 * c) * (.7 + .3 * H(o, e - 1, e + 1));
	return {
		x: t + 1.5 * c,
		y: n + lb(a, i),
		shapes: [U(Y(10, l, .62, s * 5), c6[0]), K("light", W(Y(8, l * .6, .62, -s * 7), c6[1]))]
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
		let r = i_(i, 2.6, t + n * 8).replace(/[ML]([-\d.]+) ([-\d.]+)/g, (t, n, r) => `${t[0]}${n} ${B(+r + e)}`);
		return [G(r, "#facc15", 1.3), G(r, u6, .45)];
	})
})), pb = (e, t, n, r, i, a) => f6(e, t, ({ c: e }, t) => ({
	x: n,
	y: r,
	opacity: t,
	shapes: [W(q(i / 2, a / 2), "#c4b5fd", .28), ...[
		0,
		1,
		2,
		3,
		4
	].map((t) => {
		let n = Math.floor(e / 4) * 5 + t;
		return K(t % 2 ? "light" : "color", W(Y(4, 2.6 - e % 4 * .35, .25, t % 2 * 45, (sg(n) - .5) * i * .85, (sg(n + 60) - .5) * a * .85), t % 2 ? u6 : "#a78bfa"));
	})]
}), 2), mb = (e, t, n, r) => f6(e, t, ({ frame: e, middle: t }, i) => ({
	y: r ?? t,
	opacity: i,
	shapes: [
		W(J(n * .75), "#60a5fa", .25),
		G(a_(8, n * .4, n, e), "#93c5fd", 1),
		G(a_(8, n * .4, n * .9, e), u6, .4)
	]
})), hb = f6(3, 14, ({ c: e, middle: t }, n) => ({
	x: 8,
	y: t - 1,
	turn: 30 - 60 * H(e, 4, 9),
	opacity: n,
	shapes: [U("M-4 -9Q9 -4 2 10Q4 0 -4 -9Z", l6[0]), K("light", W("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", l6[1]))]
})), gb = f6(1, 20, ({ c: e, frame: t, middle: n }, r) => ({
	y: n,
	opacity: r,
	shapes: [
		W(J(8 + 6 * H(e, 0, 5)), "#facc15", .3),
		G(a_(8, 4, 15, t), "#facc15", 1.1),
		G(a_(8, 4, 14, t), u6, .4)
	]
})), _b = ({ frame: e, middle: t }) => ({
	y: t,
	behind: !0,
	shapes: [K("color", W(J(7), "#fde047", .35)), G(a_(6, 5, 10, e), "#facc15", .6)]
}), e8 = ({ c: e, frame: t, middle: n }) => {
	let r = H(e, 4, 40);
	return r ? {
		y: n,
		opacity: .9,
		shapes: [
			W(q(9 * r, 12 * r), "#c4b5fd", .35 * r),
			G(q(13 - 6 * r, 15 - 5 * r), "#a78bfa", .7, r),
			...p6(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, t8 = ({ c: e, frame: t, middle: n }) => {
	let r = H(e, 0, 24);
	return r < 1 ? {
		y: n,
		opacity: 1 - r,
		shapes: [
			W(q(9, 12), "#c4b5fd", .4),
			G(q(8 + 8 * r, 11 + 8 * r), "#a78bfa", .7),
			...p6(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, n8 = (e, t) => f6(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [W(q(8, 11), "#4ade80", .25), ...p6(7, 16, 20, e, "#86efac")]
})), r8 = f6(4, 42, ({ c: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [
		W("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#38bdf8", .35),
		G("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#e0f2fe", .7),
		G([
			0,
			1,
			2,
			3,
			4,
			5
		].map((t) => ((e) => `M0 13L${B(e)} 5V-5L0 -13`)(((t) => 10 * Math.cos((e / 24 + t / 6) * Math.PI))(t))).join(""), "#7dd3fc", .4, .8)
	]
})), i8 = (e, t) => [e, K("light", {
	...e,
	...t
})], a8 = ({ c: e, frame: t, middle: n }) => e < 44 ? {
	y: n,
	opacity: 1 - H(e, 34, 44),
	shapes: [
		W(J(8.5), "#60a5fa", .35),
		G(a_(8, 4, 12, t), "#93c5fd", .9),
		G(a_(8, 4, 11, t), u6, .35)
	]
} : null, o8 = ({ frame: e, middle: t }) => ({
	y: t,
	shapes: [W(J(9), "#3b82f6", .25), ...[
		0,
		1,
		2
	].map((t) => {
		let n = 1 - (e + t * 8) % 24 / 24;
		return i8(G(J(2 + 8 * n), t % 2 ? "#22c55e" : "#60a5fa", .6, .9 - .6 * n), { width: .25 });
	}).flat()]
}), s8 = f6(3, 40, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [G(a_(7, 6, 12, e), "#facc15", .8), G(q(11, 3 + V(e, 6)), "#fde68a", .5, .7)]
})), c8 = f6(11, 38, ({ c: e, frame: t, middle: n }, r) => ({
	x: 11,
	y: n,
	opacity: r,
	shapes: [W(J(6 + .6 * V(t, 8)), "#a855f7", .35), ...[
		0,
		1,
		2
	].map((t) => G(_g(Array.from({ length: 9 }, (n, r) => gg(1 + r * .7, e * 16 + t * 120 + r * 26)), !1), t ? "#d8b4fe" : u6, .6))]
})), l8 = (e, t) => f6(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [W(q(7, 11), "#7e22ce", .3), ...p6(6, 16, 20, e, "#c084fc")]
})), u8 = (e, t) => [
	0,
	1,
	2
].map((n) => {
	let r = (t / 66 + n / 3) % 1;
	return i8(K("color", G(((e, t, n) => `M${B(e)} ${B(t + n)}h${B(n)}L${B(e)} ${B(t)}h${B(n)}`)(3 + r * 5 + .6 * V(t, 40, n / 3), e + r * 9, 1 + 1.6 * r), u6, .55, Math.sin(Math.PI * r))), { width: .25 });
}).flat(), d8 = ({ c: e, frame: t, middle: n }) => e < 10 ? {
	y: n,
	behind: !0,
	opacity: 1 - H(e, 5, 10),
	shapes: [U(Y(10, 6 + 5 * H(e, 0, 4), .55, 0), "#f472b6"), W(Y(8, 4 + 3 * H(e, 0, 4), .55, 20), u6)]
} : { shapes: u8(9, t) }, f8 = ({ frame: e }) => ({ shapes: [
	0,
	1,
	2,
	3
].map((t) => {
	let n = (e / 56 + t / 4) % 1, [r, i] = gg(6 + 9 * n, 25 + t * 45);
	return i8(K("color", W(((e, t) => J(.9, e, t) + e_(e + .5, t, .4, 3.4) + `M${B(e + .5)} ${B(t + 3.4)}l1.8 -0.8v-0.9l-1.8 0.8Z`)(r, i + 6), [
		"#f9a8d4",
		"#93c5fd",
		"#fde047",
		"#86efac"
	][t], Math.sin(Math.PI * n))), { d: J(.55, r, i + 6) });
}).flat() }), p8 = f6(6, 62, ({ c: e, middle: t }, n) => ({
	y: t - 1,
	opacity: .9 * n,
	shapes: [0, 1].map((t) => {
		let n = e * 24 + t * 180, r = (e, t = 1) => {
			let [r, i] = gg(14 * t, n - e);
			return [r, i * .26];
		};
		return K(t ? "color" : "light", W(_g([...[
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
		shapes: [U("M-4 -10Q9 -4 2 11Q4 0 -4 -10Z", "#7dd3fc"), W("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", u6)]
	} : null;
}, h8 = ({ action: e, before: t, frame: n, c: r }) => [348, 354].includes(e) || t !== void 0 && [348, 354].includes(t) ? {
	x: -4,
	y: 5,
	behind: !0,
	shapes: n_(5, 20, n, c6)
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
		return W(J(1.4 + 1.6 * t, -8 * t, (sg(e) - .5) * 4), "#e7e5e4", .6 * (1 - t));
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
		return U(q(.35 + 1.1 * Math.abs(V(e, 12, t / 3)), 1.5, t * 1.6 - 1, 15 + 7 * n - 5 * n * n), "#facc15");
	})
})), _8 = ({ frame: e }) => ({
	behind: !0,
	opacity: .6,
	shapes: p6(4, 11, 3, e, "#f9a8d4", -1)
}), ex = [U(e_(-1.2, -.35, 10, .7), "#cbd5e1"), U("M8.2 -0.7H10L11 2.8Q9 3.6 8.2 1.6Z", "#57534e")], tx = [
	U(e_(-1.2, -.45, 4.6, .9), "#a16207"),
	U(J(3.3, 6.2), "#57534e"),
	G(J(2.4, 6.2), "#141414", .35),
	K("light", G("M4.8 1Q5.6 1.9 6.8 1.8", "#d6d3d1", .5))
], nx = [
	U(e_(-1.2, -.45, 4.6, .9), "#a16207"),
	G("M4.6 -1.9V1.9M6 -2.5V2.5M7.4 -2.5V2.5M8.8 -1.9V1.9M3.4 0H10M4 -1.3H9.4M4 1.3H9.4", "#f5f5f4", .3),
	G(q(3.4, 2.7, 6.7), "#141414", 1.4),
	G(q(3.4, 2.7, 6.7), "#dc2626", .8)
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
].map((e) => e.split("|").map((e) => _g(e.split(" ").map(([e, t]) => [{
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
		d: e_(-.4, -1, .8, 2.2) + e_(-3.1, 1, 6.2, 7.8),
		fill: n,
		stroke: "#000000",
		width: .2
	}, G(ix[(e - ax[0]) % 9], u6, 1.05)]
}, 2), sx = (e) => ({ c: t }) => ({
	y: e,
	turn: 5 * V(t, 16),
	shapes: m4(e)
}), cx = ({ frame: e }) => ({
	y: 7,
	turn: -e * 13,
	shapes: m4(7)
}), lx = ({ middle: e }) => ({
	y: e,
	shapes: [U("M-7 -6L-8 1L-5 6L1 7.5L6 5.5L8 0L7 -6Z", "#78716c"), K("light", W("M-5 1L-4 5L0.5 6.3L3 4L-1 2Z", "#a8a29e"))]
}), ux = ({ middle: e }) => ({
	y: e,
	shapes: [{
		...U("M-7 -9L-8 6L-3 10.5L5 9.5L8.5 3L7 -9Z", "#bae6fd"),
		opacity: .6
	}, W("M-5 4L-2 8L0 7.4L-4 0Z", u6, .7)]
}), dx = ({ frame: e, middle: t }) => ({
	y: t * 2,
	shapes: [
		0,
		1,
		2
	].map((t) => {
		let [n, r] = gg(5.5, e * 6 + t * 120);
		return i8(U(Y(5, 1.3, .5, 90, n, r * .28), "#facc15"), {
			d: Y(5, .8, .5, 90, n, r * .28),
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
			W(J(9 + 1.5 * V(t, 12)), e, .25),
			G(J(9 + 1.5 * V(t, 12)), e, .7, .8),
			W(Y(4, 5, .18, t * 3, 4, 7), u6),
			G(a_(4, 9, 11.5, n), u6, .4)
		]
	})))(e)],
	[[370, 372], ((e) => f6(1, 16, ({ c: t }, n) => ({
		x: 9,
		y: 9,
		opacity: n,
		turn: -20,
		shapes: [U(Y(8, 4 + 6 * H(t, 0, 6), .35, 0), e), W(Y(8, 2 + 4 * H(t, 0, 6), .35, 22), u6)]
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
			let t = e >= 81 ? o_(e - 81, 24, 9, c6) : null;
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
				x: t + 3 * (sg(a) - .5),
				y: n + 4 * (sg(a + 40) - .5),
				shapes: ab(r * (1 - .6 * o), i)
			} : null;
		})(7, 12, 10, 4.4)],
		[[50], ({ c: e, frame: t }) => {
			let n = d6(e, 7, 31);
			return n > 0 ? {
				x: 14,
				y: 9,
				opacity: n,
				shapes: n_(3.8, 11, t, l6)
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
			shapes: n_(7, 21, e, c6)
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
function a5(e, { facing: t, middle: n, rotation: r, before: i, hands: a, color: o = cg }) {
	let s = i5[ey[e.internalCharacterId]]?.get(e.actionStateId) ?? r5.get(e.actionStateId), [c, , l] = a ?? [], u = c ? {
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
		opacity: og(_),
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
var c5 = ey.indexOf("Zelda"), l5 = ey.indexOf("Sheik"), u5 = _v.indexOf("Zelda"), d5 = _v.indexOf("Sheik");
function f5(e, t) {
	return e === c5 ? u5 : e === l5 ? d5 : t;
}
function p5(e, t, n = {}) {
	let r = my[e.internalCharacterId];
	if (!r) return null;
	let { start: i, before: a } = a7(e, n), o = ty[e.actionStateId], s = (o === void 0 ? void 0 : r.animationMap.get(o)) ?? r.specialsMap.get(e.actionStateId) ?? o ?? "", c = m5(e, o) ? "" : t[s] ? s : function(e, t, n) {
		return [
			e?.startsWith("Thrown") && n !== void 0 ? `T${_5[ey[n]]}${e.replace("Thrown", "Throw")}` : "",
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
].includes(t) || e.internalCharacterId === l5 && [356, 359].includes(e.actionStateId) || e.internalCharacterId === c5 && [350, 353].includes(e.actionStateId) || ey[e.internalCharacterId] === "Yoshi" && [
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
var o7 = (e) => ["Fox", "Falco"].includes(ey[e.internalCharacterId]);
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
var l7 = (e, t) => e == null || e < 0 ? cg : c7(e, {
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
	an(t, !0), cm(e, cS);
	let n = R(t, "src", 3, "/demo/sample-game.txt"), r = R(t, "autoplay", 3, !0), i = R(t, "loop", 3, !0), a = R(t, "controls", 3, !1), o = R(t, "camera", 3, "static"), s = R(t, "hud", 3, !1), c = R(t, "ownColors", 3, !1), l = R(t, "stageEdge", 3, !1), u = R(t, "stageBehind", 3, !0), d = /* @__PURE__ */ ta(void 0), f = /* @__PURE__ */ E(() => t.only ?? [[P(d)?.game.first ?? 0, P(d)?.game.last ?? 0]]), p = /* @__PURE__ */ ta(0), m = /* @__PURE__ */ E(() => P(f)[P(p)]), h = /* @__PURE__ */ E(() => function(e, t) {
		if (Array.isArray(e)) return e;
		if (!(Symbol.iterator in Object(e))) {
			let n = Math.min(t, e.length);
			return Array.from({ length: n }, (t, n) => e[n]);
		}
		let n = [];
		for (let r of e) if (n.push(r), n.length === t) break;
		return n;
	}(P(m), 2)), g = /* @__PURE__ */ E(() => P(h)[0]), _ = /* @__PURE__ */ E(() => P(h)[1]), v = /* @__PURE__ */ ta(0), y = /* @__PURE__ */ ta(!1), b = /* @__PURE__ */ ta(!1), x = /* @__PURE__ */ ta(16), ee = /* @__PURE__ */ ta(9), te = null, S = 0, ne = 0, re = 1e3 / 60, C = {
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
	function ie(e) {
		if (P(d)) {
			for (S ||= e, ne += e - S, S = e; ne >= re;) if (ne -= re, P(v) < P(_)) sa(v);
			else if (i() && !P(y)) se((P(p) + 1) % P(f).length);
			else if (!i()) return oe();
			t.onpart?.(P(p), (P(v) - P(g)) / (P(_) - P(g))), te = requestAnimationFrame(ie);
		}
	}
	function ae() {
		!P(b) && P(d) && (k(b, !0), S = 0, ne = 0, te = requestAnimationFrame(ie));
	}
	function oe() {
		k(b, !1), te != null && cancelAnimationFrame(te), te = null;
	}
	function se(e) {
		k(p, e, !0), k(v, P(f)[e][0], !0), k(y, !1), ae();
	}
	function ce() {
		P(b) ? oe() : ae();
	}
	dh(async () => {
		try {
			let e = new rS(), i = e.fill(await (await fetch(n())).text());
			k(d, {
				settings: i,
				game: e
			}), k(v, t.start ?? P(g), !0), fv(i.players.map((e) => f5(e?.characterId ?? 0, e?.characterId ?? 0))), r() && ae();
		} catch (e) {
			console.warn("[ReplayDemo] failed to load", n(), e);
		}
	}), function(e) {
		nn === null && ut({ name: "onDestroy" }), dh(() => () => gd(e));
	}(oe);
	let le = /* @__PURE__ */ E(() => P(d)?.game.frame(P(v)));
	var ue = { show: se }, fe = sS(), pe = to(fe);
	let me;
	var he = to(pe), ge = (e) => {
		{
			let t = /* @__PURE__ */ E(() => P(d)?.settings.stageId);
			(function(e, t) {
				an(t, !0), cm(e, m9);
				let n = {
					3: .8,
					12: .8,
					15: 1.25,
					18: .8,
					30: 1.1,
					31: 1.25,
					32: 1.1
				}, r = /* @__PURE__ */ ta(0), i = /* @__PURE__ */ ta(0);
				var a = p9(), o = to(a), s = (e) => {
					var a = f9(), o = A(a);
					gs((e, r) => dm(o, `--blur: ${e ?? ""}px; --light: ${n[t.stageId] ?? .5}; background-image: url(${r ?? ""})`), [() => Math.max(P(r), P(i)) * .0065, () => cv(`/image/stages/${t.stageId}.png`)]), I(e, a);
				};
				sp(o, (e) => {
					t.stageId && t.stageId > 0 && e(s);
				}), rt(a), nh(a, "clientWidth", (e) => k(r, e)), nh(a, "clientHeight", (e) => k(i, e)), I(e, a), on();
			})(e, { get stageId() {
				return P(t);
			} });
		}
	};
	sp(he, (e) => {
		u() && e(ge);
	});
	var _e = j(he, 2), et = (e) => {
		var t = iS(), n = no(t);
		{
			let e = /* @__PURE__ */ E(() => l() || u());
			(function(e, t) {
				an(t, !0), cm(e, t9);
				let n = /* @__PURE__ */ ta(void 0), r = /* @__PURE__ */ ta(0), i = /* @__PURE__ */ ta(0);
				dh(() => {
					let e = new ResizeObserver(() => (k(r, P(n)?.clientWidth ?? 0, !0), k(i, P(n)?.clientHeight ?? 0, !0))), t = () => P(n)?.parentElement && e.observe(P(n).parentElement);
					t();
					let a = setInterval(() => P(n) && (t(), clearInterval(a)), 200);
					return () => (e.disconnect(), clearInterval(a));
				});
				let a = (e, t, n) => e + (t - e) * n, o = (e) => e != null && e >= 0 && e <= 10, s = /* @__PURE__ */ ta(null), c = /* @__PURE__ */ ta(null), l = [0, 0], u = null, d = 0, f = /* @__PURE__ */ ta({}), p = /* @__PURE__ */ ta({}), m = {};
				function h(e, t, n) {
					let r = f5(t, n ?? function(e) {
						let t = ey[e], n = _v.indexOf(t);
						return n >= 0 ? n : 0;
					}(t));
					m[e] !== r && (m = {
						...m,
						[e]: r
					}, pv(r).then((t) => {
						k(f, {
							...P(f),
							[e]: t
						});
					}).catch(() => setTimeout(() => {
						m[e] === r && (m = {
							...m,
							[e]: -1
						});
					}, 3e3)), hv(r).then((t) => k(p, {
						...P(p),
						[e]: t
					})));
				}
				function g(e) {
					return t.settings?.players?.find((t) => t?.playerIndex === e)?.characterId ?? void 0;
				}
				let _ = {}, v = {}, y = R(t, "showStage", 3, !0), b = R(t, "getStateOnFrame", 3, void 0), x = R(t, "camera", 3, "static"), ee = R(t, "zoom", 3, 1), te = R(t, "fit", 3, "contain"), S = R(t, "ownColors", 3, !1), ne = R(t, "stageEdge", 3, !1), re = R(t, "koEffects", 3, !0), C = R(t, "lastFrame", 3, null), ie = R(t, "ending", 15, !1), ae = R(t, "seeks", 3, !1), oe = {
					halfWidth: 10,
					height: 22
				}, se = Math.random().toString(36).slice(2, 8), ce = /* @__PURE__ */ E(() => x() !== "static" || te() === "contain" ? "xMidYMid meet" : "xMidYMid slice"), le = /* @__PURE__ */ E(() => t.settings?.stageId ?? null), ue = /* @__PURE__ */ E(() => P(le) == null ? void 0 : fh[P(le)]), de = ([[e, t], [n, r]]) => ({
					xMin: e,
					yMin: t,
					xMax: n,
					yMax: r
				}), fe = /* @__PURE__ */ E(() => P(ue)?.blastZones ? de(P(ue).blastZones) : null), pe = /* @__PURE__ */ E(() => de(hh(P(le) ?? ph.BATTLEFIELD) ?? hh(ph.BATTLEFIELD))), me = /* @__PURE__ */ E(() => x() === "static" ? P(ue)?.viewbox ?? "-365 -300 730 600" : "-365 -300 730 600"), he = /* @__PURE__ */ E(() => x() !== "static" && P(s) && P(c) != null ? `scale(${P(c)}) translate(${-P(s)[0]} ${-P(s)[1]})` : ""), w = /* @__PURE__ */ E(() => ({
					isTeams: t.settings?.isTeams ?? !1,
					getStateOnFrame: b()
				})), ge = /* @__PURE__ */ E(() => (t.frame ? o5(t.frame) : []).map(({ key: e, playerIndex: n, post: r, pre: i }) => {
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
							...P(w),
							teamId: s,
							...o
						}
					};
				})), _e = /* @__PURE__ */ E(() => new Set(P(ge).filter((e) => e.post.stocksRemaining).map((e) => t.settings?.isTeams ? e.options.teamId : e.playerIndex)).size < 2), et = /* @__PURE__ */ E(() => (re() ? P(ge) : []).flatMap(({ key: e, playerIndex: t, post: n, raw: r, options: i }) => {
					let a = u_(r.actionStateId);
					if (!a) return [];
					let { start: o, before: s } = a7(r, i);
					if (s === void 0) return [];
					let c = {
						x: o.xPosition,
						y: o.yPosition
					}, l = r.frameNumber - o.frameNumber, u = C() != null && r.frameNumber >= C(), d = a === "star" ? m_(c, function(e, t) {
						let n = (t.xMin + t.xMax) / 2, r = (t.yMin + t.yMax) / 2, i = r + (t.yMax - r) * h_, a = Math.max(0, e.y - i) * Math.tan(30 * Math.PI / 180), o = e.x > n ? Math.max(n, e.x - a) : Math.min(n, e.x + a);
						return {
							x: Math.min(t.xMax, Math.max(t.xMin, o)),
							y: i
						};
					}(c, P(pe)), l, o.facingDirection) : {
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
						last: u || P(_e) && n.stocksRemaining === 0
					}];
				})), T = /* @__PURE__ */ E(() => P(ge).flatMap(({ key: e, playerIndex: n, post: r, raw: i, options: a }) => {
					let o = P(f)[n];
					if (!o || !t.frame) return [];
					let s = u_(i.actionStateId) === "star", c = P(et).find((t) => t.key === e);
					if (s && !(c && c.age < 0)) return [];
					v[e] = i7(v[e], i);
					let l = p5(s ? {
						...i,
						actionStateId: 88,
						actionStateFrameCounter: 0
					} : i, o, {
						...a,
						thrownBy: e7(t.frame, r),
						hands: P(p)[n]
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
				})), tt = /* @__PURE__ */ E(() => (t.frame?.items ?? []).flatMap((e) => {
					let n = l7(e.owner, t.settings), r = s6(e, {
						frame: t.frame?.frame ?? 0,
						owner: t7(e, t.frame, n, P(T).find((t) => t.key === e.owner), v[e.owner ?? -1]?.count)
					});
					return r ? {
						art: r,
						color: S() ? null : n
					} : [];
				})), nt = /* @__PURE__ */ E(() => P(me).split(" ").map(Number)), it = /* @__PURE__ */ E(() => (() => {
					if (x() !== "static" && P(s) && P(c)) {
						let e = P(r) && P(i) ? Math.min(P(r) / 730, P(i) / 600) : 1, t = (P(r) && P(i) ? P(r) / e / 2 : 365) / P(c), n = (P(r) && P(i) ? P(i) / e / 2 : 300) / P(c);
						return {
							xMin: P(s)[0] - t,
							xMax: P(s)[0] + t,
							yMin: P(s)[1] - n,
							yMax: P(s)[1] + n
						};
					}
					let [e, t, n, a] = P(nt);
					return {
						xMin: e,
						xMax: e + n,
						yMin: -(t + a),
						yMax: -t
					};
				})()), at = /* @__PURE__ */ E(() => P(et).map(({ playerIndex: e, ko: n, ...r }) => {
					let { x: i, y: a, angle: o } = __(n, P(it), P(fe)), s = n.kind === "blast" ? 1 : (P(it).xMax - P(it).xMin) / 700;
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
				})), ot = (e) => {
					let t = Promise.resolve().then(() => np(i1, {
						target: e,
						props: {
							get kos() {
								return P(at);
							},
							get live() {
								return !b();
							},
							onending: (e) => {
								ie(e);
							}
						}
					}));
					return () => void t.then(ap);
				}, st = /* @__PURE__ */ E(() => (() => {
					if (x() === "static" || !P(c)) return [];
					let e = 34 / P(c), n = e * 1.25;
					return P(T).flatMap((r) => {
						let i = r.playerState, a = t.frame?.players?.[i.playerIndex]?.post?.actionStateId;
						if (!r.path || r.key >= 10 || o(a) || a === 12 || a === 13) return [];
						let s = i.xPosition, c = i.yPosition;
						if (!(s + oe.halfWidth < P(it).xMin || s - oe.halfWidth > P(it).xMax || c + oe.height < P(it).yMin || c > P(it).yMax)) return [];
						let l = c + oe.height / 2, u = Math.min(P(it).xMax - n, Math.max(P(it).xMin + n, s)), d = Math.min(P(it).yMax - n, Math.max(P(it).yMin + n, l));
						return [{
							rd: r,
							key: i.playerIndex,
							bx: u,
							by: d,
							r: e,
							m: e * 1.3 / oe.height,
							cx: s,
							cy: l,
							angle: Math.atan2(l - d, s - u) * 180 / Math.PI
						}];
					});
				})());
				_h(() => [
					x(),
					t.frame,
					P(le),
					ee(),
					x() === "still" && P(r) / P(i)
				], () => {
					if (x() === "static" || !t.frame) return;
					let e = P(le) == null ? void 0 : hh(P(le));
					if (x() === "still" && e && P(r) && P(i)) {
						let [[t, n], [a, o]] = e;
						k(s, [(t + a) / 2, (n + o) / 2]), k(c, Math.min(P(r) / (a - t), P(i) / (o - n)) / Math.min(P(r) / 730, P(i) / 600));
						return;
					}
					u !== (P(le) ?? null) && (u = P(le) ?? null, k(s, null), k(c, null), l = [0, 0]);
					let n = [], f = [];
					for (let [e, r] of Object.entries(t.frame.players ?? {})) {
						if (!r?.post) continue;
						let t = r.post.actionStateId, i = r.post.positionX ?? 0, a = r.post.positionY ?? 0;
						if (u_(t) === "star") {
							let t = P(et).find((t) => t.key === Number(e));
							if (!t || t.age > d_.star) continue;
							({x: i, y: a} = t.at);
						} else if (o(t)) continue;
						n.push(i), f.push(a);
					}
					if (n.length) {
						let r = Math.min(...n) - 25, i = Math.max(...n) + 25, o = Math.min(...f) - 25, u = Math.max(...f) + 25, p = (r + i) / 2, m = (o + u) / 2, h = Math.max(i - r, 100), g = Math.max(u - o, 100), _ = Math.min(640 / h, 480 / g), v = t.frame.frame ?? 0, y = v - d, b = ae() && P(c) !== null && Math.abs(y) > 30 ? 200 : Math.min(4, Math.max(1, y));
						d = v;
						for (let t = 0; t < b; t++) {
							k(c, ee() * a(P(c) ?? 5, _, .04));
							let t = null;
							if (e) {
								let [[n, r], [i, a]] = e;
								k(c, Math.max(P(c), 730 / (i - n), 600 / (a - r)), !0);
								let o = 365 / P(c), s = 300 / P(c);
								t = {
									x: [n + o, i - o],
									y: [r + s, a - s]
								};
							}
							let n = (e, [t, n]) => Math.min(n, Math.max(t, e)), r = t ? [n(p, t.x), n(m, t.y)] : [p, m], i = P(s) ?? r;
							if (l = [l[0] * .82 + (r[0] - i[0]) * .025, l[1] * .82 + (r[1] - i[1]) * .025], k(s, [i[0] + l[0], i[1] + l[1]]), t) {
								let [e, r] = P(s);
								k(s, [n(e, t.x), n(r, t.y)]), P(s)[0] !== e && (l[0] = 0), P(s)[1] !== r && (l[1] = 0);
							}
						}
					}
				}), _h(() => t.settings?.players, (e) => {
					e && fv(e.filter(Boolean).map((e) => f5(e.characterId ?? 0, e.characterId ?? 0)));
				}), _h(() => t.frame, (e) => {
					for (let [t, n] of Object.entries(e?.players ?? {})) n?.post && h(Number(t), n.post.internalCharacterId ?? 0, g(Number(t)));
				});
				var ct = gf(), lt = no(ct), ut = (e) => {
					var r = e9(), i = to(r), a = to(i), o = to(a);
					(
					// node_modules/svelte/src/internal/client/dom/elements/attachments.js
					function(e, t) {
						var n = void 0, r;
						ec(() => {
							n !== (n = t()) && (r &&= (oc(r), null), n && (r = tc(() => {
								ms(() => n(e));
							})));
						});
					})(o, () => ot);
					var s = j(o), c = (e) => {
						var n = d7(), r = no(n), i = (e) => {
							var n = u7();
							ig(to(n), {
								get stageId() {
									return P(le);
								},
								get frame() {
									return t.frame;
								},
								showBounds: !1
							}), rt(n), I(e, n);
						};
						sp(r, (e) => {
							ne() && e(i);
						});
						var a = j(r);
						ig(to(a), {
							get stageId() {
								return P(le);
							},
							get frame() {
								return t.frame;
							}
						}), rt(a), I(e, n);
					};
					sp(s, (e) => {
						y() && e(c);
					});
					var l = j(s);
					rm(l, 17, () => P(T), (e) => e.key, (e, t) => {
						var n = g7(), r = no(n), i = (e) => {
							var n = f7(), r = to(n), i = j(r, 2);
							rt(n), gs(() => {
								L(n, "transform", `translate(${P(t).playerState.xPosition} ${P(t).playerState.yPosition})`), L(r, "fill", P(t).innerColor), L(i, "fill", P(t).innerColor);
							}), I(e, n);
						};
						sp(r, (e) => {
							(P(t).playerState.actionStateId === 12 || P(t).playerState.actionStateId === 13) && e(i);
						});
						var a = j(r), o = (e) => {
							{
								let n = /* @__PURE__ */ E(() => S() ? null : P(t).innerColor);
								l_(e, {
									get art() {
										return P(t).effect;
									},
									get color() {
										return P(n);
									}
								});
							}
						};
						sp(a, (e) => {
							P(t).effect?.behind && e(o);
						});
						var s = j(a), c = (e) => {
							var n = p7(), r = to(n), i = A(r);
							rt(n), gs((e) => {
								L(n, "transform", P(t).starPlace), dm(r, `transform: rotate(${P(t).starSpin ?? 0}deg)`), L(i, "transform", e), L(i, "d", P(t).path), L(i, "fill", P(t).innerColor), L(i, "stroke", P(t).outerColor);
							}, [() => P(t).transforms.join(" ")]), I(e, n);
						}, l = (e) => {
							var n = m7();
							let r;
							gs((e) => {
								L(n, "opacity", P(t).key >= 10 ? .7 : 1), L(n, "transform", e), L(n, "d", P(t).path), L(n, "fill", P(t).innerColor), L(n, "stroke", P(t).outerColor), r = lm(n, 0, "svelte-1bcaflu", null, r, { "char-invuln": P(t).invulnerable });
							}, [() => P(t).transforms.join(" ")]), I(e, n);
						};
						sp(s, (e) => {
							P(t).path && P(t).starPlace ? e(c) : P(t).path && e(l, 1);
						});
						var u = j(s), d = (e) => {
							var n = h7();
							gs(() => {
								L(n, "cx", P(t).shield.cx), L(n, "cy", P(t).shield.cy), L(n, "r", P(t).shield.r), L(n, "fill", P(t).shield.color);
							}), I(e, n);
						};
						sp(u, (e) => {
							P(t).shield && e(d);
						});
						var f = j(u), p = (e) => {
							{
								let n = /* @__PURE__ */ E(() => S() ? null : P(t).innerColor);
								l_(e, {
									get art() {
										return P(t).effect;
									},
									get color() {
										return P(n);
									}
								});
							}
						};
						sp(f, (e) => {
							P(t).effect && !P(t).effect.behind && e(p);
						}), I(e, n);
					});
					var u = j(l);
					rm(u, 17, () => P(tt), mp, (e, t) => {
						l_(e, {
							get art() {
								return P(t).art;
							},
							get color() {
								return P(t).color;
							}
						});
					}), rm(j(u), 17, () => P(st), (e) => e.key, (e, t) => {
						var n = _7(), r = to(n), i = A(r), a = j(r), o = j(a), s = to(o), c = A(s);
						rt(o);
						var l = j(o), u = j(l), d = A(u);
						rt(n), gs((e) => {
							L(r, "id", `mag-${se}-${P(t).key}`), L(i, "cx", P(t).bx), L(i, "cy", P(t).by), L(i, "r", P(t).r), L(a, "cx", P(t).bx), L(a, "cy", P(t).by), L(a, "r", P(t).r), L(o, "clip-path", `url(#mag-${se}-${P(t).key})`), L(s, "transform", `translate(${P(t).bx} ${P(t).by}) scale(${P(t).m}) translate(${-P(t).cx} ${-P(t).cy})`), L(c, "transform", e), L(c, "d", P(t).rd.path), L(c, "fill", P(t).rd.innerColor), L(c, "stroke", P(t).rd.outerColor), L(l, "cx", P(t).bx), L(l, "cy", P(t).by), L(l, "r", P(t).r), L(l, "stroke-width", P(t).r * .09), L(u, "transform", `translate(${P(t).bx} ${P(t).by}) rotate(${P(t).angle})`), L(d, "d", `M${P(t).r * .96} ${-P(t).r * .28} L${P(t).r * 1.32} 0 L${P(t).r * .96} ${P(t).r * .28} Z`);
						}, [() => P(t).rd.transforms.join(" ")]), I(e, n);
					}), rt(a), rt(i), rt(r), ih(r, (e) => k(n, e), () => P(n)), gs(() => {
						L(r, "viewBox", P(me)), L(r, "preserveAspectRatio", P(ce)), L(a, "transform", P(he));
					}), I(e, r);
				};
				sp(lt, (e) => {
					P(le) != null && e(ut);
				}), I(e, ct), on();
			})(n, {
				get settings() {
					return P(d).settings;
				},
				get frame() {
					return P(le);
				},
				get getStateOnFrame() {
					return P(d).game.stateOn;
				},
				get camera() {
					return o();
				},
				get ownColors() {
					return c();
				},
				get stageEdge() {
					return P(e);
				},
				get lastFrame() {
					return P(_);
				},
				seeks: !0,
				get ending() {
					return P(y);
				},
				set ending(e) {
					k(y, e, !0);
				}
			});
		}
		var r = j(n, 2), i = (e) => {
			{
				let t = /* @__PURE__ */ E(() => P(d).settings.players?.[0]?.playerIndex ?? 0), n = /* @__PURE__ */ E(() => P(d).settings.players?.[1]?.playerIndex ?? 1), r = /* @__PURE__ */ E(() => P(ee) > P(x));
				(function(e, t) {
					an(t, !0), cm(e, d9);
					let n = R(t, "p1Name", 3, "Player 1"), r = R(t, "p2Name", 3, "Player 2"), i = R(t, "p1Index", 3, 0), a = R(t, "p2Index", 3, 1), o = R(t, "names", 19, () => ({})), s = R(t, "ranks", 19, () => ({})), c = R(t, "score", 19, () => [0, 0]), l = R(t, "showScore", 3, !0), u = R(t, "showNames", 3, !0), d = R(t, "size", 3, 1), f = R(t, "upright", 3, !1), p = /* @__PURE__ */ ta(0), m = /* @__PURE__ */ ta(0), h = [
						"#ef4444",
						"#3b82f6",
						"#facc15",
						"#22c55e"
					], g = [
						"#ef4444",
						"#3b82f6",
						"#22c55e"
					], _ = /* @__PURE__ */ E(() => (t.settings?.players ?? []).filter((e) => e?.playerIndex != null).map((e) => ({
						...e,
						port: e.playerIndex + 1,
						name: o()[e.playerIndex] || (e.playerIndex === i() ? n() : e.playerIndex === a() ? r() : `P${e.playerIndex + 1}`),
						color: t.settings?.isTeams && e.teamId != null ? g[e.teamId] ?? "#fff" : h[e.playerIndex] ?? "#fff",
						post: t.frame?.players?.[e.playerIndex]?.post,
						rank: s()[e.playerIndex]
					})).sort((e, t) => e.playerIndex - t.playerIndex)), v = /* @__PURE__ */ E(() => f() && P(_).length < 3 ? 1.5 : 1), y = /* @__PURE__ */ E(() => (P(_).some((e) => e.rank) ? 30 : 22) * P(v)), b = (e) => e?.percent == null ? 0 : Math.floor(e.percent), x = (e) => Math.max(0, e?.stocksRemaining ?? 0), ee = /* @__PURE__ */ E(() => function(e, t) {
						return e ? !t || t <= 0 ? e : Math.max(0, e - t / 60) : 480;
					}(t.settings?.startingTimerSeconds, t.frame?.frame)), te = /* @__PURE__ */ E(() => `${Math.floor(P(ee) / 60)}:${String(Math.floor(P(ee) % 60)).padStart(2, "0")}`), S = /* @__PURE__ */ E(() => t.settings?.startingTimerSeconds && P(ee) > 0 && P(ee) <= 5 ? Math.ceil(P(ee)) : null);
					var ne = u9(), re = to(ne), C = to(re), ie = A(C, !0), ae = j(C, 2), oe = (e) => {
						var t = n9(), n = A(t);
						gs(() => tp(n, `${c()?.[0] ?? 0} – ${c()?.[1] ?? 0}`)), I(e, t);
					};
					sp(ae, (e) => {
						l() && e(oe);
					}), rt(re);
					var se = j(re, 2), ce = (e) => {
						var t = gf();
						lp(no(t), () => P(S), (e) => {
							var t = r9(), n = A(t, !0);
							gs(() => tp(n, P(S))), I(e, t);
						}), I(e, t);
					};
					sp(se, (e) => {
						P(S) && e(ce);
					});
					var le = j(se, 2);
					rm(le, 23, () => P(_), (e) => e.playerIndex, (e, t, n) => {
						var r = l9(), i = to(r);
						rm(i, 20, () => [
							,
							,
							,
							,
						], mp, (e, n, r, i) => {
							var a = gf(), o = no(a), s = (e) => {
								var n = i9();
								let i;
								gs((e, t) => {
									i = lm(n, 1, "stock-icon svelte-14r75ge", null, i, { "stock-icon--lost": e }), L(n, "src", t);
								}, [() => r >= x(P(t).post), () => cv(`/image/characters/${P(t).characterId}/${P(t).characterColor ?? 0}/stock.png`)]), I(e, n);
							}, c = (e) => {
								var n = a9();
								let i;
								gs((e) => i = lm(n, 1, "stock-dot svelte-14r75ge", null, i, { "stock-dot--on": e }), [() => r < x(P(t).post)]), I(e, n);
							};
							sp(o, (e) => {
								P(t).characterId == null ? e(c, -1) : e(s);
							}), I(e, a);
						}), rt(i);
						var a = j(i, 2);
						lp(a, () => b(P(t).post), (e) => {
							var n = o9(), r = to(n, !0);
							it(), rt(n), gs((e) => tp(r, e), [() => b(P(t).post)]), I(e, n);
						});
						var o = j(a, 2), s = (e) => {
							var n = s9(), r = A(n, !0);
							gs(() => tp(r, P(t).name)), I(e, n);
						};
						sp(o, (e) => {
							u() && e(s);
						});
						var c = j(o, 2), l = (e) => {
							var n = c9(), r = to(n), i = j(r, 1, !0);
							rt(n), gs((e, t) => {
								L(r, "src", e), tp(i, t);
							}, [() => cv(`/image/rank-icons/${P(t).rank.rank}.svg`), () => P(t).rank.rank === "UNRANKED" ? "Unranked" : `${P(t).rank.rank[0]}${P(t).rank.rank.slice(1).toLowerCase()} (${Math.round(P(t).rank.rating)})`]), I(e, n);
						};
						sp(c, (e) => {
							P(t).rank && e(l);
						}), rt(r), gs(() => dm(r, `left: ${50 + (P(n) - (P(_).length - 1) / 2) * P(y)}%; --c: ${P(t).color ?? ""}`)), I(e, r);
					}), rt(le), rt(ne), gs((e, t) => {
						dm(ne, `--u: ${e ?? ""}px; --game: ${t ?? ""}px`), tp(ie, P(te));
					}, [() => Math.min(P(p), P(m)) / 100 * d() * P(v), () => Math.min(P(p), P(m) * 73 / 60)]), nh(ne, "clientWidth", (e) => k(p, e)), nh(ne, "clientHeight", (e) => k(m, e)), I(e, ne), on();
				})(e, uh({
					get settings() {
						return P(d).settings;
					},
					get frame() {
						return P(le);
					},
					get p1Index() {
						return P(t);
					},
					get p2Index() {
						return P(n);
					},
					get upright() {
						return P(r);
					}
				}, () => s() === !0 ? C : s()));
			}
		};
		sp(r, (e) => {
			s() && e(i);
		}), I(e, t);
	}, T = (e) => {
		I(e, aS());
	};
	sp(_e, (e) => {
		P(d) && P(le) ? e(et) : e(T, -1);
	}), rt(pe);
	var tt = j(pe, 2), nt = (e) => {
		var t = oS(), n = to(t), r = A(n, !0), i = j(n, 2);
		(function(e) {
			if (w) {
				var t = !1, n = () => {
					if (!t) {
						if (t = !0, ns(e, "value")) {
							var n = e.value;
							L(e, "value", null), e.value = n;
						}
						if (ns(e, "checked")) {
							var r = e.checked;
							L(e, "checked", null), e.checked = r;
						}
					}
				};
				e[de] = n, ht(n), hc();
			}
		})(i);
		var a = A(j(i, 2), !0);
		rt(t), gs(() => {
			tp(r, P(b) ? "Pause" : "Play"), L(i, "min", P(g)), L(i, "max", P(_)), tp(a, P(v));
		}), of("click", n, ce), of("input", i, oe), gm(i, () => P(v), (e) => k(v, e)), I(e, t);
	};
	return sp(tt, (e) => {
		a() && P(d) && e(nt);
	}), rt(fe), gs(() => me = lm(pe, 1, "replay-stage svelte-1grn34r", null, me, { dark: u() })), nh(pe, "clientWidth", (e) => k(x, e)), nh(pe, "clientHeight", (e) => k(ee, e)), I(e, fe), on(ue);
}
(function(e) {
	for (var t = 0; t < e.length; t++) rf.add(e[t]);
	for (var n of af) n(e);
})(["click", "input"]);
// site-viewer/main.ts
var uS = import.meta.url.replace(/[^/]*$/, "");
((e) => sv = e.replace(/\/$/, ""))(uS);
var dS = (e) => {
	let { start: t, reel: n } = e.dataset, r = [...e.closest("[data-film]")?.querySelectorAll("li button") ?? []], i = np(lS, {
		target: e,
		props: {
			src: `${uS}${n ? "highlights" : "sample-game"}.txt`,
			camera: "live",
			controls: !1,
			...n ? {
				only: n.split(" ").map((e) => e.split("-").map(Number)),
				hud: {
					p1Name: "Nova",
					p2Name: "Kite",
					showScore: !1
				}
			} : {
				start: Number(t ?? 0),
				hud: !0
			},
			onpart: (e, t) => r.forEach((n, r) => {
				r === e ? n.setAttribute("aria-current", "step") : n.removeAttribute("aria-current"), n.style.setProperty("--done", String(r === e ? t : 0));
			})
		}
	});
	r.forEach((e, t) => e.onclick = () => i.show(t));
}, fS = new IntersectionObserver((e) => e.forEach(({ isIntersecting: e, target: t }) => {
	e && (fS.unobserve(t), dS(t));
}), { rootMargin: "600px" });
document.querySelectorAll("[data-froggi-viewer]").forEach((e) => fS.observe(e));
