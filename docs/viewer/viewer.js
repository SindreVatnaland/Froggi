// node_modules/svelte/src/internal/shared/utils.js
var de = Array.isArray, dt = Array.prototype.indexOf, uf = Array.prototype.includes, ff = Array.from, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyDescriptors, s = Object.prototype, c = Array.prototype, l = Object.getPrototypeOf, u = Object.isExtensible, d = Object.prototype.hasOwnProperty, f = () => {}, 
// node_modules/svelte/src/internal/client/constants.js
p = 1 << 24, m = 2048, h = 4096, g = 8192, _ = 16384, v = 32768, y = 1 << 25, b = 65536, x = 1 << 19, ee = 1 << 28, te = 1 << 21, S = 1 << 22, C = 1 << 23, ne = 1 << 26, re = Symbol("$state"), ie = Symbol("component"), ae = Symbol("legacy props"), oe = Symbol("attributes"), se = Symbol("class"), ce = Symbol("style"), le = Symbol("text"), ue = Symbol("form reset"), e = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), 
// node_modules/svelte/src/constants.js
fe = {}, pe = Symbol("uninitialized");
function me(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var w = !1;
function he(e) {
	w = e;
}
var ge = !1;
function _e(e) {
	ge = e;
}
var T;
function et(e) {
	if (e === null) throw me(), fe;
	return T = e;
}
function tt() {
	return et(/* @__PURE__ */ _a(T));
}
function nt(e) {
	if (w) {
		if (/* @__PURE__ */ _a(T) !== null) throw me(), fe;
		T = e;
	}
}
function rt(e = 1) {
	if (w) {
		for (var t = e, n = T; t--;) n = /* @__PURE__ */ _a(n);
		T = n;
	}
}
function it(e = !0) {
	for (var t = 0, n = T;;) {
		if (lo(n) === 8) {
			var r = _o(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ _a(n);
		e && go(n), n = i;
	}
}
function at(e) {
	if (!e || lo(e) !== 8) throw me(), fe;
	return _o(e) ?? "";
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
	if (ft.length === 0 && !ur) {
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
var gt = ~(m | h);
function _t(e, t) {
	e.f = e.f & gt | t;
}
function en(e) {
	e.f & 512 || e.edges === null ? _t(e, 0) : _t(e, h);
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
		r: N,
		l: null
	};
}
function an(e) {
	var t = tn, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) fs(r);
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
	var t = 2 | m;
	return N !== null && (N.f |= x), {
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
		parent: N,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function E(e) {
	let t = /* @__PURE__ */ un(e);
	return ol(t), t;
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
		for (var n = 0; n < t.length; n += 1) oc(t[n]);
	}
}
function pn(e) {
	var t = N, n = e.parent;
	if (!_c && n !== null && e.v !== pe && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), en(e), e.v;
	P(n);
	try {
		return fn(e), hu(e);
	} finally {
		P(t);
	}
}
function mn(e) {
	if (fu(e)) {
		var t = cr?.records, n = t?.get(e), r = n === void 0 ? null : uu(e);
		if (n !== void 0 && su(n.deps, n.dv, r)) {
			if (du(r)) return;
			t.delete(e), nd(e, n);
		} else pn(e);
	}
}
function hn(e) {
	return e;
}
function gn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && cd(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var _n = null, er = null, D = null, tr = null, nr = null;
function O(e) {
	nr = e;
}
function rr(e) {
	var t = nr = {
		reverted_values: new Map(nr?.reverted_values),
		derived_cache: null,
		parent: nr
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function ir(e, t) {
	for (var n = nr; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === or(e)) continue;
			r.set(t, {
				v: t.v,
				wv: au(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var ar = null;
function or(e) {
	return (ar?.get(e) ?? e).v;
}
var sr = null, cr = null, lr = null, ur = !1, dr = null, fr = null, pr = 0, mr = 0;
function hr() {
	return ++mr;
}
var gr = 1, _r = null, ei = 0, ti = [], ni = [], ri = class e {
	id = gr++;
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
		if (D = tr = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (nr?.derived_cache?.clear(), this.started = !0, _r = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = dr = [], r = [], i = fr = [];
		for (ei + 1; this.#o.length > 0;) {
			pr++ > 1e3 && (this.#C(), oi());
			var a = ++ei, o = this.#d(a);
			ti.push(o), ni.push(a);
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
				ti.pop(), ni.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (D = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, h);
		}
		if (fr = dr = null, this.merge_requests !== null && this.merge_requests.size > 0) {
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
		var p = si, m = ci;
		try {
			si = !0, fi(n, fi(r));
		} finally {
			si = p, ci = m;
		}
		this.#i?.resolve();
		var g = D;
		if (this.#n?.size || this.#o.length !== 0 && g === null || this.#C(), g !== null && nr !== null) for (let [e, t] of nr.reverted_values) g.previous.get(e)?.wv !== t.wv && nr.reverted_values.delete(e);
		return g;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : fu(i) && cd(i);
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
			r !== 0 && (this.#v(n, n.dv === null ? h : r), _t(n, 0));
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
			e: (e.f & C) !== 0,
			assigned: (e.f & ne) !== 0
		}), a !== void 0 && this.previous.set(e, a)), _c ? ir(e) : a !== void 0 && (nr?.reverted_values.set(e, a), nr?.derived_cache?.clear());
		var s = {
			v: t,
			wv: n ? e.wv : au(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & S) !== 0
		};
		this.current.set(e, s), si && (ci ??= /* @__PURE__ */ new Set()).add(e), ar?.set(e, s), n && ru(), sr?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && function(e, t) {
			ru(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | C : e.f & ~C, e.f & 2 && (e.f |= ne, en(e));
		}(e, s), n || (mr++, this.mark(e, m, i));
	}
	deactivate() {
		D = tr = cr = null;
	}
	flush() {
		var e = rr(this.previous);
		try {
			this.#f();
		} finally {
			pr = 0, fr = dr = lr = null, nr = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ui?.size ? ui : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ui?.size ? ui : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (pd(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = rr();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					nr = t.parent;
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
		if (D === null) {
			let t = D = new e();
			tr === null && !ur && mt(() => {
				t.started || t.flush();
			});
		}
		return D;
	}
	activate() {
		D = this, cr = this, _r !== this.id && (_r = null);
	}
	with_view(e) {
		return cr === this ? e() : function(e) {
			var t = cr;
			cr = null;
			try {
				return e();
			} finally {
				cr = t;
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
			if (i || s !== N) {
				var l = (c & m) === 0;
				if (ps && c & 131072) {
					if (!this.is_fork) {
						l && _t(s, t);
						var u = s;
						pi.size === 0 && mt(mi), pi.set(u, this);
					}
				} else if (c & 2) {
					l && _t(s, t);
					var d = s;
					sr?.delete(d), d.mv !== mr && (d.mv = mr, this.mark(d, h, n));
				} else if (l) {
					var f = s;
					c & 16 && li !== null && (_t(f, t), li.add(f)), n === null ? this.schedule(f, t) : (_t(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		lr = e, tr === this || !this.started && !this.is_fork && e === j || !this.started && !this.is_fork && this.prev === null && this.next === null && cr === null ? this.#x(e, t) : (e.f & 2097152 || (t = h), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || _t(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && nd(n, r), id(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? _n = t : e.next = t, t === null ? er = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ii(e) {
	return ai(e);
}
function ai(e) {
	var t = ur, n = cr === D ? null : cr;
	ur = !0;
	try {
		var r;
		for (e && (ai(), r = e());;) {
			if (ht(), D === null) return r;
			D.flush();
		}
	} finally {
		ur = t, cr = n;
	}
}
function oi() {
	try {
		ut();
	} catch (e) {
		cs(e, lr);
	}
}
var si = !1, ci = null, li = null, ui = null;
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
		if (!(i.f & 24576) && !D?.is_skipped(i) && !di(i) && fu(i)) {
			li = /* @__PURE__ */ new Set();
			var a = ll;
			if (cd(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && sc(i), li?.size > 0) {
				var o = nr;
				t !== null && rr(t);
				var s = ui;
				ui = new Map(t);
				try {
					for (let e of li) {
						if (e.f & 24576 || D?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) li.has(n) && (li.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || D?.is_skipped(n) || cd(n);
						}
					}
				} finally {
					ui = s, li?.clear(), nr = o;
				}
			}
			if (ll !== a && D !== null && ci !== null) for (let e of ci) {
				var c = D.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ci?.clear();
	}
	return li = null, t;
}
var pi = /* @__PURE__ */ new Map();
function mi() {
	ii(() => {
		let e = pi;
		pi = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = hi.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || _t(t, h), fu(t) === !1) || sa(e);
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
	return ol(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function ta(e, t = !1, n = !0) {
	let r = _i(e);
	return t || (r.equals = ct), r;
}
function na(e) {
	if (j !== null) {
		var t = j.f;
		(t & 131072 || !rl && t & 4194322) && sn() && (al === null || !al.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function k(e, t, n = !1) {
	return na(e), ra(e, t, n);
}
function ra(e, t, n = !1) {
	return aa(e, n ? ua(t) : t, fr);
}
function ia(e, t) {
	return na(e), aa(e, t, fr);
}
function aa(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = ar?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = ri.ensure();
		(e.f & 67110914) == 2050 && pn(e), a.capture(e, t, r, !1, n), sn() && N !== null && !(N.f & 6240) && function(e) {
			M !== null && (cl ??= []).push(e);
		}(e);
	} else _c && ir(e);
	return t;
}
function oa(e, t = 1) {
	var n = I(e), r = t === 1 ? n++ : n--;
	return ia(e, n), r;
}
function sa(e) {
	ia(e, e.v + 1);
}
function ca(e) {
	ra(e, e.v + 1);
}
function la(e) {
	return ((_c && e.wv <= el ? nr?.reverted_values.get(e) : void 0) ?? ar?.get(e) ?? e).v;
}
function ua(e) {
	if (typeof e != "object" || !e || re in e || ie in e) return e;
	let t = l(e);
	if (t !== s && t !== c) return e;
	var n = /* @__PURE__ */ new Map(), r = de(e), i = /* @__PURE__ */ ea(0), o = null, f = hl, p = (e) => {
		if (hl === f) return e();
		var t = j, n = hl;
		il(null), gl(f);
		var r = e();
		return il(t), gl(n), r;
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
			} else if (or(r) === pe) return _c && ir(r, i), !0;
			return ra(r, pe), ca(i), !0;
		},
		get(r, i, s) {
			if (i === re) return e;
			var c = n.get(i);
			if (c === void 0) {
				var l = i in r, u = l ? a(r, i) : void 0;
				(!l || u?.writable || !u && j !== null) && (c = p(() => /* @__PURE__ */ ea(u ? ua(r[i]) : pe, o)), n.set(i, c));
			}
			if (c !== void 0) {
				var d = I(c);
				return d === pe ? Reflect.get(t, i, s) : d;
			}
			return Reflect.get(r, i, s);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i === void 0 && r === void 0 && j !== null && (i = m(t, r), n.set(t, i)), i !== void 0) {
				var a = I(i);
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
			return i !== void 0 || (N !== null || j !== null) && (!s || a(e, r)?.writable) ? (i === void 0 && (i = p(() => /* @__PURE__ */ ea(s ? ua(e[r]) : pe, o)), n.set(r, i)), I(i) !== pe || r in t) : s;
		},
		set(e, o, c, l) {
			na(i);
			var d = n.get(o), f = a(e, o), h = d === void 0 ? f !== void 0 : or(d) !== pe;
			if (!h && f === void 0 && o in e && (!(a(t, o) ?? a(s, o))?.writable || !u(e))) return !0;
			if (r && o === "length") for (var g = c; g < or(d); g += 1) {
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
					Number.isInteger(b) && b >= or(y) && ra(y, b + 1);
				}
				ca(i);
			}
			return !0;
		},
		ownKeys(e) {
			I(i);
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
	if (!w) return /* @__PURE__ */ ga(e);
	var n = /* @__PURE__ */ ga(T);
	if (n === null) n = mo(T, ma());
	else if (t && lo(n) !== 3) {
		var r = ma();
		return ho(n, r), et(r), r;
	}
	return t && co(n), et(n), n;
}
function to(e, t = !1) {
	if (!w) {
		var n = /* @__PURE__ */ ga(e);
		return n instanceof Comment && _o(n) === "" ? /* @__PURE__ */ _a(n) : n;
	}
	if (t) {
		if (lo(T) !== 3) {
			var r = ma();
			return T && ho(T, r), et(r), r;
		}
		co(T);
	}
	return T;
}
function no(e, t = !1) {
	if (!w) return /* @__PURE__ */ ga(e);
	var n = eo(e, t);
	return nt(e), n;
}
function A(e, t = 1, n = !1) {
	let r = w ? T : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ _a(r);
	if (!w) return r;
	if (n) {
		if (lo(r) !== 3) {
			var a = ma();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : ho(r, a), et(a), a;
		}
		co(r);
	}
	return et(r), r;
}
function ro() {
	return ui !== null && (N.f & v) !== 0;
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
function ls(e) {
	N === null && (j === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}({ rune: e }), function(e) {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), _c && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}({ rune: e });
}
function us(e, t) {
	var n = N;
	n !== null && n.f & 8192 && (e |= g);
	var r = {
		ctx: tn,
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
		r: cn
	}, i = r;
	if (e & 4) dr === null ? ri.ensure().schedule(r, m) : dr.push(r);
	else if (t !== null) {
		try {
			cd(r);
		} catch (e) {
			throw oc(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= b));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), j !== null && j.f & 2 && !(e & 64))) {
		var a = j;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ds(e) {
	ls("$effect");
	var t = N.f;
	if (!j && t & 32 && tn !== null && !tn.i) {
		var n = tn;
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
		r(t.map(sn() ? un : dn));
	})(r, t, n, (t) => {
		us(0, () => {
			e(...t.map(I));
		});
	});
}
function _s(e, t = 0) {
	return us(16 | t, e);
}
function ec(e, t = 0) {
	return us(p | t, e);
}
function tc(e) {
	return us(32 | x, e);
}
function nc(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = _c, r = el, i = nr, a = j;
		tl(!0), il(null);
		try {
			t.call(null);
		} catch (t) {
			cs(t, e.parent);
		} finally {
			tl(n, r), O(i), il(a);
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
		for (let t = ni.length - 1; t >= 0; t--) e.wv >= ni[t] && ti[t].push(e);
	}(e);
}
function oc(e, t = !0) {
	var n = !1;
	t && e.nodes !== null && e.nodes.end !== null && (function(e, t) {
		for (; e !== null;) {
			var n = e === t ? null : /* @__PURE__ */ _a(e);
			go(e), e = n;
		}
	}(e.nodes.start, e.nodes.end), n = !0), e.f |= y, rc(e, t && !n), sd(e);
	var r = e.nodes && e.nodes.t;
	if (r !== null) for (let e of r) e.stop();
	nc(e), e.f ^= y, e.f |= _;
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
		var o = nr, s = () => {
			if (!--a) {
				var e = nr;
				try {
					o && (o.derived_cache?.clear(), O(o)), i();
				} finally {
					o && O(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function lc(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= g;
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
		var t = (e.f & ee) === 0;
		t && (e.f &= -257), dc(e, !0, t);
	}
}
function dc(e, t, n) {
	e.f &= ~g, e.f & 6144 && ri.ensure().schedule(e, h);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || dc(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function fc(e, t) {
	if (e.nodes) for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
		var i = n === r ? null : /* @__PURE__ */ _a(n);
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
				for (let e of r) e[ue]?.();
			}
		});
	}, { capture: !0 }));
}
function gc(e, t, n, r = n) {
	e.addEventListener(t, () => (
	// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
	function(e) {
		var t = j, n = N;
		il(null), P(null);
		try {
			return e();
		} finally {
			il(t), P(n);
		}
	})(n));
	let i = e[ue];
	e[ue] = i ? () => {
		i(), r(!0);
	} : () => r(!0), hc();
}
// node_modules/svelte/src/internal/client/runtime.js
var _c = !1, el = 0;
function tl(e, t = ll) {
	_c = e, el = t;
}
var nl = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, j = null, M = null, rl = !1;
function il(e) {
	j = e;
}
var N = null;
function P(e) {
	N = e;
}
var al = null;
function ol(e) {
	j !== null && (j.f & 2097152 || j.f & 2) && (al ??= /* @__PURE__ */ new Set()).add(e);
}
var F = null, sl = null, cl = null, ll = 1, ul = [], dl = 1, fl = 1;
function pl() {
	return fl - dl - (F === null ? 0 : F.length);
}
var ml = 0, hl = 0;
function gl(e) {
	hl = e;
}
var _l = 0, eu = null, tu = 0, nu = 0;
function ru() {
	(_l !== 0 || ar !== null) && (eu?.clear(), nu++, tu = hr());
}
function iu() {
	_l = 0, eu = null;
}
function au(e = !1) {
	return e || ru(), ++ll;
}
function ou(e) {
	return ar === null ? (mn(e), e.wv) : e.f & 2 ? hn(e).wv : (ar.get(e) ?? e).wv;
}
function su(e, t, n = null) {
	if (e !== null) {
		_l !== 0 && ar !== null && (_l += t.length) > 1e5 && (eu ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = ou(e[r]);
			if (du(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function cu(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (du(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (ar === null ? mn(a) : o = hn(a), du(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (cu(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (ou(a) > t) return !0;
	}
	return !1;
}
function lu(e) {
	return !!(e.f & 4194320) && cr?.get_record(e) || e;
}
function uu(e) {
	var t = e.f & 2 ? e.parent : e;
	return du(t) ? null : t;
}
function du(e) {
	return e !== null && !!(e.f & 16384);
}
function fu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = uu(e);
	if (t & 67108864) {
		if (cu(e.deps, e.wv, n)) return !0;
	} else {
		var r = lu(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (_l !== 0 && (t & 514) == 2 && ar === null) {
			var o = e, s = tu;
			if (o.mv === s) return !1;
			if (!su(i, a, n)) return !0;
			s === tu && !du(n) && (o.mv = s);
		} else if (!su(i, a, n)) return !0;
	}
	return du(n) || t & 512 && _t(e, 0), !1;
}
function pu(e, t, n, r = m) {
	var i = e.reactions;
	if (i !== null && !(al !== null && al.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, pu(s, t, n, h);
		} else t === o && ri.ensure().schedule(t, r);
	}
}
var mu = null;
function hu(e) {
	var t = F, n = dl, r = sl, i = cl, a = j, o = M, s = al, c = tn, l = rl, u = hl, d = e.f, f = e.deps;
	dl = fl, cl = sl = F = null, j = d & 96 ? null : e, al = null, M = e, nn(e.ctx), rl = !1, hl = ++ml;
	var p = mu;
	mu = null;
	try {
		e.f |= te;
		var m = (0, e.fn)();
		if (e.f |= v, _u(e, d, m, !1), cl !== null && sn() && !rl && fl > dl && !(e.f & 6146)) for (var h = hr(), g = 0; g < cl.length; g++) pu(cl[g], e, h);
		return cl !== null && a !== null && a === o && a !== e && (i === null ? i = cl : i.push(...cl)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = ss(t);
		} finally {
			_u(e, d, _, _ === t);
		}
		return _;
	} finally {
		mu?.signal, F !== null && gu(F, F.length), f !== null && gu(f, pl()), e.f ^= te, fl = dl, dl = n, F = t, sl = r, cl = i, j = a, M = o, al = s, nn(c), rl = l, hl = u, mu = p;
	}
}
function gu(e, t) {
	if (dl === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = ul.pop();
}
function _u(e, t, n, r) {
	var i = e.deps, a = fl - dl, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && _c) (function(e, t, n, r, i) {
			for (var a = 0, o = pl(), s = 0; s < t; s++) {
				var c = s < o ? e[s] : F[s - o];
				a = Math.max(a, fd(c));
			}
			nl = {
				v: r,
				wv: a,
				e: i,
				assigned: (n & ne) !== 0
			};
		})(i, a, t, n, r);
		else if (t & 2 && ar === null && _n !== null && _n.next !== null && td(e, t), F === null && ar === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && ed(e, n, r);
		} else (function(e, t, n, r, i) {
			var a = !(t & 4194304) && (t & 32784) != 32784 ? !1 : cr !== null && cr === D, o = e.deps, s = o, c = pl();
			(F !== null || c !== o?.length) && (s = c === 0 ? F : o.slice(0, c).concat(F ?? []));
			var l = (!a && ar === null ? e.dv : sl) ?? [];
			if (ar === null) for (var u = 0; u < n; u++) l[u] = s[u].wv;
			else for (u = 0; u < n; u++) {
				var d = s[u];
				d.f & 2 ? l[u] ??= -1 : l[u] = (ar.get(d) ?? d).wv;
			}
			if (ar !== null && t & 2) {
				var f = e, p = ar.get(f);
				for (a = p !== void 0 && p.wv !== f.wv, u = 0; !a && u < n; u++) d = s[u], a = l[u] !== d.wv || !!(d.f & 6144);
				a || td(f, t);
			}
			l.length !== n && (l.length = n);
			var m = a || rd(e), h = j !== null && !rl && !!(e.f & 512), g = e.edges;
			if (a && g !== null) {
				if (F !== null) {
					e.edges = g = g.slice();
					for (d of F) uf.call(g, d) || (g.push(d), h && (d.reactions ??= []).push(e));
				}
			} else if (!m && g === o) {
				if (g !== null) for (u = c; u < g.length; u++) od(e, g[u]);
				if (h && F !== null) for (d of F) (d.reactions ??= []).push(e);
				e.edges = s;
			} else {
				var _ = new Set(s);
				if (m) for (var v = _n; v !== null; v = v.next) for (d of v.records?.get(e)?.deps ?? []) _.add(d);
				var y = m ? Array.from(_) : s;
				for (d of g ?? []) _.delete(d) || od(e, d);
				if (h) for (d of _) (d.reactions ??= []).push(e);
				e.edges = y;
			}
			if (a) {
				var b = cr;
				(b.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
					deps: s,
					dv: l,
					v: r,
					e: i,
					wv: function(e, t, n, r) {
						return e.wv;
					}(e, b, r, i),
					ac: mu
				} : {
					deps: s,
					dv: l,
					ac: mu
				});
			} else e.deps = s, e.dv = l, t & 2 && (ed(e, r, i), cr?.records?.delete(e));
		})(e, t, a, n, r);
	}
}
function ed(e, t, n) {
	var r = e.f & ~ne;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = au(!0), r = n ? r | C : r & ~C), e.f = r, en(e);
}
function td(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = _n; i !== null; i = i.next) i !== cr && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & C) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function nd(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | C : n.f & ~C) & ~ne, en(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function rd(e) {
	for (var t = _n; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function id(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || rd(e))) {
		for (var r of t) n !== null && uf.call(n, r) || od(e, r);
		e.edges = n;
	}
}
function ad(e, t) {
	var n = e.reactions ??= [];
	uf.call(n, t) || n.push(t);
}
function od(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = dt.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (F === null || !uf.call(F, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512, sr?.delete(a)), a.v !== pe && en(a), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = f), sd(t), rc(t));
		}(a), sd(a);
	}
}
function sd(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) od(e, t[n]);
}
function cd(e) {
	var t = e.f;
	if (!(t & 16384)) {
		_t(e, 0);
		var n = N;
		N = e;
		try {
			if (t & 16777232 ? ic(e) : rc(e), nc(e), e.f & 16384) return;
			var r = hu(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = ll);
		} finally {
			N = n;
		}
	}
}
async function ld() {
	await Promise.resolve(), ii();
}
function I(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	pc?.add(e);
	var i = null, a = !1;
	if (j !== null && !rl && !(N !== null && N.f & 16384) && (al === null || !al.has(e))) {
		r = n && !(e.f & 512) && !!(j.f & 512);
		var o = j.deps;
		if (j.f & 2097152) e.rv < dl && (dl !== 1 && ul.push(e.rv), e.rv = fl++, F === null ? (o === null || o[e.rv - dl] !== e) && (F = [e]) : F.push(e)), a = !0;
		else {
			i = j;
			var s = j.edges;
			s !== null && uf.call(s, e) || (j.edges = s === null ? [e] : [...s, e]), ad(e, j);
		}
	}
	if (_c) {
		var c = dd(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (n) {
		var u = e, d = !(t & 32768) && u.edges === null;
		if (r && (u.f |= 512), !(t & 512) && !d) {
			var f = _l === 0;
			f && (_l = 1, tu = hr());
			try {
				ar === null ? mn(u) : l = hn(u);
			} finally {
				f && iu(), r && (gn(u), ud(u));
			}
		} else ar === null ? mn(u) : l = hn(u);
		if (l !== void 0 && a) {
			var p = e.rv - dl, m = sl ??= Array(p + 1), h = m[p];
			h === void 0 ? m[p] = l.wv : h !== l.wv && (m[p] = -1);
		}
	} else ar !== null && (l = ar.get(e));
	if (i !== null && function(e, t, n) {
		var r = lu(e), i = r.deps;
		r.dv === null || i !== null && uf.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
	}(i, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function ud(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) ad(t, e), t.f & 2 && !(t.f & 512) && (gn(t), ud(t));
}
function dd(e) {
	var t = e.wv > el ? void 0 : nr?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = (nr ?? rr()).derived_cache ??= /* @__PURE__ */ new Map(), r = n.get(e);
	if (r !== void 0) return r;
	var i = t ?? ar?.get(e), a = i === void 0 ? (e.f & ne) !== 0 : i.assigned, o = i === void 0 && !a ? e.dv : null, s = e.deps ?? [], c = a || o !== null, l = o?.length ?? s.length;
	i ??= {
		v: e.v,
		wv: e.wv,
		e: (e.f & C) !== 0,
		assigned: (e.f & ne) !== 0
	};
	for (var u = 0; c && u < l; u++) {
		var d = fd(s[u]);
		c = o === null ? d <= i.wv : d === o[u];
	}
	return c ? r = i : (pn(e), r = nl, i.wv < r.wv && !i.e && !r.e && e.equals.call(i, r.v) && (r.wv = i.wv)), n.set(e, r), r;
}
function fd(e) {
	return (dd(e) ?? ar?.get(e) ?? e).wv;
}
function pd(e) {
	var t = rl;
	try {
		return rl = !0, e();
	} finally {
		rl = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var md = ["touchstart", "touchmove"];
function hd(e) {
	return md.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var gd = Symbol("events"), _d = Symbol("propagation stopped at"), ef = /* @__PURE__ */ new Set(), tf = /* @__PURE__ */ new Set();
function nf(e, t, n) {
	(t[gd] ??= {})[e] = n;
}
var rf = /* @__PURE__ */ new Map(), af = null, L = !1;
function of(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[_d] === t)) {
		n || delete e[_d];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		af = e, L || (L = !0, setTimeout(() => {
			L = !1, af = null;
		}));
		var c = 0, l = af === e && e[gd];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[gd] = t;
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
			var f = j, p = N;
			il(null), P(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[gd]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[_d] = t);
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
				s = null, e[gd] = t, delete e.currentTarget, il(f), P(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var sf = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function cf(e) {
	var t, n = io("template");
	return n.innerHTML = (t = e.replaceAll("<!>", "<!---->"), sf?.createHTML(t) ?? t), n.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function lf(e, t) {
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
		if (w) return lf(T, null), T;
		r === void 0 && (r = cf(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ ga(r)));
		var t = rs(r, !0);
		return n ? lf(/* @__PURE__ */ ga(t), fo(t)) : lf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function df(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (w) return lf(T, null), T;
		if (!o) {
			var e = /* @__PURE__ */ ga(cf(a));
			if (i) for (o = ao(); /* @__PURE__ */ ga(e);) mo(o, /* @__PURE__ */ ga(e));
			else o = /* @__PURE__ */ ga(e);
		}
		var t = rs(o, !0);
		return i ? lf(/* @__PURE__ */ ga(t), fo(t)) : lf(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function r(e, t) {
	return /* @__PURE__ */ df(e, t, "svg");
}
function pf() {
	if (w) return lf(T, null), T;
	var e = ao(), t = oo(""), n = ha();
	return mo(e, t), mo(e, n), lf(t, n), e;
}
function R(e, t) {
	if (w) {
		var n = N;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = T), tt();
	} else e !== null && ho(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var mf = b | x, hf = class {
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
				let e = at(this.#t);
				if (tt(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, mf), w && (this.#e = T);
	}
	#u() {
		var e = w;
		try {
			this.#a = tc(() => this.#r(this.#e));
		} catch (t) {
			e && he(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		mt(r), t && (this.#s = tc(() => {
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
		return (this.#i.f & (_ | y)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = tc(() => {
				this.#r(this.#e);
			}), ri.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = N, n = j, r = tn;
		P(this.#i), il(this.#i), nn(this.#i.ctx);
		try {
			return ri.ensure().with_view(e);
		} finally {
			P(t), il(n), nn(r);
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
		for (let t of this.#l) _t(t, m), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function gf(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[le] ??= _o(e)) && (e[le] = n, e.nodeValue = `${n}`);
}
function _f(e, t) {
	return function(e, t) {
		var n = ge;
		_e(!1);
		try {
			return ep(e, t);
		} finally {
			_e(n);
		}
	}(e, t);
}
function ep(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = function(e) {
		ri.ensure();
		let t = us(64 | x, e);
		return (e = {}) => new Promise((n) => {
			e.outro ? cc(t, () => {
				oc(t), n(void 0);
			}) : (oc(t), n(void 0));
		});
	}(() => {
		var o = n ?? mo(t, ha());
		new hf(o, { pending: () => {} }, (t) => {
			rn({});
			var n = tn;
			if (a && (n.c = a), i && (r.$$events = i), w && lf(t, null), l = e(t, r) || on(), w && (N.nodes.end = T, T === null || lo(T) !== 8 || _o(T) !== "]")) throw me(), fe;
			an();
		}, s);
		var u = c ? null : function(e) {
			var t = /* @__PURE__ */ new Set(), n = (n) => {
				for (var r = 0; r < n.length; r++) {
					var i = n[r];
					if (!t.has(i)) {
						t.add(i);
						var a = hd(i);
						for (let t of [e, document]) {
							var o = rf.get(t);
							o === void 0 && (o = /* @__PURE__ */ new Map(), rf.set(t, o));
							var s = o.get(i);
							s === void 0 ? (t.addEventListener(i, of, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
						}
					}
				}
			};
			return n(ff(ef)), tf.add(n), () => {
				for (var r of t) for (let t of [e, document]) {
					var i = rf.get(t), a = i.get(r);
					--a == 0 ? (t.removeEventListener(r, of), i.delete(r), i.size === 0 && rf.delete(t)) : i.set(r, a);
				}
				tf.delete(n);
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
	return tp.set(l, u), l;
}
var tp = /* @__PURE__ */ new WeakMap();
function np(e, t) {
	let n = tp.get(e);
	return n ? (tp.delete(e), n(t)) : Promise.resolve();
}
// node_modules/svelte/src/internal/client/dom/blocks/branches.js
var rp = class {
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
			if (e && t.is_skipped(e)) _t(e, m), this.#c(t);
			else {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) uc(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), go(fo(i.fragment)), ho(this.anchor, i.fragment), r = i.effect, r.f &= ~ee, uc(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = ao();
							fc(t, n), t.f |= ee, uc(t), mo(n, ha()), this.#n.set(e, {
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
		var n = D, r = ro();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = ao(), a = ha();
				mo(i, a);
				var o = tc(() => t(a));
				o.f |= ee, n.unskip_new_effect(o), this.#n.set(e, {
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
function ip(e, t, n = !1) {
	var r;
	w && (r = T, tt());
	var i = new rp(e);
	function a(e, t) {
		if (w) {
			var n = at(r);
			if (e !== parseInt(n.substring(1))) {
				var a = it();
				et(a), i.anchor = a, he(!1), i.ensure(e, t), he(!0);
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
	}, n ? b : 0);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var ap = Symbol("NaN");
function op(e, t, n) {
	w && tt();
	var r = new rp(e), i = !sn();
	_s(() => {
		var e = t();
		e !== e && (e = ap), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/svelte/src/internal/shared/attributes.js
var sp = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function cp(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || sp.test(e[n - 1])) && (r === e.length || sp.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function lp(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function up(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function dp(e, t) {
	return t;
}
function fp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function pp(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? fp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= ee, fc(a, ao()), uc(a), a !== e.effect.last && (im(e, a.prev, a.next), im(e, e.effect.last, a), im(e, a, null))) : oc(t[i], n);
	}
}
function mp(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var hp = /* @__PURE__ */ new WeakMap(), gp = {};
function _p() {
	var e = hp.get(cn ?? gp);
	if (e) return e;
	var t = ha();
	return hp.set(cn ?? gp, t), t;
}
function em(e, t, n, r, i, a = null) {
	var o = e, s = /* @__PURE__ */ new Map();
	if (t & 4) {
		var c = e;
		o = w ? et(/* @__PURE__ */ ga(c)) : mo(c, ha());
	}
	w && tt();
	var l = null, u = /* @__PURE__ */ dn(() => {
		var e = n();
		return de(e) ? e : e == null ? [] : ff(e);
	}), d = /* @__PURE__ */ new Map(), f = 0;
	function p(e) {
		if (!(g.effect.f & 16384)) {
			if (g.pending.delete(e), f === 1) return;
			var n = I(u);
			g.fallback = l, function(e, t, n, r, i) {
				var a = !!(r & 8), o = t.length, s = e.items, c = tm(e.effect.first), l, u = null, d, f = [], p = [], m, h, g, _;
				if (a) for (_ = 0; _ < o; _ += 1) m = t[_], h = i(m, _), (g = s.get(h).e).f & 268435456 || (g.nodes?.a?.measure(), (d ??= /* @__PURE__ */ new Set()).add(g));
				for (_ = 0; _ < o; _ += 1) {
					if (m = t[_], h = i(m, _), g = s.get(h).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(g), t.done.delete(g);
					if (g.f & 8192 && (uc(g), a && (g.nodes?.a?.unfix(), (d ??= /* @__PURE__ */ new Set()).delete(g))), g.f & 268435456) {
						if (g.f ^= ee, a && g.nodes?.a?.unfix(), g === c) rm(g, null, n), uc(g);
						else {
							var v = u ? u.next : c;
							g === e.effect.last && (e.effect.last = g.prev), g.prev && (g.prev.next = g.next), g.next && (g.next.prev = g.prev), im(e, u, g), im(e, g, v), rm(g, v, n), uc(g), u = g, f = [], p = [], c = tm(u.next);
							continue;
						}
					}
					if (g !== c) {
						if (l !== void 0 && l.has(g)) {
							if (f.length < p.length) {
								var y = p[0], b;
								u = y.prev;
								var x = f[0], te = f[f.length - 1];
								for (b = 0; b < f.length; b += 1) rm(f[b], y, n);
								for (b = 0; b < p.length; b += 1) l.delete(p[b]);
								im(e, x.prev, te.next), im(e, u, x), im(e, te, y), c = y, u = te, --_, f = [], p = [];
							} else l.delete(g), rm(g, c, n), im(e, g.prev, g.next), im(e, g, u === null ? e.effect.first : u.next), im(e, u, g), u = g;
							continue;
						}
						for (f = [], p = []; c !== null && c !== g;) (l ??= /* @__PURE__ */ new Set()).add(c), p.push(c), c = tm(c.next);
						if (c === null) continue;
					}
					g.f & 268435456 || f.push(g), u = g, c = tm(g.next);
				}
				if (e.outrogroups !== null) {
					for (let t of e.outrogroups) t.pending.size === 0 && (pp(e, ff(t.done)), e.outrogroups?.delete(t));
					e.outrogroups.size === 0 && (e.outrogroups = null);
				}
				if (c !== null || l !== void 0) {
					var S = [];
					if (l !== void 0) for (g of l) g.f & 8192 || S.push(g);
					for (; c !== null;) !(c.f & 268443648) && c !== e.fallback && S.push(c), c = tm(c.next);
					var C = S.length;
					if (C > 0) {
						var ne = r & 4 && o === 0 ? n : null;
						if (a) {
							for (_ = 0; _ < C; _ += 1) {
								var re = S[_].nodes?.a;
								re?.measure(), re?.capture_size();
							}
							for (_ = 0; _ < C; _ += 1) S[_].nodes?.a?.set_position();
							for (_ = 0; _ < C; _ += 1) S[_].nodes?.a?.set_transform();
						}
						(function(e, t, n) {
							for (var r = [], i = t.length, a, o = 0; o < i; o++) {
								let n = t[o];
								cc(n, () => {
									if (a) {
										if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
											var t = e.outrogroups;
											pp(e, ff(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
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
								pp(e, t, !s);
							} else {
								a = {
									pending: new Set(t),
									done: new Set(r)
								};
								for (let e of r) a.pending.delete(e);
								(e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
							}
						})(e, S, ne);
					}
				}
				a && mt(() => {
					if (d !== void 0) for (g of d) g.nodes?.a?.apply();
				});
			}(g, n, o, t, r), l !== null && (n.length === 0 ? l.f & 268435456 ? (l.f ^= ee, rm(l, null, o)) : uc(l) : cc(l, () => {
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
				!(e ??= fp(g)).has(t) && !mp(g, t) && oc(t);
			}
			t = n;
		}
	}
	var g = {
		effect: _s(() => {
			var e = ++f === 1, c = I(u), h = c.length;
			let g = !1;
			w && at(o) === "[!" != (h === 0) && (o = it(), et(o), he(!1), g = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = D, y = ro() || !1, b = 0; b < h; b += 1) {
				w && lo(T) === 8 && _o(T) === "]" && (o = T, g = !0, he(!1));
				var x = c[b], te = r(x, b), S = e ? null : s.get(te);
				S ? (S.v && aa(S.v, x), S.i && aa(S.i, b), y && v.unskip_effect(S.e)) : (S = nm(s, e ? o : _p(), x, te, b, i, t, n), e || (S.e.f |= ee), y && v.unskip_new_effect(S.e), s.set(te, S)), _.add(te);
			}
			if (h === 0 && a && !l && (e ? l = tc(() => a(o)) : (l = tc(() => a(_p())), l.f |= ee, y && v.unskip_new_effect(l))), y && l !== null && (h === 0 ? v.unskip_effect(l) : v.skip_effect(l)), h > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), w && h > 0 && et(it()), !e || y) {
				if (d.set(v, _), y) {
					if (s.size !== _.size) for (let [e, t] of s) _.has(e) || v.skip_effect(t.e);
					v.oncommit(p), v.ondiscard(m);
				} else if (p(v), v !== null && v.has_skipped_branches) {
					for (let e of _) {
						var C = s.get(e);
						C !== void 0 && v.unskip_effect(C.e);
					}
					h === 0 && l !== null && v.unskip_effect(l);
				}
			}
			g && he(!0), I(u);
		}),
		flags: t,
		items: s,
		pending: d,
		outrogroups: null,
		fallback: l
	};
	w && (o = T);
}
function tm(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function nm(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? _i(n) : /* @__PURE__ */ ta(n, !1, !1) : null, l = o & 2 ? _i(i) : null;
	return {
		v: c,
		i: l,
		e: tc(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function rm(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ _a(r);
		if (ho(a, r), r === i) return;
		r = o;
	}
}
function im(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/css.js
function am(e, t) {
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
function om(e, t, n, r, i, a) {
	var o = e[se];
	if (w || o !== n || o === void 0) {
		var s = function(e, t, n) {
			var r = e == null ? "" : "" + e;
			if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = cp(r, i));
			return r === "" ? null : r;
		}(n, r, a);
		w && s === es(e, "class") || (s == null ? ts(e, "class") : t ? e.className = s : so(e, "class", s)), e[se] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && os(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function sm(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? as(e, i) : is(e, i, a, r));
	}
}
function cm(e, t, n, r) {
	var i = e[ce];
	if (w || i !== t) {
		var a = function(e, t) {
			if (t) {
				var n = "", r, i;
				if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
					e = String(e).trim();
					var a = !1, o = 0, s = [];
					r && s.push(...Object.keys(r).map(up)), i && s.push(...Object.keys(i).map(up));
					var c = 0, l = "", u = null;
					let t = e.length;
					for (var d = 0; d <= t; d++) {
						var f = e[d];
						if (a) a === f && (a = !1);
						else if (f === "/" && e[d + 1] === "*") {
							var p = e.indexOf("*/", d + 2);
							if (p === -1) break;
							l += e.slice(c, d), d = p + 1, c = d + 1;
						} else f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" ? o-- : o === 0 && (f === ":" && u === null ? u = up((l + e.slice(c, d)).trim()) : (f === ";" || d === t) && (u !== null && !s.includes(u) && (l += e.slice(c, d), n += " " + l.trim() + ";"), c = d + 1, l = "", u = null));
					}
				}
				return r && (n += lp(r)), i && (n += lp(i, !0)), (n = n.trim()) === "" ? null : n;
			}
			return e == null ? null : String(e);
		}(t, r);
		w && a === es(e, "style") || (a == null ? ts(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[ce] = t;
	} else r && (Array.isArray(r) ? (sm(e, n?.[0], r[0]), sm(e, n?.[1], r[1], "important")) : sm(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var lm = Symbol("is custom element"), um = Symbol("is html"), dm = e ? "link" : "LINK";
function z(e, t, n, r) {
	var i = e[oe] ??= {
		[lm]: uo(e).includes("-"),
		[um]: cn == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
	if (!(w && (i[t] = es(e, t), t === "src" || t === "srcset" || t === "href" && uo(e) === dm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? ts(e, t) : typeof n != "string" && function(e) {
			var t = es(e, "is"), n = t || uo(e), r = fm.get(n);
			if (r) return r;
			r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || fm.set(n, r);
			for (var i, a = e, s = Element.prototype; s !== a;) {
				for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
				a = l(a);
			}
			return r;
		}(e).has(t) ? e[t] = n : (!w || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && so(e, t, n));
	}
}
var fm = /* @__PURE__ */ new Map();
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function pm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	gc(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = mm(e) ? hm(a) : a, n(a), D !== null && r.add(D), await ld(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (w && e.defaultValue !== e.value || pd(t) == null && e.value) && (n(mm(e) ? hm(e.value) : e.value), D !== null && r.add(D)), hs(() => {
		var n = t();
		e === document.activeElement && r.has(cr) || mm(e) && n === hm(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
function mm(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function hm(e) {
	return e === "" ? null : +e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function gm(e, t) {
	return e === t || e?.[re] === t;
}
function _m(e = on(), t, n, r) {
	var i = tn.r, a = N;
	return ms(() => {
		var o, s;
		return hs(() => {
			o = s, s = r?.() || [], pd(() => {
				gm(n(...s), e) || (t(e, ...s), o && gm(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && gm(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/store/utils.js
function eh(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), f;
	let r = pd(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/svelte/src/store/shared/index.js
var th = [], 
// node_modules/svelte/src/internal/client/reactivity/store.js
nh = !1, rh = Symbol("unmounted");
// node_modules/svelte/src/internal/client/reactivity/props.js
function B(e, t, n, r) {
	var i = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o ? (l ??= /* @__PURE__ */ un(r), I(l)) : (c && (c = !1, s = o ? pd(r) : r), s);
	let d;
	if (i) {
		var f = re in e || ae in e;
		d = a(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = function(e) {
		var t = nh;
		try {
			return nh = !1, [e(), nh];
		} finally {
			nh = t;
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
	i && I(_);
	var v = N;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? I(_) : i ? ua(e) : e;
			return k(_, n), s !== void 0 && (s = n), e;
		}
		return v.f & 16384 ? _.v : I(_);
	});
}
// node_modules/svelte/src/index-client.js
function ih(e) {
	tn === null && lt({ name: "onMount" }), ds(() => {
		let t = pd(e);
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
var ah = {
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
}, oh = /* @__PURE__ */ function(e) {
	return e[e.FOUNTAIN_OF_DREAMS = 2] = "FOUNTAIN_OF_DREAMS", e[e.POKEMON_STADIUM = 3] = "POKEMON_STADIUM", e[e.PEACHS_CASTLE = 4] = "PEACHS_CASTLE", e[e.KONGO_JUNGLE = 5] = "KONGO_JUNGLE", e[e.BRINSTAR = 6] = "BRINSTAR", e[e.CORNERIA = 7] = "CORNERIA", e[e.YOSHIS_STORY = 8] = "YOSHIS_STORY", e[e.ONETT = 9] = "ONETT", e[e.MUTE_CITY = 10] = "MUTE_CITY", e[e.RAINBOW_CRUISE = 11] = "RAINBOW_CRUISE", e[e.JUNGLE_JAPES = 12] = "JUNGLE_JAPES", e[e.GREAT_BAY = 13] = "GREAT_BAY", e[e.HYRULE_TEMPLE = 14] = "HYRULE_TEMPLE", e[e.BRINSTAR_DEPTHS = 15] = "BRINSTAR_DEPTHS", e[e.YOSHIS_ISLAND = 16] = "YOSHIS_ISLAND", e[e.GREEN_GREENS = 17] = "GREEN_GREENS", e[e.FOURSIDE = 18] = "FOURSIDE", e[e.MUSHROOM_KINGDOM = 19] = "MUSHROOM_KINGDOM", e[e.MUSHROOM_KINGDOM_2 = 20] = "MUSHROOM_KINGDOM_2", e[e.VENOM = 22] = "VENOM", e[e.POKE_FLOATS = 23] = "POKE_FLOATS", e[e.BIG_BLUE = 24] = "BIG_BLUE", e[e.ICICLE_MOUNTAIN = 25] = "ICICLE_MOUNTAIN", e[e.ICETOP = 26] = "ICETOP", e[e.FLAT_ZONE = 27] = "FLAT_ZONE", e[e.DREAMLAND = 28] = "DREAMLAND", e[e.YOSHIS_ISLAND_N64 = 29] = "YOSHIS_ISLAND_N64", e[e.KONGO_JUNGLE_N64 = 30] = "KONGO_JUNGLE_N64", e[e.BATTLEFIELD = 31] = "BATTLEFIELD", e[e.FINAL_DESTINATION = 32] = "FINAL_DESTINATION", e[e.TARGET_TEST_MARIO = 33] = "TARGET_TEST_MARIO", e[e.TARGET_TEST_CAPTAIN_FALCON = 34] = "TARGET_TEST_CAPTAIN_FALCON", e[e.TARGET_TEST_YOUNG_LINK = 35] = "TARGET_TEST_YOUNG_LINK", e[e.TARGET_TEST_DONKEY_KONG = 36] = "TARGET_TEST_DONKEY_KONG", e[e.TARGET_TEST_DR_MARIO = 37] = "TARGET_TEST_DR_MARIO", e[e.TARGET_TEST_FALCO = 38] = "TARGET_TEST_FALCO", e[e.TARGET_TEST_FOX = 39] = "TARGET_TEST_FOX", e[e.TARGET_TEST_ICE_CLIMBERS = 40] = "TARGET_TEST_ICE_CLIMBERS", e[e.TARGET_TEST_KIRBY = 41] = "TARGET_TEST_KIRBY", e[e.TARGET_TEST_BOWSER = 42] = "TARGET_TEST_BOWSER", e[e.TARGET_TEST_LINK = 43] = "TARGET_TEST_LINK", e[e.TARGET_TEST_LUIGI = 44] = "TARGET_TEST_LUIGI", e[e.TARGET_TEST_MARTH = 45] = "TARGET_TEST_MARTH", e[e.TARGET_TEST_MEWTWO = 46] = "TARGET_TEST_MEWTWO", e[e.TARGET_TEST_NESS = 47] = "TARGET_TEST_NESS", e[e.TARGET_TEST_PEACH = 48] = "TARGET_TEST_PEACH", e[e.TARGET_TEST_PICHU = 49] = "TARGET_TEST_PICHU", e[e.TARGET_TEST_PIKACHU = 50] = "TARGET_TEST_PIKACHU", e[e.TARGET_TEST_JIGGLYPUFF = 51] = "TARGET_TEST_JIGGLYPUFF", e[e.TARGET_TEST_SAMUS = 52] = "TARGET_TEST_SAMUS", e[e.TARGET_TEST_SHEIK = 53] = "TARGET_TEST_SHEIK", e[e.TARGET_TEST_YOSHI = 54] = "TARGET_TEST_YOSHI", e[e.TARGET_TEST_ZELDA = 55] = "TARGET_TEST_ZELDA", e[e.TARGET_TEST_GAME_AND_WATCH = 56] = "TARGET_TEST_GAME_AND_WATCH", e[e.TARGET_TEST_ROY = 57] = "TARGET_TEST_ROY", e[e.TARGET_TEST_GANONDORF = 58] = "TARGET_TEST_GANONDORF", e[e.RACE_TO_THE_FINISH = 82] = "RACE_TO_THE_FINISH", e[e.GRAB_THE_TROPHIES = 83] = "GRAB_THE_TROPHIES", e[e.HOME_RUN_CONTEST = 84] = "HOME_RUN_CONTEST", e[e.ALL_STAR_LOBBY = 85] = "ALL_STAR_LOBBY", e[e.EVENT_ONE = 202] = "EVENT_ONE", e[e.EVENT_EIGHTEEN = 203] = "EVENT_EIGHTEEN", e[e.EVENT_THREE = 204] = "EVENT_THREE", e[e.EVENT_FOUR = 205] = "EVENT_FOUR", e[e.EVENT_FIVE = 206] = "EVENT_FIVE", e[e.EVENT_SIX = 207] = "EVENT_SIX", e[e.EVENT_SEVEN = 208] = "EVENT_SEVEN", e[e.EVENT_EIGHT = 209] = "EVENT_EIGHT", e[e.EVENT_NINE = 210] = "EVENT_NINE", e[e.EVENT_TEN_PART_ONE = 211] = "EVENT_TEN_PART_ONE", e[e.EVENT_ELEVEN = 212] = "EVENT_ELEVEN", e[e.EVENT_TWELVE = 213] = "EVENT_TWELVE", e[e.EVENT_THIRTEEN = 214] = "EVENT_THIRTEEN", e[e.EVENT_FOURTEEN = 215] = "EVENT_FOURTEEN", e[e.EVENT_THIRTY_SEVEN = 216] = "EVENT_THIRTY_SEVEN", e[e.EVENT_SIXTEEN = 217] = "EVENT_SIXTEEN", e[e.EVENT_SEVENTEEN = 218] = "EVENT_SEVENTEEN", e[e.EVENT_TWO = 219] = "EVENT_TWO", e[e.EVENT_NINETEEN = 220] = "EVENT_NINETEEN", e[e.EVENT_TWENTY_PART_ONE = 221] = "EVENT_TWENTY_PART_ONE", e[e.EVENT_TWENTY_ONE = 222] = "EVENT_TWENTY_ONE", e[e.EVENT_TWENTY_TWO = 223] = "EVENT_TWENTY_TWO", e[e.EVENT_TWENTY_SEVEN = 224] = "EVENT_TWENTY_SEVEN", e[e.EVENT_TWENTY_FOUR = 225] = "EVENT_TWENTY_FOUR", e[e.EVENT_TWENTY_FIVE = 226] = "EVENT_TWENTY_FIVE", e[e.EVENT_TWENTY_SIX = 227] = "EVENT_TWENTY_SIX", e[e.EVENT_TWENTY_THREE = 228] = "EVENT_TWENTY_THREE", e[e.EVENT_TWENTY_EIGHT = 229] = "EVENT_TWENTY_EIGHT", e[e.EVENT_TWENTY_NINE = 230] = "EVENT_TWENTY_NINE", e[e.EVENT_THIRTY_PART_ONE = 231] = "EVENT_THIRTY_PART_ONE", e[e.EVENT_THIRTY_ONE = 232] = "EVENT_THIRTY_ONE", e[e.EVENT_THIRTY_TWO = 233] = "EVENT_THIRTY_TWO", e[e.EVENT_THIRTY_THREE = 234] = "EVENT_THIRTY_THREE", e[e.EVENT_THIRTY_FOUR = 235] = "EVENT_THIRTY_FOUR", e[e.EVENT_FORTY_EIGHT = 236] = "EVENT_FORTY_EIGHT", e[e.EVENT_THIRTY_SIX_PART_ONE = 237] = "EVENT_THIRTY_SIX_PART_ONE", e[e.EVENT_FIFTEEN = 238] = "EVENT_FIFTEEN", e[e.EVENT_THIRTY_EIGHT = 239] = "EVENT_THIRTY_EIGHT", e[e.EVENT_THIRTY_NINE = 240] = "EVENT_THIRTY_NINE", e[e.EVENT_FORTY_PART_ONE = 241] = "EVENT_FORTY_PART_ONE", e[e.EVENT_FORTY_ONE = 242] = "EVENT_FORTY_ONE", e[e.EVENT_FORTY_TWO = 243] = "EVENT_FORTY_TWO", e[e.EVENT_FORTY_THREE = 244] = "EVENT_FORTY_THREE", e[e.EVENT_FORTY_FOUR = 245] = "EVENT_FORTY_FOUR", e[e.EVENT_FORTY_FIVE = 246] = "EVENT_FORTY_FIVE", e[e.EVENT_FORTY_SIX = 247] = "EVENT_FORTY_SIX", e[e.EVENT_FORTY_SEVEN = 248] = "EVENT_FORTY_SEVEN", e[e.EVENT_THIRTY_FIVE = 249] = "EVENT_THIRTY_FIVE", e[e.EVENT_FORTY_NINE_PART_ONE = 250] = "EVENT_FORTY_NINE_PART_ONE", e[e.EVENT_FIFTY = 251] = "EVENT_FIFTY", e[e.EVENT_FIFTY_ONE = 252] = "EVENT_FIFTY_ONE", e[e.EVENT_TEN_PART_TWO = 253] = "EVENT_TEN_PART_TWO", e[e.EVENT_TEN_PART_THREE = 254] = "EVENT_TEN_PART_THREE", e[e.EVENT_TEN_PART_FOUR = 255] = "EVENT_TEN_PART_FOUR", e[e.EVENT_TEN_PART_FIVE = 256] = "EVENT_TEN_PART_FIVE", e[e.EVENT_TWENTY_PART_TWO = 257] = "EVENT_TWENTY_PART_TWO", e[e.EVENT_TWENTY_PART_THREE = 258] = "EVENT_TWENTY_PART_THREE", e[e.EVENT_TWENTY_PART_FOUR = 259] = "EVENT_TWENTY_PART_FOUR", e[e.EVENT_TWENTY_PART_FIVE = 260] = "EVENT_TWENTY_PART_FIVE", e[e.EVENT_THIRTY_PART_TWO = 261] = "EVENT_THIRTY_PART_TWO", e[e.EVENT_THIRTY_PART_THREE = 262] = "EVENT_THIRTY_PART_THREE", e[e.EVENT_THIRTY_PART_FOUR = 263] = "EVENT_THIRTY_PART_FOUR", e[e.EVENT_FORTY_PART_TWO = 264] = "EVENT_FORTY_PART_TWO", e[e.EVENT_FORTY_PART_THREE = 265] = "EVENT_FORTY_PART_THREE", e[e.EVENT_FORTY_PART_FOUR = 266] = "EVENT_FORTY_PART_FOUR", e[e.EVENT_FORTY_PART_FIVE = 267] = "EVENT_FORTY_PART_FIVE", e[e.EVENT_FORTY_NINE_PART_TWO = 268] = "EVENT_FORTY_NINE_PART_TWO", e[e.EVENT_FORTY_NINE_PART_THREE = 269] = "EVENT_FORTY_NINE_PART_THREE", e[e.EVENT_FORTY_NINE_PART_FOUR = 270] = "EVENT_FORTY_NINE_PART_FOUR", e[e.EVENT_FORTY_NINE_PART_FIVE = 271] = "EVENT_FORTY_NINE_PART_FIVE", e[e.EVENT_FORTY_NINE_PART_SIX = 272] = "EVENT_FORTY_NINE_PART_SIX", e[e.EVENT_THIRTY_SIX_PART_TWO = 273] = "EVENT_THIRTY_SIX_PART_TWO", e[e.MULTI_MAN_MELEE = 285] = "MULTI_MAN_MELEE", e;
}({}), 
// src/lib/utils/gamePredicates.ts
sh = (/* @__PURE__ */ ((e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports))(((e, t, n) => {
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
		], f = "[object Arguments]", p = "[object Array]", m = "[object Boolean]", h = "[object Date]", g = "[object Error]", _ = "[object Function]", v = "[object GeneratorFunction]", y = "[object Map]", b = "[object Number]", x = "[object Object]", ee = "[object Promise]", te = "[object RegExp]", S = "[object Set]", C = "[object String]", ne = "[object Symbol]", re = "[object WeakMap]", ie = "[object ArrayBuffer]", ae = "[object DataView]", oe = "[object Float32Array]", se = "[object Float64Array]", ce = "[object Int8Array]", le = "[object Int16Array]", ue = "[object Int32Array]", de = "[object Uint8Array]", fe = "[object Uint8ClampedArray]", pe = "[object Uint16Array]", me = "[object Uint32Array]", w = /\b__p \+= '';/g, he = /\b(__p \+=) '' \+/g, ge = /(__e\(.*?\)|\b__t\)) \+\n'';/g, _e = /&(?:amp|lt|gt|quot|#39);/g, T = /[&<>"']/g, et = RegExp(_e.source), tt = RegExp(T.source), nt = /<%-([\s\S]+?)%>/g, rt = /<%([\s\S]+?)%>/g, it = /<%=([\s\S]+?)%>/g, at = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, ot = /^\w*$/, st = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, ct = /[\\^$.*+?()[\]{}|]/g, lt = RegExp(ct.source), ut = /^\s+/, dt = /\s/, ft = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, pt = /\{\n\/\* \[wrapped with (.+)\] \*/, mt = /,? & /, ht = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, gt = /[()=,{}\[\]\/\s]/, _t = /\\(\\)?/g, en = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, tn = /\w*$/, nn = /^[-+]0x[0-9a-f]+$/i, rn = /^0b[01]+$/i, an = /^\[object .+?Constructor\]$/, on = /^0o[0-7]+$/i, sn = /^(?:0|[1-9]\d*)$/, cn = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, ln = /($^)/, un = /['\n\r\u2028\u2029\\]/g, E = "\\ud800-\\udfff", dn = "\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff", fn = "\\u2700-\\u27bf", pn = "a-z\\xdf-\\xf6\\xf8-\\xff", mn = "A-Z\\xc0-\\xd6\\xd8-\\xde", hn = "\\ufe0e\\ufe0f", gn = "\\xac\\xb1\\xd7\\xf7\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf\\u2000-\\u206f \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", _n = "['’]", er = "[" + E + "]", D = "[" + gn + "]", tr = "[" + dn + "]", nr = "[" + fn + "]", O = "[" + pn + "]", rr = "[^" + E + gn + "\\d+" + fn + pn + mn + "]", ir = "\\ud83c[\\udffb-\\udfff]", ar = "(?:" + tr + "|" + ir + ")", or = "[^" + E + "]", sr = "(?:\\ud83c[\\udde6-\\uddff]){2}", cr = "[\\ud800-\\udbff][\\udc00-\\udfff]", lr = "[" + mn + "]", ur = "\\u200d", dr = "(?:" + O + "|" + rr + ")", fr = "(?:" + lr + "|" + rr + ")", pr = "(?:" + _n + "(?:d|ll|m|re|s|t|ve))?", mr = "(?:" + _n + "(?:D|LL|M|RE|S|T|VE))?", hr = ar + "?", gr = "[" + hn + "]?", _r = "(?:" + ur + "(?:" + [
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
			er
		].join("|") + ")", ri = RegExp(_n, "g"), ii = RegExp(tr, "g"), ai = RegExp(ir + "(?=" + ir + ")|" + ni + ei, "g"), oi = RegExp([
			lr + "?" + O + "+" + pr + "(?=" + [
				D,
				lr,
				"$"
			].join("|") + ")",
			fr + "+" + mr + "(?=" + [
				D,
				lr + dr,
				"$"
			].join("|") + ")",
			lr + "?" + dr + "+" + pr,
			lr + "+" + mr,
			"\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])",
			"\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])",
			"\\d+",
			ti
		].join("|"), "g"), si = RegExp("[" + ur + E + dn + hn + "]"), ci = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, li = /* @__PURE__ */ "Array.Buffer.DataView.Date.Error.Float32Array.Float64Array.Function.Int8Array.Int16Array.Int32Array.Map.Math.Object.Promise.RegExp.Set.String.Symbol.TypeError.Uint8Array.Uint8ClampedArray.Uint16Array.Uint32Array.WeakMap._.clearTimeout.isFinite.parseInt.setTimeout".split("."), ui = -1, di = {};
		di[oe] = di[se] = di[ce] = di[le] = di[ue] = di[de] = di[fe] = di[pe] = di[me] = !0, di[f] = di[p] = di[ie] = di[m] = di[ae] = di[h] = di[g] = di[_] = di[y] = di[b] = di[x] = di[te] = di[S] = di[C] = di[re] = !1;
		var fi = {};
		fi[f] = fi[p] = fi[ie] = fi[ae] = fi[m] = fi[h] = fi[oe] = fi[se] = fi[ce] = fi[le] = fi[ue] = fi[y] = fi[b] = fi[x] = fi[te] = fi[S] = fi[C] = fi[ne] = fi[de] = fi[fe] = fi[pe] = fi[me] = !0, fi[g] = fi[_] = fi[re] = !1;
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
		}, _i = parseFloat, ea = parseInt, ta = typeof global == "object" && global && global.Object === Object && global, na = typeof self == "object" && self && self.Object === Object && self, k = ta || na || Function("return this")(), ra = typeof e == "object" && e && !e.nodeType && e, ia = ra && typeof t == "object" && t && !t.nodeType && t, aa = ia && ia.exports === ra, oa = aa && ta.process, sa = function() {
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
			return e && e.slice(0, tc(e) + 1).replace(ut, "");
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
		var cs = go(pi), ls = go(mi);
		function us(e) {
			return "\\" + gi[e];
		}
		function ds(e) {
			return si.test(e);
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
		function hs(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e) {
				n[++t] = e;
			}), n;
		}
		function gs(e) {
			var t = -1, n = Array(e.size);
			return e.forEach(function(e) {
				n[++t] = [e, e];
			}), n;
		}
		function _s(e) {
			return ds(e) ? function(e) {
				for (var t = ai.lastIndex = 0; ai.test(e);) ++t;
				return t;
			}(e) : so(e);
		}
		function ec(e) {
			return ds(e) ? e.match(ai) || [] : e.split("");
		}
		function tc(e) {
			for (var t = e.length; t-- && dt.test(e.charAt(t)););
			return t;
		}
		var nc = go(hi), rc = (function e(t) {
			t = t == null ? k : rc.defaults(k.Object(), t, rc.pick(k, li));
			var r = t.Array, dt = t.Date, E = t.Error, dn = t.Function, fn = t.Math, pn = t.Object, mn = t.RegExp, hn = t.String, gn = t.TypeError, _n = r.prototype, er = dn.prototype, D = pn.prototype, tr = t["__core-js_shared__"], nr = er.toString, O = D.hasOwnProperty, rr = 0, ir = function() {
				var e = /[^.]+$/.exec(tr && tr.keys && tr.keys.IE_PROTO || "");
				return e ? "Symbol(src)_1." + e : "";
			}(), ar = D.toString, or = nr.call(pn), sr = k._, cr = mn("^" + nr.call(O).replace(ct, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"), lr = aa ? t.Buffer : n, ur = t.Symbol, dr = t.Uint8Array, fr = lr ? lr.allocUnsafe : n, pr = ps(pn.getPrototypeOf, pn), mr = pn.create, hr = D.propertyIsEnumerable, gr = _n.splice, _r = ur ? ur.isConcatSpreadable : n, ei = ur ? ur.iterator : n, ti = ur ? ur.toStringTag : n, ni = function() {
				try {
					var e = hh(pn, "defineProperty");
					return e({}, "", {}), e;
				} catch {}
			}(), ai = t.clearTimeout !== k.clearTimeout && t.clearTimeout, si = dt && dt.now !== k.Date.now && dt.now, pi = t.setTimeout !== k.setTimeout && t.setTimeout, mi = fn.ceil, hi = fn.floor, gi = pn.getOwnPropertySymbols, ta = lr ? lr.isBuffer : n, na = t.isFinite, ra = _n.join, ia = ps(pn.keys, pn), oa = fn.max, sa = fn.min, so = dt.now, go = t.parseInt, ic = fn.random, ac = _n.reverse, oc = hh(t, "DataView"), sc = hh(t, "Map"), cc = hh(t, "Promise"), lc = hh(t, "Set"), uc = hh(t, "WeakMap"), dc = hh(pn, "create"), fc = uc && new uc(), pc = {}, mc = pg(oc), hc = pg(sc), gc = pg(cc), _c = pg(lc), el = pg(uc), tl = ur ? ur.prototype : n, nl = tl ? tl.valueOf : n, j = tl ? tl.toString : n;
			function M(e) {
				if (pv(e) && !Q(e) && !(e instanceof P)) {
					if (e instanceof N) return e;
					if (O.call(e, "__wrapped__")) return mg(e);
				}
				return new N(e);
			}
			var rl = function() {
				function e() {}
				return function(t) {
					if (!fv(t)) return {};
					if (mr) return mr(t);
					e.prototype = t;
					var r = new e();
					return e.prototype = n, r;
				};
			}();
			function il() {}
			function N(e, t) {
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
			function F(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.clear(); ++t < n;) {
					var r = e[t];
					this.set(r[0], r[1]);
				}
			}
			function sl(e) {
				var t = -1, n = e == null ? 0 : e.length;
				for (this.__data__ = new F(); ++t < n;) this.add(e[t]);
			}
			function cl(e) {
				var t = this.__data__ = new ol(e);
				this.size = t.size;
			}
			M.templateSettings = {
				escape: nt,
				evaluate: rt,
				interpolate: it,
				variable: "",
				imports: { _: M }
			}, M.prototype = il.prototype, M.prototype.constructor = M, N.prototype = rl(il.prototype), N.prototype.constructor = N, P.prototype = rl(il.prototype), P.prototype.constructor = P, al.prototype.clear = function() {
				this.__data__ = dc ? dc(null) : {}, this.size = 0;
			}, al.prototype.delete = function(e) {
				var t = this.has(e) && delete this.__data__[e];
				return this.size -= +!!t, t;
			}, al.prototype.get = function(e) {
				var t = this.__data__;
				if (dc) {
					var r = t[e];
					return r === a ? n : r;
				}
				return O.call(t, e) ? t[e] : n;
			}, al.prototype.has = function(e) {
				var t = this.__data__;
				return dc ? t[e] !== n : O.call(t, e);
			}, al.prototype.set = function(e, t) {
				var r = this.__data__;
				return this.size += +!this.has(e), r[e] = dc && t === n ? a : t, this;
			}, ol.prototype.clear = function() {
				this.__data__ = [], this.size = 0;
			}, ol.prototype.delete = function(e) {
				var t = this.__data__, n = pl(t, e);
				return n < 0 ? !1 : (n == t.length - 1 ? t.pop() : gr.call(t, n, 1), --this.size, !0);
			}, ol.prototype.get = function(e) {
				var t = this.__data__, r = pl(t, e);
				return r < 0 ? n : t[r][1];
			}, ol.prototype.has = function(e) {
				return pl(this.__data__, e) > -1;
			}, ol.prototype.set = function(e, t) {
				var n = this.__data__, r = pl(n, e);
				return r < 0 ? (++this.size, n.push([e, t])) : n[r][1] = t, this;
			}, F.prototype.clear = function() {
				this.size = 0, this.__data__ = {
					hash: new al(),
					map: new (sc || ol)(),
					string: new al()
				};
			}, F.prototype.delete = function(e) {
				var t = ph(this, e).delete(e);
				return this.size -= +!!t, t;
			}, F.prototype.get = function(e) {
				return ph(this, e).get(e);
			}, F.prototype.has = function(e) {
				return ph(this, e).has(e);
			}, F.prototype.set = function(e, t) {
				var n = ph(this, e), r = n.size;
				return n.set(e, t), this.size += n.size == r ? 0 : 1, this;
			}, sl.prototype.add = sl.prototype.push = function(e) {
				return this.__data__.set(e, a), this;
			}, sl.prototype.has = function(e) {
				return this.__data__.has(e);
			}, cl.prototype.clear = function() {
				this.__data__ = new ol(), this.size = 0;
			}, cl.prototype.delete = function(e) {
				var t = this.__data__, n = t.delete(e);
				return this.size = t.size, n;
			}, cl.prototype.get = function(e) {
				return this.__data__.get(e);
			}, cl.prototype.has = function(e) {
				return this.__data__.has(e);
			}, cl.prototype.set = function(e, t) {
				var n = this.__data__;
				if (n instanceof ol) {
					var r = n.__data__;
					if (!sc || r.length < 199) return r.push([e, t]), this.size = ++n.size, this;
					n = this.__data__ = new F(r);
				}
				return n.set(e, t), this.size = n.size, this;
			};
			function ll(e, t) {
				var n = Q(e), r = !n && nv(e), i = !n && !r && ov(e), a = !n && !r && !i && ry(e), o = n || r || i || a, s = o ? ts(e.length, hn) : [], c = s.length;
				for (var l in e) (t || O.call(e, l)) && !(o && (l == "length" || i && (l == "offset" || l == "parent") || a && (l == "buffer" || l == "byteLength" || l == "byteOffset") || tg(l, c))) && s.push(l);
				return s;
			}
			function ul(e) {
				var t = e.length;
				return t ? e[rf(0, t - 1)] : n;
			}
			function dl(e, t, r) {
				(r !== n && !_0(e[t], r) || r === n && !(t in e)) && gl(e, t, r);
			}
			function fl(e, t, r) {
				var i = e[t];
				(!(O.call(e, t) && _0(i, r)) || r === n && !(t in e)) && gl(e, t, r);
			}
			function pl(e, t) {
				for (var n = e.length; n--;) if (_0(e[n][0], t)) return n;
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
				t == "__proto__" && ni ? ni(e, t, {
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
				if (!fv(e)) return e;
				var d = Q(e);
				if (d) {
					if (s = function(e) {
						var t = e.length, n = new e.constructor(t);
						return t && typeof e[0] == "string" && O.call(e, "index") && (n.index = e.index, n.input = e.input), n;
					}(e), !c) return em(e, s);
				} else {
					var p = _h(e), g = p == _ || p == v;
					if (ov(e)) return lp(e, c);
					if (p == x || p == f || g && !a) {
						if (s = l || g ? {} : W(e), !c) return l ? function(e, t) {
							return tm(e, H(e), t);
						}(e, function(e, t) {
							return e && tm(t, s2(t), e);
						}(s, e)) : function(e, t) {
							return tm(e, gh(e), t);
						}(e, hl(s, e));
					} else {
						if (!fi[p]) return a ? e : {};
						s = function(e, t, n) {
							var r = e.constructor;
							switch (t) {
								case ie: return up(e);
								case m:
								case h: return new r(+e);
								case ae: return dp(e, n);
								case oe:
								case se:
								case ce:
								case le:
								case ue:
								case de:
								case fe:
								case pe:
								case me: return mp(e, n);
								case y: return new r();
								case b:
								case C: return new r(e);
								case te: return fp(e);
								case S: return new r();
								case ne: return pp(e);
							}
						}(e, p, c);
					}
				}
				o ||= new cl();
				var ee = o.get(e);
				if (ee) return ee;
				o.set(e, s), ey(e) ? e.forEach(function(n) {
					s.add(tu(n, t, r, n, e, o));
				}) : mv(e) && e.forEach(function(n, i) {
					s.set(i, tu(n, t, r, i, e, o));
				});
				var re = d ? n : (u ? l ? lh : ch : l ? s2 : o2)(e);
				return ga(re || e, function(n, i) {
					re && (i = n, n = e[i]), fl(s, i, tu(n, t, r, i, e, o));
				}), s;
			}
			function nu(e, t, r) {
				var i = r.length;
				if (e == null) return !i;
				for (e = pn(e); i--;) {
					var a = r[i], o = t[a], s = e[a];
					if (s === n && !(a in e) || !o(s)) return !1;
				}
				return !0;
			}
			function ru(e, t, r) {
				if (typeof e != "function") throw new gn(i);
				return lg(function() {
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
					if (s != null && (c === n ? s === s && !ny(s) : r(s, c))) var c = s, l = o;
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
				return eo(t, function(t) {
					return lv(e[t]);
				});
			}
			function gu(e, t) {
				t = op(t, e);
				for (var r = 0, i = t.length; e != null && r < i;) e = e[fg(t[r++])];
				return r && r == i ? e : n;
			}
			function _u(e, t, n) {
				var r = t(e);
				return Q(e) ? r : ro(r, n(e));
			}
			function ed(e) {
				return e == null ? e === n ? "[object Undefined]" : "[object Null]" : ti && ti in pn(e) ? function(e) {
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
			function td(e, t) {
				return e > t;
			}
			function nd(e, t) {
				return e != null && O.call(e, t);
			}
			function rd(e, t) {
				return e != null && t in pn(e);
			}
			function id(e, t, i) {
				for (var a = i ? no : to, o = e[0].length, s = e.length, c = s, l = r(s), u = 1e400, d = []; c--;) {
					var f = e[c];
					c && t && (f = A(f, rs(t))), u = sa(f.length, u), l[c] = !i && (t || o >= 120 && f.length >= 120) ? new sl(c && f) : n;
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
				t = op(t, e), e = K(e, t);
				var i = e == null ? e : e[fg(s_(t))];
				return i == null ? n : ma(i, e, r);
			}
			function od(e) {
				return pv(e) && ed(e) == f;
			}
			function sd(e, t, r, i, a) {
				return e === t ? !0 : e == null || t == null || !pv(e) && !pv(t) ? e !== e && t !== t : function(e, t, r, i, a, o) {
					var s = Q(e), c = Q(t), l = s ? p : _h(e), u = c ? p : _h(t);
					l = l == f ? x : l, u = u == f ? x : u;
					var d = l == x, _ = u == x, v = l == u;
					if (v && ov(e)) {
						if (!ov(t)) return !1;
						s = !0, d = !1;
					}
					if (v && !d) return o ||= new cl(), s || ry(e) ? oh(e, t, r, i, a, o) : function(e, t, n, r, i, a, o) {
						switch (n) {
							case ae:
								if (e.byteLength != t.byteLength || e.byteOffset != t.byteOffset) return !1;
								e = e.buffer, t = t.buffer;
							case ie: return !(e.byteLength != t.byteLength || !a(new dr(e), new dr(t)));
							case m:
							case h:
							case b: return _0(+e, +t);
							case g: return e.name == t.name && e.message == t.message;
							case te:
							case C: return e == t + "";
							case y: var s = fs;
							case S:
								var c = r & 1;
								if (s ||= hs, e.size != t.size && !c) return !1;
								var l = o.get(e);
								if (l) return l == t;
								r |= 2, o.set(e, t);
								var u = oh(s(e), s(t), r, i, a, o);
								return o.delete(e), u;
							case ne: if (nl) return nl.call(e) == nl.call(t);
						}
						return !1;
					}(e, t, l, r, i, a, o);
					if (!(r & 1)) {
						var ee = d && O.call(e, "__wrapped__"), re = _ && O.call(t, "__wrapped__");
						if (ee || re) {
							var oe = ee ? e.value() : e, se = re ? t.value() : t;
							return o ||= new cl(), a(oe, se, r, i, o);
						}
					}
					return v ? (o ||= new cl(), function(e, t, r, i, a, o) {
						var s = r & 1, c = ch(e), l = c.length;
						if (l != ch(t).length && !s) return !1;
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
				}(e, t, r, i, sd, a);
			}
			function cd(e, t, r, i) {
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
						var f = new cl();
						if (i) var p = i(u, d, l, e, t, f);
						if (!(p === n ? sd(d, u, 3, i, f) : p)) return !1;
					}
				}
				return !0;
			}
			function ld(e) {
				return !fv(e) || function(e) {
					return !!ir && ir in e;
				}(e) ? !1 : (lv(e) ? cr : an).test(pg(e));
			}
			function I(e) {
				return typeof e == "function" ? e : e == null ? m4 : typeof e == "object" ? Q(e) ? md(e[0], e[1]) : pd(e) : a3(e);
			}
			function ud(e) {
				if (!og(e)) return ia(e);
				var t = [];
				for (var n in pn(e)) O.call(e, n) && n != "constructor" && t.push(n);
				return t;
			}
			function dd(e, t) {
				return e < t;
			}
			function fd(e, t) {
				var n = -1, i = iv(e) ? r(e.length) : [];
				return au(e, function(e, r, a) {
					i[++n] = t(e, r, a);
				}), i;
			}
			function pd(e) {
				var t = mh(e);
				return t.length == 1 && t[0][2] ? cg(t[0][0], t[0][1]) : function(n) {
					return n === e || cd(n, e, t);
				};
			}
			function md(e, t) {
				return rg(e) && sg(t) ? cg(fg(e), t) : function(r) {
					var i = t2(r, e);
					return i === n && i === t ? n2(r, e) : sd(t, i, 3);
				};
			}
			function hd(e, t, r, i, a) {
				e !== t && du(t, function(o, s) {
					if (a ||= new cl(), fv(o)) (function(e, t, r, i, a, o, s) {
						var c = q(e, r), l = q(t, r), u = s.get(l);
						if (u) dl(e, r, u);
						else {
							var d = o ? o(c, l, r + "", e, t, s) : n, f = d === n;
							if (f) {
								var p = Q(l), m = !p && ov(l), h = !p && !m && ry(l);
								d = l, p || m || h ? Q(c) ? d = c : av(c) ? d = em(c) : m ? (f = !1, d = lp(l, !0)) : h ? (f = !1, d = mp(l, !0)) : d = [] : gv(l) || nv(l) ? (d = c, nv(c) ? d = uy(c) : (!fv(c) || lv(c)) && (d = W(l))) : f = !1;
							}
							f && (s.set(l, d), a(d, l, i, o, s), s.delete(l)), dl(e, r, d);
						}
					})(e, t, s, r, hd, i, a);
					else {
						var c = i ? i(q(e, s), o, s + "", e, t, a) : n;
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
					return Q(e) ? function(t) {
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
				for (e === t && (t = em(t)), n && (s = A(e, rs(n))); ++a < o;) for (var c = 0, l = t[a], u = n ? n(l) : l; (c = i(s, u, c, r)) > -1;) s !== e && gr.call(s, c, 1), gr.call(e, c, 1);
				return e;
			}
			function nf(e, t) {
				for (var n = e ? t.length : 0, r = n - 1; n--;) {
					var i = t[n];
					if (n == r || i !== a) {
						var a = i;
						tg(i) ? gr.call(e, i, 1) : gf(e, i);
					}
				}
				return e;
			}
			function rf(e, t) {
				return e + hi(ic() * (t - e + 1));
			}
			function af(e, t) {
				var n = "";
				if (!e || t < 1 || t > c) return n;
				do
					t % 2 && (n += e), (t = hi(t / 2)) && (e += e);
				while (t);
				return n;
			}
			function L(e, t) {
				return ug(G(e, t, m4), e + "");
			}
			function of(e, t, r, i) {
				if (!fv(e)) return e;
				t = op(t, e);
				for (var a = -1, o = t.length, s = o - 1, c = e; c != null && ++a < o;) {
					var l = fg(t[a]), u = r;
					if (l === "__proto__" || l === "constructor" || l === "prototype") return e;
					if (a != s) {
						var d = c[l];
						(u = i ? i(d, l, c) : n) === n && (u = fv(d) ? d : tg(t[a + 1]) ? [] : {});
					}
					fl(c, l, u), c = c[l];
				}
				return e;
			}
			var sf = fc ? function(e, t) {
				return fc.set(e, t), e;
			} : m4, cf = ni ? function(e, t) {
				return ni(e, "toString", {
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
						o !== null && !ny(o) && (n ? o <= t : o < t) ? r = a + 1 : i = a;
					}
					return i;
				}
				return ff(e, t, m4, n);
			}
			function ff(e, t, r, i) {
				var a = 0, o = e == null ? 0 : e.length;
				if (o === 0) return 0;
				t = r(t);
				for (var s = t !== t, c = t === null, l = ny(t), d = t === n; a < o;) {
					var f = hi((a + o) / 2), p = r(e[f]), m = p !== n, h = p === null, g = p === p, _ = ny(p);
					(s ? i || g : d ? g && (i || m) : c ? g && m && (i || !h) : l ? g && m && !h && (i || !_) : !(h || _) && (i ? p <= t : p < t)) ? a = f + 1 : o = f;
				}
				return sa(o, u - 1);
			}
			function pf(e, t) {
				for (var n = -1, r = e.length, i = 0, a = []; ++n < r;) {
					var o = e[n], s = t ? t(o) : o;
					if (!n || !_0(s, c)) {
						var c = s;
						a[i++] = o === 0 ? 0 : o;
					}
				}
				return a;
			}
			function R(e) {
				return typeof e == "number" ? e : ny(e) ? l : +e;
			}
			function mf(e) {
				if (typeof e == "string") return e;
				if (Q(e)) return A(e, mf) + "";
				if (ny(e)) return j ? j.call(e) : "";
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function hf(e, t, n) {
				var r = -1, i = to, a = e.length, o = !0, s = [], c = s;
				if (n) o = !1, i = no;
				else if (a >= 200) {
					var l = t ? null : th(e);
					if (l) return hs(l);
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
				return t = op(t, e), (e = K(e, t)) == null || delete e[fg(s_(t))];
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
				return n instanceof P && (n = n.value()), io(t, function(e, t) {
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
				return av(e) ? e : [];
			}
			function ap(e) {
				return typeof e == "function" ? e : m4;
			}
			function op(e, t) {
				return Q(e) ? e : rg(e, t) ? [e] : Z(dy(e));
			}
			function sp(e, t, r) {
				var i = e.length;
				return r = r === n ? i : r, !t && r >= i ? e : lf(e, t, r);
			}
			var cp = ai || function(e) {
				return k.clearTimeout(e);
			};
			function lp(e, t) {
				if (t) return e.slice();
				var n = e.length, r = fr ? fr(n) : new e.constructor(n);
				return e.copy(r), r;
			}
			function up(e) {
				var t = new e.constructor(e.byteLength);
				return new dr(t).set(new dr(e)), t;
			}
			function dp(e, t) {
				var n = t ? up(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.byteLength);
			}
			function fp(e) {
				var t = new e.constructor(e.source, tn.exec(e));
				return t.lastIndex = e.lastIndex, t;
			}
			function pp(e) {
				return nl ? pn(nl.call(e)) : {};
			}
			function mp(e, t) {
				var n = t ? up(e.buffer) : e.buffer;
				return new e.constructor(n, e.byteOffset, e.length);
			}
			function hp(e, t) {
				if (e !== t) {
					var r = e !== n, i = e === null, a = e === e, o = ny(e), s = t !== n, c = t === null, l = t === t, u = ny(t);
					if (!c && !u && !o && e > t || o && s && l && !c && !u || i && s && l || !r && l || !a) return 1;
					if (!i && !o && !u && e < t || u && r && a && !i && !o || c && r && a || !s && a || !l) return -1;
				}
				return 0;
			}
			function gp(e, t, n, i) {
				for (var a = -1, o = e.length, s = n.length, c = -1, l = t.length, u = oa(o - s, 0), d = r(l + u), f = !i; ++c < l;) d[c] = t[c];
				for (; ++a < s;) (f || a < o) && (d[n[a]] = e[a]);
				for (; u--;) d[c++] = e[a++];
				return d;
			}
			function _p(e, t, n, i) {
				for (var a = -1, o = e.length, s = -1, c = n.length, l = -1, u = t.length, d = oa(o - c, 0), f = r(d + u), p = !i; ++a < d;) f[a] = e[a];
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
					var i = Q(n) ? ha : ml, a = t ? t() : {};
					return i(n, e, V(r, 2), a);
				};
			}
			function rm(e) {
				return L(function(t, r) {
					var i = -1, a = r.length, o = a > 1 ? r[a - 1] : n, s = a > 2 ? r[2] : n;
					for (o = e.length > 3 && typeof o == "function" ? (a--, o) : n, s && ng(r[0], r[1], s) && (o = a < 3 ? n : o, a = 1), t = pn(t); ++i < a;) {
						var c = r[i];
						c && e(t, c, i, o);
					}
					return t;
				});
			}
			function im(e, t) {
				return function(n, r) {
					if (n == null) return n;
					if (!iv(n)) return e(n, r);
					for (var i = n.length, a = t ? i : -1, o = pn(n); (t ? a-- : ++a < i) && r(o[a], a, o) !== !1;);
					return n;
				};
			}
			function am(e) {
				return function(t, n, r) {
					for (var i = -1, a = pn(t), o = r(t), s = o.length; s--;) {
						var c = o[e ? s : ++i];
						if (n(a[c], c, a) === !1) break;
					}
					return t;
				};
			}
			function om(e) {
				return function(t) {
					t = dy(t);
					var r = ds(t) ? ec(t) : n, i = r ? r[0] : t.charAt(0), a = r ? sp(r, 1).join("") : t.slice(1);
					return i[e]() + a;
				};
			}
			function sm(e) {
				return function(t) {
					return io(c4(e4(t).replace(ri, "")), e, "");
				};
			}
			function cm(e) {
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
					return fv(r) ? r : n;
				};
			}
			function lm(e) {
				return function(t, r, i) {
					var a = pn(t);
					if (!iv(t)) {
						var o = V(r, 3);
						t = o2(t), r = function(e) {
							return o(a[e], e, a);
						};
					}
					var s = e(t, r, i);
					return s > -1 ? a[o ? t[s] : s] : n;
				};
			}
			function um(e) {
				return sh(function(t) {
					var r = t.length, a = r, o = N.prototype.thru;
					for (e && t.reverse(); a--;) {
						var s = t[a];
						if (typeof s != "function") throw new gn(i);
						if (o && !c && dh(s) == "wrapper") var c = new N([], !0);
					}
					for (a = c ? a : r; ++a < r;) {
						s = t[a];
						var l = dh(s), u = l == "wrapper" ? uh(s) : n;
						c = u && ig(u[0]) && u[1] == 424 && !u[4].length && u[9] == 1 ? c[dh(u[0])].apply(c, u[3]) : s.length == 1 && ig(s) ? c[l]() : c.thru(s);
					}
					return function() {
						var e = arguments, n = e[0];
						if (c && e.length == 1 && Q(n)) return c.plant(n).value();
						for (var i = 0, a = r ? t[i].apply(this, e) : n; ++i < r;) a = t[i].call(this, a);
						return a;
					};
				});
			}
			function dm(e, t, i, a, o, s, c, l, u, d) {
				var f = t & 128, p = t & 1, m = t & 2, h = t & 24, g = t & 512, _ = m ? n : cm(e);
				function v() {
					for (var y = arguments.length, b = r(y), x = y; x--;) b[x] = arguments[x];
					if (h) var ee = fh(v), te = function(e, t) {
						for (var n = e.length, r = 0; n--;) e[n] === t && ++r;
						return r;
					}(b, ee);
					if (a && (b = gp(b, a, o, h)), s && (b = _p(b, s, c, h)), y -= te, h && y < d) {
						var S = ms(b, ee);
						return _m(e, t, dm, v.placeholder, i, b, S, l, u, d - y);
					}
					var C = p ? i : this, ne = m ? C[e] : e;
					return y = b.length, l ? b = function(e, t) {
						for (var r = e.length, i = sa(t.length, r), a = em(e); i--;) {
							var o = t[i];
							e[i] = tg(o, r) ? a[o] : n;
						}
						return e;
					}(b, l) : g && y > 1 && b.reverse(), f && u < y && (b.length = u), this && this !== k && this instanceof v && (ne = _ || cm(ne)), ne.apply(C, b);
				}
				return v;
			}
			function z(e, t) {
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
						typeof r == "string" || typeof i == "string" ? (r = mf(r), i = mf(i)) : (r = R(r), i = R(i)), a = e(r, i);
					}
					return a;
				};
			}
			function pm(e) {
				return sh(function(t) {
					return t = A(t, rs(V())), L(function(n) {
						var r = this;
						return e(t, function(e) {
							return ma(e, r, n);
						});
					});
				});
			}
			function mm(e, t) {
				t = t === n ? " " : mf(t);
				var r = t.length;
				if (r < 2) return r ? af(t, e) : t;
				var i = af(t, mi(e / _s(t)));
				return ds(t) ? sp(ec(i), 0, e).join("") : i.slice(0, e);
			}
			function hm(e) {
				return function(t, i, a) {
					return a && typeof a != "number" && ng(t, i, a) && (i = a = n), t = sy(t), i === n ? (i = t, t = 0) : i = sy(i), a = a === n ? t < i ? 1 : -1 : sy(a), function(e, t, n, i) {
						for (var a = -1, o = oa(mi((t - e) / (n || 1)), 0), s = r(o); o--;) s[i ? o : ++a] = e, e += n;
						return s;
					}(t, i, a, e);
				};
			}
			function gm(e) {
				return function(t, n) {
					return (typeof t != "string" || typeof n != "string") && (t = ly(t), n = ly(n)), e(t, n);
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
				return ig(e) && J(_, g), _.placeholder = i, Y(_, e, t);
			}
			function eh(e) {
				var t = fn[e];
				return function(e, n) {
					if (e = ly(e), (n = n == null ? 0 : sa($(n), 292)) && na(e)) {
						var r = (dy(e) + "e").split("e");
						return +((r = (dy(t(r[0] + "e" + (+r[1] + n))) + "e").split("e"))[0] + "e" + (+r[1] - n));
					}
					return t(e);
				};
			}
			var th = lc && 1 / hs(new lc([, -0]))[1] == s ? function(e) {
				return new lc(e);
			} : t3;
			function nh(e) {
				return function(t) {
					var n = _h(t);
					return n == y ? fs(t) : n == S ? gs(t) : function(e, t) {
						return A(t, function(t) {
							return [t, e[t]];
						});
					}(t, e(t));
				};
			}
			function rh(e, t, a, s, c, l, u, d) {
				var f = t & 2;
				if (!f && typeof e != "function") throw new gn(i);
				var p = s ? s.length : 0;
				if (p || (t &= -97, s = c = n), u = u === n ? u : oa($(u), 0), d = d === n ? d : $(d), p -= c ? c.length : 0, t & 64) {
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
					return (c = t[5]) && (l = e[5], e[5] = l ? _p(l, c, t[6]) : c, e[6] = l ? ms(e[5], o) : t[6]), (c = t[7]) && (e[7] = c), r & 128 && (e[8] = e[8] == null ? t[8] : sa(e[8], t[8])), e[9] ??= t[9], e[0] = t[0], e[1] = i, e;
				}(_, g), e = _[0], t = _[1], a = _[2], s = _[3], c = _[4], !(d = _[9] = _[9] === n ? f ? 0 : e.length : oa(_[9] - p, 0)) && t & 24 && (t &= -25);
				var v = !t || t == 1 ? function(e, t, n) {
					var r = t & 1, i = cm(e);
					function a() {
						return (this && this !== k && this instanceof a ? i : e).apply(r ? n : this, arguments);
					}
					return a;
				}(e, t, a) : t == 8 || t == 16 ? function(e, t, i) {
					var a = cm(e);
					function o() {
						for (var s = arguments.length, c = r(s), l = s, u = fh(o); l--;) c[l] = arguments[l];
						var d = s < 3 && c[0] !== u && c[s - 1] !== u ? [] : ms(c, u);
						return (s -= d.length) < i ? _m(e, t, dm, o.placeholder, n, c, d, n, n, i - s) : ma(this && this !== k && this instanceof o ? a : e, this, c);
					}
					return o;
				}(e, t, d) : (t == 32 || t == 33) && !c.length ? function(e, t, n, i) {
					var a = t & 1, o = cm(e);
					function s() {
						for (var t = -1, c = arguments.length, l = -1, u = i.length, d = r(u + c), f = this && this !== k && this instanceof s ? o : e; ++l < u;) d[l] = i[l];
						for (; c--;) d[l++] = arguments[++t];
						return ma(f, a ? n : this, d);
					}
					return s;
				}(e, t, a, s) : dm.apply(n, _);
				return Y((g ? sf : J)(v, _), e, t);
			}
			function B(e, t, r, i) {
				return e === n || _0(e, D[r]) && !O.call(i, r) ? t : e;
			}
			function ih(e, t, r, i, a, o) {
				return fv(e) && fv(t) && (o.set(t, e), hd(e, t, n, ih, o), o.delete(t)), e;
			}
			function ah(e) {
				return gv(e) ? n : e;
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
				return ug(G(e, n, n_), e + "");
			}
			function ch(e) {
				return _u(e, o2, gh);
			}
			function lh(e) {
				return _u(e, s2, H);
			}
			var uh = fc ? function(e) {
				return fc.get(e);
			} : t3;
			function dh(e) {
				for (var t = e.name + "", n = pc[t], r = O.call(pc, t) ? n.length : 0; r--;) {
					var i = n[r], a = i.func;
					if (a == null || a == e) return i.name;
				}
				return t;
			}
			function fh(e) {
				return (O.call(M, "placeholder") ? M : e).placeholder;
			}
			function V() {
				var e = M.iteratee || h4;
				return e = e === h4 ? I : e, arguments.length ? e(arguments[0], arguments[1]) : e;
			}
			function ph(e, t) {
				var n = e.__data__;
				return function(e) {
					var t = typeof e;
					return t == "string" || t == "number" || t == "symbol" || t == "boolean" ? e !== "__proto__" : e === null;
				}(t) ? n[typeof t == "string" ? "string" : "hash"] : n.map;
			}
			function mh(e) {
				for (var t = o2(e), n = t.length; n--;) {
					var r = t[n], i = e[r];
					t[n] = [
						r,
						i,
						sg(i)
					];
				}
				return t;
			}
			function hh(e, t) {
				var r = e == null ? n : e[t];
				return ld(r) ? r : n;
			}
			var gh = gi ? function(e) {
				return e == null ? [] : (e = pn(e), eo(gi(e), function(t) {
					return hr.call(e, t);
				}));
			} : c3, H = gi ? function(e) {
				for (var t = []; e;) ro(t, gh(e)), e = pr(e);
				return t;
			} : c3, _h = ed;
			(oc && _h(new oc(/* @__PURE__ */ new ArrayBuffer(1))) != ae || sc && _h(new sc()) != y || cc && _h(cc.resolve()) != ee || lc && _h(new lc()) != S || uc && _h(new uc()) != re) && (_h = function(e) {
				var t = ed(e), r = t == x ? e.constructor : n, i = r ? pg(r) : "";
				if (i) switch (i) {
					case mc: return ae;
					case hc: return y;
					case gc: return ee;
					case _c: return S;
					case el: return re;
				}
				return t;
			});
			function U(e, t, n) {
				t = op(t, e);
				for (var r = -1, i = t.length, a = !1; ++r < i;) {
					var o = fg(t[r]);
					if (!(a = e != null && n(e, o))) break;
					e = e[o];
				}
				return a || ++r != i ? a : !!(i = e == null ? 0 : e.length) && dv(i) && tg(o, i) && (Q(e) || nv(e));
			}
			function W(e) {
				return typeof e.constructor == "function" && !og(e) ? rl(pr(e)) : {};
			}
			function eg(e) {
				return Q(e) || nv(e) || !!(_r && e && e[_r]);
			}
			function tg(e, t) {
				var n = typeof e;
				return !!(t ??= c) && (n == "number" || n != "symbol" && sn.test(e)) && e > -1 && e % 1 == 0 && e < t;
			}
			function ng(e, t, n) {
				if (!fv(n)) return !1;
				var r = typeof t;
				return (r == "number" ? iv(n) && tg(t, n.length) : r == "string" && t in n) ? _0(n[t], e) : !1;
			}
			function rg(e, t) {
				if (Q(e)) return !1;
				var n = typeof e;
				return n == "number" || n == "symbol" || n == "boolean" || e == null || ny(e) ? !0 : ot.test(e) || !at.test(e) || t != null && e in pn(t);
			}
			function ig(e) {
				var t = dh(e), n = M[t];
				if (typeof n != "function" || !(t in P.prototype)) return !1;
				if (e === n) return !0;
				var r = uh(n);
				return !!r && e === r[0];
			}
			var ag = tr ? lv : l3;
			function og(e) {
				var t = e && e.constructor;
				return e === (typeof t == "function" && t.prototype || D);
			}
			function sg(e) {
				return e === e && !fv(e);
			}
			function cg(e, t) {
				return function(r) {
					return r != null && r[e] === t && (t !== n || e in pn(r));
				};
			}
			function G(e, t, i) {
				return t = oa(t === n ? e.length - 1 : t, 0), function() {
					for (var n = arguments, a = -1, o = oa(n.length - t, 0), s = r(o); ++a < o;) s[a] = n[t + a];
					a = -1;
					for (var c = r(t + 1); ++a < t;) c[a] = n[a];
					return c[t] = i(s), ma(e, this, c);
				};
			}
			function K(e, t) {
				return t.length < 2 ? e : gu(e, lf(t, 0, -1));
			}
			function q(e, t) {
				if ((t !== "constructor" || typeof e[t] != "function") && t != "__proto__") return e[t];
			}
			var J = X(sf), lg = pi || function(e, t) {
				return k.setTimeout(e, t);
			}, ug = X(cf);
			function Y(e, t, n) {
				var r = t + "";
				return ug(e, function(e, t) {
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
			function X(e) {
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
			var Z = function(e) {
				var t = d0(e, function(e) {
					return n.size === 500 && n.clear(), e;
				}), n = t.cache;
				return t;
			}(function(e) {
				var t = [];
				return e.charCodeAt(0) === 46 && t.push(""), e.replace(st, function(e, n, r, i) {
					t.push(r ? i.replace(_t, "$1") : n || e);
				}), t;
			});
			function fg(e) {
				if (typeof e == "string" || ny(e)) return e;
				var t = e + "";
				return t == "0" && 1 / e == -s ? "-0" : t;
			}
			function pg(e) {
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
			function mg(e) {
				if (e instanceof P) return e.clone();
				var t = new N(e.__wrapped__, e.__chain__);
				return t.__actions__ = em(e.__actions__), t.__index__ = e.__index__, t.__values__ = e.__values__, t;
			}
			var hg = L(function(e, t) {
				return av(e) ? iu(e, uu(t, 1, av, !0)) : [];
			}), gg = L(function(e, t) {
				var r = s_(t);
				return av(r) && (r = n), av(e) ? iu(e, uu(t, 1, av, !0), V(r, 2)) : [];
			}), _g = L(function(e, t) {
				var r = s_(t);
				return av(r) && (r = n), av(e) ? iu(e, uu(t, 1, av, !0), n, r) : [];
			});
			function e_(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : $(n);
				return i < 0 && (i = oa(r + i, 0)), lo(e, V(t, 3), i);
			}
			function t_(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i - 1;
				return r !== n && (a = $(r), a = r < 0 ? oa(i + a, 0) : sa(a, i - 1)), lo(e, V(t, 3), a, !0);
			}
			function n_(e) {
				return e != null && e.length ? uu(e, 1) : [];
			}
			function r_(e) {
				return e && e.length ? e[0] : n;
			}
			var i_ = L(function(e) {
				var t = A(e, ip);
				return t.length && t[0] === e[0] ? id(t) : [];
			}), a_ = L(function(e) {
				var t = s_(e), r = A(e, ip);
				return t === s_(r) ? t = n : r.pop(), r.length && r[0] === e[0] ? id(r, V(t, 2)) : [];
			}), o_ = L(function(e) {
				var t = s_(e), r = A(e, ip);
				return (t = typeof t == "function" ? t : n) && r.pop(), r.length && r[0] === e[0] ? id(r, n, t) : [];
			});
			function s_(e) {
				var t = e == null ? 0 : e.length;
				return t ? e[t - 1] : n;
			}
			var c_ = L(l_);
			function l_(e, t) {
				return e && e.length && t && t.length ? tf(e, t) : e;
			}
			var u_ = sh(function(e, t) {
				var n = e == null ? 0 : e.length, r = _l(e, t);
				return nf(e, A(t, function(e) {
					return tg(e, n) ? +e : e;
				}).sort(hp)), r;
			});
			function d_(e) {
				return e == null ? e : ac.call(e);
			}
			var f_ = L(function(e) {
				return hf(uu(e, 1, av, !0));
			}), p_ = L(function(e) {
				var t = s_(e);
				return av(t) && (t = n), hf(uu(e, 1, av, !0), V(t, 2));
			}), m_ = L(function(e) {
				var t = s_(e);
				return t = typeof t == "function" ? t : n, hf(uu(e, 1, av, !0), n, t);
			});
			function h_(e) {
				if (!(e && e.length)) return [];
				var t = 0;
				return e = eo(e, function(e) {
					if (av(e)) return t = oa(e.length, t), !0;
				}), ts(t, function(t) {
					return A(e, ho(t));
				});
			}
			function g_(e, t) {
				if (!(e && e.length)) return [];
				var r = h_(e);
				return t == null ? r : A(r, function(e) {
					return ma(t, n, e);
				});
			}
			var __ = L(function(e, t) {
				return av(e) ? iu(e, t) : [];
			}), e1 = L(function(e) {
				return np(eo(e, av));
			}), t1 = L(function(e) {
				var t = s_(e);
				return av(t) && (t = n), np(eo(e, av), V(t, 2));
			}), n1 = L(function(e) {
				var t = s_(e);
				return t = typeof t == "function" ? t : n, np(eo(e, av), n, t);
			}), r1 = L(h_), i1 = L(function(e) {
				var t = e.length, r = t > 1 ? e[t - 1] : n;
				return r = typeof r == "function" ? (e.pop(), r) : n, g_(e, r);
			});
			function a1(e) {
				var t = M(e);
				return t.__chain__ = !0, t;
			}
			function o1(e, t) {
				return t(e);
			}
			var s1 = sh(function(e) {
				var t = e.length, r = t ? e[0] : 0, i = this.__wrapped__, a = function(t) {
					return _l(t, e);
				};
				return t > 1 || this.__actions__.length || !(i instanceof P) || !tg(r) ? this.thru(a) : ((i = i.slice(r, +r + +!!t)).__actions__.push({
					func: o1,
					args: [a],
					thisArg: n
				}), new N(i, this.__chain__).thru(function(e) {
					return t && !e.length && e.push(n), e;
				}));
			}), c1 = nm(function(e, t, n) {
				O.call(e, n) ? ++e[n] : gl(e, n, 1);
			}), l1 = lm(e_), u1 = lm(t_);
			function d1(e, t) {
				return (Q(e) ? ga : au)(e, V(t, 3));
			}
			function f1(e, t) {
				return (Q(e) ? function(e, t) {
					for (var n = e == null ? 0 : e.length; n-- && t(e[n], n, e) !== !1;);
					return e;
				} : ou)(e, V(t, 3));
			}
			var p1 = nm(function(e, t, n) {
				O.call(e, n) ? e[n].push(t) : gl(e, n, [t]);
			}), m1 = L(function(e, t, n) {
				var i = -1, a = typeof t == "function", o = iv(e) ? r(e.length) : [];
				return au(e, function(e) {
					o[++i] = a ? ma(t, e, n) : ad(e, t, n);
				}), o;
			}), h1 = nm(function(e, t, n) {
				gl(e, n, t);
			});
			function g1(e, t) {
				return (Q(e) ? A : fd)(e, V(t, 3));
			}
			var _1 = nm(function(e, t, n) {
				e[+!n].push(t);
			}, function() {
				return [[], []];
			}), e0 = L(function(e, t) {
				if (e == null) return [];
				var n = t.length;
				return n > 1 && ng(e, t[0], t[1]) ? t = [] : n > 2 && ng(t[0], t[1], t[2]) && (t = [t[0]]), _d(e, uu(t, 1), []);
			}), t0 = si || function() {
				return k.Date.now();
			};
			function n0(e, t, r) {
				return t = r ? n : t, t = e && t == null ? e.length : t, rh(e, 128, n, n, n, n, t);
			}
			function r0(e, t) {
				var r;
				if (typeof t != "function") throw new gn(i);
				return e = $(e), function() {
					return --e > 0 && (r = t.apply(this, arguments)), e <= 1 && (t = n), r;
				};
			}
			var i0 = L(function(e, t, n) {
				var r = 1;
				if (n.length) {
					var i = ms(n, fh(i0));
					r |= 32;
				}
				return rh(e, r, t, n, i);
			}), a0 = L(function(e, t, n) {
				var r = 3;
				if (n.length) {
					var i = ms(n, fh(a0));
					r |= 32;
				}
				return rh(t, r, e, n, i);
			});
			function o0(e, t, r) {
				t = r ? n : t;
				var i = rh(e, 8, n, n, n, n, n, t);
				return i.placeholder = o0.placeholder, i;
			}
			function s0(e, t, r) {
				t = r ? n : t;
				var i = rh(e, 16, n, n, n, n, n, t);
				return i.placeholder = s0.placeholder, i;
			}
			function c0(e, t, r) {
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
					var e = t0();
					if (g(e)) return v(e);
					l = lg(_, function(e) {
						var n = e - u, r = e - d, i = t - n;
						return p ? sa(i, s - r) : i;
					}(e));
				}
				function v(e) {
					return l = n, m && a ? h(e) : (a = o = n, c);
				}
				function y() {
					var e = t0(), r = g(e);
					if (a = arguments, o = this, u = e, r) {
						if (l === n) return function(e) {
							return d = e, l = lg(_, t), f ? h(e) : c;
						}(u);
						if (p) return cp(l), l = lg(_, t), h(u);
					}
					return l === n && (l = lg(_, t)), c;
				}
				return t = ly(t) || 0, fv(r) && (f = !!r.leading, p = "maxWait" in r, s = p ? oa(ly(r.maxWait) || 0, t) : s, m = "trailing" in r ? !!r.trailing : m), y.cancel = function() {
					l !== n && cp(l), d = 0, a = u = o = l = n;
				}, y.flush = function() {
					return l === n ? c : v(t0());
				}, y;
			}
			var l0 = L(function(e, t) {
				return ru(e, 1, t);
			}), u0 = L(function(e, t, n) {
				return ru(e, ly(t) || 0, n);
			});
			function d0(e, t) {
				if (typeof e != "function" || t != null && typeof t != "function") throw new gn(i);
				var n = function() {
					var r = arguments, i = t ? t.apply(this, r) : r[0], a = n.cache;
					if (a.has(i)) return a.get(i);
					var o = e.apply(this, r);
					return n.cache = a.set(i, o) || a, o;
				};
				return n.cache = new (d0.Cache || F)(), n;
			}
			d0.Cache = F;
			function f0(e) {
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
			var p0 = L(function(e, t) {
				t = t.length == 1 && Q(t[0]) ? A(t[0], rs(V())) : A(uu(t, 1), rs(V()));
				var n = t.length;
				return L(function(r) {
					for (var i = -1, a = sa(r.length, n); ++i < a;) r[i] = t[i].call(this, r[i]);
					return ma(e, this, r);
				});
			}), m0 = L(function(e, t) {
				return rh(e, 32, n, t, ms(t, fh(m0)));
			}), h0 = L(function(e, t) {
				return rh(e, 64, n, t, ms(t, fh(h0)));
			}), g0 = sh(function(e, t) {
				return rh(e, 256, n, n, n, t);
			});
			function _0(e, t) {
				return e === t || e !== e && t !== t;
			}
			var ev = gm(td), tv = gm(function(e, t) {
				return e >= t;
			}), nv = od(function() {
				return arguments;
			}()) ? od : function(e) {
				return pv(e) && O.call(e, "callee") && !hr.call(e, "callee");
			}, Q = r.isArray, rv = ca ? rs(ca) : function(e) {
				return pv(e) && ed(e) == ie;
			};
			function iv(e) {
				return e != null && dv(e.length) && !lv(e);
			}
			function av(e) {
				return pv(e) && iv(e);
			}
			var ov = ta || l3, sv = la ? rs(la) : function(e) {
				return pv(e) && ed(e) == h;
			};
			function cv(e) {
				if (!pv(e)) return !1;
				var t = ed(e);
				return t == g || t == "[object DOMException]" || typeof e.message == "string" && typeof e.name == "string" && !gv(e);
			}
			function lv(e) {
				if (!fv(e)) return !1;
				var t = ed(e);
				return t == _ || t == v || t == "[object AsyncFunction]" || t == "[object Proxy]";
			}
			function uv(e) {
				return typeof e == "number" && e == $(e);
			}
			function dv(e) {
				return typeof e == "number" && e > -1 && e % 1 == 0 && e <= c;
			}
			function fv(e) {
				var t = typeof e;
				return e != null && (t == "object" || t == "function");
			}
			function pv(e) {
				return typeof e == "object" && !!e;
			}
			var mv = ua ? rs(ua) : function(e) {
				return pv(e) && _h(e) == y;
			};
			function hv(e) {
				return typeof e == "number" || pv(e) && ed(e) == b;
			}
			function gv(e) {
				if (!pv(e) || ed(e) != x) return !1;
				var t = pr(e);
				if (t === null) return !0;
				var n = O.call(t, "constructor") && t.constructor;
				return typeof n == "function" && n instanceof n && nr.call(n) == or;
			}
			var _v = da ? rs(da) : function(e) {
				return pv(e) && ed(e) == te;
			}, ey = fa ? rs(fa) : function(e) {
				return pv(e) && _h(e) == S;
			};
			function ty(e) {
				return typeof e == "string" || !Q(e) && pv(e) && ed(e) == C;
			}
			function ny(e) {
				return typeof e == "symbol" || pv(e) && ed(e) == ne;
			}
			var ry = pa ? rs(pa) : function(e) {
				return pv(e) && dv(e.length) && !!di[ed(e)];
			}, iy = gm(dd), ay = gm(function(e, t) {
				return e <= t;
			});
			function oy(e) {
				if (!e) return [];
				if (iv(e)) return ty(e) ? ec(e) : em(e);
				if (ei && e[ei]) return function(e) {
					for (var t, n = []; !(t = e.next()).done;) n.push(t.value);
					return n;
				}(e[ei]());
				var t = _h(e);
				return (t == y ? fs : t == S ? hs : h2)(e);
			}
			function sy(e) {
				return e ? (e = ly(e)) === s || e === -s ? (e < 0 ? -1 : 1) * 17976931348623157e292 : e === e ? e : 0 : e === 0 ? e : 0;
			}
			function $(e) {
				var t = sy(e), n = t % 1;
				return t === t ? n ? t - n : t : 0;
			}
			function cy(e) {
				return e ? eu($(e), 0, u) : 0;
			}
			function ly(e) {
				if (typeof e == "number") return e;
				if (ny(e)) return l;
				if (fv(e)) {
					var t = typeof e.valueOf == "function" ? e.valueOf() : e;
					e = fv(t) ? t + "" : t;
				}
				if (typeof e != "string") return e === 0 ? e : +e;
				e = ns(e);
				var n = rn.test(e);
				return n || on.test(e) ? ea(e.slice(2), n ? 2 : 8) : nn.test(e) ? l : +e;
			}
			function uy(e) {
				return tm(e, s2(e));
			}
			function dy(e) {
				return e == null ? "" : mf(e);
			}
			var fy = rm(function(e, t) {
				if (og(t) || iv(t)) tm(t, o2(t), e);
				else for (var n in t) O.call(t, n) && fl(e, n, t[n]);
			}), py = rm(function(e, t) {
				tm(t, s2(t), e);
			}), my = rm(function(e, t, n, r) {
				tm(t, s2(t), e, r);
			}), hy = rm(function(e, t, n, r) {
				tm(t, o2(t), e, r);
			}), gy = sh(_l), _y = L(function(e, t) {
				e = pn(e);
				var r = -1, i = t.length, a = i > 2 ? t[2] : n;
				for (a && ng(t[0], t[1], a) && (i = 1); ++r < i;) for (var o = t[r], s = s2(o), c = -1, l = s.length; ++c < l;) {
					var u = s[c], d = e[u];
					(d === n || _0(d, D[u]) && !O.call(e, u)) && (e[u] = o[u]);
				}
				return e;
			}), e2 = L(function(e) {
				return e.push(n, ih), ma(l2, n, e);
			});
			function t2(e, t, r) {
				var i = e == null ? n : gu(e, t);
				return i === n ? r : i;
			}
			function n2(e, t) {
				return e != null && U(e, t, rd);
			}
			var r2 = z(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = ar.call(t)), e[t] = n;
			}, d4(m4)), i2 = z(function(e, t, n) {
				t != null && typeof t.toString != "function" && (t = ar.call(t)), O.call(e, t) ? e[t].push(n) : e[t] = [n];
			}, V), a2 = L(ad);
			function o2(e) {
				return iv(e) ? ll(e) : ud(e);
			}
			function s2(e) {
				return iv(e) ? ll(e, !0) : function(e) {
					if (!fv(e)) return function(e) {
						var t = [];
						if (e != null) for (var n in pn(e)) t.push(n);
						return t;
					}(e);
					var t = og(e), n = [];
					for (var r in e) (r != "constructor" || !t && O.call(e, r)) && n.push(r);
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
			var p2 = nh(o2), m2 = nh(s2);
			function h2(e) {
				return e == null ? [] : is(e, o2(e));
			}
			var g2 = sm(function(e, t, n) {
				return t = t.toLowerCase(), e + (n ? _2(t) : t);
			});
			function _2(e) {
				return s4(dy(e).toLowerCase());
			}
			function e4(e) {
				return (e = dy(e)) && e.replace(cn, cs).replace(ii, "");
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
				return e = dy(e), (t = r ? n : t) === n ? function(e) {
					return ci.test(e);
				}(e) ? e.match(oi) || [] : e.match(ht) || [] : e.match(t) || [];
			}
			var l4 = L(function(e, t) {
				try {
					return ma(e, n, t);
				} catch (e) {
					return cv(e) ? e : new E(e);
				}
			}), u4 = sh(function(e, t) {
				return ga(t, function(t) {
					t = fg(t), gl(e, t, i0(e[t], e));
				}), e;
			});
			function d4(e) {
				return function() {
					return e;
				};
			}
			var f4 = um(), p4 = um(!0);
			function m4(e) {
				return e;
			}
			function h4(e) {
				return I(typeof e == "function" ? e : tu(e, 1));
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
				n == null && (!fv(t) || !i.length && r.length) && (n = t, t = e, e = this, i = hu(t, o2(t)));
				var a = !(fv(n) && "chain" in n) || !!n.chain, o = lv(e);
				return ga(i, function(n) {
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
			var n3 = pm(A), r3 = pm(_a), i3 = pm(oo);
			function a3(e) {
				return rg(e) ? ho(fg(e)) : function(e) {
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
			}, 0), d3 = eh("ceil"), f3 = fm(function(e, t) {
				return e / t;
			}, 1), p3 = eh("floor"), m3 = fm(function(e, t) {
				return e * t;
			}, 1), h3 = eh("round"), g3 = fm(function(e, t) {
				return e - t;
			}, 0);
			return M.after = function(e, t) {
				if (typeof t != "function") throw new gn(i);
				return e = $(e), function() {
					if (--e < 1) return t.apply(this, arguments);
				};
			}, M.ary = n0, M.assign = fy, M.assignIn = py, M.assignInWith = my, M.assignWith = hy, M.at = gy, M.before = r0, M.bind = i0, M.bindAll = u4, M.bindKey = a0, M.castArray = function() {
				if (!arguments.length) return [];
				var e = arguments[0];
				return Q(e) ? e : [e];
			}, M.chain = a1, M.chunk = function(e, t, i) {
				t = (i ? ng(e, t, i) : t === n) ? 1 : oa($(t), 0);
				var a = e == null ? 0 : e.length;
				if (!a || t < 1) return [];
				for (var o = 0, s = 0, c = r(mi(a / t)); o < a;) c[s++] = lf(e, o, o += t);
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
				return ro(Q(n) ? em(n) : [n], uu(t, 1));
			}, M.cond = function(e) {
				var t = e == null ? 0 : e.length, n = V();
				return e = t ? A(e, function(e) {
					if (typeof e[1] != "function") throw new gn(i);
					return [n(e[0]), e[1]];
				}) : [], L(function(n) {
					for (var r = -1; ++r < t;) {
						var i = e[r];
						if (ma(i[0], this, n)) return ma(i[1], this, n);
					}
				});
			}, M.conforms = function(e) {
				return function(e) {
					var t = o2(e);
					return function(n) {
						return nu(n, e, t);
					};
				}(tu(e, 1));
			}, M.constant = d4, M.countBy = c1, M.create = function(e, t) {
				var n = rl(e);
				return t == null ? n : hl(n, t);
			}, M.curry = o0, M.curryRight = s0, M.debounce = c0, M.defaults = _y, M.defaultsDeep = e2, M.defer = l0, M.delay = u0, M.difference = hg, M.differenceBy = gg, M.differenceWith = _g, M.drop = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : $(t), lf(e, t < 0 ? 0 : t, i)) : [];
			}, M.dropRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : $(t), t = i - t, lf(e, 0, t < 0 ? 0 : t)) : [];
			}, M.dropRightWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3), !0, !0) : [];
			}, M.dropWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3), !0) : [];
			}, M.fill = function(e, t, r, i) {
				var a = e == null ? 0 : e.length;
				return a ? (r && typeof r != "number" && ng(e, t, r) && (r = 0, i = a), function(e, t, r, i) {
					var a = e.length;
					for ((r = $(r)) < 0 && (r = -r > a ? 0 : a + r), (i = i === n || i > a ? a : $(i)) < 0 && (i += a), i = r > i ? 0 : cy(i); r < i;) e[r++] = t;
					return e;
				}(e, t, r, i)) : [];
			}, M.filter = function(e, t) {
				return (Q(e) ? eo : lu)(e, V(t, 3));
			}, M.flatMap = function(e, t) {
				return uu(g1(e, t), 1);
			}, M.flatMapDeep = function(e, t) {
				return uu(g1(e, t), s);
			}, M.flatMapDepth = function(e, t, r) {
				return r = r === n ? 1 : $(r), uu(g1(e, t), r);
			}, M.flatten = n_, M.flattenDeep = function(e) {
				return e != null && e.length ? uu(e, s) : [];
			}, M.flattenDepth = function(e, t) {
				return e != null && e.length ? (t = t === n ? 1 : $(t), uu(e, t)) : [];
			}, M.flip = function(e) {
				return rh(e, 512);
			}, M.flow = f4, M.flowRight = p4, M.fromPairs = function(e) {
				for (var t = -1, n = e == null ? 0 : e.length, r = {}; ++t < n;) {
					var i = e[t];
					r[i[0]] = i[1];
				}
				return r;
			}, M.functions = function(e) {
				return e == null ? [] : hu(e, o2(e));
			}, M.functionsIn = function(e) {
				return e == null ? [] : hu(e, s2(e));
			}, M.groupBy = p1, M.initial = function(e) {
				return e != null && e.length ? lf(e, 0, -1) : [];
			}, M.intersection = i_, M.intersectionBy = a_, M.intersectionWith = o_, M.invert = r2, M.invertBy = i2, M.invokeMap = m1, M.iteratee = h4, M.keyBy = h1, M.keys = o2, M.keysIn = s2, M.map = g1, M.mapKeys = function(e, t) {
				var n = {};
				return t = V(t, 3), pu(e, function(e, r, i) {
					gl(n, t(e, r, i), e);
				}), n;
			}, M.mapValues = function(e, t) {
				var n = {};
				return t = V(t, 3), pu(e, function(e, r, i) {
					gl(n, r, t(e, r, i));
				}), n;
			}, M.matches = function(e) {
				return pd(tu(e, 1));
			}, M.matchesProperty = function(e, t) {
				return md(e, tu(t, 1));
			}, M.memoize = d0, M.merge = c2, M.mergeWith = l2, M.method = g4, M.methodOf = _4, M.mixin = e3, M.negate = f0, M.nthArg = function(e) {
				return e = $(e), L(function(t) {
					return gd(t, e);
				});
			}, M.omit = u2, M.omitBy = function(e, t) {
				return f2(e, f0(V(t)));
			}, M.once = function(e) {
				return r0(2, e);
			}, M.orderBy = function(e, t, r, i) {
				return e == null ? [] : (Q(t) || (t = t == null ? [] : [t]), r = i ? n : r, Q(r) || (r = r == null ? [] : [r]), _d(e, t, r));
			}, M.over = n3, M.overArgs = p0, M.overEvery = r3, M.overSome = i3, M.partial = m0, M.partialRight = h0, M.partition = _1, M.pick = d2, M.pickBy = f2, M.property = a3, M.propertyOf = function(e) {
				return function(t) {
					return e == null ? n : gu(e, t);
				};
			}, M.pull = c_, M.pullAll = l_, M.pullAllBy = function(e, t, n) {
				return e && e.length && t && t.length ? tf(e, t, V(n, 2)) : e;
			}, M.pullAllWith = function(e, t, r) {
				return e && e.length && t && t.length ? tf(e, t, n, r) : e;
			}, M.pullAt = u_, M.range = o3, M.rangeRight = s3, M.rearg = g0, M.reject = function(e, t) {
				return (Q(e) ? eo : lu)(e, f0(V(t, 3)));
			}, M.remove = function(e, t) {
				var n = [];
				if (!(e && e.length)) return n;
				var r = -1, i = [], a = e.length;
				for (t = V(t, 3); ++r < a;) {
					var o = e[r];
					t(o, r, e) && (n.push(o), i.push(r));
				}
				return nf(e, i), n;
			}, M.rest = function(e, t) {
				if (typeof e != "function") throw new gn(i);
				return t = t === n ? t : $(t), L(e, t);
			}, M.reverse = d_, M.sampleSize = function(e, t, r) {
				return t = (r ? ng(e, t, r) : t === n) ? 1 : $(t), (Q(e) ? function(e, t) {
					return dg(em(e), eu(t, 0, e.length));
				} : function(e, t) {
					var n = h2(e);
					return dg(n, eu(t, 0, n.length));
				})(e, t);
			}, M.set = function(e, t, n) {
				return e == null ? e : of(e, t, n);
			}, M.setWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : of(e, t, r, i);
			}, M.shuffle = function(e) {
				return (Q(e) ? function(e) {
					return dg(em(e));
				} : function(e) {
					return dg(h2(e));
				})(e);
			}, M.slice = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (r && typeof r != "number" && ng(e, t, r) ? (t = 0, r = i) : (t = t == null ? 0 : $(t), r = r === n ? i : $(r)), lf(e, t, r)) : [];
			}, M.sortBy = e0, M.sortedUniq = function(e) {
				return e && e.length ? pf(e) : [];
			}, M.sortedUniqBy = function(e, t) {
				return e && e.length ? pf(e, V(t, 2)) : [];
			}, M.split = function(e, t, r) {
				return r && typeof r != "number" && ng(e, t, r) && (t = r = n), (r = r === n ? u : r >>> 0) ? (e = dy(e)) && (typeof t == "string" || t != null && !_v(t)) && !(t = mf(t)) && ds(e) ? sp(ec(e), 0, r) : e.split(t, r) : [];
			}, M.spread = function(e, t) {
				if (typeof e != "function") throw new gn(i);
				return t = t == null ? 0 : oa($(t), 0), L(function(n) {
					var r = n[t], i = sp(n, 0, t);
					return r && ro(i, r), ma(e, this, i);
				});
			}, M.tail = function(e) {
				var t = e == null ? 0 : e.length;
				return t ? lf(e, 1, t) : [];
			}, M.take = function(e, t, r) {
				return e && e.length ? (t = r || t === n ? 1 : $(t), lf(e, 0, t < 0 ? 0 : t)) : [];
			}, M.takeRight = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				return i ? (t = r || t === n ? 1 : $(t), t = i - t, lf(e, t < 0 ? 0 : t, i)) : [];
			}, M.takeRightWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3), !1, !0) : [];
			}, M.takeWhile = function(e, t) {
				return e && e.length ? ep(e, V(t, 3)) : [];
			}, M.tap = function(e, t) {
				return t(e), e;
			}, M.throttle = function(e, t, n) {
				var r = !0, a = !0;
				if (typeof e != "function") throw new gn(i);
				return fv(n) && (r = "leading" in n ? !!n.leading : r, a = "trailing" in n ? !!n.trailing : a), c0(e, t, {
					leading: r,
					maxWait: t,
					trailing: a
				});
			}, M.thru = o1, M.toArray = oy, M.toPairs = p2, M.toPairsIn = m2, M.toPath = function(e) {
				return Q(e) ? A(e, fg) : ny(e) ? [e] : em(Z(dy(e)));
			}, M.toPlainObject = uy, M.transform = function(e, t, n) {
				var r = Q(e), i = r || ov(e) || ry(e);
				if (t = V(t, 4), n == null) {
					var a = e && e.constructor;
					n = i ? r ? new a() : [] : fv(e) && lv(a) ? rl(pr(e)) : {};
				}
				return (i ? ga : pu)(e, function(e, r, i) {
					return t(n, e, r, i);
				}), n;
			}, M.unary = function(e) {
				return n0(e, 1);
			}, M.union = f_, M.unionBy = p_, M.unionWith = m_, M.uniq = function(e) {
				return e && e.length ? hf(e) : [];
			}, M.uniqBy = function(e, t) {
				return e && e.length ? hf(e, V(t, 2)) : [];
			}, M.uniqWith = function(e, t) {
				return t = typeof t == "function" ? t : n, e && e.length ? hf(e, n, t) : [];
			}, M.unset = function(e, t) {
				return e == null || gf(e, t);
			}, M.unzip = h_, M.unzipWith = g_, M.update = function(e, t, n) {
				return e == null ? e : _f(e, t, ap(n));
			}, M.updateWith = function(e, t, r, i) {
				return i = typeof i == "function" ? i : n, e == null ? e : _f(e, t, ap(r), i);
			}, M.values = h2, M.valuesIn = function(e) {
				return e == null ? [] : is(e, s2(e));
			}, M.without = __, M.words = c4, M.wrap = function(e, t) {
				return m0(ap(t), e);
			}, M.xor = e1, M.xorBy = t1, M.xorWith = n1, M.zip = r1, M.zipObject = function(e, t) {
				return rp(e || [], t || [], fl);
			}, M.zipObjectDeep = function(e, t) {
				return rp(e || [], t || [], of);
			}, M.zipWith = i1, M.entries = p2, M.entriesIn = m2, M.extend = py, M.extendWith = my, e3(M, M), M.add = u3, M.attempt = l4, M.camelCase = g2, M.capitalize = _2, M.ceil = d3, M.clamp = function(e, t, r) {
				return r === n && (r = t, t = n), r !== n && (r = ly(r), r = r === r ? r : 0), t !== n && (t = ly(t), t = t === t ? t : 0), eu(ly(e), t, r);
			}, M.clone = function(e) {
				return tu(e, 4);
			}, M.cloneDeep = function(e) {
				return tu(e, 5);
			}, M.cloneDeepWith = function(e, t) {
				return t = typeof t == "function" ? t : n, tu(e, 5, t);
			}, M.cloneWith = function(e, t) {
				return t = typeof t == "function" ? t : n, tu(e, 4, t);
			}, M.conformsTo = function(e, t) {
				return t == null || nu(e, t, o2(t));
			}, M.deburr = e4, M.defaultTo = function(e, t) {
				return e == null || e !== e ? t : e;
			}, M.divide = f3, M.endsWith = function(e, t, r) {
				e = dy(e), t = mf(t);
				var i = e.length;
				r = r === n ? i : eu($(r), 0, i);
				var a = r;
				return (r -= t.length) >= 0 && e.slice(r, a) == t;
			}, M.eq = _0, M.escape = function(e) {
				return (e = dy(e)) && tt.test(e) ? e.replace(T, ls) : e;
			}, M.escapeRegExp = function(e) {
				return (e = dy(e)) && lt.test(e) ? e.replace(ct, "\\$&") : e;
			}, M.every = function(e, t, r) {
				var i = Q(e) ? _a : su;
				return r && ng(e, t, r) && (t = n), i(e, V(t, 3));
			}, M.find = l1, M.findIndex = e_, M.findKey = function(e, t) {
				return co(e, V(t, 3), pu);
			}, M.findLast = u1, M.findLastIndex = t_, M.findLastKey = function(e, t) {
				return co(e, V(t, 3), mu);
			}, M.floor = p3, M.forEach = d1, M.forEachRight = f1, M.forIn = function(e, t) {
				return e == null ? e : du(e, V(t, 3), s2);
			}, M.forInRight = function(e, t) {
				return e == null ? e : fu(e, V(t, 3), s2);
			}, M.forOwn = function(e, t) {
				return e && pu(e, V(t, 3));
			}, M.forOwnRight = function(e, t) {
				return e && mu(e, V(t, 3));
			}, M.get = t2, M.gt = ev, M.gte = tv, M.has = function(e, t) {
				return e != null && U(e, t, nd);
			}, M.hasIn = n2, M.head = r_, M.identity = m4, M.includes = function(e, t, n, r) {
				e = iv(e) ? e : h2(e), n = n && !r ? $(n) : 0;
				var i = e.length;
				return n < 0 && (n = oa(i + n, 0)), ty(e) ? n <= i && e.indexOf(t, n) > -1 : !!i && uo(e, t, n) > -1;
			}, M.indexOf = function(e, t, n) {
				var r = e == null ? 0 : e.length;
				if (!r) return -1;
				var i = n == null ? 0 : $(n);
				return i < 0 && (i = oa(r + i, 0)), uo(e, t, i);
			}, M.inRange = function(e, t, r) {
				return t = sy(t), r === n ? (r = t, t = 0) : r = sy(r), e = ly(e), function(e, t, n) {
					return e >= sa(t, n) && e < oa(t, n);
				}(e, t, r);
			}, M.invoke = a2, M.isArguments = nv, M.isArray = Q, M.isArrayBuffer = rv, M.isArrayLike = iv, M.isArrayLikeObject = av, M.isBoolean = function(e) {
				return e === !0 || e === !1 || pv(e) && ed(e) == m;
			}, M.isBuffer = ov, M.isDate = sv, M.isElement = function(e) {
				return pv(e) && e.nodeType === 1 && !gv(e);
			}, M.isEmpty = function(e) {
				if (e == null) return !0;
				if (iv(e) && (Q(e) || typeof e == "string" || typeof e.splice == "function" || ov(e) || ry(e) || nv(e))) return !e.length;
				var t = _h(e);
				if (t == y || t == S) return !e.size;
				if (og(e)) return !ud(e).length;
				for (var n in e) if (O.call(e, n)) return !1;
				return !0;
			}, M.isEqual = function(e, t) {
				return sd(e, t);
			}, M.isEqualWith = function(e, t, r) {
				r = typeof r == "function" ? r : n;
				var i = r ? r(e, t) : n;
				return i === n ? sd(e, t, n, r) : !!i;
			}, M.isError = cv, M.isFinite = function(e) {
				return typeof e == "number" && na(e);
			}, M.isFunction = lv, M.isInteger = uv, M.isLength = dv, M.isMap = mv, M.isMatch = function(e, t) {
				return e === t || cd(e, t, mh(t));
			}, M.isMatchWith = function(e, t, r) {
				return r = typeof r == "function" ? r : n, cd(e, t, mh(t), r);
			}, M.isNaN = function(e) {
				return hv(e) && e != +e;
			}, M.isNative = function(e) {
				if (ag(e)) throw new E("Unsupported core-js use. Try https://npms.io/search?q=ponyfill.");
				return ld(e);
			}, M.isNil = function(e) {
				return e == null;
			}, M.isNull = function(e) {
				return e === null;
			}, M.isNumber = hv, M.isObject = fv, M.isObjectLike = pv, M.isPlainObject = gv, M.isRegExp = _v, M.isSafeInteger = function(e) {
				return uv(e) && e >= -c && e <= c;
			}, M.isSet = ey, M.isString = ty, M.isSymbol = ny, M.isTypedArray = ry, M.isUndefined = function(e) {
				return e === n;
			}, M.isWeakMap = function(e) {
				return pv(e) && _h(e) == re;
			}, M.isWeakSet = function(e) {
				return pv(e) && ed(e) == "[object WeakSet]";
			}, M.join = function(e, t) {
				return e == null ? "" : ra.call(e, t);
			}, M.kebabCase = t4, M.last = s_, M.lastIndexOf = function(e, t, r) {
				var i = e == null ? 0 : e.length;
				if (!i) return -1;
				var a = i;
				return r !== n && (a = $(r), a = a < 0 ? oa(i + a, 0) : sa(a, i - 1)), t === t ? function(e, t, n) {
					for (var r = n + 1; r--;) if (e[r] === t) return r;
					return r;
				}(e, t, a) : lo(e, po, a, !0);
			}, M.lowerCase = n4, M.lowerFirst = r4, M.lt = iy, M.lte = ay, M.max = function(e) {
				return e && e.length ? cu(e, m4, td) : n;
			}, M.maxBy = function(e, t) {
				return e && e.length ? cu(e, V(t, 2), td) : n;
			}, M.mean = function(e) {
				return mo(e, m4);
			}, M.meanBy = function(e, t) {
				return mo(e, V(t, 2));
			}, M.min = function(e) {
				return e && e.length ? cu(e, m4, dd) : n;
			}, M.minBy = function(e, t) {
				return e && e.length ? cu(e, V(t, 2), dd) : n;
			}, M.stubArray = c3, M.stubFalse = l3, M.stubObject = function() {
				return {};
			}, M.stubString = function() {
				return "";
			}, M.stubTrue = function() {
				return !0;
			}, M.multiply = m3, M.nth = function(e, t) {
				return e && e.length ? gd(e, $(t)) : n;
			}, M.noConflict = function() {
				return k._ === this && (k._ = sr), this;
			}, M.noop = t3, M.now = t0, M.pad = function(e, t, n) {
				e = dy(e), t = $(t);
				var r = t ? _s(e) : 0;
				if (!t || r >= t) return e;
				var i = (t - r) / 2;
				return mm(hi(i), n) + e + mm(mi(i), n);
			}, M.padEnd = function(e, t, n) {
				e = dy(e), t = $(t);
				var r = t ? _s(e) : 0;
				return t && r < t ? e + mm(t - r, n) : e;
			}, M.padStart = function(e, t, n) {
				e = dy(e), t = $(t);
				var r = t ? _s(e) : 0;
				return t && r < t ? mm(t - r, n) + e : e;
			}, M.parseInt = function(e, t, n) {
				return n || t == null ? t = 0 : t &&= +t, go(dy(e).replace(ut, ""), t || 0);
			}, M.random = function(e, t, r) {
				if (r && typeof r != "boolean" && ng(e, t, r) && (t = r = n), r === n && (typeof t == "boolean" ? (r = t, t = n) : typeof e == "boolean" && (r = e, e = n)), e === n && t === n ? (e = 0, t = 1) : (e = sy(e), t === n ? (t = e, e = 0) : t = sy(t)), e > t) {
					var i = e;
					e = t, t = i;
				}
				if (r || e % 1 || t % 1) {
					var a = ic();
					return sa(e + a * (t - e + _i("1e-" + ((a + "").length - 1))), t);
				}
				return rf(e, t);
			}, M.reduce = function(e, t, n) {
				var r = Q(e) ? io : _o, i = arguments.length < 3;
				return r(e, V(t, 4), n, i, au);
			}, M.reduceRight = function(e, t, n) {
				var r = Q(e) ? ao : _o, i = arguments.length < 3;
				return r(e, V(t, 4), n, i, ou);
			}, M.repeat = function(e, t, r) {
				return t = (r ? ng(e, t, r) : t === n) ? 1 : $(t), af(dy(e), t);
			}, M.replace = function() {
				var e = arguments, t = dy(e[0]);
				return e.length < 3 ? t : t.replace(e[1], e[2]);
			}, M.result = function(e, t, r) {
				t = op(t, e);
				var i = -1, a = t.length;
				for (a || (a = 1, e = n); ++i < a;) {
					var o = e == null ? n : e[fg(t[i])];
					o === n && (i = a, o = r), e = lv(o) ? o.call(e) : o;
				}
				return e;
			}, M.round = h3, M.runInContext = e, M.sample = function(e) {
				return (Q(e) ? ul : function(e) {
					return ul(h2(e));
				})(e);
			}, M.size = function(e) {
				if (e == null) return 0;
				if (iv(e)) return ty(e) ? _s(e) : e.length;
				var t = _h(e);
				return t == y || t == S ? e.size : ud(e).length;
			}, M.snakeCase = i4, M.some = function(e, t, r) {
				var i = Q(e) ? oo : uf;
				return r && ng(e, t, r) && (t = n), i(e, V(t, 3));
			}, M.sortedIndex = function(e, t) {
				return df(e, t);
			}, M.sortedIndexBy = function(e, t, n) {
				return ff(e, t, V(n, 2));
			}, M.sortedIndexOf = function(e, t) {
				var n = e == null ? 0 : e.length;
				if (n) {
					var r = df(e, t);
					if (r < n && _0(e[r], t)) return r;
				}
				return -1;
			}, M.sortedLastIndex = function(e, t) {
				return df(e, t, !0);
			}, M.sortedLastIndexBy = function(e, t, n) {
				return ff(e, t, V(n, 2), !0);
			}, M.sortedLastIndexOf = function(e, t) {
				if (e != null && e.length) {
					var n = df(e, t, !0) - 1;
					if (_0(e[n], t)) return n;
				}
				return -1;
			}, M.startCase = a4, M.startsWith = function(e, t, n) {
				return e = dy(e), n = n == null ? 0 : eu($(n), 0, e.length), t = mf(t), e.slice(n, n + t.length) == t;
			}, M.subtract = g3, M.sum = function(e) {
				return e && e.length ? es(e, m4) : 0;
			}, M.sumBy = function(e, t) {
				return e && e.length ? es(e, V(t, 2)) : 0;
			}, M.template = function(e, t, r) {
				var i = M.templateSettings;
				r && ng(e, t, r) && (t = n), e = dy(e), t = my({}, t, i, B);
				var a = my({}, t.imports, i.imports, B), o = o2(a), s = is(a, o), c, l, u = 0, d = t.interpolate || ln, f = "__p += '", p = mn((t.escape || ln).source + "|" + d.source + "|" + (d === it ? en : ln).source + "|" + (t.evaluate || ln).source + "|$", "g"), m = "//# sourceURL=" + (O.call(t, "sourceURL") ? (t.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++ui + "]") + "\n";
				e.replace(p, function(t, n, r, i, a, o) {
					return r ||= i, f += e.slice(u, o).replace(un, us), n && (c = !0, f += "' +\n__e(" + n + ") +\n'"), a && (l = !0, f += "';\n" + a + ";\n__p += '"), r && (f += "' +\n((__t = (" + r + ")) == null ? '' : __t) +\n'"), u = o + t.length, t;
				}), f += "';\n";
				var h = O.call(t, "variable") && t.variable;
				if (!h) f = "with (obj) {\n" + f + "\n}\n";
				else if (gt.test(h)) throw new E("Invalid `variable` option passed into `_.template`");
				f = (l ? f.replace(w, "") : f).replace(he, "$1").replace(ge, "$1;"), f = "function(" + (h || "obj") + ") {\n" + (h ? "" : "obj || (obj = {});\n") + "var __t, __p = ''" + (c ? ", __e = _.escape" : "") + (l ? ", __j = Array.prototype.join;\nfunction print() { __p += __j.call(arguments, '') }\n" : ";\n") + f + "return __p\n}";
				var g = l4(function() {
					return dn(o, m + "return " + f).apply(n, s);
				});
				if (g.source = f, cv(g)) throw g;
				return g;
			}, M.times = function(e, t) {
				if ((e = $(e)) < 1 || e > c) return [];
				var n = u, r = sa(e, u);
				t = V(t), e -= u;
				for (var i = ts(r, t); ++n < e;) t(n);
				return i;
			}, M.toFinite = sy, M.toInteger = $, M.toLength = cy, M.toLower = function(e) {
				return dy(e).toLowerCase();
			}, M.toNumber = ly, M.toSafeInteger = function(e) {
				return e ? eu($(e), -c, c) : e === 0 ? e : 0;
			}, M.toString = dy, M.toUpper = function(e) {
				return dy(e).toUpperCase();
			}, M.trim = function(e, t, r) {
				if ((e = dy(e)) && (r || t === n)) return ns(e);
				if (!e || !(t = mf(t))) return e;
				var i = ec(e), a = ec(t);
				return sp(i, os(i, a), ss(i, a) + 1).join("");
			}, M.trimEnd = function(e, t, r) {
				if ((e = dy(e)) && (r || t === n)) return e.slice(0, tc(e) + 1);
				if (!e || !(t = mf(t))) return e;
				var i = ec(e);
				return sp(i, 0, ss(i, ec(t)) + 1).join("");
			}, M.trimStart = function(e, t, r) {
				if ((e = dy(e)) && (r || t === n)) return e.replace(ut, "");
				if (!e || !(t = mf(t))) return e;
				var i = ec(e);
				return sp(i, os(i, ec(t))).join("");
			}, M.truncate = function(e, t) {
				var r = 30, i = "...";
				if (fv(t)) {
					var a = "separator" in t ? t.separator : a;
					r = "length" in t ? $(t.length) : r, i = "omission" in t ? mf(t.omission) : i;
				}
				e = dy(e);
				var o = e.length;
				if (ds(e)) {
					var s = ec(e);
					o = s.length;
				}
				if (r >= o) return e;
				var c = r - _s(i);
				if (c < 1) return i;
				var l = s ? sp(s, 0, c).join("") : e.slice(0, c);
				if (a === n) return l + i;
				if (s && (c += l.length - c), _v(a)) {
					if (e.slice(c).search(a)) {
						var u, d = l;
						for (a.global || (a = mn(a.source, dy(tn.exec(a)) + "g")), a.lastIndex = 0; u = a.exec(d);) var f = u.index;
						l = l.slice(0, f === n ? c : f);
					}
				} else if (e.indexOf(mf(a), c) != c) {
					var p = l.lastIndexOf(a);
					p > -1 && (l = l.slice(0, p));
				}
				return l + i;
			}, M.unescape = function(e) {
				return (e = dy(e)) && et.test(e) ? e.replace(_e, nc) : e;
			}, M.uniqueId = function(e) {
				var t = ++rr;
				return dy(e) + t;
			}, M.upperCase = o4, M.upperFirst = s4, M.each = d1, M.eachRight = f1, M.first = r_, e3(M, function() {
				var e = {};
				return pu(M, function(t, n) {
					O.call(M.prototype, n) || (e[n] = t);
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
				P.prototype[e] = function(r) {
					r = r === n ? 1 : oa($(r), 0);
					var i = this.__filtered__ && !t ? new P(this) : this.clone();
					return i.__filtered__ ? i.__takeCount__ = sa(r, i.__takeCount__) : i.__views__.push({
						size: sa(r, u),
						type: e + (i.__dir__ < 0 ? "Right" : "")
					}), i;
				}, P.prototype[e + "Right"] = function(t) {
					return this.reverse()[e](t).reverse();
				};
			}), ga([
				"filter",
				"map",
				"takeWhile"
			], function(e, t) {
				var n = t + 1, r = n == 1 || n == 3;
				P.prototype[e] = function(e) {
					var t = this.clone();
					return t.__iteratees__.push({
						iteratee: V(e, 3),
						type: n
					}), t.__filtered__ = t.__filtered__ || r, t;
				};
			}), ga(["head", "last"], function(e, t) {
				var n = "take" + (t ? "Right" : "");
				P.prototype[e] = function() {
					return this[n](1).value()[0];
				};
			}), ga(["initial", "tail"], function(e, t) {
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
			}, P.prototype.invokeMap = L(function(e, t) {
				return typeof e == "function" ? new P(this) : this.map(function(n) {
					return ad(n, e, t);
				});
			}), P.prototype.reject = function(e) {
				return this.filter(f0(V(e)));
			}, P.prototype.slice = function(e, t) {
				e = $(e);
				var r = this;
				return r.__filtered__ && (e > 0 || t < 0) ? new P(r) : (e < 0 ? r = r.takeRight(-e) : e && (r = r.drop(e)), t !== n && (t = $(t), r = t < 0 ? r.dropRight(-t) : r.take(t - e)), r);
			}, P.prototype.takeRightWhile = function(e) {
				return this.reverse().takeWhile(e).reverse();
			}, P.prototype.toArray = function() {
				return this.take(u);
			}, pu(P.prototype, function(e, t) {
				var r = /^(?:filter|find|map|reject)|While$/.test(t), i = /^(?:head|last)$/.test(t), a = M[i ? "take" + (t == "last" ? "Right" : "") : t], o = i || /^find/.test(t);
				a && (M.prototype[t] = function() {
					var t = this.__wrapped__, s = i ? [1] : arguments, c = t instanceof P, l = s[0], u = c || Q(t), d = function(e) {
						var t = a.apply(M, ro([e], s));
						return i && f ? t[0] : t;
					};
					u && r && typeof l == "function" && l.length != 1 && (c = u = !1);
					var f = this.__chain__, p = !!this.__actions__.length, m = o && !f, h = c && !p;
					if (!o && u) {
						t = h ? t : new P(this);
						var g = e.apply(t, s);
						return g.__actions__.push({
							func: o1,
							args: [d],
							thisArg: n
						}), new N(g, f);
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
						return t.apply(Q(i) ? i : [], e);
					}
					return this[n](function(n) {
						return t.apply(Q(n) ? n : [], e);
					});
				};
			}), pu(P.prototype, function(e, t) {
				var n = M[t];
				if (n) {
					var r = n.name + "";
					O.call(pc, r) || (pc[r] = []), pc[r].push({
						name: t,
						func: n
					});
				}
			}), pc[dm(n, 2).name] = [{
				name: "wrapper",
				func: n
			}], P.prototype.clone = function() {
				var e = new P(this.__wrapped__);
				return e.__actions__ = em(this.__actions__), e.__dir__ = this.__dir__, e.__filtered__ = this.__filtered__, e.__iteratees__ = em(this.__iteratees__), e.__takeCount__ = this.__takeCount__, e.__views__ = em(this.__views__), e;
			}, P.prototype.reverse = function() {
				if (this.__filtered__) {
					var e = new P(this);
					e.__dir__ = -1, e.__filtered__ = !0;
				} else e = this.clone(), e.__dir__ *= -1;
				return e;
			}, P.prototype.value = function() {
				var e = this.__wrapped__.value(), t = this.__dir__, n = Q(e), r = t < 0, i = n ? e.length : 0, a = function(e, t, n) {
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
			}, M.prototype.at = s1, M.prototype.chain = function() {
				return a1(this);
			}, M.prototype.commit = function() {
				return new N(this.value(), this.__chain__);
			}, M.prototype.next = function() {
				this.__values__ === n && (this.__values__ = oy(this.value()));
				var e = this.__index__ >= this.__values__.length;
				return {
					done: e,
					value: e ? n : this.__values__[this.__index__++]
				};
			}, M.prototype.plant = function(e) {
				for (var t, r = this; r instanceof il;) {
					var i = mg(r);
					i.__index__ = 0, i.__values__ = n, t ? a.__wrapped__ = i : t = i;
					var a = i;
					r = r.__wrapped__;
				}
				return a.__wrapped__ = e, t;
			}, M.prototype.reverse = function() {
				var e = this.__wrapped__;
				if (e instanceof P) {
					var t = e;
					return this.__actions__.length && (t = new P(this)), (t = t.reverse()).__actions__.push({
						func: o1,
						args: [d_],
						thisArg: n
					}), new N(t, this.__chain__);
				}
				return this.thru(d_);
			}, M.prototype.toJSON = M.prototype.valueOf = M.prototype.value = function() {
				return tp(this.__wrapped__, this.__actions__);
			}, M.prototype.first = M.prototype.head, ei && (M.prototype[ei] = function() {
				return this;
			}), M;
		})();
		typeof r == "function" && typeof r.amd == "object" && r.amd ? (k._ = rc, r(function() {
			return rc;
		})) : ia ? ((ia.exports = rc)._ = rc, ra._ = rc) : k._ = rc;
	}).call(n);
})))(), ch = (e) => {
	let t = ah[e];
	if (!t) return;
	let n = [[t.leftXBoundary, t.lowerYBoundary], [t.rightXBoundary, t.upperYBoundary]];
	return [[n[0][0], n[0][1]], [n[1][0], n[1][1]]];
}, lh = (e) => {
	let t = ch(e);
	if (!t) return;
	let n = t[1][0] - t[0][0], r = t[1][1] - t[0][1];
	return [[t[0][0] + n / 5, t[0][1] + r / 5], [t[1][0] - n / 5, t[1][1] - r / 5]];
}, 
// site-viewer/storeShim.ts
uh = function(e, t = f) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (st(e, t) && (e = t, n)) {
			let t = !th.length;
			for (let t of r) t[1](), th.push(t, e);
			if (t) {
				for (let e = 0; e < th.length; e += 2) th[e][0](th[e + 1]);
				th.length = 0;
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
function dh(e, t) {
	let n = /* @__PURE__ */ E(() => e());
	(function(e) {
		return ls("$effect.pre"), us(0, e);
	})(() => {
		let e = I(n);
		return pd(() => t(e));
	});
}
// src/lib/components/obs/overlays/element/inGame/StageRender.svelte
var fh = /* @__PURE__ */ r("<rect></rect>"), V = /* @__PURE__ */ r("<polyline></polyline>"), ph = /* @__PURE__ */ r("<rect class=\"opacity-50\"></rect>"), mh = /* @__PURE__ */ r("<!><polyline></polyline><!><!><!>", 1);
function hh(e, t) {
	rn(t, !0);
	let [n, r] = function() {
		let e = {};
		return [e, function() {
			(function(e) {
				let t = us(0, null);
				return _t(t, 0), t.teardown = e, t;
			})(() => {
				for (var t in e) e[t].unsubscribe();
				i(e, rh, {
					enumerable: !1,
					value: !0
				});
			});
		}];
	}(), a = B(t, "showBounds", 3, !0), o = B(t, "frame", 3, void 0), s = /* @__PURE__ */ E(() => ah[t.stageId]), c = /* @__PURE__ */ E(() => lh(t.stageId)), l = /* @__PURE__ */ E(() => o() ?? function(e, t, n) {
		let r = n[t] ??= {
			store: null,
			source: /* @__PURE__ */ ta(void 0),
			unsubscribe: f
		};
		if (r.store !== e && !(rh in n)) {
			if (r.unsubscribe(), r.store = e ?? null, e == null) r.source.v = void 0, r.unsubscribe = f;
			else {
				var i = !0;
				r.unsubscribe = eh(e, (e) => {
					i ? r.source.v = e : k(r.source, e);
				}), i = !1;
			}
		}
		return e && rh in n ? function(e) {
			let t;
			return eh(e, (e) => t = e)(), t;
		}(e) : I(r.source);
	}(uh, "$gameFrame", n)), u = /* @__PURE__ */ ea(16.125), d = /* @__PURE__ */ ea(22.125), p = null;
	function m(e, t) {
		return e.map((e) => `${e.split(",")[0].trim()}, ${t}`);
	}
	let h = /* @__PURE__ */ E(() => (() => {
		if (!I(s)?.platforms) return [];
		if (t.stageId !== 2) return I(s).platforms;
		let e = I(s).platforms.map((e) => [...e]);
		return e[0] &&= m(I(s).platforms[0], I(u)), e[1] &&= m(I(s).platforms[1], I(d)), e;
	})());
	dh(() => [t.stageId, I(l)], () => {
		if (t.stageId !== 2 || !I(l)) return;
		let e = I(l).frame ?? 0;
		(p === null || e < p) && (k(u, 16.125), k(d, 22.125)), p = e;
		let n = I(l).stageEvents ?? [];
		for (let e of n) if (e && e.height != null && e.platform != null) {
			let t = e.height * .80625;
			e.platform === 1 ? k(u, t) : e.platform === 0 && k(d, t);
		}
	});
	var g = pf(), _ = to(g), v = (e) => {
		var t = mh(), n = to(t), r = (e) => {
			var t = fh();
			gs(() => {
				z(t, "x", I(s).blastZones[0][0]), z(t, "y", I(s).blastZones[0][1]), z(t, "width", I(s).blastZones[1][0] - I(s).blastZones[0][0]), z(t, "height", I(s).blastZones[1][1] - I(s).blastZones[0][1]);
			}), R(e, t);
		};
		ip(n, (e) => {
			a() && e(r);
		});
		var i = A(n), o = A(i);
		em(o, 17, () => I(h), dp, (e, t) => {
			var n = V();
			gs((e) => z(n, "points", e), [() => I(t).join(" ")]), R(e, n);
		});
		var u = A(o), d = (e) => {
			var t = V();
			gs((e) => z(t, "points", e), [() => I(s)?.getRandallPosition(I(l)?.frame ?? 0)?.join(" ")]), R(e, t);
		};
		ip(u, (e) => {
			I(s).getRandallPosition && e(d);
		});
		var f = A(u), p = (e) => {
			var t = ph();
			gs(() => {
				z(t, "x", I(c)[0][0]), z(t, "y", I(c)[0][1]), z(t, "width", I(c)[1][0] - I(c)[0][0]), z(t, "height", I(c)[1][1] - I(c)[0][1]);
			}), R(e, t);
		};
		ip(f, (e) => {
			I(c) && a() && e(p);
		}), gs((e) => z(i, "points", e), [() => I(s).mainStage.join(" ")]), R(e, t);
	}, y = /* @__PURE__ */ E(() => !(0, sh.isNil)(I(s)));
	ip(_, (e) => {
		I(y) && e(v);
	}), R(e, g), an(), r();
}
// src/lib/utils/viewer/shapes.ts
var gh = (e) => `translate(${H(e.x)} ${H(e.y)}) scale(${H(e.flip ? -e.size : e.size)} ${H(e.size)}) rotate(${H(e.turn)})`, H = (e) => Math.round(e * 100) / 100, _h = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)), U = (e, t, n = 0) => Math.sin((e / t + n) * 2 * Math.PI), W = (e, t, n) => _h((e - t) / (n - t)), eg = (e) => {
	let t = Math.sin(e * 127.1 + 11.7) * 43758.5453;
	return t - Math.floor(t);
}, tg = "#9ca3af", ng = (e) => [
	1,
	3,
	5
].map((t) => parseInt(e.slice(t, t + 2), 16)), rg = (e, t, n) => `#${ng(e).map((e) => Math.round(e + (t - e) * n).toString(16).padStart(2, "0")).join("")}`, ig = (e) => {
	let [t, n, r] = ng(e);
	return (.299 * t + .587 * n + .114 * r) / 255;
}, ag = /* @__PURE__ */ new Map(), og = (e, t, n) => {
	let r = e + t + (n ?? "");
	return ag.has(r) || ag.set(r, {
		light: rg(t, 255, .72),
		color: t,
		dark: rg(t, 0, .72)
	}[n ?? (e === t ? "color" : ig(e) > .8 ? "light" : ig(e) < .25 ? "dark" : "color")]), ag.get(r);
}, sg = (e, t) => e.map(({ fill: e = "none", stroke: n, tone: r, ...i }) => ({
	...i,
	fill: e === "none" ? e : og(e, t, r),
	stroke: n && og(n, t, e === "none" ? r : void 0)
})), cg = "#141414", G = (e, t, n) => ({
	d: e,
	fill: t,
	stroke: cg,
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
}), J = (e, t) => ({
	...t,
	tone: e
}), lg = (e, t) => [e * Math.cos(t * Math.PI / 180), e * Math.sin(t * Math.PI / 180)], ug = (e, t = !0) => `M${e.map(([e, t]) => `${H(e)} ${H(t)}`).join("L")}${t ? "Z" : ""}`, Y = (e, t, n = 0, r = 0) => `M${H(n - e)} ${H(r)}a${H(e)} ${H(t)} 0 1 0 ${H(2 * e)} 0a${H(e)} ${H(t)} 0 1 0 ${H(-2 * e)} 0Z`, X = (e, t = 0, n = 0) => Y(e, e, t, n), dg = (e, t, n, r) => `M${H(e)} ${H(t)}h${H(n)}v${H(r)}h${H(-n)}Z`, Z = (e, t, n, r = 90, i = 0, a = 0) => ug(Array.from({ length: e * 2 }, (i, a) => lg(a % 2 ? t * n : t, r + a * 180 / e)).map(([e, t]) => [e + i, t + a])), fg = (e, t, n, r = 0) => {
	let i = e * .7 * U(n, 7), a = t * (1 + .18 * U(n, 5, .3));
	return `M${H(r)} ${H(-e)}A${H(e)} ${H(e)} 0 0 1 ${H(r)} ${H(e)}Q${H(r - a * .45)} ${H(e * .95 + i * .3)} ${H(r - a)} ${H(i)}Q${H(r - a * .45)} ${H(-e * .95 + i * .3)} ${H(r)} ${H(-e)}Z`;
}, pg = (e, t, n, [r, i]) => [G(fg(e, t, n), r), J("light", K(fg(e * .58, t * .55, n + 2), i))], mg = (e, t, n, r, i = 0, a = 0) => {
	let o = e / n, s = (e) => t * (.55 + .45 * Math.sin(Math.PI * (e + .5) / n)) * (.82 + .18 * U(r, 9, eg(e))), c = (c) => {
		let l = i - e / 2 + c * o, u = l + o * (.5 + .22 * U(r, 11, eg(c + 9)));
		return `Q${H(l - o * .1)} ${H(a + s(c) * .55)} ${H(u)} ${H(a + s(c))}Q${H(l + o * 1.1)} ${H(a + s(c) * .5)} ${H(l + o)} ${H(a + (c === n - 1 ? 0 : t * .22))}`;
	};
	return `M${H(i - e / 2)} ${H(a)}${Array.from({ length: n }, (e, t) => c(t)).join("")}Z`;
}, hg = (e, t, n, r = 5) => {
	let i = Math.max(2, Math.round(e / r)), a = Math.floor(n / 2) * 31;
	return ug(Array.from({ length: i + 1 }, (n, r) => [e * r / i, r && r < i ? (eg(a + r) - .5) * 2 * t : 0]), !1);
}, gg = (e, t, n, r) => {
	let i = Math.floor(r / 2) * 17;
	return Array.from({ length: e }, (r, a) => {
		let o = 360 * (a + eg(i + a)) / e, s = (e) => t + (n - t) * e;
		return ug([
			lg(s(0), o),
			lg(s(.4), o + 13),
			lg(s(.6), o - 9),
			lg(s(1), o + 5)
		], !1);
	}).join("");
}, _g = (e, t, n, [r, i]) => {
	let a = e / t;
	if (a >= 1) return null;
	let o = n * (1 - .65 * (1 - _h(a)) ** 8), s = 1 - W(a, .3, .75);
	return {
		opacity: 1 - _h(a) ** 3,
		shapes: [...[
			0,
			1,
			2,
			3,
			4,
			5
		].map((e) => {
			let [t, n] = lg(o * (.35 + .3 * a), e * 60 + 20);
			return K(X(o * (.42 - .2 * a), t, n + a * 3), "#57534e", .55 * W(a, .1, .5));
		}), ...s > 0 ? [
			G(Z(11, o, .68, e * 2), r, s),
			J("light", K(Z(9, o * .66, .7, -e * 3), i, s)),
			K(X(o * .34 * s), "#ffffff", s)
		] : []]
	};
}, 
// src/lib/components/viewer/ViewerArt.svelte
e_ = /* @__PURE__ */ r("<path stroke-linejoin=\"round\" stroke-linecap=\"round\"></path>"), t_ = /* @__PURE__ */ r("<g></g>");
function n_(e, t) {
	rn(t, !0);
	let n = B(t, "color", 3, null), r = /* @__PURE__ */ E(() => n() ? sg(t.art.shapes, n()) : t.art.shapes);
	var i = t_();
	em(i, 21, () => I(r), dp, (e, t) => {
		var n = e_();
		gs(() => {
			z(n, "d", I(t).d), z(n, "fill", I(t).fill ?? "none"), z(n, "stroke", I(t).stroke), z(n, "stroke-width", I(t).width), z(n, "opacity", I(t).opacity);
		}), R(e, n);
	}), nt(i), gs((e) => {
		z(i, "transform", e), z(i, "opacity", t.art.opacity);
	}, [() => gh(t.art)]), R(e, i), an();
}
// src/lib/utils/viewer/koEffects.ts
var r_ = (e) => e == null || e < 0 ? null : e <= 3 ? "blast" : e <= 5 ? "star" : null, i_ = {
	blast: 52,
	star: 42
}, a_ = .6, o_ = 1080;
function s_(e, t, n, r = 1) {
	let i = Math.min(1, Math.max(0, n / 131)), a = 1 - (1 - i) * (1 - i);
	return {
		x: e.x + (t.x - e.x) * a,
		y: e.y + (t.y - e.y) * a,
		scale: a_ + -.5 * a,
		angle: o_ * i * (r < 0 ? -1 : 1)
	};
}
var c_ = .85, l_ = (e, t, n) => Math.min(n, Math.max(t, e));
function u_(e, t, n, r = .06) {
	let i = (t.xMax - t.xMin) * r, a = (t.yMax - t.yMin) * r, o = {
		xMin: t.xMin + i,
		xMax: t.xMax - i,
		yMin: t.yMin + a,
		yMax: t.yMax - a
	};
	if (e.kind === "star") return {
		x: l_(e.x, o.xMin, o.xMax),
		y: l_(e.y, o.yMin, o.yMax),
		angle: 0
	};
	let s = n ?? t;
	return {
		x: l_(e.x, s.xMin, s.xMax),
		y: l_(e.y, s.yMin, s.yMax),
		angle: e.actionStateId === 0 ? 90 : e.actionStateId === 1 ? 0 : e.actionStateId === 3 ? -90 : 180
	};
}
var d_ = [
	[
		0,
		1,
		14,
		.36
	],
	[
		28,
		.64,
		41,
		.3
	],
	[
		55,
		.54,
		71,
		.23
	],
	[
		89,
		.36,
		113,
		.17
	],
	[
		138,
		.25,
		164,
		.15
	],
	[
		188,
		.2,
		212,
		.15
	],
	[
		236,
		.27,
		256,
		.18
	],
	[
		274,
		.38,
		291,
		.24
	],
	[
		308,
		.56,
		321,
		.31
	],
	[
		333,
		.6,
		346,
		.35
	]
], f_ = ([e, t], [n, r], i) => [e + (n - e) * i, t + (r - t) * i], p_ = (e, t, n, r = .3) => {
	let i = d_.map(([t, r], i) => lg(e * r * (1 + .04 * U(n, 13, eg(i))), t)), a = d_.map(([, , t, n]) => lg(e * n, t)), o = (e, t) => i.flatMap((n, r) => [f_([0, 0], n, e), f_([0, 0], a[r], t)]), s = t * 1.55;
	if (s < 1) return ug(o(1, 1)) + (t > 0 ? ug(o(t, s).reverse()) : "");
	let c = ((s - 1) / .55) ** r;
	return i.map((e, n) => ug([
		f_([0, 0], e, t),
		f_(a.at(n - 1), e, c),
		e,
		f_(a[n], e, c)
	])).join("");
}, m_ = (e, t) => [q(e, "#141414", t * 2), K(e, "#f97316")];
// src/lib/components/viewer/KoArt.svelte
function h_(e, t) {
	rn(t, !0);
	let n = /* @__PURE__ */ E(() => t.kos[0]?.frame), r = /* @__PURE__ */ ea(!1), i = /* @__PURE__ */ ea(0), a = /* @__PURE__ */ new WeakMap(), o = /* @__PURE__ */ E(() => t.kos.flatMap(({ key: e, kind: n, start: o, age: s, last: c, color: l, at: u }) => {
		let d = c || I(r) && s >= 0, f = d ? s + I(i) : s;
		t.live && a.set(o, f = Math.max(f, a.get(o) ?? f));
		let p = function(e, t) {
			if (t < 0 || t >= i_[e]) return [];
			if (e === "star") {
				let e = t < 14 ? 1 - (1 - (t + 1) / 15) ** 3 : 1 - W(t, 14, i_.star) ** 1.6, n = 90 + t;
				return [...m_(Z(4, 25 * e, .3, n), 1.5), J("light", K(Z(4, 15 * e, .32, n), "#fde047"))];
			}
			let n = 222 * (1 - (1 - W(t, -1, 6)) ** 3) * (1 + .16 * W(t, 6, 52)), r = W(t, 12, 52) ** 1.1, i = .9 - .3 * W(t, 0, 6) - .1 * W(t, 6, 36);
			return [...m_(p_(n, r, t), 1), ...i > r ? [J("light", K(p_(n * i, r / i, t, 1), "#fde047"))] : []];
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
	})), s = /* @__PURE__ */ E(() => I(o).some((e) => e.onClock));
	dh(() => I(n), () => {
		if (k(i, 0), k(r, !1), !t.live || I(n) === void 0) return;
		let e = setTimeout(() => {
			k(r, !0);
		}, 500);
		return () => clearTimeout(e);
	}), dh(() => I(s), (e) => t.onending(e)), ds(() => {
		if (I(n), !I(s)) return;
		let e = performance.now(), t = requestAnimationFrame(function n(r) {
			k(i, Math.max(0, Math.floor((r - e) * 60 / 1e3)), !0), t = requestAnimationFrame(n);
		});
		return () => cancelAnimationFrame(t);
	});
	var c = pf();
	em(to(c), 17, () => I(o), ({ key: e, art: t, color: n }) => e, (e, t) => {
		n_(e, {
			get art() {
				return I(t).art;
			},
			get color() {
				return I(t).color;
			}
		});
	}), R(e, c), an();
}
// node_modules/fflate/esm/browser.js
var g_ = Uint8Array, __ = Uint16Array, e1 = Int32Array, t1 = new g_([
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
]), n1 = new g_([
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
]), r1 = new g_([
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
]), i1 = function(e, t) {
	for (var n = new __(31), r = 0; r < 31; ++r) n[r] = t += 1 << e[r - 1];
	for (var i = new e1(n[30]), r = 1; r < 30; ++r) for (var a = n[r]; a < n[r + 1]; ++a) i[a] = a - n[r] << 5 | r;
	return {
		b: n,
		r: i
	};
}, a1 = i1(t1, 2), o1 = a1.b, s1 = a1.r;
o1[28] = 258, s1[258] = 28;
var c1 = i1(n1, 0), l1 = c1.b;
c1.r;
for (var u1 = new __(32768), d1 = 0; d1 < 32768; ++d1) {
	var f1 = (d1 & 43690) >> 1 | (d1 & 21845) << 1;
	f1 = (f1 & 52428) >> 2 | (f1 & 13107) << 2, f1 = (f1 & 61680) >> 4 | (f1 & 3855) << 4, u1[d1] = ((f1 & 65280) >> 8 | (f1 & 255) << 8) >> 1;
}
for (var p1 = (function(e, t, n) {
	for (var r = e.length, i = 0, a = new __(t); i < r; ++i) e[i] && ++a[e[i] - 1];
	var o = new __(t);
	for (i = 1; i < t; ++i) o[i] = o[i - 1] + a[i - 1] << 1;
	var s;
	if (n) {
		s = new __(1 << t);
		var c = 15 - t;
		for (i = 0; i < r; ++i) if (e[i]) for (var l = i << 4 | e[i], u = t - e[i], d = o[e[i] - 1]++ << u, f = d | (1 << u) - 1; d <= f; ++d) s[u1[d] >> c] = l;
	} else for (s = new __(r), i = 0; i < r; ++i) e[i] && (s[i] = u1[o[e[i] - 1]++] >> 15 - e[i]);
	return s;
}), m1 = new g_(288), d1 = 0; d1 < 144; ++d1) m1[d1] = 8;
for (var d1 = 144; d1 < 256; ++d1) m1[d1] = 9;
for (var d1 = 256; d1 < 280; ++d1) m1[d1] = 7;
for (var d1 = 280; d1 < 288; ++d1) m1[d1] = 8;
for (var h1 = new g_(32), d1 = 0; d1 < 32; ++d1) h1[d1] = 5;
var g1 = /*#__PURE__*/ p1(m1, 9, 1), _1 = /*#__PURE__*/ p1(h1, 5, 1), e0 = function(e) {
	for (var t = e[0], n = 1; n < e.length; ++n) e[n] > t && (t = e[n]);
	return t;
}, t0 = function(e, t, n) {
	var r = t / 8 | 0;
	return (e[r] | e[r + 1] << 8) >> (t & 7) & n;
}, n0 = function(e, t) {
	var n = t / 8 | 0;
	return (e[n] | e[n + 1] << 8 | e[n + 2] << 16) >> (t & 7);
}, r0 = function(e) {
	return (e + 7) / 8 | 0;
}, i0 = function(e, t, n) {
	return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new g_(e.subarray(t, n));
}, a0 = [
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
], o0 = function(e, t, n) {
	var r = Error(t || a0[e]);
	if (r.code = e, Error.captureStackTrace && Error.captureStackTrace(r, o0), !n) throw r;
	return r;
}, s0 = function(e, t, n, r) {
	var i = e.length, a = r ? r.length : 0;
	if (!i || t.f && !t.l) return n || new g_(0);
	var o = !n, s = o || t.i != 2, c = t.i;
	o && (n = new g_(i * 3));
	var l = function(e) {
		var t = n.length;
		if (e > t) {
			var r = new g_(Math.max(t * 2, e));
			r.set(n), n = r;
		}
	}, u = t.f || 0, d = t.p || 0, f = t.b || 0, p = t.l, m = t.d, h = t.m, g = t.n, _ = i * 8;
	do {
		if (!p) {
			u = t0(e, d, 1);
			var v = t0(e, d + 1, 3);
			if (d += 3, !v) {
				var y = r0(d) + 4, b = e[y - 4] | e[y - 3] << 8, x = y + b;
				if (x > i) {
					c && o0(0);
					break;
				}
				s && l(f + b), n.set(e.subarray(y, x), f), t.b = f += b, t.p = d = x * 8, t.f = u;
				continue;
			}
			if (v == 1) p = g1, m = _1, h = 9, g = 5;
			else if (v == 2) {
				var ee = t0(e, d, 31) + 257, te = t0(e, d + 10, 15) + 4, S = ee + t0(e, d + 5, 31) + 1;
				d += 14;
				for (var C = new g_(S), ne = new g_(19), re = 0; re < te; ++re) ne[r1[re]] = t0(e, d + re * 3, 7);
				d += te * 3;
				for (var ie = e0(ne), ae = (1 << ie) - 1, oe = p1(ne, ie, 1), re = 0; re < S;) {
					var se = oe[t0(e, d, ae)];
					d += se & 15;
					var y = se >> 4;
					if (y < 16) C[re++] = y;
					else {
						var ce = 0, le = 0;
						for (y == 16 ? (le = 3 + t0(e, d, 3), d += 2, ce = C[re - 1]) : y == 17 ? (le = 3 + t0(e, d, 7), d += 3) : y == 18 && (le = 11 + t0(e, d, 127), d += 7); le--;) C[re++] = ce;
					}
				}
				var ue = C.subarray(0, ee), de = C.subarray(ee);
				h = e0(ue), g = e0(de), p = p1(ue, h, 1), m = p1(de, g, 1);
			} else o0(1);
			if (d > _) {
				c && o0(0);
				break;
			}
		}
		s && l(f + 131072);
		for (var fe = (1 << h) - 1, pe = (1 << g) - 1, me = d;; me = d) {
			var ce = p[n0(e, d) & fe], w = ce >> 4;
			if ((d += ce & 15) > _) {
				c && o0(0);
				break;
			}
			if (ce || o0(2), w < 256) n[f++] = w;
			else if (w == 256) {
				me = d, p = null;
				break;
			} else {
				var he = w - 254;
				if (w > 264) {
					var re = w - 257, ge = t1[re];
					he = t0(e, d, (1 << ge) - 1) + o1[re], d += ge;
				}
				var _e = m[n0(e, d) & pe], T = _e >> 4;
				_e || o0(3), d += _e & 15;
				var de = l1[T];
				if (T > 3) {
					var ge = n1[T];
					de += n0(e, d) & (1 << ge) - 1, d += ge;
				}
				if (d > _) {
					c && o0(0);
					break;
				}
				s && l(f + 131072);
				var et = f + he;
				if (f < de) {
					var tt = a - de, nt = Math.min(de, et);
					for (tt + f < 0 && o0(3); f < nt; ++f) n[f] = r[tt + f];
				}
				for (; f < et; ++f) n[f] = n[f - de];
			}
		}
		t.l = p, t.p = me, t.b = f, t.f = u, p && (u = 1, t.m = h, t.d = m, t.n = g);
	} while (!u);
	return f != n.length && o ? i0(n, 0, f) : n.subarray(0, f);
}, c0 = /*#__PURE__*/ new g_(0), l0 = function(e, t) {
	return e[t] | e[t + 1] << 8;
}, u0 = function(e, t) {
	return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, d0 = function(e, t) {
	return u0(e, t) + u0(e, t + 4) * 4294967296;
};
function f0(e, t) {
	return s0(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var p0 = typeof TextDecoder < "u" && /*#__PURE__*/ new TextDecoder();
try {
	p0.decode(c0, { stream: !0 });
} catch {}
var m0 = function(e) {
	for (var t = "", n = 0;;) {
		var r = e[n++], i = (r > 127) + (r > 223) + (r > 239);
		if (n + i > e.length) return {
			s: t,
			r: i0(e, n - 1)
		};
		i ? i == 3 ? (r = ((r & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | r >> 10, 56320 | r & 1023)) : i & 1 ? t += String.fromCharCode((r & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((r & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(r);
	}
};
function h0(e, t) {
	if (t) {
		for (var n = "", r = 0; r < e.length; r += 16384) n += String.fromCharCode.apply(null, e.subarray(r, r + 16384));
		return n;
	}
	if (p0) return p0.decode(e);
	var i = m0(e), a = i.s, n = i.r;
	return n.length && o0(8), a;
}
var g0 = function(e, t) {
	return t + 30 + l0(e, t + 26) + l0(e, t + 28);
}, _0 = function(e, t, n) {
	var r = l0(e, t + 28), i = l0(e, t + 30), a = h0(e.subarray(t + 46, t + 46 + r), !(l0(e, t + 8) & 2048)), o = t + 46 + r, s = ev(e, o, i, n, u0(e, t + 20), u0(e, t + 24), u0(e, t + 42)), c = s[0], l = s[1], u = s[2];
	return [
		l0(e, t + 10),
		c,
		l,
		a,
		o + i + l0(e, t + 32),
		u
	];
}, ev = function(e, t, n, r, i, a, o) {
	var s = i == 0xffffffff, c = a == 0xffffffff, l = o == 0xffffffff, u = t + n, d = s + c + l;
	if (r && d) {
		for (; t + 4 < u; t += 4 + l0(e, t + 2)) if (l0(e, t) == 1) return [
			s ? d0(e, t + 4 + 8 * c) : i,
			c ? d0(e, t + 4) : a,
			l ? d0(e, t + 4 + 8 * (c + s)) : o,
			1
		];
		r < 2 && o0(13);
	}
	return [
		i,
		a,
		o,
		0
	];
}, 
// src/lib/utils/viewer/assetBase.ts
tv = "", nv = (e) => tv + e, 
// src/lib/utils/viewer/animationCache.ts
Q = /* @__PURE__ */ new Map(), rv = /* @__PURE__ */ new Map(), iv = /* @__PURE__ */ "/animations/captainFalcon.zip,/animations/donkeyKong.zip,/animations/fox.zip,/animations/mrGameAndWatch.zip,/animations/kirby.zip,/animations/bowser.zip,/animations/link.zip,/animations/luigi.zip,/animations/mario.zip,/animations/marth.zip,/animations/mewtwo.zip,/animations/ness.zip,/animations/peach.zip,/animations/pikachu.zip,/animations/iceClimbers.zip,/animations/jigglypuff.zip,/animations/samus.zip,/animations/yoshi.zip,/animations/zelda.zip,/animations/sheik.zip,/animations/falco.zip,/animations/youngLink.zip,/animations/doctorMario.zip,/animations/roy.zip,/animations/pichu.zip,/animations/ganondorf.zip".split(",");
function av(e) {
	for (let t of e) t >= 0 && !Q.has(t) && ov(t).catch(() => void 0);
}
async function ov(e) {
	let t = Q.get(e);
	if (t) return t;
	let n = rv.get(e);
	if (n) return n;
	let r = iv[e];
	if (!r) return {};
	let i = lv(nv(r)).then((t) => (Q.set(e, t), rv.delete(e), t)).catch((t) => {
		throw rv.delete(e), t;
	});
	return rv.set(e, i), i;
}
var sv;
async function cv(e) {
	return (await (sv ??= lv(nv("/animations/hands.zip")).catch(() => (sv = void 0, {}))))[iv[e]?.slice(12, -4)];
}
async function lv(e) {
	let t = await fetch(e, { headers: { "ngrok-skip-browser-warning": "true" } }), n = function(e, t) {
		for (var n = {}, r = e.length - 22; u0(e, r) != 0x6054b50; --r) (!r || e.length - r > 65558) && o0(13);
		var i = l0(e, r + 8);
		if (!i) return {};
		var a = u0(e, r + 16), o = u0(e, r - 20) == 0x7064b50;
		if (o) {
			var s = u0(e, r - 12);
			(o = u0(e, s) == 0x6064b50) && (i = u0(e, s + 32), a = u0(e, s + 48));
		}
		for (var c = 0; c < i; ++c) {
			var l = _0(e, a, o), u = l[0], d = l[1], f = l[2], p = l[3], m = l[4], h = g0(e, l[5]);
			a = m, u ? u == 8 ? n[p] = f0(e.subarray(h, h + d), { out: new g_(f) }) : o0(14, "unknown compression type " + u) : n[p] = i0(e, h, h + d);
		}
		return n;
	}(new Uint8Array(await t.arrayBuffer()));
	return Object.fromEntries(Object.entries(n).map(([e, t]) => [e.replace(".json", ""), JSON.parse(h0(t))]));
}
// src/lib/utils/viewer/ids.ts
var uv = /* @__PURE__ */ "Captain Falcon,Donkey Kong,Fox,Mr. Game & Watch,Kirby,Bowser,Link,Luigi,Mario,Marth,Mewtwo,Ness,Peach,Pikachu,Ice Climbers,Jigglypuff,Samus,Yoshi,Zelda,Sheik,Falco,Young Link,Dr. Mario,Roy,Pichu,Ganondorf,Master Hand,Wireframe Male,Wireframe Female,Giga Bowser,Crazy Hand,Sandbag,Popo".split(","), dv = /* @__PURE__ */ "Mario,Fox,Captain Falcon,Donkey Kong,Kirby,Bowser,Link,Sheik,Ness,Peach,Popo,Nana,Pikachu,Samus,Yoshi,Jigglypuff,Mewtwo,Luigi,Marth,Zelda,Young Link,Dr. Mario,Falco,Pichu,Mr. Game & Watch,Ganondorf,Roy,Master Hand,Crazy Hand,Wireframe Male (Boy),Wireframe Female (Girl),Giga Bowser,Sandbag".split(","), fv = /* @__PURE__ */ "DeadDown.DeadLeft.DeadRight.DeadUp.DeadUpStar.DeadUpStarIce.DeadUpFall.DeadUpFallHitCamera.DeadUpFallHitCameraFlat.DeadUpFallIce.DeadUpFallHitCameraIce.Sleep.Rebirth.RebirthWait.Wait.WalkSlow.WalkMiddle.WalkFast.Turn.TurnRun.Dash.Run.RunDirect.RunBrake.KneeBend.JumpF.JumpB.JumpAerialF.JumpAerialB.Fall.FallF.FallB.FallAerial.FallAerialF.FallAerialB.FallSpecial.FallSpecialF.FallSpecialB.DamageFall.Squat.SquatWait.SquatRv.Landing.LandingFallSpecial.Attack11.Attack12.Attack13.Attack100Start.Attack100Loop.Attack100End.AttackDash.AttackS3Hi.AttackS3HiS.AttackS3S.AttackS3LwS.AttackS3Lw.AttackHi3.AttackLw3.AttackS4Hi.AttackS4HiS.AttackS4S.AttackS4LwS.AttackS4Lw.AttackHi4.AttackLw4.AttackAirN.AttackAirF.AttackAirB.AttackAirHi.AttackAirLw.LandingAirN.LandingAirF.LandingAirB.LandingAirHi.LandingAirLw.DamageHi1.DamageHi2.DamageHi3.DamageN1.DamageN2.DamageN3.DamageLw1.DamageLw2.DamageLw3.DamageAir1.DamageAir2.DamageAir3.DamageFlyHi.DamageFlyN.DamageFlyLw.DamageFlyTop.DamageFlyRoll.LightGet.HeavyGet.LightThrowF.LightThrowB.LightThrowHi.LightThrowLw.LightThrowDash.LightThrowDrop.LightThrowAirF.LightThrowAirB.LightThrowAirHi.LightThrowAirLw.HeavyThrowF.HeavyThrowB.HeavyThrowHi.HeavyThrowLw.LightThrowF4.LightThrowB4.LightThrowHi4.LightThrowLw4.LightThrowAirF4.LightThrowAirB4.LightThrowAirHi4.LightThrowAirLw4.HeavyThrowF4.HeavyThrowB4.HeavyThrowHi4.HeavyThrowLw4.SwordSwing1.SwordSwing3.SwordSwing4.SwordSwingDash.BatSwing1.BatSwing3.BatSwing4.BatSwingDash.ParasolSwing1.ParasolSwing3.ParasolSwing4.ParasolSwingDash.HarisenSwing1.HarisenSwing3.HarisenSwing4.HarisenSwingDash.StarRodSwing1.StarRodSwing3.StarRodSwing4.StarRodSwingDash.LipStickSwing1.LipStickSwing3.LipStickSwing4.LipStickSwingDash.ItemParasolOpen.ItemParasolFall.ItemParasolFallSpecial.ItemParasolDamageFall.LGunShoot.LGunShootAir.LGunShootEmpty.LGunShootAirEmpty.FireFlowerShoot.FireFlowerShootAir.ItemScrew.ItemScrewAir.DamageScrew.DamageScrewAir.ItemScopeStart.ItemScopeRapid.ItemScopeFire.ItemScopeEnd.ItemScopeAirStart.ItemScopeAirRapid.ItemScopeAirFire.ItemScopeAirEnd.ItemScopeStartEmpty.ItemScopeRapidEmpty.ItemScopeFireEmpty.ItemScopeEndEmpty.ItemScopeAirStartEmpty.ItemScopeAirRapidEmpty.ItemScopeAirFireEmpty.ItemScopeAirEndEmpty.LiftWait.LiftWalk1.LiftWalk2.LiftTurn.GuardOn.Guard.GuardOff.GuardSetOff.GuardReflect.DownBoundU.DownWaitU.DownDamageU.DownStandU.DownAttackU.DownFowardU.DownBackU.DownSpotU.DownBoundD.DownWaitD.DownDamageD.DownStandD.DownAttackD.DownFowardD.DownBackD.DownSpotD.Passive.PassiveStandF.PassiveStandB.PassiveWall.PassiveWallJump.PassiveCeil.ShieldBreakFly.ShieldBreakFall.ShieldBreakDownU.ShieldBreakDownD.ShieldBreakStandU.ShieldBreakStandD.FuraFura.Catch.CatchPull.CatchDash.CatchDashPull.CatchWait.CatchAttack.CatchCut.ThrowF.ThrowB.ThrowHi.ThrowLw.CapturePulledHi.CaptureWaitHi.CaptureDamageHi.CapturePulledLw.CaptureWaitLw.CaptureDamageLw.CaptureCut.CaptureJump.CaptureNeck.CaptureFoot.EscapeF.EscapeB.Escape.EscapeAir.ReboundStop.Rebound.ThrownF.ThrownB.ThrownHi.ThrownLw.ThrownLwWomen.Pass.Ottotto.OttottoWait.FlyReflectWall.FlyReflectCeil.StopWall.StopCeil.MissFoot.CliffCatch.CliffWait.CliffClimbSlow.CliffClimbQuick.CliffAttackSlow.CliffAttackQuick.CliffEscapeSlow.CliffEscapeQuick.CliffJumpSlow1.CliffJumpSlow2.CliffJumpQuick1.CliffJumpQuick2.AppealR.AppealL.ShoulderedWait.ShoulderedWalkSlow.ShoulderedWalkMiddle.ShoulderedWalkFast.ShoulderedTurn.ThrownFF.ThrownFB.ThrownFHi.ThrownFLw.CaptureCaptain.CaptureYoshi.YoshiEgg.CaptureKoopa.CaptureDamageKoopa.CaptureWaitKoopa.ThrownKoopaF.ThrownKoopaB.CaptureKoopaAir.CaptureDamageKoopaAir.CaptureWaitKoopaAir.ThrownKoopaAirF.ThrownKoopaAirB.CaptureKirby.CaptureWaitKirby.ThrownKirbyStar.ThrownCopyStar.ThrownKirby.BarrelWait.Bury.BuryWait.BuryJump.DamageSong.DamageSongWait.DamageSongRv.DamageBind.CaptureMewtwo.CaptureMewtwoAir.ThrownMewtwo.ThrownMewtwoAir.WarpStarJump.WarpStarFall.HammerWait.HammerWalk.HammerTurn.HammerKneeBend.HammerFall.HammerJump.HammerLanding.KinokoGiantStart.KinokoGiantStartAir.KinokoGiantEnd.KinokoGiantEndAir.KinokoSmallStart.KinokoSmallStartAir.KinokoSmallEnd.KinokoSmallEndAir.Entry.EntryStart.EntryEnd.DamageIce.DamageIceJump.CaptureMasterhand.CapturedamageMasterhand.CapturewaitMasterhand.ThrownMasterhand.CaptureKirbyYoshi.KirbyYoshiEgg.CaptureLeadead.CaptureLikelike.DownReflect.CaptureCrazyhand.CapturedamageCrazyhand.CapturewaitCrazyhand.ThrownCrazyhand.BarrelCannonWait".split("."), 
// src/lib/utils/viewer/characters/bowser.ts
pv = {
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
mv = {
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
hv = {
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
gv = {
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
_v = {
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
ey = {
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
ty = {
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
ny = {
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
ry = {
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
iy = "SpecialNStart SpecialNLoop SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd", ay = "SpecialN SpecialAirN", oy = "SpecialNStart SpecialNLoop SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd SpecialAirNEnd", sy = [
	["Mr", ay],
	["Lk", iy],
	["Ss", "SpecialNStart SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialAirN"],
	["Ys", "SpecialN1 SpecialN2 SpecialN2 SpecialN2 SpecialN2 SpecialAirN1 SpecialAirN2 SpecialAirN2 SpecialAirN2 SpecialAirN2"],
	["Fx", iy],
	["Pk", ay],
	["Lg", ay],
	["Ca", ay],
	["Ns", "SpecialNStart SpecialNHold SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNHold SpecialAirNEnd SpecialAirNEnd"],
	["Kp", "SpecialNStart SpecialN SpecialNEnd SpecialAirNStart SpecialAirN SpecialAirNEnd"],
	["Pe", "SpecialLw SpecialLwHit SpecialAirLw SpecialAirLwHit"],
	["Pp", ay],
	["Dk", "SpecialNStart SpecialNLoop SpecialNCansel SpecialN SpecialN SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirN SpecialAirN"],
	["Zd", ay],
	["Sk", "SpecialNStart SpecialNLoop SpecialNCancel SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirNEnd"],
	["", "- - - - - - - - - - - - - - - - -"],
	["Ms", oy],
	["Ss", "SpecialNStart SpecialNHold SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialNHold SpecialNHold SpecialNCancel SpecialAirN"],
	["Gw", ay],
	["Mr", ay],
	["Lk", iy],
	["Fc", iy],
	["Pk", ay],
	["Gn", ay],
	["Ms", oy]
].flatMap(([e, t]) => t.split(" ").map((t) => e + t)).map((e, t) => [399 + t, e]), $ = {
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
		...sy
	])
}, 
// src/lib/utils/viewer/characters/index.ts
cy = [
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
	ey,
	mv,
	gv,
	$,
	pv,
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
	ny,
	ny,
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
	ry,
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
	hv,
	_v,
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
	ty,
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
ly = ["#f97316", "#fde047"], uy = ["#16a34a", "#bbf7d0"], dy = ["#6d28d9", "#c4b5fd"], fy = "#facc15", py = "#bae6fd", my = "#ffffff", hy = "#cbd5e1", gy = "#a16207", _y = (e, t, n = t / 4) => e.left == null || e.left > t ? n : t - e.left, e2 = (e) => {
	let t = Math.cos(e.dir * Math.PI / 180) < -.001;
	return {
		flip: t,
		turn: t ? 180 - e.dir : e.dir
	};
}, t2 = (e, t) => ({
	flip: !1,
	turn: -(e.frame * t + e.id * 40) * (Math.cos(e.dir * Math.PI / 180) < 0 ? -1 : 1)
}), n2 = (e, t, n, r = 0) => e.owner ? {
	x: e.owner.x + e.owner.facing * t,
	y: e.owner.y + n,
	flip: e.owner.facing < 0,
	turn: r
} : {
	x: e.x,
	y: e.y,
	flip: e.facing < 0,
	turn: r
}, r2 = (e, t, n, r = 0, i = 0) => ({
	...n2(e, t, n, r),
	...e.owner?.hands?.[i] ?? e.owner?.hands?.[0]
}), i2 = (e, t, n) => {
	let r = e.owner?.hands?.[t], i = e.owner?.hands?.[n];
	return r && i ? {
		far: Math.hypot(i.x - r.x, i.y - r.y),
		turn: Math.atan2(i.y - r.y, (i.x - r.x) * e.owner.facing) * 180 / Math.PI
	} : null;
}, a2 = (e, t, n, r) => r2(e, t, n, i2(e, 0, 2)?.turn ?? r), o2 = (e, t, n = 0) => {
	let r = Math.cos(e.turn * Math.PI / 180), i = Math.sin(e.turn * Math.PI / 180);
	return {
		...e,
		x: e.x + (e.flip ? -1 : 1) * (t * r - n * i),
		y: e.y + t * i + n * r
	};
}, s2 = (e, t, n, r, i) => r + (i - r) * W(e.owner?.counter ?? n, t, n), c2 = (e, ...t) => !!e.owner && t.includes(e.owner.action), l2 = (e, t, n, r) => [
	K(X(e * (1.3 + .1 * U(r, 8))), t, .35),
	G(X(e), t),
	J("light", K(X(e * .62, -e * .1, e * .1), n)),
	K(X(e * .3, -e * .2, e * .2), my)
], u2 = (e, t) => (n) => ({
	turn: n.dir,
	shapes: [K(`M${-e} 0L-2 -1.1H0.4L1.6 0L0.4 1.1H-2Z`, t), K(`M${-e * .75} 0L-2 -0.45H0.2L0.8 0L0.2 0.45H-2Z`, my)]
}), d2 = (e) => (t) => {
	if (t.state === 5) return _g(_y(t, 80, 5), 34, 10, ly);
	let n = t.left != null && t.left < 60 && t.frame % 8 < 4, r = t.state === 0 && c2(t, 358, 359);
	return {
		...t.state === 0 ? r2(t, r ? 1 : 4, r ? 13 : 8) : t.state === 4 ? t2(t, 9) : t2(t, t.still ? 0 : 6),
		shapes: [
			q("M0 2Q0.4 3.8 1.8 3.9", gy, .6),
			G(dg(-.8, 1.6, 1.6, 1), "#64748b"),
			n ? J("light", G(X(2.2), "#dc2626")) : G(X(2.2), e),
			K(Y(.6, .9, -.8, .8), my, .6),
			K(Z(5, 1.1, .45, t.frame * 25, 1.9, 4), t.frame % 6 < 3 ? fy : "#f97316")
		]
	};
}, f2 = (e, t) => (n) => ({
	...n.state === 0 ? o2(r2(n, -4, 9, 0, 1), 2.5 * e, 2.4 * e) : t2(n, 38),
	size: e,
	shapes: [G("M-3.2 -2.6L-0.9 1.7Q0 3 0.9 1.7L3.2 -2.6L1.9 -3.1L0 0.2L-1.9 -3.1Z", t), J("light", q("M-2.5 -2.7L-1.9 -1.5M2.5 -2.7L1.9 -1.5", "#b91c1c", .7))]
}), p2 = [
	q("M-6.6 0H-0.6", gy, .6),
	G("M1.4 0L-1 1L-0.4 0L-1 -1Z", hy),
	J("light", K("M-6.8 0L-7.8 1.1H-6L-5 0L-6 -1.1H-7.8Z", "#e2e8f0"))
], m2 = (e) => (t) => {
	let n = e && (t.state !== 4 || (t.left ?? 0) > 0);
	return {
		...t.state === 0 ? o2(r2(t, 1.5, 9.5, i2(t, 1, 0)?.turn ?? 0, 1), 6.8) : t.state === 4 ? {
			flip: t.facing < 0,
			turn: -28
		} : e2(t),
		opacity: t.state === 4 ? .8 : 1,
		shapes: [...p2, ...n ? pg(1.4, 5, t.frame, ly) : []]
	};
}, h2 = (e) => (t) => {
	let n = t.state % 3, r = t.owner?.counter ?? 0, i = n === 1 || n === 0 && r >= 10 ? i2(t, 1, 0) : null, a = i ? i.far / e : 0, o = W(a, 3, 10), s = -2.4 - 2.2 * o, c = 5.6 - 1.1 * o, l = i ? -a : s + (n === 2 ? 1.6 * Math.cos(r * Math.PI / 2) * (1 - W(r, 0, 10)) : 0);
	return {
		...r2(t, 3.5, 9.5, i?.turn ?? 0),
		size: e,
		shapes: [q(`M${H(s)} ${H(c)}Q${H(.9 + .5 * o)} ${H(c * .62)} 0 0Q${H(.9 + .5 * o)} ${H(-c * .62)} ${H(s)} ${H(-c)}`, gy, .9), J("light", q(`M${H(s)} ${H(c)}${i ? "L" : "Q"}${H(i ? l : 2 * l - s)} 0${i ? "L" : " "}${H(s)} ${H(-c)}`, "#e2e8f0", .25))]
	};
}, g2 = (e, t, n, r = 0) => (i) => {
	let a = i.owner?.counter ?? 14, o = i.state >= 6, s = c2(i, 357, 358, 360, 361);
	if (i.state === 0) return null;
	let c = o ? e * .6 : i.state === 1 ? e * W(a, s ? 7 : 9, s ? 13 : 15) : i.state === 3 ? e * (1 - .75 * W(a, 17, 50)) : e * .25;
	if (c < 1.5) return null;
	let l = Array.from({ length: Math.floor(c / 2.2) }, (e, t) => Y(.95, t % 2 ? .25 : .65, t * 2.2 + 1, .5 * U(i.frame, 10, t / 9))).join("");
	return {
		...r2(i, 4, 9, o ? 15 : 0, r),
		shapes: [J("color", q(l, t, .45)), n(c)]
	};
}, _2 = (e) => G(`M${H(e + 2.4)} 0L${H(e - .4)} 1.2L${H(e + .3)} 0L${H(e - .4)} -1.2Z`, "#e2e8f0"), e4 = (e) => (t) => ({
	...a2(t, 5, 10, c2(t, 221) ? 80 : c2(t, 222) ? -80 : c2(t, 220) ? 160 : 0),
	shapes: [G("M-0.9 -0.8H0.5L0.9 0.4H4.6V2H-1.1Z", "#94a3b8"), K(dg(2.4, 1, 2, .5), e)]
}), t4 = G("M2.4 0L-1.6 0.5L-2.4 0L-1.6 -0.5Z", "#e2e8f0"), n4 = (e) => e.state === 2 ? {
	flip: e.facing < 0,
	turn: -50,
	y: e.y + 1.2,
	opacity: .4 + .6 * _h((e.left ?? 120) / 40),
	shapes: [t4]
} : e.state === 4 ? {
	...t2(e, 33),
	shapes: [t4]
} : {
	...e2(e),
	shapes: [K("M-8 0L-2 0.3V-0.3Z", my, .5), t4]
}, r4 = (e) => {
	let t = _h(e.owner?.needles ?? 1, 1, 6), n = Math.min(28, 95 / Math.max(1, t - 1));
	return {
		...r2(e, -8, 11, i2(e, 1, 2)?.turn ?? 110, 1),
		size: .85,
		shapes: Array.from({ length: t }, (e, r) => {
			let i = (r - (t - 1) / 2) * n;
			return {
				...t4,
				d: ug([
					lg(5, i),
					lg(1.6, i + 14),
					lg(.6, i),
					lg(1.6, i - 14)
				])
			};
		})
	};
}, i4 = (e, t) => (n) => {
	if (n.state === 0) return { shapes: [K(Y(9, 3.4, -4, 0) + Y(7, 4.6, 4, 1.6) + Y(9, 3, 7, -.6), "#475569", .9), J("light", q(gg(4, 3, 8, n.frame), t, .6))] };
	let r = hg(n.state === 1 ? Math.min(_y(n, e, 8) * 5, 40) : 40, 3.2, n.frame + n.id, 7);
	return {
		turn: 90,
		opacity: n.state === 2 ? .35 + .65 * _h((n.left ?? 8) / 8) : 1,
		shapes: [
			q(r, t, 3.4, .45),
			q(r, t, 1.8),
			q(r, my, .8),
			K(Z(6, 4.4, .45, n.frame * 17), t, .8),
			K(X(1.8), my)
		]
	};
}, a4 = (e) => (t) => ({
	size: e,
	shapes: [
		K(X(2.4 + .4 * U(t.frame, 6)), fy, .4),
		q(gg(6, .8, 3.6, t.frame), "#eab308", .9),
		q(gg(6, .8, 3.4, t.frame), my, .35),
		K(X(1.1), my)
	]
}), o4 = (e) => (t) => ({
	size: e,
	shapes: [q(ug([
		[-2.4, 0],
		[-1.1, 2.4 + U(t.frame, 5)],
		[0, .6],
		[1, 3.4 + U(t.frame, 7)],
		[2.4, 0]
	], !1), "#eab308", 1), q(ug([
		[-2.4, 0],
		[-1.1, 2.2 + U(t.frame, 5)],
		[0, .6],
		[1, 3 + U(t.frame, 7)],
		[2.4, 0]
	], !1), my, .4)]
}), s4 = (e) => (t) => {
	let n = t.owner?.counter ?? 14, r = W(n, 5, 11) * (1 - .7 * W(n, 24, 34));
	if (r < .1) return null;
	let i = 9 * r, a = U(t.frame, 12);
	return {
		...r2(t, 2.5, 10.5),
		shapes: [G(`M0 0.6Q${H(i * .5)} ${H(2 + a)} ${H(i)} ${H(1 + a * .8)}Q${H(i * 1.12)} -4 ${H(i * .92)} ${H(-8 - a)}Q${H(i * .55)} -6.4 ${H(i * .3)} -7.6Q${H(i * .1)} -4 0 0.6Z`, e), q(`M${H(i * .45)} ${H(1 + a * .6)}Q${H(i * .6)} -3.4 ${H(i * .52)} -6.6`, "#000000", .35, .25)]
	};
}, c4 = (e) => {
	let t = _y(e, 80) / 45;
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
			let [n, r] = lg(e === 7 ? 0 : 2.5 + 6 * Math.sqrt(t) * (.6 + .6 * eg(e)), e * 52 + 15);
			return K(X(2.2 + 2.6 * Math.sqrt(t) * (.6 + .6 * eg(e + 7)), n, r + 5), e % 2 ? "#e7e5e4" : "#d6d3d1");
		})
	};
}, l4 = (e) => {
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
	].map(([e, n, r]) => K(X(r * t, e * t, n * t), "#22c55e"))];
}, u4 = (e) => {
	if (e.state !== 2) return e.state === 0 ? {
		...o2(r2(e, 0, 12, 0, 1), .8, 2),
		shapes: l4(3.4)
	} : {
		...t2(e, 14),
		shapes: l4(3.4)
	};
	let t = _y(e, 20, 4) / 20;
	return {
		opacity: 1 - t ** 3,
		shapes: [K(Z(9, 8.5 * (.5 + .5 * Math.sqrt(t)), .65, e.id * 9), "#fef08a", .8 * (1 - W(t, .1, .5))), ...[
			0,
			1,
			2,
			3,
			4,
			5,
			6
		].map((e) => {
			let [n, r] = lg(2 + 7 * Math.sqrt(t), e * 51 + 12);
			return G(ug([
				lg(1.5, e * 70 + t * 200),
				lg(1.5, e * 70 + 110 + t * 200),
				lg(1.3, e * 70 + 230 + t * 200)
			].map(([e, i]) => [e + n, i + r - 4 * t * t])), e % 3 ? "#fefce8" : "#22c55e");
		})]
	};
}, d4 = [
	1.2,
	1.6,
	2,
	2.4,
	2.8,
	3.2,
	3.6,
	4.7
], f4 = (e) => {
	let t = d4[Math.min(7, e.charge)] ?? 1.2, n = e.state === 0 ? 1 + .12 * U(e.frame, 6) : 1;
	return {
		...e.state === 0 ? r2(e, 7.5, 9, 0, 1) : { turn: e.dir },
		shapes: [
			...e.state ? [K(fg(t * 1.15, t * 4, e.frame), "#0ea5e9", .45)] : [],
			...l2(t * n, "#0ea5e9", "#a5f3fc", e.frame),
			...e.charge > 5 ? [J("color", q(gg(5, t, t * 1.7, e.frame), my, .4))] : []
		]
	};
}, p4 = (e) => {
	let t = (900 + Math.min(7, e.charge) * 220) / 256, n = e.state === 9 ? 2 : t, r = e.state === 0 ? 0 : 1.2 * U(e.frame, 14);
	return {
		...e.state === 0 ? r2(e, -7, 8, 0, 1) : {
			turn: e.dir,
			y: e.y + r
		},
		shapes: [
			K(Z(11, n * 1.22, .8, e.frame * 13), "#7c3aed", .5),
			J("color", G(X(n), "#4c1d95")),
			...[
				0,
				120,
				240
			].map((t) => J("light", q(ug([
				0,
				25,
				50,
				75,
				100
			].map((r) => lg(n * (.8 - r / 160), t + r - e.frame * 15)), !1), dy[1], n * .13, .85))),
			K(X(n * .16), my, .9)
		]
	};
}, m4 = (e) => {
	let t = e.state === 1 || e.state === 3;
	return e.state >= 2 ? _g(_y(e, 80, 5), 32, t ? 9 : 6.5, ly) : {
		...e2(e),
		size: t ? 1.25 : 1,
		shapes: [
			K(fg(.9, 5, e.frame, -2.6), "#f97316"),
			G("M-2.8 -1.1H1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1H-2.8Z", t ? "#16a34a" : "#cbd5e1"),
			G("M-2.8 1.1L-3.9 2.2H-2.2L-1.2 1.1ZM-2.8 -1.1L-3.9 -2.2H-2.2L-1.2 -1.1Z", "#dc2626"),
			G("M1 -1.1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1Z", "#dc2626")
		]
	};
}, h4 = "M-1.2 -2.3Q0 -3.2 1.2 -2.3", g4 = "M0 -2.4V-2.9", _4 = Y(.45, .4, 0, -2.7), e3 = [
	`M-0.8 0.3V-1.4M0.8 0.3V-1.4${h4}`,
	`M-1.9 0H-0.7M-1.2 0V-1.5M0.7 0H1.9M1.2 0V-1.5${g4}`,
	`M-2.1 -0.7H-0.6M0.6 -0.7H2.1${g4}`,
	`${Y(.85, 1.05, -1.2, -.7)}${Y(.85, 1.05, 1.2, -.7)}${_4}`,
	`M-1.9 -1.4Q-1.2 1.6 -0.5 -1.4M0.5 -1.4Q1.2 1.6 1.9 -1.4${_4}`,
	`M-1 0.3V-1.4M2.1 -0.1L0.7 -0.8L2.1 -1.4${g4}`,
	`M-1.1 -0.6V-0.8M1.1 -0.6V-0.8${h4}`,
	"M-2.1 -0.4L-0.8 0M-2.2 -1.4L-0.7 -0.9M2.1 -0.4L0.8 0M2.2 -1.4L0.7 -0.9M-1.3 -3Q0 -2 1.3 -3M-0.7 -2.1V-2.9M0 -1.9V-2.8M0.7 -2.1V-2.9"
], t3 = (e) => ({
	...e.state === 0 ? r2(e, 4.5, 8.5) : t2(e, e.still ? 0 : e.state === 4 ? 4 : 11),
	shapes: [
		G("M-0.3 1Q-3.1 2.1 -3 4.3Q-1 4 0 1.9Q0.5 4.7 2.5 4.7Q3 2.5 0.4 1Z", "#22c55e"),
		G("M0 -4.6Q-3.5 -3.2 -3.3 -0.7Q-2.9 1.5 0 1.4Q2.9 1.5 3.3 -0.7Q3.5 -3.2 0 -4.6Z", "#fdf2f8"),
		q(e3[e.face] ?? e3[0], "#1c1917", .5)
	]
}), n3 = (e) => {
	let t = e.state === 1 ? c2(e, 369) ? W(e.owner.counter, 5, 13) : 1 : 0, n = .8 + 5.4 * t, r = 5 + 2.6 * t, i = r - .9 * t;
	return {
		...a2(e, 3.4, 10, 75),
		shapes: [
			q("M-1.6 0H11.8", gy, .6),
			G(`M${H(r)} ${H(-n)}Q${H(r + 3.4 * t)} ${H(-n * .9)} 11.4 0Q${H(r + 3.4 * t)} ${H(n * .9)} ${H(r)} ${H(n)}Q${H(i)} ${H(n * .66)} ${H(r)} ${H(n * .33)}Q${H(i)} 0 ${H(r)} ${H(-n * .33)}Q${H(i)} ${H(-n * .66)} ${H(r)} ${H(-n)}Z`, "#f472b6"),
			K(`M${H(r)} ${H(-n * .33)}Q${H(r + 3 * t)} ${H(-n * .3)} 11.2 0Q${H(r + 3 * t)} ${H(n * .3)} ${H(r)} ${H(n * .33)}Q${H(i)} 0 ${H(r)} ${H(-n * .33)}Z`, "#fce7f3", .9)
		]
	};
}, r3 = (e) => ({
	...r2(e, 6.5, 4.5 + (c2(e, 366, 368) ? .5 * U(e.frame, 4) : 0)),
	shapes: [
		G("M-1.7 0.4L-1.9 -3.6H1.9L1.7 0.4Z", "#3b82f6"),
		G(Y(2.2, 1.9, 0, 1), "#fde2c8"),
		G("M-3.4 2.1Q-3.4 5.8 0 5.8Q3.4 5.8 3.4 2.1Q0 1 -3.4 2.1Z", "#fafafa"),
		K(X(1.1, 0, 4) + X(.7, -2.4, 3.2) + X(.7, 2.4, 3.2), "#dc2626"),
		K(Y(.25, .45, -.7, 1) + Y(.25, .45, .7, 1), "#1c1917")
	]
}), i3 = (e, ...t) => (n) => ({
	...e(n),
	shapes: t.map((e) => ({
		d: e(n),
		fill: n.owner?.color ?? "#18181b",
		stroke: "#000000",
		width: .2
	}))
}), a3 = i3((e) => r2(e, 6.5, 7), () => "M-1.6 -2.4H1.6V1.4H-1.6ZM-0.6 1.4H0.6V2.6H1.8V3.6H-0.6Z", (e) => [
	0,
	1,
	2,
	3
].map((t) => {
	let n = (e.frame + t * 3) % 12 / 12;
	return X(.35 + n * .7, 2.6 + n * 5, 3.1 + (t - 1.5) * n * 1.5);
}).join("")), o3 = i3((e) => r2(e, 11, 1 + 3.5 * W(e.owner?.counter ?? 8, 3, 6) * (1 - W(e.owner?.counter ?? 8, 9, 18)), 20 * W(e.owner?.counter ?? 8, 3, 6) * (1 - W(e.owner?.counter ?? 8, 9, 18))), () => Y(5, 1.1)), s3 = i3((e) => a2(e, 5, 9, s2(e, 14, 18, 110, 0)), () => "M-0.4 -0.6H6.5V0.6H-0.4Z", (e) => mg(3.6, 5.5, 3, e.frame, 6.8, -.8)), c3 = i3((e) => n2(e, 0, 15), () => "M-7 0Q-7 7 0 7.2Q7 7 7 0Q5 1.4 3.4 0Q1.7 1.4 0 0Q-1.7 1.4 -3.4 0Q-5 1.4 -7 0Z", () => "M-6.6 0L0 -6L0.3 -6L-3.2 0ZM6.6 0L0 -6L-0.3 -6L3.2 0Z"), l3 = i3((e) => r2(e, -7, 7, 0, 1), () => "M-3.6 -1.6Q-3.4 2.4 0.4 2.4Q3.6 2.2 3.6 -1.6Z", () => "M-3.4 -0.8L-6.6 0.9Q-7.2 -0.4 -6 -1.1L-3.4 -1.8Z", (e) => {
	let t = U(e.frame, 10) * .6;
	return dg(-2.4 + t, -3, 1.4, 1.6) + dg(1.4 - t, -3, 1.4, 1.6);
}), u3 = i3((e) => n2(e, 0, 17), (e) => Z(8, 3.6, .6, e.frame * 9), (e) => Z(8, 6, .18, e.frame * -13)), d3 = i3((e) => r2(e, 3, 9, s2(e, 12, 16, 120, -20), 1), () => "M0 -0.45H8V0.45H0Z", () => "M7 -2.6H10.4V2.6H7Z"), f3 = i3((e) => e.state === 1 ? {
	turn: 0,
	y: e.y + .8
} : t2(e, 16), () => "M-1.8 -1.2H1.8A1.2 1.2 0 0 1 1.8 1.2H-1.8A1.2 1.2 0 0 1 -1.8 -1.2Z"), p3 = i3(() => ({ turn: 0 }), (e) => {
	let t = -1.6 * U(_h(e.owner?.counter ?? 0, 0, 12), 24);
	return `M-5.5 1.8Q0 ${H(1.8 + 2 * t)} 5.5 1.8V2.5Q0 ${H(2.5 + 2 * t)} -5.5 2.5Z`;
}, () => [-6.6, 6.6].map((e) => X(1.1, e, 4.4) + dg(e - .8, -.4, 1.6, 3.8) + dg(e - 1, -2.6, .8, 2.4) + dg(e + .2, -2.6, .8, 2.4)).join("")), m3 = (e) => {
	if (e.state === 11) return _g(_y(e, 80, 5), 40, 13, ly);
	let t = e.state === 5, n = e.state === 2, r = t && e.frame % 12 < 6, i = (t, r) => G(Y(1.15, .65, n ? .35 + 1.8 * U(e.frame, 24, r) : t, -3.25 + (n ? .7 * Math.max(0, U(e.frame, 24, r + .25)) : 0)), fy);
	return {
		...e.state === 7 ? r2(e, 4.5, 8) : e.state === 9 ? t2(e, 9) : {
			flip: e.facing < 0,
			turn: n ? 4 * U(e.frame, 24) : 0
		},
		size: t ? 1.08 + .1 * U(e.frame, 12) : 1,
		shapes: [
			i(-.7, 0),
			q("M0 3.2Q-0.5 4 0.1 4.7", "#d6d3d1", .7),
			{
				...r ? J("light", G(X(3), "#dc2626")) : G(X(3), "#1c1f24"),
				stroke: "#6b7280"
			},
			G(dg(-1.3, 2.6, 2.6, .8), hy),
			K(Y(.5, 1, .9, .6) + Y(.42, 1, 2.1, .55), my),
			i(1.6, .5),
			J("light", K(Z(5, 1.1, .45, e.frame * 25, .2, 5), e.frame % 6 < 3 ? fy : "#f97316"))
		]
	};
}, h3 = (e) => {
	let t = e.state === 1 ? .7 * U(e.frame, 20) : e.state === 3 ? .7 * U(e.frame, 8) : 0;
	return {
		...e.state === 4 ? r2(e, 4.5, 8) : e.state === 5 ? t2(e, 9) : {
			flip: e.facing < 0,
			y: e.y + .25 * Math.abs(t)
		},
		shapes: [
			q("M-0.4 2.8Q-0.7 4.2 -1.8 5", "#44403c", .35),
			G("M-0.9 4.1L-2.6 4.3L-2.2 3ZM-0.9 4.1L0.6 5L0.7 3.6Z", "#dc2626"),
			G(Y(1.3, .6, -1 + t, -2.8) + Y(1.3, .6, 1.5 - t, -2.8), "#fbdcc2"),
			G("M-3.1 -0.8Q-3.2 3.1 -0.2 3.1Q2.7 3.1 2.8 -0.2Q2.8 -2.7 0.8 -2.7H-1.6Q-3.1 -2.6 -3.1 -0.8Z", "#fbdcc2"),
			G(Y(1.6, 1.3, 3.1, -.3), "#e8a87c"),
			q("M-0.4 1.9L0.8 1.7M1.7 1.8L2.6 1.6", "#1c1917", .6),
			q("M0.4 0.9V0.7M2 0.8V0.6", "#1c1917", .6),
			q("M-0.4 -0.5L-3.9 0.1M-0.4 -1.2L-3.8 -1.6", "#44403c", .3)
		]
	};
}, g3 = (e) => {
	let t = e.state === 3 || e.state === 4;
	return {
		flip: e.facing < 0,
		turn: t ? e.frame * 14 : 6 * U(e.frame, 60, e.id / 7),
		y: e.y + 1,
		shapes: [
			...t ? [] : [q(`M0 3.6V5.2M${H(-3.2 * U(e.frame, 6))} 5.4H${H(3.2 * U(e.frame, 6))}`, "#a1a1aa", .7)],
			G("M-3 -3.4Q-3.6 3.8 0 3.9Q3.6 3.8 3 -3.4Q0 -4.4 -3 -3.4Z", "#dc2626"),
			G(Y(1.9, 2.1, .5, 1), "#fafafa"),
			K(Y(.42, .6, -.2, 1.6) + Y(.42, .6, 1.3, 1.6) + Y(.4, .5, .55, .1), "#18181b")
		]
	};
}, _3 = (e) => ({
	flip: e.facing < 0,
	y: e.y + 6,
	opacity: .25 + .45 * _h((e.left ?? 2) / 4),
	shapes: [K("M9 0Q4 6 -14 4.6Q-6 2.4 -20 0.6Q-6 -0.6 -16 -3.6Q4 -6 9 0Z", "#60a5fa", .7), K("M7 0Q2 3.2 -9 2.2Q-2 0.6 -11 -1.4Q2 -3.2 7 0Z", "#dbeafe")]
}), e6 = {
	6: m3,
	7: h3,
	12: (e) => ({
		...e.state === 2 ? a2(e, 4.5, 8, 55) : e.state === 3 ? t2(e, 16) : {
			x: e.x - 7,
			y: e.y - 6
		},
		shapes: [
			K("M1 -1H15.6L16.6 0L15.6 1H1Z", "#f472b6", .55),
			K("M1 -0.45H15.2V0.45H1Z", my),
			G("M-2.2 -0.7H1V0.7H-2.2Z", "#71717a")
		]
	}),
	48: (e) => ({
		turn: e.dir,
		shapes: pg(2.3, 6, e.frame, ly)
	}),
	49: (e) => {
		let [t, n] = [
			["#dc2626", "#fafafa"],
			["#2563eb", "#facc15"],
			["#16a34a", "#fafafa"],
			["#facc15", "#dc2626"]
		][e.id % 4];
		return {
			...t2(e, 17),
			shapes: [
				G("M0 -1.35H1.4A1.35 1.35 0 0 1 1.4 1.35H0Z", t),
				J("light", G("M0 -1.35H-1.4A1.35 1.35 0 0 0 -1.4 1.35H0Z", n)),
				K("M-1.6 0.5H1.6V0.9H-1.6Z", my, .5)
			]
		};
	},
	50: (e) => ({
		...e2(e),
		y: e.y + 5,
		opacity: .25 + .75 * _h((e.left ?? 14) / 14),
		shapes: [G("M-1.6 -6.6Q5.4 0 -1.6 6.6Q1.4 0 -1.6 -6.6Z", "#7dd3fc"), K("M-0.2 -4.4Q3.6 0 -0.2 4.4Q1.8 0 -0.2 -4.4Z", my)]
	}),
	51: (e) => ({
		...a2(e, 2, 5.5, s2(e, 10, 17, 150, -10)),
		shapes: [
			G(dg(-1, -.5, 9, 1), gy),
			G("M7.4 -3.9H12.4V3.9H7.4Z", "#d97706"),
			K(dg(7.4, -3.2, 1, 6.4) + dg(11.4, -3.2, 1, 6.4), "#fbbf24")
		]
	}),
	52: (e) => ({
		...t2(e, 12),
		opacity: _h((e.left ?? 20) / 12),
		shapes: [G(Z(5, 3.6, .5), fy), K(Y(.35, .7, -.7, .5) + Y(.35, .7, .7, .5), "#1c1917")]
	}),
	54: u2(9, "#ef4444"),
	55: u2(11, "#3b82f6"),
	56: _3,
	57: _3,
	58: d2("#2f55c9"),
	59: d2("#2f55c9"),
	60: f2(1.1, "#eab308"),
	61: f2(.95, "#eab308"),
	62: g2(29, "#cbd5e1", _2),
	63: g2(25, "#cbd5e1", _2),
	64: m2(!1),
	65: m2(!0),
	66: (e) => ({
		turn: e.dir,
		shapes: [
			q(hg(5, 1.4, e.frame, 1.6), fy, 1.2),
			q(hg(5, 1.4, e.frame, 1.6), my, .4),
			K(Z(4, 1.7, .4, e.frame * 21, 5), "#f97316")
		]
	}),
	67: (e) => {
		let t = 5 + 10 * Math.min(1, (e.left ?? 60) / 25);
		return {
			y: e.y - 1.5,
			shapes: [
				G(mg(9, t, 3, e.frame), ly[0]),
				K(mg(6, t * .68, 3, e.frame + 4), ly[1]),
				K(mg(3, t * .35, 2, e.frame + 8), my, .8)
			]
		};
	},
	68: (e) => ({
		size: e.state === 0 ? .6 + .9 * _h(_y(e, 119, 60) / 119) : 1.5,
		shapes: [
			K(Z(8, 5, .55, e.frame * 7), uy[0], .45),
			...l2(2.4, "#22c55e", "#dcfce7", e.frame),
			q(gg(5, 2.6, 5, e.frame), uy[1], .35)
		]
	}),
	78: (e) => ({ shapes: [
		K(X(13 + U(e.frame, 6)), "#22c55e", .35),
		G(Z(12, 11, .7, e.frame * 6), "#4ade80"),
		K(Z(9, 7.5, .7, -e.frame * 9), "#dcfce7"),
		K(X(3.6), my)
	] }),
	69: (e) => ({ shapes: [
		K(X(3 + .4 * U(e.frame, 6)), "#60a5fa", .5),
		q(gg(6, 1.4, 4.4, e.frame), "#93c5fd", .7),
		G(X(1.8), "#3b82f6"),
		K(X(1.1), my)
	] }),
	...Object.fromEntries([
		70,
		71,
		72,
		73
	].map((e, t) => [e, ((e) => ({ shapes: [
		K(X(2.2 - t * .35), "#60a5fa", .55 - t * .08),
		q(gg(4, .4, 3 - t * .4, e.frame + t), "#bfdbfe", .5),
		K(X(1 - t * .15), my, .9)
	] }))])),
	74: e4("#ef4444"),
	75: e4("#3b82f6"),
	76: h2(1),
	77: h2(.8),
	79: n4,
	80: r4,
	81: i4(60, "#facc15"),
	82: i4(40, "#facc15"),
	83: s4("#facc15"),
	84: s4("#f8fafc"),
	85: c4,
	86: u4,
	88: (e) => ({
		...t2(e, 18),
		shapes: [G(Z(5, 2.4, .5), fy)]
	}),
	89: a4(1.15),
	90: o4(1.15),
	91: a4(1),
	92: o4(1),
	93: (e) => e.state === 3 ? _g(_y(e, 80, 5), 26, 6, ["#38bdf8", "#e0f2fe"]) : { shapes: [K(X(2.4 + .4 * U(e.frame, e.left != null && e.left < 20 ? 6 : 18)), "#38bdf8", .4), ...l2(1.7, "#0284c7", "#a5f3fc", e.frame)] },
	94: f4,
	95: m4,
	96: g2(38, "#38bdf8", (e) => K(X(1.3, e), "#e0f2fe"), 1),
	97: (e) => {
		let t = e.state === 0 ? 4 : e.state === 1 ? 22 * W(e.owner?.counter ?? 25, 16, 26) || 8 : e.state === 4 ? 9 : 26;
		return {
			...r2(e, 4, 9.5, 0, 1),
			shapes: [J("color", q(`M0 0${Array.from({ length: 16 }, (n, r) => `L${H(t * (r + 1) / 16)} ${H((r + 1) / 16 * 2.6 * U(e.frame, 16, -r / 10))}`).join("")}`, "#cbd5e1", .7))]
		};
	},
	98: (e) => ({ shapes: [G(Z(10, 6.5, .65, e.frame * 9), "#f472b6"), K(Z(8, 4, .65, -e.frame * 9), "#fce7f3")] }),
	99: t3,
	100: (e) => {
		let t = _y(e, 28, 12) / 28, n = 1.4 + 2.6 * Math.sqrt(t);
		return {
			turn: e.dir,
			opacity: 1 - t ** 4,
			shapes: pg(n, n * 2, e.frame + e.id * 3, ly)
		};
	},
	101: (e) => ({
		...a2(e, 3, 6, s2(e, 18, 23, 140, -10)),
		shapes: [G("M-0.4 -0.4H3L9 -1.1A1.1 1.1 0 0 1 9 1.1L3 0.4H-0.4Z", "#d6a35c"), K(dg(0, -.42, 1.6, .84), "#b91c1c")]
	}),
	102: (e) => {
		let t = e.owner?.counter ?? 20, n = i2(e, 0, 1), [r, i] = n ? lg(n.far, n.turn) : c2(e, 345, 346, 347) ? [-9 + 18 * W(t, 18, 34), -4.6] : lg(10, -20 + 200 * W(t, 6, 34));
		return {
			...r2(e, 1.5, 7),
			shapes: [
				J("color", q(`M0 0L${H(r)} ${H(i)}`, "#e2e8f0", .3)),
				G(X(1.9, r, i), "#dc2626"),
				K(Z(4, 1.5, .4, e.frame * 30, r, i), "#fecaca")
			]
		};
	},
	103: n3,
	104: r3,
	105: (e) => ({
		turn: e.dir,
		shapes: pg(2, 5, e.frame, uy)
	}),
	106: (e) => ({
		...e.state === 1 ? { flip: e.facing < 0 } : t2(e, e.state === 3 ? 7 : 0),
		opacity: e.left != null && e.left < 8 && e.state > 1 ? .5 : 1,
		shapes: [G("M-2.6 -1.9L-1.8 1.9L1.4 2.4L2.7 0.4L2.1 -2Z", py), K("M-1.8 1.9L-0.4 0.3L2.7 0.4L1.4 2.4Z", "#f0f9ff")]
	}),
	107: (e) => {
		let t = _y(e, 10, 4) / 11;
		return {
			turn: e.dir,
			opacity: .9 * (1 - t ** 3),
			shapes: [
				0,
				1,
				2
			].map((n) => J(n % 2 ? "light" : "color", K(X(1.2 + t * 1.8, (n - 1) * 2.2, (eg(e.id + n) - .5) * 3), n % 2 ? my : py, .75))).concat(K(Z(6, 1.4, .35, e.frame * 12), my))
		};
	},
	108: (e) => {
		let t = e.state === 1 ? 2.4 : 1.2 + 1.4 * _h(_y(e, 64, 30) / 64);
		return { shapes: [K(Z(7, t * 1.9, .6, e.frame * 11), "#f97316", .6), ...l2(t, "#dc2626", "#fdba74", e.frame)] };
	},
	109: (e) => _g(_y(e, 58, 6), 34, 8, ["#dc2626", "#fdba74"]),
	110: (e) => ({
		turn: e.dir,
		shapes: [K(Y(3, 1.1), "#a3e635", .5), G(Z(4, 1.9, .35, e.frame * 24), "#ecfccb")]
	}),
	111: (e) => ({
		turn: e.dir,
		shapes: [
			0,
			1,
			2,
			3,
			4
		].map((t) => K(X(.7 + .5 * eg(t), (t - 2) * 1.8, 3 * (eg(t + e.id) - .5)), t % 2 ? "#fef08a" : "#facc15", .85))
	}),
	112: p4,
	113: (e) => {
		let t = e.owner, n = t?.partner;
		if (!t || !n) return null;
		let r = n.x - t.x, i = n.y - t.y;
		return {
			x: t.x,
			y: t.y + 5,
			shapes: [J("color", q(`M0 0Q${H(r / 2)} ${H(i / 2 - 3)} ${H(r)} ${H(i)}`, "#fde68a", .6))]
		};
	},
	114: a3,
	115: o3,
	116: s3,
	117: c3,
	118: l3,
	119: u3,
	120: d3,
	122: f3,
	124: p3,
	210: g3
}, t6 = {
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
function n6(e, { frame: t, owner: n }) {
	let r = e.typeId ?? -1, i = e6[t6[r] ?? r];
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
var r6 = ["#f97316", "#fde047"], i6 = ["#7e22ce", "#e879f9"], a6 = "#ffffff", o6 = (e, t, n, r = 4) => W(e, t - 1, t + r - 1) * (1 - W(e, n - r, n)), s6 = (e, t, n) => (r) => {
	let i = o6(r.c, e, t);
	return i > 0 ? n(r, i) : null;
}, c6 = (e, t, n, r, i, a = 0) => Array.from({ length: e }, (e, o) => {
	let s = (r / 22 + eg(o)) % 1, c = Math.floor(r / 22 + eg(o));
	return K(Z(4, 1.7 * Math.sin(Math.PI * s), .28, 90, (eg(o * 7 + c) - .5) * t, a + (eg(o * 3 + c * 5) - .5) * n + s * 2), o % 2 ? a6 : i);
}), l6 = (e, t) => ({ c: n, frame: r }) => n < e - 3 ? n < 14 ? null : {
	x: -5,
	y: 9,
	turn: 90,
	opacity: .9,
	shapes: pg(.8 + 1.8 * W(n, 14, e - 3), 5, r, t)
} : n < e + 22 ? {
	x: 9 + 6 * W(n, e - 3, e + 2),
	y: 9.5,
	behind: !0,
	opacity: 1 - W(n, e + 12, e + 22),
	shapes: pg(4.6, 17, r, t)
} : null, u6 = (e, t, n, r, i) => s6(r, 60, ({ frame: r }, a) => ({
	x: e,
	y: t,
	turn: n,
	opacity: a,
	behind: !0,
	shapes: pg(4.2, 17, r, i)
})), d6 = (e) => s6(1, 20, ({ c: t, frame: n }, r) => ({
	x: 6,
	y: 8 + 9 * W(t, 0, 9),
	turn: 75,
	opacity: r,
	shapes: pg(2.8, 9, n, e)
})), f6 = ({ c: e, frame: t }) => ({
	behind: !0,
	opacity: W(e, 0, 8),
	shapes: [G(mg(15, 13 + 7 * W(e, 0, 40), 4, t, 0, -2), r6[0]), K(mg(10, 10 + 4 * W(e, 0, 40), 3, t + 4, 0, -1), r6[1], .9)]
}), p6 = ({ frame: e, rotation: t }) => {
	let [n, r] = lg(3, t - 90);
	return {
		x: n,
		y: 8 + r,
		turn: t,
		behind: !0,
		shapes: pg(6.8, 23, e, r6)
	};
}, m6 = ug([
	90,
	30,
	-30,
	-90,
	-150,
	150
].map((e) => lg(7, e))), h6 = ({ middle: e }) => ({
	y: e,
	shapes: [{
		d: m6,
		fill: "#8abce9",
		opacity: .35
	}, J("light", q(m6, "#8abce9", 1.8))]
}), g6 = s6(5, 20, ({ c: e }, t) => ({
	x: 16,
	y: 5,
	opacity: t,
	shapes: [J("color", K("M-13 0L4 -1.6L9 0L4 1.6Z", "#bae6fd", .8)), K(Z(4, 3 + 5 * W(e, 2, 7), .2, 45), a6)]
})), _6 = s6(3, 24, ({ c: e, frame: t }, n) => ({
	x: 14,
	y: 8,
	opacity: n,
	shapes: [G(Z(10, 4 + 5 * W(e, 2, 8), .65, t * 5), r6[0]), K(Z(8, 2.5 + 3.5 * W(e, 2, 8), .65, -t * 7), r6[1])]
})), eb = s6(1, 20, ({ c: e, frame: t, middle: n }, r) => ({
	y: n,
	opacity: r,
	shapes: [
		K(X(8 + 6 * W(e, 0, 5)), "#facc15", .3),
		q(gg(8, 4, 15, t), "#facc15", 1.1),
		q(gg(8, 4, 14, t), a6, .4)
	]
})), tb = ({ frame: e, middle: t }) => ({
	y: t,
	behind: !0,
	shapes: [J("color", K(X(7), "#fde047", .35)), q(gg(6, 5, 10, e), "#facc15", .6)]
}), nb = ({ c: e, frame: t, middle: n }) => {
	let r = W(e, 4, 40);
	return r ? {
		y: n,
		opacity: .9,
		shapes: [
			K(Y(9 * r, 12 * r), "#c4b5fd", .35 * r),
			q(Y(13 - 6 * r, 15 - 5 * r), "#a78bfa", .7, r),
			...c6(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, rb = ({ c: e, frame: t, middle: n }) => {
	let r = W(e, 0, 24);
	return r < 1 ? {
		y: n,
		opacity: 1 - r,
		shapes: [
			K(Y(9, 12), "#c4b5fd", .4),
			q(Y(8 + 8 * r, 11 + 8 * r), "#a78bfa", .7),
			...c6(6, 18, 20, t, "#c4b5fd")
		]
	} : null;
}, ib = (e, t) => s6(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [K(Y(8, 11), "#4ade80", .25), ...c6(7, 16, 20, e, "#86efac")]
})), ab = s6(4, 42, ({ c: e, middle: t }, n) => ({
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
})), ob = (e, t) => [e, J("light", {
	...e,
	...t
})], sb = ({ c: e, frame: t, middle: n }) => e < 44 ? {
	y: n,
	opacity: 1 - W(e, 34, 44),
	shapes: [
		K(X(8.5), "#60a5fa", .35),
		q(gg(8, 4, 12, t), "#93c5fd", .9),
		q(gg(8, 4, 11, t), a6, .35)
	]
} : null, cb = ({ frame: e, middle: t }) => ({
	y: t,
	shapes: [K(X(9), "#3b82f6", .25), ...[
		0,
		1,
		2
	].map((t) => {
		let n = 1 - (e + t * 8) % 24 / 24;
		return ob(q(X(2 + 8 * n), t % 2 ? "#22c55e" : "#60a5fa", .6, .9 - .6 * n), { width: .25 });
	}).flat()]
}), lb = s6(3, 40, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [q(gg(7, 6, 12, e), "#facc15", .8), q(Y(11, 3 + U(e, 6)), "#fde68a", .5, .7)]
})), ub = s6(11, 38, ({ c: e, frame: t, middle: n }, r) => ({
	x: 11,
	y: n,
	opacity: r,
	shapes: [K(X(6 + .6 * U(t, 8)), "#a855f7", .35), ...[
		0,
		1,
		2
	].map((t) => q(ug(Array.from({ length: 9 }, (n, r) => lg(1 + r * .7, e * 16 + t * 120 + r * 26)), !1), t ? "#d8b4fe" : a6, .6))]
})), db = (e, t) => s6(e, t, ({ frame: e, middle: t }, n) => ({
	y: t,
	opacity: n,
	shapes: [K(Y(7, 11), "#7e22ce", .3), ...c6(6, 16, 20, e, "#c084fc")]
})), fb = (e, t) => [
	0,
	1,
	2
].map((n) => {
	let r = (t / 66 + n / 3) % 1;
	return ob(J("color", q(((e, t, n) => `M${H(e)} ${H(t + n)}h${H(n)}L${H(e)} ${H(t)}h${H(n)}`)(3 + r * 5 + .6 * U(t, 40, n / 3), e + r * 9, 1 + 1.6 * r), a6, .55, Math.sin(Math.PI * r))), { width: .25 });
}).flat(), pb = ({ c: e, frame: t, middle: n }) => e < 10 ? {
	y: n,
	behind: !0,
	opacity: 1 - W(e, 5, 10),
	shapes: [G(Z(10, 6 + 5 * W(e, 0, 4), .55, 0), "#f472b6"), K(Z(8, 4 + 3 * W(e, 0, 4), .55, 20), a6)]
} : { shapes: fb(9, t) }, mb = ({ frame: e }) => ({ shapes: [
	0,
	1,
	2,
	3
].map((t) => {
	let n = (e / 56 + t / 4) % 1, [r, i] = lg(6 + 9 * n, 25 + t * 45);
	return ob(J("color", K(((e, t) => X(.9, e, t) + dg(e + .5, t, .4, 3.4) + `M${H(e + .5)} ${H(t + 3.4)}l1.8 -0.8v-0.9l-1.8 0.8Z`)(r, i + 6), [
		"#f9a8d4",
		"#93c5fd",
		"#fde047",
		"#86efac"
	][t], Math.sin(Math.PI * n))), { d: X(.55, r, i + 6) });
}).flat() }), hb = s6(6, 62, ({ c: e, middle: t }, n) => ({
	y: t - 1,
	opacity: .9 * n,
	shapes: [0, 1].map((t) => {
		let n = e * 24 + t * 180, r = (e, t = 1) => {
			let [r, i] = lg(14 * t, n - e);
			return [r, i * .26];
		};
		return J(t ? "color" : "light", K(ug([...[
			0,
			25,
			50,
			75,
			100
		].map((e) => r(e)), ...[
			75,
			50,
			25
		].map((e) => r(e, .55 + e / 260))]), t ? "#bae6fd" : a6, .75));
	})
})), gb = (e) => ({ c: t, middle: n }) => {
	let r = o6(t, 1, 18, 5);
	return r > 0 ? {
		x: 7,
		y: n + (e ? 6 : -4),
		turn: e ? 25 : -25,
		opacity: r,
		shapes: [G("M-4 -10Q9 -4 2 11Q4 0 -4 -10Z", "#7dd3fc"), K("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", a6)]
	} : null;
}, _b = ({ action: e, before: t, frame: n, c: r }) => [348, 354].includes(e) || t !== void 0 && [348, 354].includes(t) ? {
	x: -4,
	y: 5,
	behind: !0,
	shapes: pg(5, 20, n, r6)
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
		return K(X(1.4 + 1.6 * t, -8 * t, (eg(e) - .5) * 4), "#e7e5e4", .6 * (1 - t));
	})
}, e8 = s6(3, 26, ({ c: e }, t) => ({
	x: 5,
	opacity: t,
	shapes: [
		0,
		1,
		2
	].map((t) => {
		let n = (e + t * 5) % 15 / 15;
		return G(Y(.35 + 1.1 * Math.abs(U(e, 12, t / 3)), 1.5, t * 1.6 - 1, 15 + 7 * n - 5 * n * n), "#facc15");
	})
})), t8 = ({ frame: e }) => ({
	behind: !0,
	opacity: .6,
	shapes: c6(4, 11, 3, e, "#f9a8d4", -1)
}), n8 = (e) => ({ c: t }) => ({
	y: e,
	turn: 5 * U(t, 16),
	shapes: l4(e)
}), r8 = ({ frame: e }) => ({
	y: 7,
	turn: -e * 13,
	shapes: l4(7)
}), i8 = ({ middle: e }) => ({
	y: e,
	shapes: [G("M-7 -6L-8 1L-5 6L1 7.5L6 5.5L8 0L7 -6Z", "#78716c"), J("light", K("M-5 1L-4 5L0.5 6.3L3 4L-1 2Z", "#a8a29e"))]
}), a8 = ({ middle: e }) => ({
	y: e,
	shapes: [{
		...G("M-7 -9L-8 6L-3 10.5L5 9.5L8.5 3L7 -9Z", "#bae6fd"),
		opacity: .6
	}, K("M-5 4L-2 8L0 7.4L-4 0Z", a6, .7)]
}), o8 = ({ frame: e, middle: t }) => ({
	y: t * 2,
	shapes: [
		0,
		1,
		2
	].map((t) => {
		let [n, r] = lg(5.5, e * 6 + t * 120);
		return ob(G(Z(5, 1.3, .5, 90, n, r * .28), "#facc15"), {
			d: Z(5, .8, .5, 90, n, r * .28),
			stroke: void 0
		});
	}).flat()
}), s8 = [
	[[353, 354], f6],
	[[355, 356], p6],
	[[
		360,
		361,
		362,
		364,
		365,
		366,
		367,
		369
	], h6]
], c8 = (e, t, n) => [
	[[369, 371], ((e) => s6(3, 30, ({ c: t, frame: n, middle: r }, i) => ({
		y: r,
		opacity: i,
		shapes: [
			K(X(9 + 1.5 * U(t, 12)), e, .25),
			q(X(9 + 1.5 * U(t, 12)), e, .7, .8),
			K(Z(4, 5, .18, t * 3, 4, 7), a6),
			q(gg(4, 9, 11.5, n), a6, .4)
		]
	})))(e)],
	[[370, 372], ((e) => s6(1, 16, ({ c: t }, n) => ({
		x: 9,
		y: 9,
		opacity: n,
		turn: -20,
		shapes: [G(Z(8, 4 + 6 * W(t, 0, 6), .35, 0), e), K(Z(8, 2 + 4 * W(t, 0, 6), .35, 22), a6)]
	})))(e)],
	[[342, 346], ((e) => ({ c: t, frame: n, middle: r }) => ({
		y: r,
		opacity: .8,
		shapes: c6(4, 14, 12, t + n * .5, e)
	}))(n)],
	[[
		343,
		344,
		347,
		348
	], t]
], l8 = [[[362, 366], eb], [[354, 357], tb]], u8 = [[[347, 348], e8]], d8 = [[[356, 357], hb]], f8 = {
	"Captain Falcon": [
		[[347, 348], l6(53, r6)],
		[[350, 352], d6(r6)],
		[[357], u6(9, 5, 0, 13, r6)],
		[[359], u6(6, 0, -42, 13, r6)]
	],
	Ganondorf: [
		[[347, 348], l6(71, i6)],
		[[350, 352], d6(i6)],
		[[357], u6(9, 5, 0, 13, i6)],
		[[359], u6(6, 0, -42, 13, i6)]
	],
	Fox: s8,
	Falco: s8,
	Marth: c8("#93c5fd", g6, "#93c5fd"),
	Roy: c8("#fb923c", _6, "#fb923c"),
	Pikachu: l8,
	Pichu: l8,
	Zelda: [
		[[341, 342], ab],
		[[349, 352], ib(10, 36)],
		[[351, 354], ib(1, 18)],
		[[355, 357], nb],
		[[356, 358], rb]
	],
	Sheik: [[[361, 363], nb], [[362, 364], rb]],
	Ness: [[[361, 365], sb], [[
		368,
		369,
		373,
		374
	], cb]],
	Samus: [[[353, 354], lb]],
	Mewtwo: [
		[[351, 352], ub],
		[[353, 356], db(1, 12)],
		[[355, 358], db(1, 14)]
	],
	Jigglypuff: [[[
		369,
		370,
		371,
		372
	], pb], [[
		365,
		366,
		367,
		368
	], mb]],
	Mario: u8,
	"Dr. Mario": u8,
	Luigi: [[[
		347,
		348,
		351,
		353,
		354
	], _b]],
	Link: d8,
	"Young Link": d8,
	Kirby: [
		[[386, 390], gb(!0)],
		[[387, 391], gb(!1)],
		[[394, 397], i8]
	],
	Yoshi: [[[
		341,
		342,
		344
	], n8(8.5)], [[
		357,
		358,
		361,
		362
	], r8]],
	Peach: [[[
		341,
		344,
		345,
		346,
		347,
		348
	], t8]]
}, p8 = [
	[[277, 332], n8(7)],
	[[325], a8],
	[[297, 298], ({ frame: e, middle: t }) => ({ shapes: fb(t * 1.5, e) })],
	[[211], o8]
], m8 = (e) => new Map(e.flatMap(([e, t]) => e.map((e) => [e, t]))), h8 = m8(p8), g8 = Object.fromEntries(Object.entries(f8).map(([e, t]) => [e, m8(t)]));
function _8(e, { facing: t, middle: n, rotation: r, before: i }) {
	let a = (g8[dv[e.internalCharacterId]]?.get(e.actionStateId) ?? h8.get(e.actionStateId))?.({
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
		opacity: _h(u),
		behind: d,
		shapes: f
	};
}
function ex(e) {
	return [[e.followers, 10], [e.players, 0]].flatMap(([e, t]) => Object.entries(e ?? {}).flatMap(([e, n]) => n?.post ? [{
		key: Number(e) + t,
		playerIndex: Number(e),
		post: n.post,
		pre: n.pre ?? void 0
	}] : []));
}
function tx(e, t, n) {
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
var nx = dv.indexOf("Zelda"), rx = dv.indexOf("Sheik"), ix = uv.indexOf("Zelda"), ax = uv.indexOf("Sheik");
function ox(e, t) {
	return e === nx ? ix : e === rx ? ax : t;
}
function sx(e, t, n = {}) {
	let r = cy[e.internalCharacterId];
	if (!r) return null;
	let { start: i, before: a } = _x(e, n), o = fv[e.actionStateId], s = (o === void 0 ? void 0 : r.animationMap.get(o)) ?? r.specialsMap.get(e.actionStateId) ?? o ?? "", c = cx(e, o) ? "" : t[s] ? s : function(e, t, n) {
		return [
			e?.startsWith("Thrown") && n !== void 0 ? `T${dx[dv[n]]}${e.replace("Thrown", "Throw")}` : "",
			e === "CaptureCaptain" ? "TCaptainSpecialHi" : "",
			e === "DamageBind" ? "FuraFura" : "",
			e === "DownReflect" ? "DownBoundU" : "",
			e === "FlyReflectCeil" ? "WallDamage" : ""
		].find((e) => t[e]) ?? (e && /^(Thrown|Capture|Shouldered|DamageIce|Bury|DownReflect|FlyReflect)/.test(e) ? lx : "Fall");
	}(o, t, n.thrownBy), l = t[c], u = (c === lx && s !== lx ? ux : Math.floor(Math.max(0, e.actionStateFrameCounter))) % (l?.length ?? 1), d = l?.[u], f = d !== void 0 && d.startsWith("frame") ? l?.[Number(d.slice(5))] : d, p = c === "DamageFlyRoll" ? function(e, t) {
		if (!t) return 0;
		let n = e.xPosition - t.xPosition, r = e.yPosition - t.yPosition;
		return Math.atan2(r, n) * 180 / Math.PI - 90;
	}(e, n.since?.previous ?? n.getStateOnFrame?.(e.playerIndex, e.frameNumber - 1)) : t5(e) ? function(e) {
		let t = e.joystickX ?? 0, n = e.joystickY ?? 0;
		return (t === 0 && n === 0 ? Math.PI / 2 : Math.atan2(n, t)) * 180 / Math.PI - (e.facingDirection === -1 ? 180 : 0);
	}(i) : 0, m = c.includes("Jump") || ["SpecialHi", "SpecialAirHi"].includes(c) ? e.facingDirection : i.facingDirection, h = n5(e.playerIndex, n);
	return {
		playerState: e,
		path: f,
		innerColor: h,
		shield: function(e, t, n, r, i) {
			if (!mx.includes(r)) return null;
			let a = r === "GuardDamage" ? t.trigger ?? e.trigger ?? 0 : e.trigger ?? 0, o = 1 - .5 * ((a === 0 ? 1 : a) - .3) / .7, s = e.shieldSize * o / 60 * .85 + .15;
			return {
				cx: e.xPosition + n.shieldOffset[0] * e.facingDirection,
				cy: e.yPosition + n.shieldOffset[1],
				r: n.shieldSize * s,
				color: i
			};
		}(e, i, r, c, h),
		effect: _8(e, {
			facing: m,
			middle: r.shieldOffset[1] * r.scale,
			rotation: t5(e) ? p * m : 0,
			before: a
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
		}(n.hands?.[c], u, e, m, p),
		invulnerable: e.hurtboxCollisionState !== 0
	};
}
var cx = (e, t = "") => e.actionStateId <= 10 || [
	"YoshiEgg",
	"KirbyYoshiEgg",
	"CaptureWaitKirby",
	"ThrownKirby",
	"ThrownKirbyStar",
	"ThrownCopyStar"
].includes(t) || e.internalCharacterId === rx && [356, 359].includes(e.actionStateId) || e.internalCharacterId === nx && [350, 353].includes(e.actionStateId) || dv[e.internalCharacterId] === "Yoshi" && [
	341,
	342,
	344,
	357,
	358,
	361,
	362
].includes(e.actionStateId), lx = "DamageFlyHi", ux = 15, dx = {
	"Captain Falcon": "Captain",
	Fox: "Fox",
	Falco: "Falco",
	Sheik: "Seak",
	Marth: "Mars",
	Peach: "Peach"
};
function fx(e, { actionStateId: t }) {
	return t != null && t >= 239 && t <= 242 ? ex(e).find((e) => e.post.actionStateId === t - 20)?.post.internalCharacterId ?? void 0 : void 0;
}
function px(e, t, n = "#18181b", r, i) {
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
var mx = [
	"GuardOn",
	"Guard",
	"GuardReflect",
	"GuardDamage"
], hx = (e, t) => e.actionStateId === t.actionStateId && (t.actionStateId <= 10 || e.actionStateFrameCounter <= t.actionStateFrameCounter);
function gx(e, { internalCharacterId: t, actionStateId: n, actionStateFrameCounter: r, frameNumber: i }) {
	if (e && e.frame >= i && e.frame - i < 15) return e;
	let a = /^(?:Sk)?Special(?:Air)?N(Start|Loop|Can|End)/.exec(cy[t]?.specialsMap.get(n) ?? "")?.[1] ?? "", o = e && e.frame < i ? e : {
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
function _x(e, t) {
	let n = t.since?.start ?? function(e, t) {
		if (!t.getStateOnFrame) return;
		let n = e;
		for (;;) {
			let r = t.getStateOnFrame(e.playerIndex, n.frameNumber - 1);
			if (!r || !hx(r, n)) return n;
			n = r;
		}
	}(e, t) ?? e;
	return {
		start: n,
		before: t.since?.before ?? t.getStateOnFrame?.(e.playerIndex, n.frameNumber - 1)?.actionStateId
	};
}
var e5 = (e) => ["Fox", "Falco"].includes(dv[e.internalCharacterId]);
function t5(e) {
	return e5(e) && [355, 356].includes(e.actionStateId);
}
function n5(e, t) {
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
var r5 = (e, t) => e == null || e < 0 ? tg : n5(e, {
	isTeams: t?.isTeams ?? !1,
	teamId: t?.players?.find((t) => t?.playerIndex === e)?.teamId ?? void 0
}), 
// src/lib/components/viewer/GameStateRender.svelte
i5 = /* @__PURE__ */ r("<g class=\"viewer-stage edge svelte-1bcaflu\"><!></g>"), a5 = /* @__PURE__ */ r("<!><g class=\"viewer-stage svelte-1bcaflu\"><!></g>", 1), o5 = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><ellipse cx=\"0\" cy=\"-1.5\" rx=\"13\" ry=\"3.2\" opacity=\"0.35\" class=\"svelte-1bcaflu\"></ellipse><rect x=\"-11\" y=\"-2.6\" width=\"22\" height=\"2.6\" rx=\"1.3\" fill=\"#ffffff\" opacity=\"0.9\" class=\"svelte-1bcaflu\"></rect><rect x=\"-11\" y=\"-2.6\" width=\"22\" height=\"1\" rx=\"0.5\" opacity=\"0.8\" class=\"svelte-1bcaflu\"></rect></g>"), s5 = /* @__PURE__ */ r("<g class=\"svelte-1bcaflu\"><g class=\"star-spin svelte-1bcaflu\"><path stroke-width=\"2\" class=\"svelte-1bcaflu\"></path></g></g>"), c5 = /* @__PURE__ */ r("<path stroke-width=\"2\"></path>"), l5 = /* @__PURE__ */ r("<circle opacity=\"0.6\" class=\"svelte-1bcaflu\"></circle>"), u5 = /* @__PURE__ */ r("<!><!><!><!><!>", 1), d5 = /* @__PURE__ */ r("<g class=\"magnifier svelte-1bcaflu\"><clipPath class=\"svelte-1bcaflu\"><circle class=\"svelte-1bcaflu\"></circle></clipPath><circle fill=\"#0b1220\" opacity=\"0.55\" class=\"svelte-1bcaflu\"></circle><g class=\"svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"><path stroke-width=\"2\" class=\"svelte-1bcaflu\"></path></g></g><circle fill=\"none\" stroke=\"#ffffff\" class=\"svelte-1bcaflu\"></circle><g class=\"svelte-1bcaflu\"><path fill=\"#ffffff\" class=\"svelte-1bcaflu\"></path></g></g>"), f5 = /* @__PURE__ */ r("<svg class=\"w-full h-full svelte-1bcaflu\" stroke=\"none\" stroke-width=\"1\"><g class=\"-scale-y-100 svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"><g class=\"svelte-1bcaflu\"></g><!><!><!><!></g></g></svg>"), p5 = {
	hash: "svelte-1bcaflu",
	code: "\n	/* Invulnerable / intangible (e.g. respawn platform) — vague opacity blink. */.char-invuln.svelte-1bcaflu { animation: svelte-1bcaflu-invuln-blink 0.5s ease-in-out infinite;}\n	@keyframes svelte-1bcaflu-invuln-blink {\n		0%, 100% { opacity: 1; }\n		50% { opacity: 0.45; }\n	}\n\n	/* A star-KO'd player spins around the middle of what is drawn (its bounding box), whatever the character. */.star-spin.svelte-1bcaflu {transform-box:fill-box;transform-origin:center;}\n\n	/* Stage rendered as thin outlines so the character renders read clearly. The radar shows the whole stage in a\n	   small box: it asks for wider, solid lines (--stage-width, --stage-solid). An element has its own color (--stage-color). */.viewer-stage.svelte-1bcaflu polyline {fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 1.5);opacity:var(--stage-solid, 0.55);}.edge.svelte-1bcaflu polyline {stroke:#2a0714;stroke-width:calc(var(--stage-width, 1.5) + 0.8);}.viewer-stage.svelte-1bcaflu rect {fill:none;stroke:var(--stage-color, var(--secondary-color, #888));stroke-width:var(--stage-width, 0.5);opacity:var(--stage-solid, 0.2);}\n	/* The off-stage zone, inside the blast zones. */.viewer-stage.svelte-1bcaflu rect:last-child {opacity:calc(var(--stage-solid, 0.4) / 2);}"
}, 
// src/lib/components/viewer/LiveHud.svelte
m5 = /* @__PURE__ */ n("<div class=\"hud-score svelte-14r75ge\"> </div>"), h5 = /* @__PURE__ */ n("<div class=\"hud-countdown svelte-14r75ge\"> </div>"), g5 = /* @__PURE__ */ n("<img alt=\"\"/>"), _5 = /* @__PURE__ */ n("<span></span>"), e7 = /* @__PURE__ */ n("<span class=\"hud-percent svelte-14r75ge\"> <span class=\"hud-pct-sign svelte-14r75ge\">%</span></span>"), t7 = /* @__PURE__ */ n("<span class=\"hud-name svelte-14r75ge\"> </span>"), n7 = /* @__PURE__ */ n("<div class=\"hud-player svelte-14r75ge\"><span class=\"hud-stocks svelte-14r75ge\"></span> <!> <!></div>"), r7 = /* @__PURE__ */ n("<div class=\"live-hud-container svelte-14r75ge\"><div class=\"hud-top svelte-14r75ge\"><div class=\"hud-timer svelte-14r75ge\"> </div> <!></div> <!> <div class=\"hud-bottom svelte-14r75ge\"></div></div>"), i7 = {
	hash: "svelte-14r75ge",
	code: "\n	/* Container-query box so the HUD scales to the live window it's placed in\n	   (full /live page or the small preview), not the viewport. */.live-hud-container.svelte-14r75ge {position:absolute;inset:0;container-type:size;pointer-events:none;\n		/* An overlay element's text outline (-webkit-text-stroke) is inherited — on fonts whose glyphs overlap\n		   inside (6, 9 …) it draws lines through the numbers. The HUD has its own shadows instead. */-webkit-text-stroke:0;\n		/* The look of Froggi's HUD overlays, close to the game's own: white numbers with a black edge and a hard shadow. */--edge: 0.05em 0 #000, -0.05em 0 #000, 0 0.05em #000, 0 -0.05em #000, 0.035em 0.035em #000, -0.035em 0.035em #000,\n			0.035em -0.035em #000, -0.035em -0.035em #000, 0.1em 0.09em #000;font-family:'Roboto Bold Italic', system-ui, sans-serif;font-weight:800;font-synthesis:none;color:#fff;line-height:1;text-shadow:var(--edge);}.hud-top.svelte-14r75ge {position:absolute;top:2cqmin;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:0.8cqmin;}\n	/* Players stay within a 73:60 (the game's) width in the middle — a wide box doesn't scatter them. */.hud-bottom.svelte-14r75ge {position:absolute;left:50%;transform:translateX(-50%);width:min(100cqw, calc(100cqh * 73 / 60));bottom:2.5cqmin;height:15cqmin;}.hud-player.svelte-14r75ge {position:absolute;bottom:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:0.4cqmin;}.hud-name.svelte-14r75ge {font-size:2.4cqmin;color:var(--c);padding:0.15em 0.2em;text-shadow:var(--edge);max-width:22cqmin;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.hud-percent.svelte-14r75ge {font-size:7cqmin;text-shadow:var(--edge);display:inline-block;transform-origin:center; animation: svelte-14r75ge-pct-pop 0.32s ease-out;}.hud-pct-sign.svelte-14r75ge {font-size:0.55em;text-shadow:var(--edge);}.hud-stocks.svelte-14r75ge {display:flex;gap:0.5cqmin;}.stock-icon.svelte-14r75ge {width:2.6cqmin;height:2.6cqmin;object-fit:contain;}.stock-icon--lost.svelte-14r75ge {opacity:0.2;filter:grayscale(1);}.stock-dot.svelte-14r75ge {width:1.4cqmin;height:1.4cqmin;border-radius:50%;background:rgba(255,255,255,0.15);}.stock-dot--on.svelte-14r75ge {background:var(--c);box-shadow:0 0 1.2cqmin var(--c);}.hud-timer.svelte-14r75ge {font-size:5cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge);}.hud-score.svelte-14r75ge {font-size:3cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge);}.hud-countdown.svelte-14r75ge {position:absolute;left:50%;top:42%;transform:translate(-50%, -50%);font-size:18cqmin;text-shadow:var(--edge);\n		animation: svelte-14r75ge-countdown-pop 1s ease-out forwards;}\n	@keyframes svelte-14r75ge-countdown-pop {\n		0% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }\n		15% { transform: translate(-50%, -50%) scale(1); opacity: 1; }\n		80% { opacity: 1; }\n		100% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; }\n	}\n\n	/* Quick pop + shake when the percent changes (re-mounted via {#key}). */\n	@keyframes svelte-14r75ge-pct-pop {\n		0% { transform: scale(1); }\n		25% { transform: scale(1.28) translateX(-0.5cqmin); }\n		50% { transform: scale(1.16) translateX(0.5cqmin); }\n		75% { transform: scale(1.08) translateX(-0.3cqmin); }\n		100% { transform: scale(1); }\n	}"
}, 
// src/lib/components/viewer/ReplayDemo.svelte
a7 = /* @__PURE__ */ n("<!> <!>", 1), o7 = /* @__PURE__ */ n("<div class=\"replay-loading svelte-1grn34r\">Loading demo…</div>"), s7 = /* @__PURE__ */ n("<div class=\"replay-controls svelte-1grn34r\"><button class=\"btn text-sm h-8 px-4 border-secondary rounded\"> </button> <input type=\"range\" min=\"0\" class=\"replay-scrub svelte-1grn34r\"/> <span class=\"replay-frame svelte-1grn34r\"> </span></div>"), c7 = /* @__PURE__ */ n("<div class=\"replay-demo svelte-1grn34r\"><div class=\"replay-stage svelte-1grn34r\"><!></div> <!></div>"), l7 = {
	hash: "svelte-1grn34r",
	code: ".replay-demo.svelte-1grn34r {display:flex;flex-direction:column;gap:0.6rem;width:100%;height:100%;}.replay-stage.svelte-1grn34r {position:relative;flex:1;min-height:0;}.replay-loading.svelte-1grn34r {display:flex;align-items:center;justify-content:center;width:100%;height:100%;opacity:0.5;font-size:0.85rem;}.replay-controls.svelte-1grn34r {display:flex;align-items:center;gap:0.75rem;}.replay-scrub.svelte-1grn34r {flex:1;}.replay-frame.svelte-1grn34r {font-size:0.75rem;opacity:0.5;min-width:3rem;text-align:right;}"
};
function u7(e, t) {
	rn(t, !0), am(e, l7);
	let n = B(t, "src", 3, "/demo/sample-game.json"), r = B(t, "autoplay", 3, !0), i = B(t, "loop", 3, !0), a = B(t, "controls", 3, !1), o = B(t, "camera", 3, "static"), s = B(t, "hud", 3, !1), c = B(t, "ownColors", 3, !1), l = B(t, "stageEdge", 3, !1), u = /* @__PURE__ */ ea(null), d = /* @__PURE__ */ ea(0), f = /* @__PURE__ */ ea(!1), p = /* @__PURE__ */ new Map(), m = null, h = 0, g = 0, _ = 1e3 / 60, v = (e, t) => {
		let n = p.get(t)?.players[e];
		return n?.post ? tx(n.post, n.pre ?? void 0, t) : void 0;
	};
	function y(e) {
		if (I(u)) {
			for (h ||= e, g += e - h, h = e; g >= _;) if (g -= _, oa(d), I(d) >= I(u).frames.length) {
				if (i()) k(d, 0);
				else {
					k(d, I(u).frames.length - 1), x();
					return;
				}
			}
			m = requestAnimationFrame(y);
		}
	}
	function b() {
		!I(f) && I(u) && (k(f, !0), h = 0, g = 0, m = requestAnimationFrame(y));
	}
	function x() {
		k(f, !1), m != null && cancelAnimationFrame(m), m = null;
	}
	function ee() {
		I(f) ? x() : b();
	}
	ih(async () => {
		try {
			let e = await (await fetch(n())).json();
			p = new Map(e.frames.map((e) => [e.frame ?? 0, e])), k(u, e), av(e.settings.players.filter(Boolean).map((e) => ox(e.characterId ?? 0, e.characterId ?? 0))), r() && b();
		} catch (e) {
			console.warn("[ReplayDemo] failed to load", n(), e);
		}
	}), function(e) {
		tn === null && lt({ name: "onDestroy" }), ih(() => () => pd(e));
	}(x);
	let te = /* @__PURE__ */ E(() => I(u)?.frames[I(d)]);
	var S = c7(), C = eo(S), ne = eo(C), re = (e) => {
		var t = a7(), n = to(t);
		(function(e, t) {
			rn(t, !0), am(e, p5);
			let n = /* @__PURE__ */ ea(void 0), r = /* @__PURE__ */ ea(0), i = /* @__PURE__ */ ea(0);
			ih(() => {
				let e = new ResizeObserver(() => (k(r, I(n)?.clientWidth ?? 0, !0), k(i, I(n)?.clientHeight ?? 0, !0))), t = () => I(n)?.parentElement && e.observe(I(n).parentElement);
				t();
				let a = setInterval(() => I(n) && (t(), clearInterval(a)), 200);
				return () => (e.disconnect(), clearInterval(a));
			});
			let a = (e, t, n) => e + (t - e) * n, o = (e) => e != null && e >= 0 && e <= 10, s = /* @__PURE__ */ ea(null), c = /* @__PURE__ */ ea(null), l = [0, 0], u = null, d = 0, f = /* @__PURE__ */ ea({}), p = /* @__PURE__ */ ea({}), m = {};
			function h(e, t, n) {
				let r = ox(t, n ?? function(e) {
					let t = dv[e], n = uv.indexOf(t);
					return n >= 0 ? n : 0;
				}(t));
				m[e] !== r && (m = {
					...m,
					[e]: r
				}, ov(r).then((t) => {
					k(f, {
						...I(f),
						[e]: t
					});
				}).catch(() => setTimeout(() => {
					m[e] === r && (m = {
						...m,
						[e]: -1
					});
				}, 3e3)), cv(r).then((t) => k(p, {
					...I(p),
					[e]: t
				})));
			}
			function g(e) {
				return t.settings?.players?.find((t) => t?.playerIndex === e)?.characterId ?? void 0;
			}
			let _ = {}, v = {}, y = B(t, "showStage", 3, !0), b = B(t, "getStateOnFrame", 3, void 0), x = B(t, "camera", 3, "static"), ee = B(t, "zoom", 3, 1), te = B(t, "fit", 3, "contain"), S = B(t, "ownColors", 3, !1), C = B(t, "stageEdge", 3, !1), ne = B(t, "koEffects", 3, !0), re = B(t, "lastFrame", 3, null), ie = B(t, "ending", 15, !1), ae = {
				halfWidth: 10,
				height: 22
			}, oe = Math.random().toString(36).slice(2, 8), se = /* @__PURE__ */ E(() => x() === "live" || te() === "contain" ? "xMidYMid meet" : "xMidYMid slice"), ce = /* @__PURE__ */ E(() => t.settings?.stageId ?? null), le = /* @__PURE__ */ E(() => I(ce) == null ? void 0 : ah[I(ce)]), ue = ([[e, t], [n, r]]) => ({
				xMin: e,
				yMin: t,
				xMax: n,
				yMax: r
			}), de = /* @__PURE__ */ E(() => I(le)?.blastZones ? ue(I(le).blastZones) : null), fe = /* @__PURE__ */ E(() => ue(lh(I(ce) ?? oh.BATTLEFIELD) ?? lh(oh.BATTLEFIELD))), pe = /* @__PURE__ */ E(() => x() === "live" ? "-365 -300 730 600" : I(le)?.viewbox ?? "-365 -300 730 600"), me = /* @__PURE__ */ E(() => x() === "live" && I(s) && I(c) != null ? `scale(${I(c)}) translate(${-I(s)[0]} ${-I(s)[1]})` : ""), w = /* @__PURE__ */ E(() => ({
				isTeams: t.settings?.isTeams ?? !1,
				getStateOnFrame: b()
			})), he = /* @__PURE__ */ E(() => (t.frame ? ex(t.frame) : []).map(({ key: e, playerIndex: n, post: r, pre: i }) => {
				let a = tx(r, i, t.frame?.frame ?? 0), o = (e >= 10 || !b()) && {
					getStateOnFrame: void 0,
					since: _[e] = function(e, t) {
						if (e?.state.frameNumber === t.frameNumber) return e;
						if (!e || t.frameNumber < e.start.frameNumber) return {
							state: t,
							start: t
						};
						let n = t.frameNumber < e.state.frameNumber ? e.state.actionStateId === t.actionStateId : hx(e.state, t);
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
						...I(w),
						teamId: s,
						...o
					}
				};
			})), ge = /* @__PURE__ */ E(() => new Set(I(he).filter((e) => e.post.stocksRemaining).map((e) => t.settings?.isTeams ? e.options.teamId : e.playerIndex)).size < 2), _e = /* @__PURE__ */ E(() => (ne() ? I(he) : []).flatMap(({ key: e, playerIndex: t, post: n, raw: r, options: i }) => {
				let a = r_(r.actionStateId);
				if (!a) return [];
				let { start: o, before: s } = _x(r, i);
				if (s === void 0) return [];
				let c = {
					x: o.xPosition,
					y: o.yPosition
				}, l = r.frameNumber - o.frameNumber, u = re() != null && r.frameNumber >= re(), d = a === "star" ? s_(c, function(e, t) {
					let n = (t.xMin + t.xMax) / 2, r = (t.yMin + t.yMax) / 2, i = r + (t.yMax - r) * c_, a = Math.max(0, e.y - i) * Math.tan(30 * Math.PI / 180), o = e.x > n ? Math.max(n, e.x - a) : Math.min(n, e.x + a);
					return {
						x: Math.min(t.xMax, Math.max(t.xMin, o)),
						y: i
					};
				}(c, I(fe)), l, o.facingDirection) : {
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
					last: u || I(ge) && n.stocksRemaining === 0
				}];
			})), T = /* @__PURE__ */ E(() => I(he).flatMap(({ key: e, playerIndex: n, post: r, raw: i, options: a }) => {
				let o = I(f)[n];
				if (!o || !t.frame) return [];
				let s = r_(i.actionStateId) === "star", c = I(_e).find((t) => t.key === e);
				if (s && !(c && c.age < 0)) return [];
				v[e] = gx(v[e], i);
				let l = sx(s ? {
					...i,
					actionStateId: 88,
					actionStateFrameCounter: 0
				} : i, o, {
					...a,
					thrownBy: fx(t.frame, r),
					hands: I(p)[n]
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
			})), et = /* @__PURE__ */ E(() => (t.frame?.items ?? []).flatMap((e) => {
				let n = r5(e.owner, t.settings), r = n6(e, {
					frame: t.frame?.frame ?? 0,
					owner: px(e, t.frame, n, I(T).find((t) => t.key === e.owner), v[e.owner ?? -1]?.count)
				});
				return r ? {
					art: r,
					color: S() ? null : n
				} : [];
			})), tt = /* @__PURE__ */ E(() => I(pe).split(" ").map(Number)), rt = /* @__PURE__ */ E(() => (() => {
				if (x() === "live" && I(s) && I(c)) {
					let e = I(r) && I(i) ? Math.min(I(r) / 730, I(i) / 600) : 1, t = (I(r) && I(i) ? I(r) / e / 2 : 365) / I(c), n = (I(r) && I(i) ? I(i) / e / 2 : 300) / I(c);
					return {
						xMin: I(s)[0] - t,
						xMax: I(s)[0] + t,
						yMin: I(s)[1] - n,
						yMax: I(s)[1] + n
					};
				}
				let [e, t, n, a] = I(tt);
				return {
					xMin: e,
					xMax: e + n,
					yMin: -(t + a),
					yMax: -t
				};
			})()), it = /* @__PURE__ */ E(() => I(_e).map(({ playerIndex: e, ko: n, ...r }) => {
				let { x: i, y: a, angle: o } = u_(n, I(rt), I(de)), s = n.kind === "blast" ? 1 : (I(rt).xMax - I(rt).xMin) / 700;
				return {
					...r,
					kind: n.kind,
					color: r5(e, t.settings),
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
				let t = Promise.resolve().then(() => _f(h_, {
					target: e,
					props: {
						get kos() {
							return I(it);
						},
						get live() {
							return !b();
						},
						onending: (e) => {
							ie(e);
						}
					}
				}));
				return () => void t.then(np);
			}, ot = /* @__PURE__ */ E(() => (() => {
				if (x() !== "live" || !I(c)) return [];
				let e = 34 / I(c), n = e * 1.25;
				return I(T).flatMap((r) => {
					let i = r.playerState, a = t.frame?.players?.[i.playerIndex]?.post?.actionStateId;
					if (!r.path || r.key >= 10 || o(a) || a === 12 || a === 13) return [];
					let s = i.xPosition, c = i.yPosition;
					if (!(s + ae.halfWidth < I(rt).xMin || s - ae.halfWidth > I(rt).xMax || c + ae.height < I(rt).yMin || c > I(rt).yMax)) return [];
					let l = c + ae.height / 2, u = Math.min(I(rt).xMax - n, Math.max(I(rt).xMin + n, s)), d = Math.min(I(rt).yMax - n, Math.max(I(rt).yMin + n, l));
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
			dh(() => [
				x(),
				t.frame,
				I(ce),
				ee()
			], () => {
				if (x() !== "live" || !t.frame) return;
				u !== (I(ce) ?? null) && (u = I(ce) ?? null, k(s, null), k(c, null), l = [0, 0]);
				let e = [], n = [];
				for (let [r, i] of Object.entries(t.frame.players ?? {})) {
					if (!i?.post) continue;
					let t = i.post.actionStateId, a = i.post.positionX ?? 0, s = i.post.positionY ?? 0;
					if (r_(t) === "star") {
						let e = I(_e).find((e) => e.key === Number(r));
						if (!e || e.age > i_.star) continue;
						({x: a, y: s} = e.at);
					} else if (o(t)) continue;
					e.push(a), n.push(s);
				}
				if (e.length) {
					let r = Math.min(...e) - 25, i = Math.max(...e) + 25, o = Math.min(...n) - 25, u = Math.max(...n) + 25, f = (r + i) / 2, p = (o + u) / 2, m = Math.max(i - r, 100), h = Math.max(u - o, 100), g = Math.min(640 / m, 480 / h), _ = t.frame.frame ?? 0, v = Math.min(4, Math.max(1, _ - d));
					d = _;
					for (let e = 0; e < v; e++) {
						k(c, ee() * a(I(c) ?? 5, g, .04));
						let e = null, t = I(ce) == null ? void 0 : lh(I(ce));
						if (t) {
							let [[n, r], [i, a]] = t;
							k(c, Math.max(I(c), 730 / (i - n), 600 / (a - r)), !0);
							let o = 365 / I(c), s = 300 / I(c);
							e = {
								x: [n + o, i - o],
								y: [r + s, a - s]
							};
						}
						let n = (e, [t, n]) => Math.min(n, Math.max(t, e)), r = e ? [n(f, e.x), n(p, e.y)] : [f, p], i = I(s) ?? r;
						if (l = [l[0] * .82 + (r[0] - i[0]) * .025, l[1] * .82 + (r[1] - i[1]) * .025], k(s, [i[0] + l[0], i[1] + l[1]]), e) {
							let [t, r] = I(s);
							k(s, [n(t, e.x), n(r, e.y)]), I(s)[0] !== t && (l[0] = 0), I(s)[1] !== r && (l[1] = 0);
						}
					}
				}
			}), dh(() => t.settings?.players, (e) => {
				e && av(e.filter(Boolean).map((e) => ox(e.characterId ?? 0, e.characterId ?? 0)));
			}), dh(() => t.frame, (e) => {
				for (let [t, n] of Object.entries(e?.players ?? {})) n?.post && h(Number(t), n.post.internalCharacterId ?? 0, g(Number(t)));
			});
			var st = pf(), ct = to(st), lt = (e) => {
				var r = f5(), i = eo(r), a = eo(i), o = eo(a);
				(
				// node_modules/svelte/src/internal/client/dom/elements/attachments.js
				function(e, t) {
					var n = void 0, r;
					ec(() => {
						n !== (n = t()) && (r &&= (oc(r), null), n && (r = tc(() => {
							ms(() => n(e));
						})));
					});
				})(o, () => at);
				var s = A(o), c = (e) => {
					var n = a5(), r = to(n), i = (e) => {
						var n = i5();
						hh(eo(n), {
							get stageId() {
								return I(ce);
							},
							get frame() {
								return t.frame;
							},
							showBounds: !1
						}), nt(n), R(e, n);
					};
					ip(r, (e) => {
						C() && e(i);
					});
					var a = A(r);
					hh(eo(a), {
						get stageId() {
							return I(ce);
						},
						get frame() {
							return t.frame;
						}
					}), nt(a), R(e, n);
				};
				ip(s, (e) => {
					y() && e(c);
				});
				var l = A(s);
				em(l, 17, () => I(T), (e) => e.key, (e, t) => {
					var n = u5(), r = to(n), i = (e) => {
						var n = o5(), r = eo(n), i = A(r, 2);
						nt(n), gs(() => {
							z(n, "transform", `translate(${I(t).playerState.xPosition} ${I(t).playerState.yPosition})`), z(r, "fill", I(t).innerColor), z(i, "fill", I(t).innerColor);
						}), R(e, n);
					};
					ip(r, (e) => {
						(I(t).playerState.actionStateId === 12 || I(t).playerState.actionStateId === 13) && e(i);
					});
					var a = A(r), o = (e) => {
						{
							let n = /* @__PURE__ */ E(() => S() ? null : I(t).innerColor);
							n_(e, {
								get art() {
									return I(t).effect;
								},
								get color() {
									return I(n);
								}
							});
						}
					};
					ip(a, (e) => {
						I(t).effect?.behind && e(o);
					});
					var s = A(a), c = (e) => {
						var n = s5(), r = eo(n), i = no(r);
						nt(n), gs((e) => {
							z(n, "transform", I(t).starPlace), cm(r, `transform: rotate(${I(t).starSpin ?? 0}deg)`), z(i, "transform", e), z(i, "d", I(t).path), z(i, "fill", I(t).innerColor), z(i, "stroke", I(t).outerColor);
						}, [() => I(t).transforms.join(" ")]), R(e, n);
					}, l = (e) => {
						var n = c5();
						let r;
						gs((e) => {
							z(n, "opacity", I(t).key >= 10 ? .7 : 1), z(n, "transform", e), z(n, "d", I(t).path), z(n, "fill", I(t).innerColor), z(n, "stroke", I(t).outerColor), r = om(n, 0, "svelte-1bcaflu", null, r, { "char-invuln": I(t).invulnerable });
						}, [() => I(t).transforms.join(" ")]), R(e, n);
					};
					ip(s, (e) => {
						I(t).path && I(t).starPlace ? e(c) : I(t).path && e(l, 1);
					});
					var u = A(s), d = (e) => {
						var n = l5();
						gs(() => {
							z(n, "cx", I(t).shield.cx), z(n, "cy", I(t).shield.cy), z(n, "r", I(t).shield.r), z(n, "fill", I(t).shield.color);
						}), R(e, n);
					};
					ip(u, (e) => {
						I(t).shield && e(d);
					});
					var f = A(u), p = (e) => {
						{
							let n = /* @__PURE__ */ E(() => S() ? null : I(t).innerColor);
							n_(e, {
								get art() {
									return I(t).effect;
								},
								get color() {
									return I(n);
								}
							});
						}
					};
					ip(f, (e) => {
						I(t).effect && !I(t).effect.behind && e(p);
					}), R(e, n);
				});
				var u = A(l);
				em(u, 17, () => I(et), dp, (e, t) => {
					n_(e, {
						get art() {
							return I(t).art;
						},
						get color() {
							return I(t).color;
						}
					});
				}), em(A(u), 17, () => I(ot), (e) => e.key, (e, t) => {
					var n = d5(), r = eo(n), i = no(r), a = A(r), o = A(a), s = eo(o), c = no(s);
					nt(o);
					var l = A(o), u = A(l), d = no(u);
					nt(n), gs((e) => {
						z(r, "id", `mag-${oe}-${I(t).key}`), z(i, "cx", I(t).bx), z(i, "cy", I(t).by), z(i, "r", I(t).r), z(a, "cx", I(t).bx), z(a, "cy", I(t).by), z(a, "r", I(t).r), z(o, "clip-path", `url(#mag-${oe}-${I(t).key})`), z(s, "transform", `translate(${I(t).bx} ${I(t).by}) scale(${I(t).m}) translate(${-I(t).cx} ${-I(t).cy})`), z(c, "transform", e), z(c, "d", I(t).rd.path), z(c, "fill", I(t).rd.innerColor), z(c, "stroke", I(t).rd.outerColor), z(l, "cx", I(t).bx), z(l, "cy", I(t).by), z(l, "r", I(t).r), z(l, "stroke-width", I(t).r * .09), z(u, "transform", `translate(${I(t).bx} ${I(t).by}) rotate(${I(t).angle})`), z(d, "d", `M${I(t).r * .96} ${-I(t).r * .28} L${I(t).r * 1.32} 0 L${I(t).r * .96} ${I(t).r * .28} Z`);
					}, [() => I(t).rd.transforms.join(" ")]), R(e, n);
				}), nt(a), nt(i), nt(r), _m(r, (e) => k(n, e), () => I(n)), gs(() => {
					z(r, "viewBox", I(pe)), z(r, "preserveAspectRatio", I(se)), z(a, "transform", I(me));
				}), R(e, r);
			};
			ip(ct, (e) => {
				I(ce) != null && e(lt);
			}), R(e, st), an();
		})(n, {
			get settings() {
				return I(u).settings;
			},
			get frame() {
				return I(te);
			},
			getStateOnFrame: v,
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
				let t = /* @__PURE__ */ E(() => I(u).settings.players?.[0]?.playerIndex ?? 0), n = /* @__PURE__ */ E(() => I(u).settings.players?.[1]?.playerIndex ?? 1);
				(function(e, t) {
					rn(t, !0), am(e, i7);
					let n = B(t, "p1Name", 3, "Player 1"), r = B(t, "p2Name", 3, "Player 2"), i = B(t, "p1Index", 3, 0), a = B(t, "p2Index", 3, 1), o = B(t, "names", 19, () => ({})), s = B(t, "score", 19, () => [0, 0]), c = B(t, "showScore", 3, !0), l = B(t, "showNames", 3, !0), u = [
						"#ef4444",
						"#3b82f6",
						"#facc15",
						"#22c55e"
					], d = [
						"#ef4444",
						"#3b82f6",
						"#22c55e"
					], f = /* @__PURE__ */ E(() => (t.settings?.players ?? []).filter((e) => e?.playerIndex != null).map((e) => ({
						...e,
						port: e.playerIndex + 1,
						name: o()[e.playerIndex] || (e.playerIndex === i() ? n() : e.playerIndex === a() ? r() : `P${e.playerIndex + 1}`),
						color: t.settings?.isTeams && e.teamId != null ? d[e.teamId] ?? "#fff" : u[e.playerIndex] ?? "#fff",
						post: t.frame?.players?.[e.playerIndex]?.post
					})).sort((e, t) => e.playerIndex - t.playerIndex)), p = (e) => e?.percent == null ? 0 : Math.floor(e.percent), m = (e) => Math.max(0, e?.stocksRemaining ?? 0), h = /* @__PURE__ */ E(() => function(e, t) {
						return e ? !t || t <= 0 ? e : Math.max(0, e - t / 60) : 480;
					}(t.settings?.startingTimerSeconds, t.frame?.frame)), g = /* @__PURE__ */ E(() => `${Math.floor(I(h) / 60)}:${String(Math.floor(I(h) % 60)).padStart(2, "0")}`), _ = /* @__PURE__ */ E(() => t.settings?.startingTimerSeconds && I(h) > 0 && I(h) <= 5 ? Math.ceil(I(h)) : null);
					var v = r7(), y = eo(v), b = eo(y), x = no(b, !0), ee = A(b, 2), te = (e) => {
						var t = m5(), n = no(t);
						gs(() => gf(n, `${s()?.[0] ?? 0} – ${s()?.[1] ?? 0}`)), R(e, t);
					};
					ip(ee, (e) => {
						c() && e(te);
					}), nt(y);
					var S = A(y, 2), C = (e) => {
						var t = pf();
						op(to(t), () => I(_), (e) => {
							var t = h5(), n = no(t, !0);
							gs(() => gf(n, I(_))), R(e, t);
						}), R(e, t);
					};
					ip(S, (e) => {
						I(_) && e(C);
					});
					var ne = A(S, 2);
					em(ne, 23, () => I(f), (e) => e.playerIndex, (e, t, n) => {
						var r = n7(), i = eo(r);
						em(i, 20, () => [
							,
							,
							,
							,
						], dp, (e, n, r, i) => {
							var a = pf(), o = to(a), s = (e) => {
								var n = g5();
								let i;
								gs((e, t) => {
									i = om(n, 1, "stock-icon svelte-14r75ge", null, i, { "stock-icon--lost": e }), z(n, "src", t);
								}, [() => r >= m(I(t).post), () => nv(`/image/characters/${I(t).characterId}/0/stock.png`)]), R(e, n);
							}, c = (e) => {
								var n = _5();
								let i;
								gs((e) => i = om(n, 1, "stock-dot svelte-14r75ge", null, i, { "stock-dot--on": e }), [() => r < m(I(t).post)]), R(e, n);
							};
							ip(o, (e) => {
								I(t).characterId == null ? e(c, -1) : e(s);
							}), R(e, a);
						}), nt(i);
						var a = A(i, 2);
						op(a, () => p(I(t).post), (e) => {
							var n = e7(), r = eo(n, !0);
							rt(), nt(n), gs((e) => gf(r, e), [() => p(I(t).post)]), R(e, n);
						});
						var o = A(a, 2), s = (e) => {
							var n = t7(), r = no(n, !0);
							gs(() => gf(r, I(t).name)), R(e, n);
						};
						ip(o, (e) => {
							l() && e(s);
						}), nt(r), gs(() => cm(r, `left: ${50 + (I(n) - (I(f).length - 1) / 2) * 22}%; --c: ${I(t).color ?? ""}`)), R(e, r);
					}), nt(ne), nt(v), gs(() => gf(x, I(g))), R(e, v), an();
				})(e, {
					get settings() {
						return I(u).settings;
					},
					get frame() {
						return I(te);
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
		ip(r, (e) => {
			s() && e(i);
		}), R(e, t);
	}, ie = (e) => {
		R(e, o7());
	};
	ip(ne, (e) => {
		I(u) && I(te) ? e(re) : e(ie, -1);
	}), nt(C);
	var ae = A(C, 2), oe = (e) => {
		var t = s7(), n = eo(t), r = no(n, !0), i = A(n, 2);
		(function(e) {
			if (w) {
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
				e[ue] = n, mt(n), hc();
			}
		})(i);
		var a = no(A(i, 2), !0);
		nt(t), gs(() => {
			gf(r, I(f) ? "Pause" : "Play"), z(i, "max", I(u).frames.length - 1), gf(a, I(te)?.frame ?? 0);
		}), nf("click", n, ee), nf("input", i, x), pm(i, () => I(d), (e) => k(d, e)), R(e, t);
	};
	ip(ae, (e) => {
		a() && I(u) && e(oe);
	}), nt(S), R(e, S), an();
}
(function(e) {
	for (var t = 0; t < e.length; t++) ef.add(e[t]);
	for (var n of tf) n(e);
})(["click", "input"]);
// site-viewer/main.ts
var d7 = import.meta.url.replace(/[^/]*$/, "");
((e) => tv = e.replace(/\/$/, ""))(d7), document.querySelectorAll("[data-froggi-viewer]").forEach((e) => {
	_f(u7, {
		target: e,
		props: {
			src: `${d7}sample-game.json`,
			hud: !0,
			camera: "live",
			controls: !1
		}
	});
});
