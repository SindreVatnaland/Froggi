function Xe() {
}
function Jc(n) {
  return n();
}
function zu() {
  return /* @__PURE__ */ Object.create(null);
}
function Pr(n) {
  n.forEach(Jc);
}
function qc(n) {
  return typeof n == "function";
}
function Fr(n, r) {
  return n != n ? r == r : n !== r || n && typeof n == "object" || typeof n == "function";
}
let Bi;
function Ju(n, r) {
  return Bi || (Bi = document.createElement("a")), Bi.href = r, n === Bi.href;
}
function Og(n) {
  return Object.keys(n).length === 0;
}
function Gg(n, ...r) {
  if (n == null)
    return Xe;
  const i = n.subscribe(...r);
  return i.unsubscribe ? () => i.unsubscribe() : i;
}
function Ug(n, r, i) {
  n.$$.on_destroy.push(Gg(r, i));
}
function Z(n, r) {
  n.appendChild(r);
}
function po(n, r, i) {
  const l = Ng(n);
  if (!l.getElementById(r)) {
    const u = Ke("style");
    u.id = r, u.textContent = i, xg(l, u);
  }
}
function Ng(n) {
  if (!n)
    return document;
  const r = n.getRootNode ? n.getRootNode() : n.ownerDocument;
  return r && r.host ? r : n.ownerDocument;
}
function xg(n, r) {
  return Z(n.head || n, r), r.sheet;
}
function G(n, r, i) {
  n.insertBefore(r, i || null);
}
function O(n) {
  n.parentNode && n.parentNode.removeChild(n);
}
function oa(n, r) {
  for (let i = 0; i < n.length; i += 1)
    n[i] && n[i].d(r);
}
function Ke(n) {
  return document.createElement(n);
}
function X(n) {
  return document.createElementNS("http://www.w3.org/2000/svg", n);
}
function Yt(n) {
  return document.createTextNode(n);
}
function qe() {
  return Yt(" ");
}
function Pe() {
  return Yt("");
}
function vi(n, r, i, l) {
  return n.addEventListener(r, i, l), () => n.removeEventListener(r, i, l);
}
function p(n, r, i) {
  i == null ? n.removeAttribute(r) : n.getAttribute(r) !== i && n.setAttribute(r, i);
}
function Yg(n) {
  return n === "" ? null : +n;
}
function zg(n) {
  return Array.from(n.childNodes);
}
function Dr(n, r) {
  r = "" + r, n.data !== r && (n.data = r);
}
function qu(n, r) {
  n.value = r ?? "";
}
function Wi(n, r, i, l) {
  i == null ? n.style.removeProperty(r) : n.style.setProperty(r, i, l ? "important" : "");
}
function la(n, r, i) {
  n.classList[i ? "add" : "remove"](r);
}
let Ba;
function Da(n) {
  Ba = n;
}
function Xc() {
  if (!Ba)
    throw new Error("Function called outside component initialization");
  return Ba;
}
function Zc(n) {
  Xc().$$.on_mount.push(n);
}
function Qc(n) {
  Xc().$$.on_destroy.push(n);
}
const ra = [], io = [];
let ia = [];
const Xu = [], Jg = /* @__PURE__ */ Promise.resolve();
let no = !1;
function qg() {
  no || (no = !0, Jg.then(Vc));
}
function oo(n) {
  ia.push(n);
}
const eo = /* @__PURE__ */ new Set();
let ea = 0;
function Vc() {
  if (ea !== 0)
    return;
  const n = Ba;
  do {
    try {
      for (; ea < ra.length; ) {
        const r = ra[ea];
        ea++, Da(r), Xg(r.$$);
      }
    } catch (r) {
      throw ra.length = 0, ea = 0, r;
    }
    for (Da(null), ra.length = 0, ea = 0; io.length; )
      io.pop()();
    for (let r = 0; r < ia.length; r += 1) {
      const i = ia[r];
      eo.has(i) || (eo.add(i), i());
    }
    ia.length = 0;
  } while (ra.length);
  for (; Xu.length; )
    Xu.pop()();
  no = !1, eo.clear(), Da(n);
}
function Xg(n) {
  if (n.fragment !== null) {
    n.update(), Pr(n.before_update);
    const r = n.dirty;
    n.dirty = [-1], n.fragment && n.fragment.p(n.ctx, r), n.after_update.forEach(oo);
  }
}
function Zg(n) {
  const r = [], i = [];
  ia.forEach((l) => n.indexOf(l) === -1 ? r.push(l) : i.push(l)), i.forEach((l) => l()), ia = r;
}
const Ei = /* @__PURE__ */ new Set();
let Mr;
function va() {
  Mr = {
    r: 0,
    c: [],
    p: Mr
    // parent group
  };
}
function Wa() {
  Mr.r || Pr(Mr.c), Mr = Mr.p;
}
function xe(n, r) {
  n && n.i && (Ei.delete(n), n.i(r));
}
function ut(n, r, i, l) {
  if (n && n.o) {
    if (Ei.has(n))
      return;
    Ei.add(n), Mr.c.push(() => {
      Ei.delete(n), l && (i && n.d(1), l());
    }), n.o(r);
  } else
    l && l();
}
function Ri(n, r) {
  n.d(1), r.delete(n.key);
}
function Qg(n, r) {
  ut(n, 1, 1, () => {
    r.delete(n.key);
  });
}
function ka(n, r, i, l, u, h, S, w, T, A, d, g) {
  let L = n.length, y = h.length, F = L;
  const B = {};
  for (; F--; )
    B[n[F].key] = F;
  const v = [], I = /* @__PURE__ */ new Map(), fe = /* @__PURE__ */ new Map(), N = [];
  for (F = y; F--; ) {
    const V = g(u, h, F), x = i(V);
    let le = S.get(x);
    le ? l && N.push(() => le.p(V, r)) : (le = A(x, V), le.c()), I.set(x, v[F] = le), x in B && fe.set(x, Math.abs(F - B[x]));
  }
  const M = /* @__PURE__ */ new Set(), ne = /* @__PURE__ */ new Set();
  function te(V) {
    xe(V, 1), V.m(w, d), S.set(V.key, V), d = V.first, y--;
  }
  for (; L && y; ) {
    const V = v[y - 1], x = n[L - 1], le = V.key, R = x.key;
    V === x ? (d = V.first, L--, y--) : I.has(R) ? !S.has(le) || M.has(le) ? te(V) : ne.has(R) ? L-- : fe.get(le) > fe.get(R) ? (ne.add(le), te(V)) : (M.add(R), L--) : (T(x, S), L--);
  }
  for (; L--; ) {
    const V = n[L];
    I.has(V.key) || T(V, S);
  }
  for (; y; )
    te(v[y - 1]);
  return Pr(N), v;
}
function Mi(n) {
  n && n.c();
}
function ba(n, r, i, l) {
  const { fragment: u, after_update: h } = n.$$;
  u && u.m(r, i), l || oo(() => {
    const S = n.$$.on_mount.map(Jc).filter(qc);
    n.$$.on_destroy ? n.$$.on_destroy.push(...S) : Pr(S), n.$$.on_mount = [];
  }), h.forEach(oo);
}
function Ha(n, r) {
  const i = n.$$;
  i.fragment !== null && (Zg(i.after_update), Pr(i.on_destroy), i.fragment && i.fragment.d(r), i.on_destroy = i.fragment = null, i.ctx = []);
}
function Vg(n, r) {
  n.$$.dirty[0] === -1 && (ra.push(n), qg(), n.$$.dirty.fill(0)), n.$$.dirty[r / 31 | 0] |= 1 << r % 31;
}
function Ea(n, r, i, l, u, h, S, w = [-1]) {
  const T = Ba;
  Da(n);
  const A = n.$$ = {
    fragment: null,
    ctx: [],
    // state
    props: h,
    update: Xe,
    not_equal: u,
    bound: zu(),
    // lifecycle
    on_mount: [],
    on_destroy: [],
    on_disconnect: [],
    before_update: [],
    after_update: [],
    context: new Map(r.context || (T ? T.$$.context : [])),
    // everything else
    callbacks: zu(),
    dirty: w,
    skip_bound: !1,
    root: r.target || T.$$.root
  };
  S && S(A.root);
  let d = !1;
  if (A.ctx = i ? i(n, r.props || {}, (g, L, ...y) => {
    const F = y.length ? y[0] : L;
    return A.ctx && u(A.ctx[g], A.ctx[g] = F) && (!A.skip_bound && A.bound[g] && A.bound[g](F), d && Vg(n, g)), L;
  }) : [], A.update(), d = !0, Pr(A.before_update), A.fragment = l ? l(A.ctx) : !1, r.target) {
    if (r.hydrate) {
      const g = zg(r.target);
      A.fragment && A.fragment.l(g), g.forEach(O);
    } else
      A.fragment && A.fragment.c();
    r.intro && xe(n.$$.fragment), ba(n, r.target, r.anchor, r.customElement), Vc();
  }
  Da(T);
}
class Ra {
  $destroy() {
    Ha(this, 1), this.$destroy = Xe;
  }
  $on(r, i) {
    if (!qc(i))
      return Xe;
    const l = this.$$.callbacks[r] || (this.$$.callbacks[r] = []);
    return l.push(i), () => {
      const u = l.indexOf(i);
      u !== -1 && l.splice(u, 1);
    };
  }
  $set(r) {
    this.$$set && !Og(r) && (this.$$.skip_bound = !0, this.$$set(r), this.$$.skip_bound = !1);
  }
}
const So = {
  2: {
    name: "Fountain of Dreams",
    leftXBoundary: -198.75,
    rightXBoundary: 198.75,
    upperYBoundary: 202.5,
    lowerYBoundary: -146.25,
    mainPlatformHeight: 0,
    // grassy sides are raised at 0.6214
    sidePlatformHeight: 27.375,
    // moves up and down
    topPlatformHeight: 42.75,
    leftLedgeX: -63.35,
    rightLedgeX: 63.35,
    viewbox: "-250 -250 500 435",
    platforms: [
      ["-49.5, 16.125", "-21, 16.125"],
      ["21, 22.125", "49.5, 22.125"],
      ["-14.25, 42.75", "14.25, 42.75"]
    ],
    mainStage: [
      "-63.33, 0.62",
      "-53.5, 0.62",
      "-51, 0",
      "51, 0",
      "53.5, 0.62",
      "63.33, 0.62",
      "63.35, 0.62",
      "63.35, -4.5",
      "59.33, -15",
      "56.9, -19.5",
      "55, -27",
      "52, -32",
      "48, -38",
      "41, -42",
      "19, -49.5",
      "13, -54.5",
      "10, -62",
      "8.8, -72",
      "8.8, -150",
      "-8.8, -150",
      "-8.8, -72",
      "-10, -62",
      "-13, -54.5",
      "-19, -49.5",
      "-41, -42",
      "-48, -38",
      "-52, -32",
      "-55, -27",
      "-56.9, -19.5",
      "-59.33, -15",
      "-63.35, -4.5",
      "-63.35, 0.62",
      "-63.35, -4.5",
      "-63.33, 0.62"
    ],
    blastZones: [
      [-198.75, -146.25],
      [198.75, 202.5]
    ],
    getRandallPosition: void 0
  },
  3: {
    name: "Pokemon Stadium",
    // transforms, no top
    leftXBoundary: -230,
    rightXBoundary: 230,
    upperYBoundary: 180,
    lowerYBoundary: -111,
    mainPlatformHeight: 0,
    // just a good guess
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
    platforms: [
      ["-55, 25", "-25, 25"],
      ["25, 25", "55, 25"]
    ],
    blastZones: [
      [-230, -111],
      [230, 180]
    ],
    getRandallPosition: void 0
  },
  8: {
    name: "Yoshi's Story",
    leftXBoundary: -175.7,
    rightXBoundary: 173.6,
    upperYBoundary: 168,
    lowerYBoundary: -91,
    mainPlatformHeight: 0,
    // has slopes
    sidePlatformHeight: 23.45,
    topPlatformHeight: 42,
    leftLedgeX: -56,
    rightLedgeX: 56,
    viewbox: "-220 -210 435 330",
    mainStage: [
      "-54, -91",
      "-54, -47",
      "-53, -46",
      "-53, -31",
      "-54, -30",
      "-54, -28",
      "-53, -27",
      "-53, -12",
      "-53, -12",
      "-54, -11",
      "-55, -8",
      "-56, -7",
      "-56, -3.5",
      "-39, 0",
      "39, 0",
      "56, -3.5",
      "56, -7",
      "55, -8",
      "54, -11",
      "53, -12",
      "53, -27",
      "54, -28",
      "54, -30",
      "53, -31",
      "53, -46",
      "54, -47",
      "54, -91",
      "-54, -91"
    ],
    platforms: [
      ["-59.5, 23.45", "-28, 23.45"],
      ["28, 23.45", "59.5, 23.45"],
      ["-15.75, 42", "15.75, 42"]
    ],
    blastZones: [
      [-175.7, -91],
      [173.6, 169]
    ],
    getRandallPosition: (n) => {
      const r = (n + 1200) % 1200, i = 11.9;
      if (r > 476 && r < 1016) {
        const w = 101.235443115234, T = -0.35484, A = r - 477, d = -13.64989, g = [w - i + T * A, d], L = [w + T * A, d];
        return [g, L];
      }
      if (r > 1022 && r < 1069) {
        const w = -15.2778692245483, T = -0.354839325, A = r - 1023, d = w + T * A;
        return [[-103.6, d], [-91.7, d]];
      }
      if (r > 1075 || r < 416) {
        const w = -101.850006103516, T = 0.35484, A = r + (r < 416 ? 125 : -1076), d = -33.2489, g = [w + T * A, d], L = [w + i + T * A, d];
        return [g, L];
      }
      if (r > 423 && r < 469) {
        const w = -31.16023254394531, T = 0.354839325, A = r - 424, d = w + T * A;
        return [[91.35, d], [103.25, d]];
      }
      const l = {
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
      }[r];
      if (!l)
        return;
      const u = l[0], h = [l[1], u], S = [l[1] + i, u];
      return [h, S];
    }
  },
  28: {
    name: "Dream Land N64",
    leftXBoundary: -255,
    rightXBoundary: 255,
    upperYBoundary: 250,
    lowerYBoundary: -123,
    mainPlatformHeight: 0.01,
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
    blastZones: [
      [-255, -123],
      [255, 250]
    ],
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
    blastZones: [
      [-224, -108.8],
      [224, 200]
    ],
    getRandallPosition: void 0
  },
  32: {
    name: "Final Destination",
    // no side/top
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
    blastZones: [
      [-246, -140],
      [246, 188]
    ],
    getRandallPosition: void 0
  }
};
var ya = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, Ki = { exports: {} };
/**
 * @license
 * Lodash <https://lodash.com/>
 * Copyright OpenJS Foundation and other contributors <https://openjsf.org/>
 * Released under MIT license <https://lodash.com/license>
 * Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
 * Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
 */
Ki.exports;
(function(n, r) {
  (function() {
    var i, l = "4.17.21", u = 200, h = "Unsupported core-js use. Try https://npms.io/search?q=ponyfill.", S = "Expected a function", w = "Invalid `variable` option passed into `_.template`", T = "__lodash_hash_undefined__", A = 500, d = "__lodash_placeholder__", g = 1, L = 2, y = 4, F = 1, B = 2, v = 1, I = 2, fe = 4, N = 8, M = 16, ne = 32, te = 64, V = 128, x = 256, le = 512, R = 30, K = "...", Y = 800, _e = 16, Be = 1, Ye = 2, Se = 3, Ze = 1 / 0, ct = 9007199254740991, Lt = 17976931348623157e292, Sr = 0 / 0, Qe = 4294967295, zt = Qe - 1, Tt = Qe >>> 1, Rt = [
      ["ary", V],
      ["bind", v],
      ["bindKey", I],
      ["curry", N],
      ["curryRight", M],
      ["flip", le],
      ["partial", ne],
      ["partialRight", te],
      ["rearg", x]
    ], $e = "[object Arguments]", _t = "[object Array]", Jt = "[object AsyncFunction]", It = "[object Boolean]", qt = "[object Date]", Xt = "[object DOMException]", Zt = "[object Error]", yt = "[object Function]", ar = "[object GeneratorFunction]", ht = "[object Map]", Kt = "[object Number]", Oi = "[object Null]", Mt = "[object Object]", Ka = "[object Promise]", Gi = "[object Proxy]", Q = "[object RegExp]", J = "[object Set]", re = "[object String]", Ae = "[object Symbol]", z = "[object Undefined]", ue = "[object WeakMap]", Te = "[object WeakSet]", de = "[object ArrayBuffer]", Ee = "[object DataView]", be = "[object Float32Array]", De = "[object Float64Array]", Oe = "[object Int8Array]", et = "[object Int16Array]", ft = "[object Int32Array]", Pt = "[object Uint8Array]", Me = "[object Uint8ClampedArray]", kt = "[object Uint16Array]", Qt = "[object Uint32Array]", Vt = /\b__p \+= '';/g, Or = /\b(__p \+=) '' \+/g, ir = /(__e\(.*?\)|\b__t\)) \+\n'';/g, jt = /&(?:amp|lt|gt|quot|#39);/g, Cr = /[&<>"']/g, Ma = RegExp(jt.source), Pa = RegExp(Cr.source), Oa = /<%-([\s\S]+?)%>/g, fh = /<%([\s\S]+?)%>/g, Ao = /<%=([\s\S]+?)%>/g, sh = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, ph = /^\w*$/, Sh = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, Ui = /[\\^$.*+?()[\]{}|]/g, wh = RegExp(Ui.source), Ni = /^\s+/, dh = /\s/, gh = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, Ah = /\{\n\/\* \[wrapped with (.+)\] \*/, mh = /,? & /, Lh = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, Th = /[()=,{}\[\]\/\s]/, _h = /\\(\\)?/g, yh = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, mo = /\w*$/, kh = /^[-+]0x[0-9a-f]+$/i, Dh = /^0b[01]+$/i, Fh = /^\[object .+?Constructor\]$/, Ch = /^0o[0-7]+$/i, Bh = /^(?:0|[1-9]\d*)$/, vh = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, Ga = /($^)/, Wh = /['\n\r\u2028\u2029\\]/g, Ua = "\\ud800-\\udfff", bh = "\\u0300-\\u036f", Hh = "\\ufe20-\\ufe2f", Eh = "\\u20d0-\\u20ff", Lo = bh + Hh + Eh, To = "\\u2700-\\u27bf", _o = "a-z\\xdf-\\xf6\\xf8-\\xff", Rh = "\\xac\\xb1\\xd7\\xf7", Ih = "\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf", Kh = "\\u2000-\\u206f", Mh = " \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", yo = "A-Z\\xc0-\\xd6\\xd8-\\xde", ko = "\\ufe0e\\ufe0f", Do = Rh + Ih + Kh + Mh, xi = "['’]", Ph = "[" + Ua + "]", Fo = "[" + Do + "]", Na = "[" + Lo + "]", Co = "\\d+", Oh = "[" + To + "]", Bo = "[" + _o + "]", vo = "[^" + Ua + Do + Co + To + _o + yo + "]", Yi = "\\ud83c[\\udffb-\\udfff]", Gh = "(?:" + Na + "|" + Yi + ")", Wo = "[^" + Ua + "]", zi = "(?:\\ud83c[\\udde6-\\uddff]){2}", Ji = "[\\ud800-\\udbff][\\udc00-\\udfff]", Gr = "[" + yo + "]", bo = "\\u200d", Ho = "(?:" + Bo + "|" + vo + ")", Uh = "(?:" + Gr + "|" + vo + ")", Eo = "(?:" + xi + "(?:d|ll|m|re|s|t|ve))?", Ro = "(?:" + xi + "(?:D|LL|M|RE|S|T|VE))?", Io = Gh + "?", Ko = "[" + ko + "]?", Nh = "(?:" + bo + "(?:" + [Wo, zi, Ji].join("|") + ")" + Ko + Io + ")*", xh = "\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])", Yh = "\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])", Mo = Ko + Io + Nh, zh = "(?:" + [Oh, zi, Ji].join("|") + ")" + Mo, Jh = "(?:" + [Wo + Na + "?", Na, zi, Ji, Ph].join("|") + ")", qh = RegExp(xi, "g"), Xh = RegExp(Na, "g"), qi = RegExp(Yi + "(?=" + Yi + ")|" + Jh + Mo, "g"), Zh = RegExp([
      Gr + "?" + Bo + "+" + Eo + "(?=" + [Fo, Gr, "$"].join("|") + ")",
      Uh + "+" + Ro + "(?=" + [Fo, Gr + Ho, "$"].join("|") + ")",
      Gr + "?" + Ho + "+" + Eo,
      Gr + "+" + Ro,
      Yh,
      xh,
      Co,
      zh
    ].join("|"), "g"), Qh = RegExp("[" + bo + Ua + Lo + ko + "]"), Vh = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, jh = [
      "Array",
      "Buffer",
      "DataView",
      "Date",
      "Error",
      "Float32Array",
      "Float64Array",
      "Function",
      "Int8Array",
      "Int16Array",
      "Int32Array",
      "Map",
      "Math",
      "Object",
      "Promise",
      "RegExp",
      "Set",
      "String",
      "Symbol",
      "TypeError",
      "Uint8Array",
      "Uint8ClampedArray",
      "Uint16Array",
      "Uint32Array",
      "WeakMap",
      "_",
      "clearTimeout",
      "isFinite",
      "parseInt",
      "setTimeout"
    ], $h = -1, Fe = {};
    Fe[be] = Fe[De] = Fe[Oe] = Fe[et] = Fe[ft] = Fe[Pt] = Fe[Me] = Fe[kt] = Fe[Qt] = !0, Fe[$e] = Fe[_t] = Fe[de] = Fe[It] = Fe[Ee] = Fe[qt] = Fe[Zt] = Fe[yt] = Fe[ht] = Fe[Kt] = Fe[Mt] = Fe[Q] = Fe[J] = Fe[re] = Fe[ue] = !1;
    var ke = {};
    ke[$e] = ke[_t] = ke[de] = ke[Ee] = ke[It] = ke[qt] = ke[be] = ke[De] = ke[Oe] = ke[et] = ke[ft] = ke[ht] = ke[Kt] = ke[Mt] = ke[Q] = ke[J] = ke[re] = ke[Ae] = ke[Pt] = ke[Me] = ke[kt] = ke[Qt] = !0, ke[Zt] = ke[yt] = ke[ue] = !1;
    var ef = {
      // Latin-1 Supplement block.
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
      // Latin Extended-A block.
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
    }, tf = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }, rf = {
      "&amp;": "&",
      "&lt;": "<",
      "&gt;": ">",
      "&quot;": '"',
      "&#39;": "'"
    }, af = {
      "\\": "\\",
      "'": "'",
      "\n": "n",
      "\r": "r",
      "\u2028": "u2028",
      "\u2029": "u2029"
    }, nf = parseFloat, of = parseInt, Po = typeof ya == "object" && ya && ya.Object === Object && ya, lf = typeof self == "object" && self && self.Object === Object && self, ze = Po || lf || Function("return this")(), Xi = r && !r.nodeType && r, Br = Xi && !0 && n && !n.nodeType && n, Oo = Br && Br.exports === Xi, Zi = Oo && Po.process, Dt = function() {
      try {
        var k = Br && Br.require && Br.require("util").types;
        return k || Zi && Zi.binding && Zi.binding("util");
      } catch {
      }
    }(), Go = Dt && Dt.isArrayBuffer, Uo = Dt && Dt.isDate, No = Dt && Dt.isMap, xo = Dt && Dt.isRegExp, Yo = Dt && Dt.isSet, zo = Dt && Dt.isTypedArray;
    function st(k, W, C) {
      switch (C.length) {
        case 0:
          return k.call(W);
        case 1:
          return k.call(W, C[0]);
        case 2:
          return k.call(W, C[0], C[1]);
        case 3:
          return k.call(W, C[0], C[1], C[2]);
      }
      return k.apply(W, C);
    }
    function uf(k, W, C, U) {
      for (var ae = -1, ge = k == null ? 0 : k.length; ++ae < ge; ) {
        var Ge = k[ae];
        W(U, Ge, C(Ge), k);
      }
      return U;
    }
    function Ft(k, W) {
      for (var C = -1, U = k == null ? 0 : k.length; ++C < U && W(k[C], C, k) !== !1; )
        ;
      return k;
    }
    function cf(k, W) {
      for (var C = k == null ? 0 : k.length; C-- && W(k[C], C, k) !== !1; )
        ;
      return k;
    }
    function Jo(k, W) {
      for (var C = -1, U = k == null ? 0 : k.length; ++C < U; )
        if (!W(k[C], C, k))
          return !1;
      return !0;
    }
    function wr(k, W) {
      for (var C = -1, U = k == null ? 0 : k.length, ae = 0, ge = []; ++C < U; ) {
        var Ge = k[C];
        W(Ge, C, k) && (ge[ae++] = Ge);
      }
      return ge;
    }
    function xa(k, W) {
      var C = k == null ? 0 : k.length;
      return !!C && Ur(k, W, 0) > -1;
    }
    function Qi(k, W, C) {
      for (var U = -1, ae = k == null ? 0 : k.length; ++U < ae; )
        if (C(W, k[U]))
          return !0;
      return !1;
    }
    function ve(k, W) {
      for (var C = -1, U = k == null ? 0 : k.length, ae = Array(U); ++C < U; )
        ae[C] = W(k[C], C, k);
      return ae;
    }
    function dr(k, W) {
      for (var C = -1, U = W.length, ae = k.length; ++C < U; )
        k[ae + C] = W[C];
      return k;
    }
    function Vi(k, W, C, U) {
      var ae = -1, ge = k == null ? 0 : k.length;
      for (U && ge && (C = k[++ae]); ++ae < ge; )
        C = W(C, k[ae], ae, k);
      return C;
    }
    function hf(k, W, C, U) {
      var ae = k == null ? 0 : k.length;
      for (U && ae && (C = k[--ae]); ae--; )
        C = W(C, k[ae], ae, k);
      return C;
    }
    function ji(k, W) {
      for (var C = -1, U = k == null ? 0 : k.length; ++C < U; )
        if (W(k[C], C, k))
          return !0;
      return !1;
    }
    var ff = $i("length");
    function sf(k) {
      return k.split("");
    }
    function pf(k) {
      return k.match(Lh) || [];
    }
    function qo(k, W, C) {
      var U;
      return C(k, function(ae, ge, Ge) {
        if (W(ae, ge, Ge))
          return U = ge, !1;
      }), U;
    }
    function Ya(k, W, C, U) {
      for (var ae = k.length, ge = C + (U ? 1 : -1); U ? ge-- : ++ge < ae; )
        if (W(k[ge], ge, k))
          return ge;
      return -1;
    }
    function Ur(k, W, C) {
      return W === W ? Df(k, W, C) : Ya(k, Xo, C);
    }
    function Sf(k, W, C, U) {
      for (var ae = C - 1, ge = k.length; ++ae < ge; )
        if (U(k[ae], W))
          return ae;
      return -1;
    }
    function Xo(k) {
      return k !== k;
    }
    function Zo(k, W) {
      var C = k == null ? 0 : k.length;
      return C ? tn(k, W) / C : Sr;
    }
    function $i(k) {
      return function(W) {
        return W == null ? i : W[k];
      };
    }
    function en(k) {
      return function(W) {
        return k == null ? i : k[W];
      };
    }
    function Qo(k, W, C, U, ae) {
      return ae(k, function(ge, Ge, ye) {
        C = U ? (U = !1, ge) : W(C, ge, Ge, ye);
      }), C;
    }
    function wf(k, W) {
      var C = k.length;
      for (k.sort(W); C--; )
        k[C] = k[C].value;
      return k;
    }
    function tn(k, W) {
      for (var C, U = -1, ae = k.length; ++U < ae; ) {
        var ge = W(k[U]);
        ge !== i && (C = C === i ? ge : C + ge);
      }
      return C;
    }
    function rn(k, W) {
      for (var C = -1, U = Array(k); ++C < k; )
        U[C] = W(C);
      return U;
    }
    function df(k, W) {
      return ve(W, function(C) {
        return [C, k[C]];
      });
    }
    function Vo(k) {
      return k && k.slice(0, tl(k) + 1).replace(Ni, "");
    }
    function pt(k) {
      return function(W) {
        return k(W);
      };
    }
    function an(k, W) {
      return ve(W, function(C) {
        return k[C];
      });
    }
    function ua(k, W) {
      return k.has(W);
    }
    function jo(k, W) {
      for (var C = -1, U = k.length; ++C < U && Ur(W, k[C], 0) > -1; )
        ;
      return C;
    }
    function $o(k, W) {
      for (var C = k.length; C-- && Ur(W, k[C], 0) > -1; )
        ;
      return C;
    }
    function gf(k, W) {
      for (var C = k.length, U = 0; C--; )
        k[C] === W && ++U;
      return U;
    }
    var Af = en(ef), mf = en(tf);
    function Lf(k) {
      return "\\" + af[k];
    }
    function Tf(k, W) {
      return k == null ? i : k[W];
    }
    function Nr(k) {
      return Qh.test(k);
    }
    function _f(k) {
      return Vh.test(k);
    }
    function yf(k) {
      for (var W, C = []; !(W = k.next()).done; )
        C.push(W.value);
      return C;
    }
    function nn(k) {
      var W = -1, C = Array(k.size);
      return k.forEach(function(U, ae) {
        C[++W] = [ae, U];
      }), C;
    }
    function el(k, W) {
      return function(C) {
        return k(W(C));
      };
    }
    function gr(k, W) {
      for (var C = -1, U = k.length, ae = 0, ge = []; ++C < U; ) {
        var Ge = k[C];
        (Ge === W || Ge === d) && (k[C] = d, ge[ae++] = C);
      }
      return ge;
    }
    function za(k) {
      var W = -1, C = Array(k.size);
      return k.forEach(function(U) {
        C[++W] = U;
      }), C;
    }
    function kf(k) {
      var W = -1, C = Array(k.size);
      return k.forEach(function(U) {
        C[++W] = [U, U];
      }), C;
    }
    function Df(k, W, C) {
      for (var U = C - 1, ae = k.length; ++U < ae; )
        if (k[U] === W)
          return U;
      return -1;
    }
    function Ff(k, W, C) {
      for (var U = C + 1; U--; )
        if (k[U] === W)
          return U;
      return U;
    }
    function xr(k) {
      return Nr(k) ? Bf(k) : ff(k);
    }
    function Ot(k) {
      return Nr(k) ? vf(k) : sf(k);
    }
    function tl(k) {
      for (var W = k.length; W-- && dh.test(k.charAt(W)); )
        ;
      return W;
    }
    var Cf = en(rf);
    function Bf(k) {
      for (var W = qi.lastIndex = 0; qi.test(k); )
        ++W;
      return W;
    }
    function vf(k) {
      return k.match(qi) || [];
    }
    function Wf(k) {
      return k.match(Zh) || [];
    }
    var bf = function k(W) {
      W = W == null ? ze : Yr.defaults(ze.Object(), W, Yr.pick(ze, jh));
      var C = W.Array, U = W.Date, ae = W.Error, ge = W.Function, Ge = W.Math, ye = W.Object, on = W.RegExp, Hf = W.String, Ct = W.TypeError, Ja = C.prototype, Ef = ge.prototype, zr = ye.prototype, qa = W["__core-js_shared__"], Xa = Ef.toString, Le = zr.hasOwnProperty, Rf = 0, rl = function() {
        var e = /[^.]+$/.exec(qa && qa.keys && qa.keys.IE_PROTO || "");
        return e ? "Symbol(src)_1." + e : "";
      }(), Za = zr.toString, If = Xa.call(ye), Kf = ze._, Mf = on(
        "^" + Xa.call(Le).replace(Ui, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
      ), Qa = Oo ? W.Buffer : i, Ar = W.Symbol, Va = W.Uint8Array, al = Qa ? Qa.allocUnsafe : i, ja = el(ye.getPrototypeOf, ye), il = ye.create, nl = zr.propertyIsEnumerable, $a = Ja.splice, ol = Ar ? Ar.isConcatSpreadable : i, ca = Ar ? Ar.iterator : i, vr = Ar ? Ar.toStringTag : i, ei = function() {
        try {
          var e = Rr(ye, "defineProperty");
          return e({}, "", {}), e;
        } catch {
        }
      }(), Pf = W.clearTimeout !== ze.clearTimeout && W.clearTimeout, Of = U && U.now !== ze.Date.now && U.now, Gf = W.setTimeout !== ze.setTimeout && W.setTimeout, ti = Ge.ceil, ri = Ge.floor, ln = ye.getOwnPropertySymbols, Uf = Qa ? Qa.isBuffer : i, ll = W.isFinite, Nf = Ja.join, xf = el(ye.keys, ye), Ue = Ge.max, Ve = Ge.min, Yf = U.now, zf = W.parseInt, ul = Ge.random, Jf = Ja.reverse, un = Rr(W, "DataView"), ha = Rr(W, "Map"), cn = Rr(W, "Promise"), Jr = Rr(W, "Set"), fa = Rr(W, "WeakMap"), sa = Rr(ye, "create"), ai = fa && new fa(), qr = {}, qf = Ir(un), Xf = Ir(ha), Zf = Ir(cn), Qf = Ir(Jr), Vf = Ir(fa), ii = Ar ? Ar.prototype : i, pa = ii ? ii.valueOf : i, cl = ii ? ii.toString : i;
      function f(e) {
        if (He(e) && !ie(e) && !(e instanceof pe)) {
          if (e instanceof Bt)
            return e;
          if (Le.call(e, "__wrapped__"))
            return hu(e);
        }
        return new Bt(e);
      }
      var Xr = function() {
        function e() {
        }
        return function(t) {
          if (!We(t))
            return {};
          if (il)
            return il(t);
          e.prototype = t;
          var a = new e();
          return e.prototype = i, a;
        };
      }();
      function ni() {
      }
      function Bt(e, t) {
        this.__wrapped__ = e, this.__actions__ = [], this.__chain__ = !!t, this.__index__ = 0, this.__values__ = i;
      }
      f.templateSettings = {
        /**
         * Used to detect `data` property values to be HTML-escaped.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        escape: Oa,
        /**
         * Used to detect code to be evaluated.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        evaluate: fh,
        /**
         * Used to detect `data` property values to inject.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        interpolate: Ao,
        /**
         * Used to reference the data object in the template text.
         *
         * @memberOf _.templateSettings
         * @type {string}
         */
        variable: "",
        /**
         * Used to import variables into the compiled template.
         *
         * @memberOf _.templateSettings
         * @type {Object}
         */
        imports: {
          /**
           * A reference to the `lodash` function.
           *
           * @memberOf _.templateSettings.imports
           * @type {Function}
           */
          _: f
        }
      }, f.prototype = ni.prototype, f.prototype.constructor = f, Bt.prototype = Xr(ni.prototype), Bt.prototype.constructor = Bt;
      function pe(e) {
        this.__wrapped__ = e, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, this.__iteratees__ = [], this.__takeCount__ = Qe, this.__views__ = [];
      }
      function jf() {
        var e = new pe(this.__wrapped__);
        return e.__actions__ = it(this.__actions__), e.__dir__ = this.__dir__, e.__filtered__ = this.__filtered__, e.__iteratees__ = it(this.__iteratees__), e.__takeCount__ = this.__takeCount__, e.__views__ = it(this.__views__), e;
      }
      function $f() {
        if (this.__filtered__) {
          var e = new pe(this);
          e.__dir__ = -1, e.__filtered__ = !0;
        } else
          e = this.clone(), e.__dir__ *= -1;
        return e;
      }
      function es() {
        var e = this.__wrapped__.value(), t = this.__dir__, a = ie(e), o = t < 0, c = a ? e.length : 0, s = sp(0, c, this.__views__), m = s.start, _ = s.end, D = _ - m, b = o ? _ : m - 1, H = this.__iteratees__, E = H.length, P = 0, q = Ve(D, this.__takeCount__);
        if (!a || !o && c == D && q == D)
          return El(e, this.__actions__);
        var $ = [];
        e:
          for (; D-- && P < q; ) {
            b += t;
            for (var ce = -1, ee = e[b]; ++ce < E; ) {
              var se = H[ce], we = se.iteratee, dt = se.type, at = we(ee);
              if (dt == Ye)
                ee = at;
              else if (!at) {
                if (dt == Be)
                  continue e;
                break e;
              }
            }
            $[P++] = ee;
          }
        return $;
      }
      pe.prototype = Xr(ni.prototype), pe.prototype.constructor = pe;
      function Wr(e) {
        var t = -1, a = e == null ? 0 : e.length;
        for (this.clear(); ++t < a; ) {
          var o = e[t];
          this.set(o[0], o[1]);
        }
      }
      function ts() {
        this.__data__ = sa ? sa(null) : {}, this.size = 0;
      }
      function rs(e) {
        var t = this.has(e) && delete this.__data__[e];
        return this.size -= t ? 1 : 0, t;
      }
      function as(e) {
        var t = this.__data__;
        if (sa) {
          var a = t[e];
          return a === T ? i : a;
        }
        return Le.call(t, e) ? t[e] : i;
      }
      function is(e) {
        var t = this.__data__;
        return sa ? t[e] !== i : Le.call(t, e);
      }
      function ns(e, t) {
        var a = this.__data__;
        return this.size += this.has(e) ? 0 : 1, a[e] = sa && t === i ? T : t, this;
      }
      Wr.prototype.clear = ts, Wr.prototype.delete = rs, Wr.prototype.get = as, Wr.prototype.has = is, Wr.prototype.set = ns;
      function nr(e) {
        var t = -1, a = e == null ? 0 : e.length;
        for (this.clear(); ++t < a; ) {
          var o = e[t];
          this.set(o[0], o[1]);
        }
      }
      function os() {
        this.__data__ = [], this.size = 0;
      }
      function ls(e) {
        var t = this.__data__, a = oi(t, e);
        if (a < 0)
          return !1;
        var o = t.length - 1;
        return a == o ? t.pop() : $a.call(t, a, 1), --this.size, !0;
      }
      function us(e) {
        var t = this.__data__, a = oi(t, e);
        return a < 0 ? i : t[a][1];
      }
      function cs(e) {
        return oi(this.__data__, e) > -1;
      }
      function hs(e, t) {
        var a = this.__data__, o = oi(a, e);
        return o < 0 ? (++this.size, a.push([e, t])) : a[o][1] = t, this;
      }
      nr.prototype.clear = os, nr.prototype.delete = ls, nr.prototype.get = us, nr.prototype.has = cs, nr.prototype.set = hs;
      function or(e) {
        var t = -1, a = e == null ? 0 : e.length;
        for (this.clear(); ++t < a; ) {
          var o = e[t];
          this.set(o[0], o[1]);
        }
      }
      function fs() {
        this.size = 0, this.__data__ = {
          hash: new Wr(),
          map: new (ha || nr)(),
          string: new Wr()
        };
      }
      function ss(e) {
        var t = Ai(this, e).delete(e);
        return this.size -= t ? 1 : 0, t;
      }
      function ps(e) {
        return Ai(this, e).get(e);
      }
      function Ss(e) {
        return Ai(this, e).has(e);
      }
      function ws(e, t) {
        var a = Ai(this, e), o = a.size;
        return a.set(e, t), this.size += a.size == o ? 0 : 1, this;
      }
      or.prototype.clear = fs, or.prototype.delete = ss, or.prototype.get = ps, or.prototype.has = Ss, or.prototype.set = ws;
      function br(e) {
        var t = -1, a = e == null ? 0 : e.length;
        for (this.__data__ = new or(); ++t < a; )
          this.add(e[t]);
      }
      function ds(e) {
        return this.__data__.set(e, T), this;
      }
      function gs(e) {
        return this.__data__.has(e);
      }
      br.prototype.add = br.prototype.push = ds, br.prototype.has = gs;
      function Gt(e) {
        var t = this.__data__ = new nr(e);
        this.size = t.size;
      }
      function As() {
        this.__data__ = new nr(), this.size = 0;
      }
      function ms(e) {
        var t = this.__data__, a = t.delete(e);
        return this.size = t.size, a;
      }
      function Ls(e) {
        return this.__data__.get(e);
      }
      function Ts(e) {
        return this.__data__.has(e);
      }
      function _s(e, t) {
        var a = this.__data__;
        if (a instanceof nr) {
          var o = a.__data__;
          if (!ha || o.length < u - 1)
            return o.push([e, t]), this.size = ++a.size, this;
          a = this.__data__ = new or(o);
        }
        return a.set(e, t), this.size = a.size, this;
      }
      Gt.prototype.clear = As, Gt.prototype.delete = ms, Gt.prototype.get = Ls, Gt.prototype.has = Ts, Gt.prototype.set = _s;
      function hl(e, t) {
        var a = ie(e), o = !a && Kr(e), c = !a && !o && yr(e), s = !a && !o && !c && jr(e), m = a || o || c || s, _ = m ? rn(e.length, Hf) : [], D = _.length;
        for (var b in e)
          (t || Le.call(e, b)) && !(m && // Safari 9 has enumerable `arguments.length` in strict mode.
          (b == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
          c && (b == "offset" || b == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
          s && (b == "buffer" || b == "byteLength" || b == "byteOffset") || // Skip index properties.
          hr(b, D))) && _.push(b);
        return _;
      }
      function fl(e) {
        var t = e.length;
        return t ? e[Ln(0, t - 1)] : i;
      }
      function ys(e, t) {
        return mi(it(e), Hr(t, 0, e.length));
      }
      function ks(e) {
        return mi(it(e));
      }
      function hn(e, t, a) {
        (a !== i && !Ut(e[t], a) || a === i && !(t in e)) && lr(e, t, a);
      }
      function Sa(e, t, a) {
        var o = e[t];
        (!(Le.call(e, t) && Ut(o, a)) || a === i && !(t in e)) && lr(e, t, a);
      }
      function oi(e, t) {
        for (var a = e.length; a--; )
          if (Ut(e[a][0], t))
            return a;
        return -1;
      }
      function Ds(e, t, a, o) {
        return mr(e, function(c, s, m) {
          t(o, c, a(c), m);
        }), o;
      }
      function sl(e, t) {
        return e && er(t, Ne(t), e);
      }
      function Fs(e, t) {
        return e && er(t, ot(t), e);
      }
      function lr(e, t, a) {
        t == "__proto__" && ei ? ei(e, t, {
          configurable: !0,
          enumerable: !0,
          value: a,
          writable: !0
        }) : e[t] = a;
      }
      function fn(e, t) {
        for (var a = -1, o = t.length, c = C(o), s = e == null; ++a < o; )
          c[a] = s ? i : zn(e, t[a]);
        return c;
      }
      function Hr(e, t, a) {
        return e === e && (a !== i && (e = e <= a ? e : a), t !== i && (e = e >= t ? e : t)), e;
      }
      function vt(e, t, a, o, c, s) {
        var m, _ = t & g, D = t & L, b = t & y;
        if (a && (m = c ? a(e, o, c, s) : a(e)), m !== i)
          return m;
        if (!We(e))
          return e;
        var H = ie(e);
        if (H) {
          if (m = Sp(e), !_)
            return it(e, m);
        } else {
          var E = je(e), P = E == yt || E == ar;
          if (yr(e))
            return Kl(e, _);
          if (E == Mt || E == $e || P && !c) {
            if (m = D || P ? {} : tu(e), !_)
              return D ? ap(e, Fs(m, e)) : rp(e, sl(m, e));
          } else {
            if (!ke[E])
              return c ? e : {};
            m = wp(e, E, _);
          }
        }
        s || (s = new Gt());
        var q = s.get(e);
        if (q)
          return q;
        s.set(e, m), Wu(e) ? e.forEach(function(ee) {
          m.add(vt(ee, t, a, ee, e, s));
        }) : Bu(e) && e.forEach(function(ee, se) {
          m.set(se, vt(ee, t, a, se, e, s));
        });
        var $ = b ? D ? bn : Wn : D ? ot : Ne, ce = H ? i : $(e);
        return Ft(ce || e, function(ee, se) {
          ce && (se = ee, ee = e[se]), Sa(m, se, vt(ee, t, a, se, e, s));
        }), m;
      }
      function Cs(e) {
        var t = Ne(e);
        return function(a) {
          return pl(a, e, t);
        };
      }
      function pl(e, t, a) {
        var o = a.length;
        if (e == null)
          return !o;
        for (e = ye(e); o--; ) {
          var c = a[o], s = t[c], m = e[c];
          if (m === i && !(c in e) || !s(m))
            return !1;
        }
        return !0;
      }
      function Sl(e, t, a) {
        if (typeof e != "function")
          throw new Ct(S);
        return Ta(function() {
          e.apply(i, a);
        }, t);
      }
      function wa(e, t, a, o) {
        var c = -1, s = xa, m = !0, _ = e.length, D = [], b = t.length;
        if (!_)
          return D;
        a && (t = ve(t, pt(a))), o ? (s = Qi, m = !1) : t.length >= u && (s = ua, m = !1, t = new br(t));
        e:
          for (; ++c < _; ) {
            var H = e[c], E = a == null ? H : a(H);
            if (H = o || H !== 0 ? H : 0, m && E === E) {
              for (var P = b; P--; )
                if (t[P] === E)
                  continue e;
              D.push(H);
            } else
              s(t, E, o) || D.push(H);
          }
        return D;
      }
      var mr = Ul($t), wl = Ul(pn, !0);
      function Bs(e, t) {
        var a = !0;
        return mr(e, function(o, c, s) {
          return a = !!t(o, c, s), a;
        }), a;
      }
      function li(e, t, a) {
        for (var o = -1, c = e.length; ++o < c; ) {
          var s = e[o], m = t(s);
          if (m != null && (_ === i ? m === m && !wt(m) : a(m, _)))
            var _ = m, D = s;
        }
        return D;
      }
      function vs(e, t, a, o) {
        var c = e.length;
        for (a = oe(a), a < 0 && (a = -a > c ? 0 : c + a), o = o === i || o > c ? c : oe(o), o < 0 && (o += c), o = a > o ? 0 : Hu(o); a < o; )
          e[a++] = t;
        return e;
      }
      function dl(e, t) {
        var a = [];
        return mr(e, function(o, c, s) {
          t(o, c, s) && a.push(o);
        }), a;
      }
      function Je(e, t, a, o, c) {
        var s = -1, m = e.length;
        for (a || (a = gp), c || (c = []); ++s < m; ) {
          var _ = e[s];
          t > 0 && a(_) ? t > 1 ? Je(_, t - 1, a, o, c) : dr(c, _) : o || (c[c.length] = _);
        }
        return c;
      }
      var sn = Nl(), gl = Nl(!0);
      function $t(e, t) {
        return e && sn(e, t, Ne);
      }
      function pn(e, t) {
        return e && gl(e, t, Ne);
      }
      function ui(e, t) {
        return wr(t, function(a) {
          return fr(e[a]);
        });
      }
      function Er(e, t) {
        t = Tr(t, e);
        for (var a = 0, o = t.length; e != null && a < o; )
          e = e[tr(t[a++])];
        return a && a == o ? e : i;
      }
      function Al(e, t, a) {
        var o = t(e);
        return ie(e) ? o : dr(o, a(e));
      }
      function tt(e) {
        return e == null ? e === i ? z : Oi : vr && vr in ye(e) ? fp(e) : kp(e);
      }
      function Sn(e, t) {
        return e > t;
      }
      function Ws(e, t) {
        return e != null && Le.call(e, t);
      }
      function bs(e, t) {
        return e != null && t in ye(e);
      }
      function Hs(e, t, a) {
        return e >= Ve(t, a) && e < Ue(t, a);
      }
      function wn(e, t, a) {
        for (var o = a ? Qi : xa, c = e[0].length, s = e.length, m = s, _ = C(s), D = 1 / 0, b = []; m--; ) {
          var H = e[m];
          m && t && (H = ve(H, pt(t))), D = Ve(H.length, D), _[m] = !a && (t || c >= 120 && H.length >= 120) ? new br(m && H) : i;
        }
        H = e[0];
        var E = -1, P = _[0];
        e:
          for (; ++E < c && b.length < D; ) {
            var q = H[E], $ = t ? t(q) : q;
            if (q = a || q !== 0 ? q : 0, !(P ? ua(P, $) : o(b, $, a))) {
              for (m = s; --m; ) {
                var ce = _[m];
                if (!(ce ? ua(ce, $) : o(e[m], $, a)))
                  continue e;
              }
              P && P.push($), b.push(q);
            }
          }
        return b;
      }
      function Es(e, t, a, o) {
        return $t(e, function(c, s, m) {
          t(o, a(c), s, m);
        }), o;
      }
      function da(e, t, a) {
        t = Tr(t, e), e = nu(e, t);
        var o = e == null ? e : e[tr(bt(t))];
        return o == null ? i : st(o, e, a);
      }
      function ml(e) {
        return He(e) && tt(e) == $e;
      }
      function Rs(e) {
        return He(e) && tt(e) == de;
      }
      function Is(e) {
        return He(e) && tt(e) == qt;
      }
      function ga(e, t, a, o, c) {
        return e === t ? !0 : e == null || t == null || !He(e) && !He(t) ? e !== e && t !== t : Ks(e, t, a, o, ga, c);
      }
      function Ks(e, t, a, o, c, s) {
        var m = ie(e), _ = ie(t), D = m ? _t : je(e), b = _ ? _t : je(t);
        D = D == $e ? Mt : D, b = b == $e ? Mt : b;
        var H = D == Mt, E = b == Mt, P = D == b;
        if (P && yr(e)) {
          if (!yr(t))
            return !1;
          m = !0, H = !1;
        }
        if (P && !H)
          return s || (s = new Gt()), m || jr(e) ? jl(e, t, a, o, c, s) : cp(e, t, D, a, o, c, s);
        if (!(a & F)) {
          var q = H && Le.call(e, "__wrapped__"), $ = E && Le.call(t, "__wrapped__");
          if (q || $) {
            var ce = q ? e.value() : e, ee = $ ? t.value() : t;
            return s || (s = new Gt()), c(ce, ee, a, o, s);
          }
        }
        return P ? (s || (s = new Gt()), hp(e, t, a, o, c, s)) : !1;
      }
      function Ms(e) {
        return He(e) && je(e) == ht;
      }
      function dn(e, t, a, o) {
        var c = a.length, s = c, m = !o;
        if (e == null)
          return !s;
        for (e = ye(e); c--; ) {
          var _ = a[c];
          if (m && _[2] ? _[1] !== e[_[0]] : !(_[0] in e))
            return !1;
        }
        for (; ++c < s; ) {
          _ = a[c];
          var D = _[0], b = e[D], H = _[1];
          if (m && _[2]) {
            if (b === i && !(D in e))
              return !1;
          } else {
            var E = new Gt();
            if (o)
              var P = o(b, H, D, e, t, E);
            if (!(P === i ? ga(H, b, F | B, o, E) : P))
              return !1;
          }
        }
        return !0;
      }
      function Ll(e) {
        if (!We(e) || mp(e))
          return !1;
        var t = fr(e) ? Mf : Fh;
        return t.test(Ir(e));
      }
      function Ps(e) {
        return He(e) && tt(e) == Q;
      }
      function Os(e) {
        return He(e) && je(e) == J;
      }
      function Gs(e) {
        return He(e) && Di(e.length) && !!Fe[tt(e)];
      }
      function Tl(e) {
        return typeof e == "function" ? e : e == null ? lt : typeof e == "object" ? ie(e) ? kl(e[0], e[1]) : yl(e) : xu(e);
      }
      function gn(e) {
        if (!La(e))
          return xf(e);
        var t = [];
        for (var a in ye(e))
          Le.call(e, a) && a != "constructor" && t.push(a);
        return t;
      }
      function Us(e) {
        if (!We(e))
          return yp(e);
        var t = La(e), a = [];
        for (var o in e)
          o == "constructor" && (t || !Le.call(e, o)) || a.push(o);
        return a;
      }
      function An(e, t) {
        return e < t;
      }
      function _l(e, t) {
        var a = -1, o = nt(e) ? C(e.length) : [];
        return mr(e, function(c, s, m) {
          o[++a] = t(c, s, m);
        }), o;
      }
      function yl(e) {
        var t = En(e);
        return t.length == 1 && t[0][2] ? au(t[0][0], t[0][1]) : function(a) {
          return a === e || dn(a, e, t);
        };
      }
      function kl(e, t) {
        return In(e) && ru(t) ? au(tr(e), t) : function(a) {
          var o = zn(a, e);
          return o === i && o === t ? Jn(a, e) : ga(t, o, F | B);
        };
      }
      function ci(e, t, a, o, c) {
        e !== t && sn(t, function(s, m) {
          if (c || (c = new Gt()), We(s))
            Ns(e, t, m, a, ci, o, c);
          else {
            var _ = o ? o(Mn(e, m), s, m + "", e, t, c) : i;
            _ === i && (_ = s), hn(e, m, _);
          }
        }, ot);
      }
      function Ns(e, t, a, o, c, s, m) {
        var _ = Mn(e, a), D = Mn(t, a), b = m.get(D);
        if (b) {
          hn(e, a, b);
          return;
        }
        var H = s ? s(_, D, a + "", e, t, m) : i, E = H === i;
        if (E) {
          var P = ie(D), q = !P && yr(D), $ = !P && !q && jr(D);
          H = D, P || q || $ ? ie(_) ? H = _ : Re(_) ? H = it(_) : q ? (E = !1, H = Kl(D, !0)) : $ ? (E = !1, H = Ml(D, !0)) : H = [] : _a(D) || Kr(D) ? (H = _, Kr(_) ? H = Eu(_) : (!We(_) || fr(_)) && (H = tu(D))) : E = !1;
        }
        E && (m.set(D, H), c(H, D, o, s, m), m.delete(D)), hn(e, a, H);
      }
      function Dl(e, t) {
        var a = e.length;
        if (a)
          return t += t < 0 ? a : 0, hr(t, a) ? e[t] : i;
      }
      function Fl(e, t, a) {
        t.length ? t = ve(t, function(s) {
          return ie(s) ? function(m) {
            return Er(m, s.length === 1 ? s[0] : s);
          } : s;
        }) : t = [lt];
        var o = -1;
        t = ve(t, pt(j()));
        var c = _l(e, function(s, m, _) {
          var D = ve(t, function(b) {
            return b(s);
          });
          return { criteria: D, index: ++o, value: s };
        });
        return wf(c, function(s, m) {
          return tp(s, m, a);
        });
      }
      function xs(e, t) {
        return Cl(e, t, function(a, o) {
          return Jn(e, o);
        });
      }
      function Cl(e, t, a) {
        for (var o = -1, c = t.length, s = {}; ++o < c; ) {
          var m = t[o], _ = Er(e, m);
          a(_, m) && Aa(s, Tr(m, e), _);
        }
        return s;
      }
      function Ys(e) {
        return function(t) {
          return Er(t, e);
        };
      }
      function mn(e, t, a, o) {
        var c = o ? Sf : Ur, s = -1, m = t.length, _ = e;
        for (e === t && (t = it(t)), a && (_ = ve(e, pt(a))); ++s < m; )
          for (var D = 0, b = t[s], H = a ? a(b) : b; (D = c(_, H, D, o)) > -1; )
            _ !== e && $a.call(_, D, 1), $a.call(e, D, 1);
        return e;
      }
      function Bl(e, t) {
        for (var a = e ? t.length : 0, o = a - 1; a--; ) {
          var c = t[a];
          if (a == o || c !== s) {
            var s = c;
            hr(c) ? $a.call(e, c, 1) : yn(e, c);
          }
        }
        return e;
      }
      function Ln(e, t) {
        return e + ri(ul() * (t - e + 1));
      }
      function zs(e, t, a, o) {
        for (var c = -1, s = Ue(ti((t - e) / (a || 1)), 0), m = C(s); s--; )
          m[o ? s : ++c] = e, e += a;
        return m;
      }
      function Tn(e, t) {
        var a = "";
        if (!e || t < 1 || t > ct)
          return a;
        do
          t % 2 && (a += e), t = ri(t / 2), t && (e += e);
        while (t);
        return a;
      }
      function he(e, t) {
        return Pn(iu(e, t, lt), e + "");
      }
      function Js(e) {
        return fl($r(e));
      }
      function qs(e, t) {
        var a = $r(e);
        return mi(a, Hr(t, 0, a.length));
      }
      function Aa(e, t, a, o) {
        if (!We(e))
          return e;
        t = Tr(t, e);
        for (var c = -1, s = t.length, m = s - 1, _ = e; _ != null && ++c < s; ) {
          var D = tr(t[c]), b = a;
          if (D === "__proto__" || D === "constructor" || D === "prototype")
            return e;
          if (c != m) {
            var H = _[D];
            b = o ? o(H, D, _) : i, b === i && (b = We(H) ? H : hr(t[c + 1]) ? [] : {});
          }
          Sa(_, D, b), _ = _[D];
        }
        return e;
      }
      var vl = ai ? function(e, t) {
        return ai.set(e, t), e;
      } : lt, Xs = ei ? function(e, t) {
        return ei(e, "toString", {
          configurable: !0,
          enumerable: !1,
          value: Xn(t),
          writable: !0
        });
      } : lt;
      function Zs(e) {
        return mi($r(e));
      }
      function Wt(e, t, a) {
        var o = -1, c = e.length;
        t < 0 && (t = -t > c ? 0 : c + t), a = a > c ? c : a, a < 0 && (a += c), c = t > a ? 0 : a - t >>> 0, t >>>= 0;
        for (var s = C(c); ++o < c; )
          s[o] = e[o + t];
        return s;
      }
      function Qs(e, t) {
        var a;
        return mr(e, function(o, c, s) {
          return a = t(o, c, s), !a;
        }), !!a;
      }
      function hi(e, t, a) {
        var o = 0, c = e == null ? o : e.length;
        if (typeof t == "number" && t === t && c <= Tt) {
          for (; o < c; ) {
            var s = o + c >>> 1, m = e[s];
            m !== null && !wt(m) && (a ? m <= t : m < t) ? o = s + 1 : c = s;
          }
          return c;
        }
        return _n(e, t, lt, a);
      }
      function _n(e, t, a, o) {
        var c = 0, s = e == null ? 0 : e.length;
        if (s === 0)
          return 0;
        t = a(t);
        for (var m = t !== t, _ = t === null, D = wt(t), b = t === i; c < s; ) {
          var H = ri((c + s) / 2), E = a(e[H]), P = E !== i, q = E === null, $ = E === E, ce = wt(E);
          if (m)
            var ee = o || $;
          else
            b ? ee = $ && (o || P) : _ ? ee = $ && P && (o || !q) : D ? ee = $ && P && !q && (o || !ce) : q || ce ? ee = !1 : ee = o ? E <= t : E < t;
          ee ? c = H + 1 : s = H;
        }
        return Ve(s, zt);
      }
      function Wl(e, t) {
        for (var a = -1, o = e.length, c = 0, s = []; ++a < o; ) {
          var m = e[a], _ = t ? t(m) : m;
          if (!a || !Ut(_, D)) {
            var D = _;
            s[c++] = m === 0 ? 0 : m;
          }
        }
        return s;
      }
      function bl(e) {
        return typeof e == "number" ? e : wt(e) ? Sr : +e;
      }
      function St(e) {
        if (typeof e == "string")
          return e;
        if (ie(e))
          return ve(e, St) + "";
        if (wt(e))
          return cl ? cl.call(e) : "";
        var t = e + "";
        return t == "0" && 1 / e == -Ze ? "-0" : t;
      }
      function Lr(e, t, a) {
        var o = -1, c = xa, s = e.length, m = !0, _ = [], D = _;
        if (a)
          m = !1, c = Qi;
        else if (s >= u) {
          var b = t ? null : lp(e);
          if (b)
            return za(b);
          m = !1, c = ua, D = new br();
        } else
          D = t ? [] : _;
        e:
          for (; ++o < s; ) {
            var H = e[o], E = t ? t(H) : H;
            if (H = a || H !== 0 ? H : 0, m && E === E) {
              for (var P = D.length; P--; )
                if (D[P] === E)
                  continue e;
              t && D.push(E), _.push(H);
            } else
              c(D, E, a) || (D !== _ && D.push(E), _.push(H));
          }
        return _;
      }
      function yn(e, t) {
        return t = Tr(t, e), e = nu(e, t), e == null || delete e[tr(bt(t))];
      }
      function Hl(e, t, a, o) {
        return Aa(e, t, a(Er(e, t)), o);
      }
      function fi(e, t, a, o) {
        for (var c = e.length, s = o ? c : -1; (o ? s-- : ++s < c) && t(e[s], s, e); )
          ;
        return a ? Wt(e, o ? 0 : s, o ? s + 1 : c) : Wt(e, o ? s + 1 : 0, o ? c : s);
      }
      function El(e, t) {
        var a = e;
        return a instanceof pe && (a = a.value()), Vi(t, function(o, c) {
          return c.func.apply(c.thisArg, dr([o], c.args));
        }, a);
      }
      function kn(e, t, a) {
        var o = e.length;
        if (o < 2)
          return o ? Lr(e[0]) : [];
        for (var c = -1, s = C(o); ++c < o; )
          for (var m = e[c], _ = -1; ++_ < o; )
            _ != c && (s[c] = wa(s[c] || m, e[_], t, a));
        return Lr(Je(s, 1), t, a);
      }
      function Rl(e, t, a) {
        for (var o = -1, c = e.length, s = t.length, m = {}; ++o < c; ) {
          var _ = o < s ? t[o] : i;
          a(m, e[o], _);
        }
        return m;
      }
      function Dn(e) {
        return Re(e) ? e : [];
      }
      function Fn(e) {
        return typeof e == "function" ? e : lt;
      }
      function Tr(e, t) {
        return ie(e) ? e : In(e, t) ? [e] : cu(me(e));
      }
      var Vs = he;
      function _r(e, t, a) {
        var o = e.length;
        return a = a === i ? o : a, !t && a >= o ? e : Wt(e, t, a);
      }
      var Il = Pf || function(e) {
        return ze.clearTimeout(e);
      };
      function Kl(e, t) {
        if (t)
          return e.slice();
        var a = e.length, o = al ? al(a) : new e.constructor(a);
        return e.copy(o), o;
      }
      function Cn(e) {
        var t = new e.constructor(e.byteLength);
        return new Va(t).set(new Va(e)), t;
      }
      function js(e, t) {
        var a = t ? Cn(e.buffer) : e.buffer;
        return new e.constructor(a, e.byteOffset, e.byteLength);
      }
      function $s(e) {
        var t = new e.constructor(e.source, mo.exec(e));
        return t.lastIndex = e.lastIndex, t;
      }
      function ep(e) {
        return pa ? ye(pa.call(e)) : {};
      }
      function Ml(e, t) {
        var a = t ? Cn(e.buffer) : e.buffer;
        return new e.constructor(a, e.byteOffset, e.length);
      }
      function Pl(e, t) {
        if (e !== t) {
          var a = e !== i, o = e === null, c = e === e, s = wt(e), m = t !== i, _ = t === null, D = t === t, b = wt(t);
          if (!_ && !b && !s && e > t || s && m && D && !_ && !b || o && m && D || !a && D || !c)
            return 1;
          if (!o && !s && !b && e < t || b && a && c && !o && !s || _ && a && c || !m && c || !D)
            return -1;
        }
        return 0;
      }
      function tp(e, t, a) {
        for (var o = -1, c = e.criteria, s = t.criteria, m = c.length, _ = a.length; ++o < m; ) {
          var D = Pl(c[o], s[o]);
          if (D) {
            if (o >= _)
              return D;
            var b = a[o];
            return D * (b == "desc" ? -1 : 1);
          }
        }
        return e.index - t.index;
      }
      function Ol(e, t, a, o) {
        for (var c = -1, s = e.length, m = a.length, _ = -1, D = t.length, b = Ue(s - m, 0), H = C(D + b), E = !o; ++_ < D; )
          H[_] = t[_];
        for (; ++c < m; )
          (E || c < s) && (H[a[c]] = e[c]);
        for (; b--; )
          H[_++] = e[c++];
        return H;
      }
      function Gl(e, t, a, o) {
        for (var c = -1, s = e.length, m = -1, _ = a.length, D = -1, b = t.length, H = Ue(s - _, 0), E = C(H + b), P = !o; ++c < H; )
          E[c] = e[c];
        for (var q = c; ++D < b; )
          E[q + D] = t[D];
        for (; ++m < _; )
          (P || c < s) && (E[q + a[m]] = e[c++]);
        return E;
      }
      function it(e, t) {
        var a = -1, o = e.length;
        for (t || (t = C(o)); ++a < o; )
          t[a] = e[a];
        return t;
      }
      function er(e, t, a, o) {
        var c = !a;
        a || (a = {});
        for (var s = -1, m = t.length; ++s < m; ) {
          var _ = t[s], D = o ? o(a[_], e[_], _, a, e) : i;
          D === i && (D = e[_]), c ? lr(a, _, D) : Sa(a, _, D);
        }
        return a;
      }
      function rp(e, t) {
        return er(e, Rn(e), t);
      }
      function ap(e, t) {
        return er(e, $l(e), t);
      }
      function si(e, t) {
        return function(a, o) {
          var c = ie(a) ? uf : Ds, s = t ? t() : {};
          return c(a, e, j(o, 2), s);
        };
      }
      function Zr(e) {
        return he(function(t, a) {
          var o = -1, c = a.length, s = c > 1 ? a[c - 1] : i, m = c > 2 ? a[2] : i;
          for (s = e.length > 3 && typeof s == "function" ? (c--, s) : i, m && rt(a[0], a[1], m) && (s = c < 3 ? i : s, c = 1), t = ye(t); ++o < c; ) {
            var _ = a[o];
            _ && e(t, _, o, s);
          }
          return t;
        });
      }
      function Ul(e, t) {
        return function(a, o) {
          if (a == null)
            return a;
          if (!nt(a))
            return e(a, o);
          for (var c = a.length, s = t ? c : -1, m = ye(a); (t ? s-- : ++s < c) && o(m[s], s, m) !== !1; )
            ;
          return a;
        };
      }
      function Nl(e) {
        return function(t, a, o) {
          for (var c = -1, s = ye(t), m = o(t), _ = m.length; _--; ) {
            var D = m[e ? _ : ++c];
            if (a(s[D], D, s) === !1)
              break;
          }
          return t;
        };
      }
      function ip(e, t, a) {
        var o = t & v, c = ma(e);
        function s() {
          var m = this && this !== ze && this instanceof s ? c : e;
          return m.apply(o ? a : this, arguments);
        }
        return s;
      }
      function xl(e) {
        return function(t) {
          t = me(t);
          var a = Nr(t) ? Ot(t) : i, o = a ? a[0] : t.charAt(0), c = a ? _r(a, 1).join("") : t.slice(1);
          return o[e]() + c;
        };
      }
      function Qr(e) {
        return function(t) {
          return Vi(Uu(Gu(t).replace(qh, "")), e, "");
        };
      }
      function ma(e) {
        return function() {
          var t = arguments;
          switch (t.length) {
            case 0:
              return new e();
            case 1:
              return new e(t[0]);
            case 2:
              return new e(t[0], t[1]);
            case 3:
              return new e(t[0], t[1], t[2]);
            case 4:
              return new e(t[0], t[1], t[2], t[3]);
            case 5:
              return new e(t[0], t[1], t[2], t[3], t[4]);
            case 6:
              return new e(t[0], t[1], t[2], t[3], t[4], t[5]);
            case 7:
              return new e(t[0], t[1], t[2], t[3], t[4], t[5], t[6]);
          }
          var a = Xr(e.prototype), o = e.apply(a, t);
          return We(o) ? o : a;
        };
      }
      function np(e, t, a) {
        var o = ma(e);
        function c() {
          for (var s = arguments.length, m = C(s), _ = s, D = Vr(c); _--; )
            m[_] = arguments[_];
          var b = s < 3 && m[0] !== D && m[s - 1] !== D ? [] : gr(m, D);
          if (s -= b.length, s < a)
            return Xl(
              e,
              t,
              pi,
              c.placeholder,
              i,
              m,
              b,
              i,
              i,
              a - s
            );
          var H = this && this !== ze && this instanceof c ? o : e;
          return st(H, this, m);
        }
        return c;
      }
      function Yl(e) {
        return function(t, a, o) {
          var c = ye(t);
          if (!nt(t)) {
            var s = j(a, 3);
            t = Ne(t), a = function(_) {
              return s(c[_], _, c);
            };
          }
          var m = e(t, a, o);
          return m > -1 ? c[s ? t[m] : m] : i;
        };
      }
      function zl(e) {
        return cr(function(t) {
          var a = t.length, o = a, c = Bt.prototype.thru;
          for (e && t.reverse(); o--; ) {
            var s = t[o];
            if (typeof s != "function")
              throw new Ct(S);
            if (c && !m && gi(s) == "wrapper")
              var m = new Bt([], !0);
          }
          for (o = m ? o : a; ++o < a; ) {
            s = t[o];
            var _ = gi(s), D = _ == "wrapper" ? Hn(s) : i;
            D && Kn(D[0]) && D[1] == (V | N | ne | x) && !D[4].length && D[9] == 1 ? m = m[gi(D[0])].apply(m, D[3]) : m = s.length == 1 && Kn(s) ? m[_]() : m.thru(s);
          }
          return function() {
            var b = arguments, H = b[0];
            if (m && b.length == 1 && ie(H))
              return m.plant(H).value();
            for (var E = 0, P = a ? t[E].apply(this, b) : H; ++E < a; )
              P = t[E].call(this, P);
            return P;
          };
        });
      }
      function pi(e, t, a, o, c, s, m, _, D, b) {
        var H = t & V, E = t & v, P = t & I, q = t & (N | M), $ = t & le, ce = P ? i : ma(e);
        function ee() {
          for (var se = arguments.length, we = C(se), dt = se; dt--; )
            we[dt] = arguments[dt];
          if (q)
            var at = Vr(ee), gt = gf(we, at);
          if (o && (we = Ol(we, o, c, q)), s && (we = Gl(we, s, m, q)), se -= gt, q && se < b) {
            var Ie = gr(we, at);
            return Xl(
              e,
              t,
              pi,
              ee.placeholder,
              a,
              we,
              Ie,
              _,
              D,
              b - se
            );
          }
          var Nt = E ? a : this, pr = P ? Nt[e] : e;
          return se = we.length, _ ? we = Dp(we, _) : $ && se > 1 && we.reverse(), H && D < se && (we.length = D), this && this !== ze && this instanceof ee && (pr = ce || ma(pr)), pr.apply(Nt, we);
        }
        return ee;
      }
      function Jl(e, t) {
        return function(a, o) {
          return Es(a, e, t(o), {});
        };
      }
      function Si(e, t) {
        return function(a, o) {
          var c;
          if (a === i && o === i)
            return t;
          if (a !== i && (c = a), o !== i) {
            if (c === i)
              return o;
            typeof a == "string" || typeof o == "string" ? (a = St(a), o = St(o)) : (a = bl(a), o = bl(o)), c = e(a, o);
          }
          return c;
        };
      }
      function Bn(e) {
        return cr(function(t) {
          return t = ve(t, pt(j())), he(function(a) {
            var o = this;
            return e(t, function(c) {
              return st(c, o, a);
            });
          });
        });
      }
      function wi(e, t) {
        t = t === i ? " " : St(t);
        var a = t.length;
        if (a < 2)
          return a ? Tn(t, e) : t;
        var o = Tn(t, ti(e / xr(t)));
        return Nr(t) ? _r(Ot(o), 0, e).join("") : o.slice(0, e);
      }
      function op(e, t, a, o) {
        var c = t & v, s = ma(e);
        function m() {
          for (var _ = -1, D = arguments.length, b = -1, H = o.length, E = C(H + D), P = this && this !== ze && this instanceof m ? s : e; ++b < H; )
            E[b] = o[b];
          for (; D--; )
            E[b++] = arguments[++_];
          return st(P, c ? a : this, E);
        }
        return m;
      }
      function ql(e) {
        return function(t, a, o) {
          return o && typeof o != "number" && rt(t, a, o) && (a = o = i), t = sr(t), a === i ? (a = t, t = 0) : a = sr(a), o = o === i ? t < a ? 1 : -1 : sr(o), zs(t, a, o, e);
        };
      }
      function di(e) {
        return function(t, a) {
          return typeof t == "string" && typeof a == "string" || (t = Ht(t), a = Ht(a)), e(t, a);
        };
      }
      function Xl(e, t, a, o, c, s, m, _, D, b) {
        var H = t & N, E = H ? m : i, P = H ? i : m, q = H ? s : i, $ = H ? i : s;
        t |= H ? ne : te, t &= ~(H ? te : ne), t & fe || (t &= ~(v | I));
        var ce = [
          e,
          t,
          c,
          q,
          E,
          $,
          P,
          _,
          D,
          b
        ], ee = a.apply(i, ce);
        return Kn(e) && ou(ee, ce), ee.placeholder = o, lu(ee, e, t);
      }
      function vn(e) {
        var t = Ge[e];
        return function(a, o) {
          if (a = Ht(a), o = o == null ? 0 : Ve(oe(o), 292), o && ll(a)) {
            var c = (me(a) + "e").split("e"), s = t(c[0] + "e" + (+c[1] + o));
            return c = (me(s) + "e").split("e"), +(c[0] + "e" + (+c[1] - o));
          }
          return t(a);
        };
      }
      var lp = Jr && 1 / za(new Jr([, -0]))[1] == Ze ? function(e) {
        return new Jr(e);
      } : Vn;
      function Zl(e) {
        return function(t) {
          var a = je(t);
          return a == ht ? nn(t) : a == J ? kf(t) : df(t, e(t));
        };
      }
      function ur(e, t, a, o, c, s, m, _) {
        var D = t & I;
        if (!D && typeof e != "function")
          throw new Ct(S);
        var b = o ? o.length : 0;
        if (b || (t &= ~(ne | te), o = c = i), m = m === i ? m : Ue(oe(m), 0), _ = _ === i ? _ : oe(_), b -= c ? c.length : 0, t & te) {
          var H = o, E = c;
          o = c = i;
        }
        var P = D ? i : Hn(e), q = [
          e,
          t,
          a,
          o,
          c,
          H,
          E,
          s,
          m,
          _
        ];
        if (P && _p(q, P), e = q[0], t = q[1], a = q[2], o = q[3], c = q[4], _ = q[9] = q[9] === i ? D ? 0 : e.length : Ue(q[9] - b, 0), !_ && t & (N | M) && (t &= ~(N | M)), !t || t == v)
          var $ = ip(e, t, a);
        else
          t == N || t == M ? $ = np(e, t, _) : (t == ne || t == (v | ne)) && !c.length ? $ = op(e, t, a, o) : $ = pi.apply(i, q);
        var ce = P ? vl : ou;
        return lu(ce($, q), e, t);
      }
      function Ql(e, t, a, o) {
        return e === i || Ut(e, zr[a]) && !Le.call(o, a) ? t : e;
      }
      function Vl(e, t, a, o, c, s) {
        return We(e) && We(t) && (s.set(t, e), ci(e, t, i, Vl, s), s.delete(t)), e;
      }
      function up(e) {
        return _a(e) ? i : e;
      }
      function jl(e, t, a, o, c, s) {
        var m = a & F, _ = e.length, D = t.length;
        if (_ != D && !(m && D > _))
          return !1;
        var b = s.get(e), H = s.get(t);
        if (b && H)
          return b == t && H == e;
        var E = -1, P = !0, q = a & B ? new br() : i;
        for (s.set(e, t), s.set(t, e); ++E < _; ) {
          var $ = e[E], ce = t[E];
          if (o)
            var ee = m ? o(ce, $, E, t, e, s) : o($, ce, E, e, t, s);
          if (ee !== i) {
            if (ee)
              continue;
            P = !1;
            break;
          }
          if (q) {
            if (!ji(t, function(se, we) {
              if (!ua(q, we) && ($ === se || c($, se, a, o, s)))
                return q.push(we);
            })) {
              P = !1;
              break;
            }
          } else if (!($ === ce || c($, ce, a, o, s))) {
            P = !1;
            break;
          }
        }
        return s.delete(e), s.delete(t), P;
      }
      function cp(e, t, a, o, c, s, m) {
        switch (a) {
          case Ee:
            if (e.byteLength != t.byteLength || e.byteOffset != t.byteOffset)
              return !1;
            e = e.buffer, t = t.buffer;
          case de:
            return !(e.byteLength != t.byteLength || !s(new Va(e), new Va(t)));
          case It:
          case qt:
          case Kt:
            return Ut(+e, +t);
          case Zt:
            return e.name == t.name && e.message == t.message;
          case Q:
          case re:
            return e == t + "";
          case ht:
            var _ = nn;
          case J:
            var D = o & F;
            if (_ || (_ = za), e.size != t.size && !D)
              return !1;
            var b = m.get(e);
            if (b)
              return b == t;
            o |= B, m.set(e, t);
            var H = jl(_(e), _(t), o, c, s, m);
            return m.delete(e), H;
          case Ae:
            if (pa)
              return pa.call(e) == pa.call(t);
        }
        return !1;
      }
      function hp(e, t, a, o, c, s) {
        var m = a & F, _ = Wn(e), D = _.length, b = Wn(t), H = b.length;
        if (D != H && !m)
          return !1;
        for (var E = D; E--; ) {
          var P = _[E];
          if (!(m ? P in t : Le.call(t, P)))
            return !1;
        }
        var q = s.get(e), $ = s.get(t);
        if (q && $)
          return q == t && $ == e;
        var ce = !0;
        s.set(e, t), s.set(t, e);
        for (var ee = m; ++E < D; ) {
          P = _[E];
          var se = e[P], we = t[P];
          if (o)
            var dt = m ? o(we, se, P, t, e, s) : o(se, we, P, e, t, s);
          if (!(dt === i ? se === we || c(se, we, a, o, s) : dt)) {
            ce = !1;
            break;
          }
          ee || (ee = P == "constructor");
        }
        if (ce && !ee) {
          var at = e.constructor, gt = t.constructor;
          at != gt && "constructor" in e && "constructor" in t && !(typeof at == "function" && at instanceof at && typeof gt == "function" && gt instanceof gt) && (ce = !1);
        }
        return s.delete(e), s.delete(t), ce;
      }
      function cr(e) {
        return Pn(iu(e, i, pu), e + "");
      }
      function Wn(e) {
        return Al(e, Ne, Rn);
      }
      function bn(e) {
        return Al(e, ot, $l);
      }
      var Hn = ai ? function(e) {
        return ai.get(e);
      } : Vn;
      function gi(e) {
        for (var t = e.name + "", a = qr[t], o = Le.call(qr, t) ? a.length : 0; o--; ) {
          var c = a[o], s = c.func;
          if (s == null || s == e)
            return c.name;
        }
        return t;
      }
      function Vr(e) {
        var t = Le.call(f, "placeholder") ? f : e;
        return t.placeholder;
      }
      function j() {
        var e = f.iteratee || Zn;
        return e = e === Zn ? Tl : e, arguments.length ? e(arguments[0], arguments[1]) : e;
      }
      function Ai(e, t) {
        var a = e.__data__;
        return Ap(t) ? a[typeof t == "string" ? "string" : "hash"] : a.map;
      }
      function En(e) {
        for (var t = Ne(e), a = t.length; a--; ) {
          var o = t[a], c = e[o];
          t[a] = [o, c, ru(c)];
        }
        return t;
      }
      function Rr(e, t) {
        var a = Tf(e, t);
        return Ll(a) ? a : i;
      }
      function fp(e) {
        var t = Le.call(e, vr), a = e[vr];
        try {
          e[vr] = i;
          var o = !0;
        } catch {
        }
        var c = Za.call(e);
        return o && (t ? e[vr] = a : delete e[vr]), c;
      }
      var Rn = ln ? function(e) {
        return e == null ? [] : (e = ye(e), wr(ln(e), function(t) {
          return nl.call(e, t);
        }));
      } : jn, $l = ln ? function(e) {
        for (var t = []; e; )
          dr(t, Rn(e)), e = ja(e);
        return t;
      } : jn, je = tt;
      (un && je(new un(new ArrayBuffer(1))) != Ee || ha && je(new ha()) != ht || cn && je(cn.resolve()) != Ka || Jr && je(new Jr()) != J || fa && je(new fa()) != ue) && (je = function(e) {
        var t = tt(e), a = t == Mt ? e.constructor : i, o = a ? Ir(a) : "";
        if (o)
          switch (o) {
            case qf:
              return Ee;
            case Xf:
              return ht;
            case Zf:
              return Ka;
            case Qf:
              return J;
            case Vf:
              return ue;
          }
        return t;
      });
      function sp(e, t, a) {
        for (var o = -1, c = a.length; ++o < c; ) {
          var s = a[o], m = s.size;
          switch (s.type) {
            case "drop":
              e += m;
              break;
            case "dropRight":
              t -= m;
              break;
            case "take":
              t = Ve(t, e + m);
              break;
            case "takeRight":
              e = Ue(e, t - m);
              break;
          }
        }
        return { start: e, end: t };
      }
      function pp(e) {
        var t = e.match(Ah);
        return t ? t[1].split(mh) : [];
      }
      function eu(e, t, a) {
        t = Tr(t, e);
        for (var o = -1, c = t.length, s = !1; ++o < c; ) {
          var m = tr(t[o]);
          if (!(s = e != null && a(e, m)))
            break;
          e = e[m];
        }
        return s || ++o != c ? s : (c = e == null ? 0 : e.length, !!c && Di(c) && hr(m, c) && (ie(e) || Kr(e)));
      }
      function Sp(e) {
        var t = e.length, a = new e.constructor(t);
        return t && typeof e[0] == "string" && Le.call(e, "index") && (a.index = e.index, a.input = e.input), a;
      }
      function tu(e) {
        return typeof e.constructor == "function" && !La(e) ? Xr(ja(e)) : {};
      }
      function wp(e, t, a) {
        var o = e.constructor;
        switch (t) {
          case de:
            return Cn(e);
          case It:
          case qt:
            return new o(+e);
          case Ee:
            return js(e, a);
          case be:
          case De:
          case Oe:
          case et:
          case ft:
          case Pt:
          case Me:
          case kt:
          case Qt:
            return Ml(e, a);
          case ht:
            return new o();
          case Kt:
          case re:
            return new o(e);
          case Q:
            return $s(e);
          case J:
            return new o();
          case Ae:
            return ep(e);
        }
      }
      function dp(e, t) {
        var a = t.length;
        if (!a)
          return e;
        var o = a - 1;
        return t[o] = (a > 1 ? "& " : "") + t[o], t = t.join(a > 2 ? ", " : " "), e.replace(gh, `{
/* [wrapped with ` + t + `] */
`);
      }
      function gp(e) {
        return ie(e) || Kr(e) || !!(ol && e && e[ol]);
      }
      function hr(e, t) {
        var a = typeof e;
        return t = t ?? ct, !!t && (a == "number" || a != "symbol" && Bh.test(e)) && e > -1 && e % 1 == 0 && e < t;
      }
      function rt(e, t, a) {
        if (!We(a))
          return !1;
        var o = typeof t;
        return (o == "number" ? nt(a) && hr(t, a.length) : o == "string" && t in a) ? Ut(a[t], e) : !1;
      }
      function In(e, t) {
        if (ie(e))
          return !1;
        var a = typeof e;
        return a == "number" || a == "symbol" || a == "boolean" || e == null || wt(e) ? !0 : ph.test(e) || !sh.test(e) || t != null && e in ye(t);
      }
      function Ap(e) {
        var t = typeof e;
        return t == "string" || t == "number" || t == "symbol" || t == "boolean" ? e !== "__proto__" : e === null;
      }
      function Kn(e) {
        var t = gi(e), a = f[t];
        if (typeof a != "function" || !(t in pe.prototype))
          return !1;
        if (e === a)
          return !0;
        var o = Hn(a);
        return !!o && e === o[0];
      }
      function mp(e) {
        return !!rl && rl in e;
      }
      var Lp = qa ? fr : $n;
      function La(e) {
        var t = e && e.constructor, a = typeof t == "function" && t.prototype || zr;
        return e === a;
      }
      function ru(e) {
        return e === e && !We(e);
      }
      function au(e, t) {
        return function(a) {
          return a == null ? !1 : a[e] === t && (t !== i || e in ye(a));
        };
      }
      function Tp(e) {
        var t = yi(e, function(o) {
          return a.size === A && a.clear(), o;
        }), a = t.cache;
        return t;
      }
      function _p(e, t) {
        var a = e[1], o = t[1], c = a | o, s = c < (v | I | V), m = o == V && a == N || o == V && a == x && e[7].length <= t[8] || o == (V | x) && t[7].length <= t[8] && a == N;
        if (!(s || m))
          return e;
        o & v && (e[2] = t[2], c |= a & v ? 0 : fe);
        var _ = t[3];
        if (_) {
          var D = e[3];
          e[3] = D ? Ol(D, _, t[4]) : _, e[4] = D ? gr(e[3], d) : t[4];
        }
        return _ = t[5], _ && (D = e[5], e[5] = D ? Gl(D, _, t[6]) : _, e[6] = D ? gr(e[5], d) : t[6]), _ = t[7], _ && (e[7] = _), o & V && (e[8] = e[8] == null ? t[8] : Ve(e[8], t[8])), e[9] == null && (e[9] = t[9]), e[0] = t[0], e[1] = c, e;
      }
      function yp(e) {
        var t = [];
        if (e != null)
          for (var a in ye(e))
            t.push(a);
        return t;
      }
      function kp(e) {
        return Za.call(e);
      }
      function iu(e, t, a) {
        return t = Ue(t === i ? e.length - 1 : t, 0), function() {
          for (var o = arguments, c = -1, s = Ue(o.length - t, 0), m = C(s); ++c < s; )
            m[c] = o[t + c];
          c = -1;
          for (var _ = C(t + 1); ++c < t; )
            _[c] = o[c];
          return _[t] = a(m), st(e, this, _);
        };
      }
      function nu(e, t) {
        return t.length < 2 ? e : Er(e, Wt(t, 0, -1));
      }
      function Dp(e, t) {
        for (var a = e.length, o = Ve(t.length, a), c = it(e); o--; ) {
          var s = t[o];
          e[o] = hr(s, a) ? c[s] : i;
        }
        return e;
      }
      function Mn(e, t) {
        if (!(t === "constructor" && typeof e[t] == "function") && t != "__proto__")
          return e[t];
      }
      var ou = uu(vl), Ta = Gf || function(e, t) {
        return ze.setTimeout(e, t);
      }, Pn = uu(Xs);
      function lu(e, t, a) {
        var o = t + "";
        return Pn(e, dp(o, Fp(pp(o), a)));
      }
      function uu(e) {
        var t = 0, a = 0;
        return function() {
          var o = Yf(), c = _e - (o - a);
          if (a = o, c > 0) {
            if (++t >= Y)
              return arguments[0];
          } else
            t = 0;
          return e.apply(i, arguments);
        };
      }
      function mi(e, t) {
        var a = -1, o = e.length, c = o - 1;
        for (t = t === i ? o : t; ++a < t; ) {
          var s = Ln(a, c), m = e[s];
          e[s] = e[a], e[a] = m;
        }
        return e.length = t, e;
      }
      var cu = Tp(function(e) {
        var t = [];
        return e.charCodeAt(0) === 46 && t.push(""), e.replace(Sh, function(a, o, c, s) {
          t.push(c ? s.replace(_h, "$1") : o || a);
        }), t;
      });
      function tr(e) {
        if (typeof e == "string" || wt(e))
          return e;
        var t = e + "";
        return t == "0" && 1 / e == -Ze ? "-0" : t;
      }
      function Ir(e) {
        if (e != null) {
          try {
            return Xa.call(e);
          } catch {
          }
          try {
            return e + "";
          } catch {
          }
        }
        return "";
      }
      function Fp(e, t) {
        return Ft(Rt, function(a) {
          var o = "_." + a[0];
          t & a[1] && !xa(e, o) && e.push(o);
        }), e.sort();
      }
      function hu(e) {
        if (e instanceof pe)
          return e.clone();
        var t = new Bt(e.__wrapped__, e.__chain__);
        return t.__actions__ = it(e.__actions__), t.__index__ = e.__index__, t.__values__ = e.__values__, t;
      }
      function Cp(e, t, a) {
        (a ? rt(e, t, a) : t === i) ? t = 1 : t = Ue(oe(t), 0);
        var o = e == null ? 0 : e.length;
        if (!o || t < 1)
          return [];
        for (var c = 0, s = 0, m = C(ti(o / t)); c < o; )
          m[s++] = Wt(e, c, c += t);
        return m;
      }
      function Bp(e) {
        for (var t = -1, a = e == null ? 0 : e.length, o = 0, c = []; ++t < a; ) {
          var s = e[t];
          s && (c[o++] = s);
        }
        return c;
      }
      function vp() {
        var e = arguments.length;
        if (!e)
          return [];
        for (var t = C(e - 1), a = arguments[0], o = e; o--; )
          t[o - 1] = arguments[o];
        return dr(ie(a) ? it(a) : [a], Je(t, 1));
      }
      var Wp = he(function(e, t) {
        return Re(e) ? wa(e, Je(t, 1, Re, !0)) : [];
      }), bp = he(function(e, t) {
        var a = bt(t);
        return Re(a) && (a = i), Re(e) ? wa(e, Je(t, 1, Re, !0), j(a, 2)) : [];
      }), Hp = he(function(e, t) {
        var a = bt(t);
        return Re(a) && (a = i), Re(e) ? wa(e, Je(t, 1, Re, !0), i, a) : [];
      });
      function Ep(e, t, a) {
        var o = e == null ? 0 : e.length;
        return o ? (t = a || t === i ? 1 : oe(t), Wt(e, t < 0 ? 0 : t, o)) : [];
      }
      function Rp(e, t, a) {
        var o = e == null ? 0 : e.length;
        return o ? (t = a || t === i ? 1 : oe(t), t = o - t, Wt(e, 0, t < 0 ? 0 : t)) : [];
      }
      function Ip(e, t) {
        return e && e.length ? fi(e, j(t, 3), !0, !0) : [];
      }
      function Kp(e, t) {
        return e && e.length ? fi(e, j(t, 3), !0) : [];
      }
      function Mp(e, t, a, o) {
        var c = e == null ? 0 : e.length;
        return c ? (a && typeof a != "number" && rt(e, t, a) && (a = 0, o = c), vs(e, t, a, o)) : [];
      }
      function fu(e, t, a) {
        var o = e == null ? 0 : e.length;
        if (!o)
          return -1;
        var c = a == null ? 0 : oe(a);
        return c < 0 && (c = Ue(o + c, 0)), Ya(e, j(t, 3), c);
      }
      function su(e, t, a) {
        var o = e == null ? 0 : e.length;
        if (!o)
          return -1;
        var c = o - 1;
        return a !== i && (c = oe(a), c = a < 0 ? Ue(o + c, 0) : Ve(c, o - 1)), Ya(e, j(t, 3), c, !0);
      }
      function pu(e) {
        var t = e == null ? 0 : e.length;
        return t ? Je(e, 1) : [];
      }
      function Pp(e) {
        var t = e == null ? 0 : e.length;
        return t ? Je(e, Ze) : [];
      }
      function Op(e, t) {
        var a = e == null ? 0 : e.length;
        return a ? (t = t === i ? 1 : oe(t), Je(e, t)) : [];
      }
      function Gp(e) {
        for (var t = -1, a = e == null ? 0 : e.length, o = {}; ++t < a; ) {
          var c = e[t];
          o[c[0]] = c[1];
        }
        return o;
      }
      function Su(e) {
        return e && e.length ? e[0] : i;
      }
      function Up(e, t, a) {
        var o = e == null ? 0 : e.length;
        if (!o)
          return -1;
        var c = a == null ? 0 : oe(a);
        return c < 0 && (c = Ue(o + c, 0)), Ur(e, t, c);
      }
      function Np(e) {
        var t = e == null ? 0 : e.length;
        return t ? Wt(e, 0, -1) : [];
      }
      var xp = he(function(e) {
        var t = ve(e, Dn);
        return t.length && t[0] === e[0] ? wn(t) : [];
      }), Yp = he(function(e) {
        var t = bt(e), a = ve(e, Dn);
        return t === bt(a) ? t = i : a.pop(), a.length && a[0] === e[0] ? wn(a, j(t, 2)) : [];
      }), zp = he(function(e) {
        var t = bt(e), a = ve(e, Dn);
        return t = typeof t == "function" ? t : i, t && a.pop(), a.length && a[0] === e[0] ? wn(a, i, t) : [];
      });
      function Jp(e, t) {
        return e == null ? "" : Nf.call(e, t);
      }
      function bt(e) {
        var t = e == null ? 0 : e.length;
        return t ? e[t - 1] : i;
      }
      function qp(e, t, a) {
        var o = e == null ? 0 : e.length;
        if (!o)
          return -1;
        var c = o;
        return a !== i && (c = oe(a), c = c < 0 ? Ue(o + c, 0) : Ve(c, o - 1)), t === t ? Ff(e, t, c) : Ya(e, Xo, c, !0);
      }
      function Xp(e, t) {
        return e && e.length ? Dl(e, oe(t)) : i;
      }
      var Zp = he(wu);
      function wu(e, t) {
        return e && e.length && t && t.length ? mn(e, t) : e;
      }
      function Qp(e, t, a) {
        return e && e.length && t && t.length ? mn(e, t, j(a, 2)) : e;
      }
      function Vp(e, t, a) {
        return e && e.length && t && t.length ? mn(e, t, i, a) : e;
      }
      var jp = cr(function(e, t) {
        var a = e == null ? 0 : e.length, o = fn(e, t);
        return Bl(e, ve(t, function(c) {
          return hr(c, a) ? +c : c;
        }).sort(Pl)), o;
      });
      function $p(e, t) {
        var a = [];
        if (!(e && e.length))
          return a;
        var o = -1, c = [], s = e.length;
        for (t = j(t, 3); ++o < s; ) {
          var m = e[o];
          t(m, o, e) && (a.push(m), c.push(o));
        }
        return Bl(e, c), a;
      }
      function On(e) {
        return e == null ? e : Jf.call(e);
      }
      function eS(e, t, a) {
        var o = e == null ? 0 : e.length;
        return o ? (a && typeof a != "number" && rt(e, t, a) ? (t = 0, a = o) : (t = t == null ? 0 : oe(t), a = a === i ? o : oe(a)), Wt(e, t, a)) : [];
      }
      function tS(e, t) {
        return hi(e, t);
      }
      function rS(e, t, a) {
        return _n(e, t, j(a, 2));
      }
      function aS(e, t) {
        var a = e == null ? 0 : e.length;
        if (a) {
          var o = hi(e, t);
          if (o < a && Ut(e[o], t))
            return o;
        }
        return -1;
      }
      function iS(e, t) {
        return hi(e, t, !0);
      }
      function nS(e, t, a) {
        return _n(e, t, j(a, 2), !0);
      }
      function oS(e, t) {
        var a = e == null ? 0 : e.length;
        if (a) {
          var o = hi(e, t, !0) - 1;
          if (Ut(e[o], t))
            return o;
        }
        return -1;
      }
      function lS(e) {
        return e && e.length ? Wl(e) : [];
      }
      function uS(e, t) {
        return e && e.length ? Wl(e, j(t, 2)) : [];
      }
      function cS(e) {
        var t = e == null ? 0 : e.length;
        return t ? Wt(e, 1, t) : [];
      }
      function hS(e, t, a) {
        return e && e.length ? (t = a || t === i ? 1 : oe(t), Wt(e, 0, t < 0 ? 0 : t)) : [];
      }
      function fS(e, t, a) {
        var o = e == null ? 0 : e.length;
        return o ? (t = a || t === i ? 1 : oe(t), t = o - t, Wt(e, t < 0 ? 0 : t, o)) : [];
      }
      function sS(e, t) {
        return e && e.length ? fi(e, j(t, 3), !1, !0) : [];
      }
      function pS(e, t) {
        return e && e.length ? fi(e, j(t, 3)) : [];
      }
      var SS = he(function(e) {
        return Lr(Je(e, 1, Re, !0));
      }), wS = he(function(e) {
        var t = bt(e);
        return Re(t) && (t = i), Lr(Je(e, 1, Re, !0), j(t, 2));
      }), dS = he(function(e) {
        var t = bt(e);
        return t = typeof t == "function" ? t : i, Lr(Je(e, 1, Re, !0), i, t);
      });
      function gS(e) {
        return e && e.length ? Lr(e) : [];
      }
      function AS(e, t) {
        return e && e.length ? Lr(e, j(t, 2)) : [];
      }
      function mS(e, t) {
        return t = typeof t == "function" ? t : i, e && e.length ? Lr(e, i, t) : [];
      }
      function Gn(e) {
        if (!(e && e.length))
          return [];
        var t = 0;
        return e = wr(e, function(a) {
          if (Re(a))
            return t = Ue(a.length, t), !0;
        }), rn(t, function(a) {
          return ve(e, $i(a));
        });
      }
      function du(e, t) {
        if (!(e && e.length))
          return [];
        var a = Gn(e);
        return t == null ? a : ve(a, function(o) {
          return st(t, i, o);
        });
      }
      var LS = he(function(e, t) {
        return Re(e) ? wa(e, t) : [];
      }), TS = he(function(e) {
        return kn(wr(e, Re));
      }), _S = he(function(e) {
        var t = bt(e);
        return Re(t) && (t = i), kn(wr(e, Re), j(t, 2));
      }), yS = he(function(e) {
        var t = bt(e);
        return t = typeof t == "function" ? t : i, kn(wr(e, Re), i, t);
      }), kS = he(Gn);
      function DS(e, t) {
        return Rl(e || [], t || [], Sa);
      }
      function FS(e, t) {
        return Rl(e || [], t || [], Aa);
      }
      var CS = he(function(e) {
        var t = e.length, a = t > 1 ? e[t - 1] : i;
        return a = typeof a == "function" ? (e.pop(), a) : i, du(e, a);
      });
      function gu(e) {
        var t = f(e);
        return t.__chain__ = !0, t;
      }
      function BS(e, t) {
        return t(e), e;
      }
      function Li(e, t) {
        return t(e);
      }
      var vS = cr(function(e) {
        var t = e.length, a = t ? e[0] : 0, o = this.__wrapped__, c = function(s) {
          return fn(s, e);
        };
        return t > 1 || this.__actions__.length || !(o instanceof pe) || !hr(a) ? this.thru(c) : (o = o.slice(a, +a + (t ? 1 : 0)), o.__actions__.push({
          func: Li,
          args: [c],
          thisArg: i
        }), new Bt(o, this.__chain__).thru(function(s) {
          return t && !s.length && s.push(i), s;
        }));
      });
      function WS() {
        return gu(this);
      }
      function bS() {
        return new Bt(this.value(), this.__chain__);
      }
      function HS() {
        this.__values__ === i && (this.__values__ = bu(this.value()));
        var e = this.__index__ >= this.__values__.length, t = e ? i : this.__values__[this.__index__++];
        return { done: e, value: t };
      }
      function ES() {
        return this;
      }
      function RS(e) {
        for (var t, a = this; a instanceof ni; ) {
          var o = hu(a);
          o.__index__ = 0, o.__values__ = i, t ? c.__wrapped__ = o : t = o;
          var c = o;
          a = a.__wrapped__;
        }
        return c.__wrapped__ = e, t;
      }
      function IS() {
        var e = this.__wrapped__;
        if (e instanceof pe) {
          var t = e;
          return this.__actions__.length && (t = new pe(this)), t = t.reverse(), t.__actions__.push({
            func: Li,
            args: [On],
            thisArg: i
          }), new Bt(t, this.__chain__);
        }
        return this.thru(On);
      }
      function KS() {
        return El(this.__wrapped__, this.__actions__);
      }
      var MS = si(function(e, t, a) {
        Le.call(e, a) ? ++e[a] : lr(e, a, 1);
      });
      function PS(e, t, a) {
        var o = ie(e) ? Jo : Bs;
        return a && rt(e, t, a) && (t = i), o(e, j(t, 3));
      }
      function OS(e, t) {
        var a = ie(e) ? wr : dl;
        return a(e, j(t, 3));
      }
      var GS = Yl(fu), US = Yl(su);
      function NS(e, t) {
        return Je(Ti(e, t), 1);
      }
      function xS(e, t) {
        return Je(Ti(e, t), Ze);
      }
      function YS(e, t, a) {
        return a = a === i ? 1 : oe(a), Je(Ti(e, t), a);
      }
      function Au(e, t) {
        var a = ie(e) ? Ft : mr;
        return a(e, j(t, 3));
      }
      function mu(e, t) {
        var a = ie(e) ? cf : wl;
        return a(e, j(t, 3));
      }
      var zS = si(function(e, t, a) {
        Le.call(e, a) ? e[a].push(t) : lr(e, a, [t]);
      });
      function JS(e, t, a, o) {
        e = nt(e) ? e : $r(e), a = a && !o ? oe(a) : 0;
        var c = e.length;
        return a < 0 && (a = Ue(c + a, 0)), Fi(e) ? a <= c && e.indexOf(t, a) > -1 : !!c && Ur(e, t, a) > -1;
      }
      var qS = he(function(e, t, a) {
        var o = -1, c = typeof t == "function", s = nt(e) ? C(e.length) : [];
        return mr(e, function(m) {
          s[++o] = c ? st(t, m, a) : da(m, t, a);
        }), s;
      }), XS = si(function(e, t, a) {
        lr(e, a, t);
      });
      function Ti(e, t) {
        var a = ie(e) ? ve : _l;
        return a(e, j(t, 3));
      }
      function ZS(e, t, a, o) {
        return e == null ? [] : (ie(t) || (t = t == null ? [] : [t]), a = o ? i : a, ie(a) || (a = a == null ? [] : [a]), Fl(e, t, a));
      }
      var QS = si(function(e, t, a) {
        e[a ? 0 : 1].push(t);
      }, function() {
        return [[], []];
      });
      function VS(e, t, a) {
        var o = ie(e) ? Vi : Qo, c = arguments.length < 3;
        return o(e, j(t, 4), a, c, mr);
      }
      function jS(e, t, a) {
        var o = ie(e) ? hf : Qo, c = arguments.length < 3;
        return o(e, j(t, 4), a, c, wl);
      }
      function $S(e, t) {
        var a = ie(e) ? wr : dl;
        return a(e, ki(j(t, 3)));
      }
      function ew(e) {
        var t = ie(e) ? fl : Js;
        return t(e);
      }
      function tw(e, t, a) {
        (a ? rt(e, t, a) : t === i) ? t = 1 : t = oe(t);
        var o = ie(e) ? ys : qs;
        return o(e, t);
      }
      function rw(e) {
        var t = ie(e) ? ks : Zs;
        return t(e);
      }
      function aw(e) {
        if (e == null)
          return 0;
        if (nt(e))
          return Fi(e) ? xr(e) : e.length;
        var t = je(e);
        return t == ht || t == J ? e.size : gn(e).length;
      }
      function iw(e, t, a) {
        var o = ie(e) ? ji : Qs;
        return a && rt(e, t, a) && (t = i), o(e, j(t, 3));
      }
      var nw = he(function(e, t) {
        if (e == null)
          return [];
        var a = t.length;
        return a > 1 && rt(e, t[0], t[1]) ? t = [] : a > 2 && rt(t[0], t[1], t[2]) && (t = [t[0]]), Fl(e, Je(t, 1), []);
      }), _i = Of || function() {
        return ze.Date.now();
      };
      function ow(e, t) {
        if (typeof t != "function")
          throw new Ct(S);
        return e = oe(e), function() {
          if (--e < 1)
            return t.apply(this, arguments);
        };
      }
      function Lu(e, t, a) {
        return t = a ? i : t, t = e && t == null ? e.length : t, ur(e, V, i, i, i, i, t);
      }
      function Tu(e, t) {
        var a;
        if (typeof t != "function")
          throw new Ct(S);
        return e = oe(e), function() {
          return --e > 0 && (a = t.apply(this, arguments)), e <= 1 && (t = i), a;
        };
      }
      var Un = he(function(e, t, a) {
        var o = v;
        if (a.length) {
          var c = gr(a, Vr(Un));
          o |= ne;
        }
        return ur(e, o, t, a, c);
      }), _u = he(function(e, t, a) {
        var o = v | I;
        if (a.length) {
          var c = gr(a, Vr(_u));
          o |= ne;
        }
        return ur(t, o, e, a, c);
      });
      function yu(e, t, a) {
        t = a ? i : t;
        var o = ur(e, N, i, i, i, i, i, t);
        return o.placeholder = yu.placeholder, o;
      }
      function ku(e, t, a) {
        t = a ? i : t;
        var o = ur(e, M, i, i, i, i, i, t);
        return o.placeholder = ku.placeholder, o;
      }
      function Du(e, t, a) {
        var o, c, s, m, _, D, b = 0, H = !1, E = !1, P = !0;
        if (typeof e != "function")
          throw new Ct(S);
        t = Ht(t) || 0, We(a) && (H = !!a.leading, E = "maxWait" in a, s = E ? Ue(Ht(a.maxWait) || 0, t) : s, P = "trailing" in a ? !!a.trailing : P);
        function q(Ie) {
          var Nt = o, pr = c;
          return o = c = i, b = Ie, m = e.apply(pr, Nt), m;
        }
        function $(Ie) {
          return b = Ie, _ = Ta(se, t), H ? q(Ie) : m;
        }
        function ce(Ie) {
          var Nt = Ie - D, pr = Ie - b, Yu = t - Nt;
          return E ? Ve(Yu, s - pr) : Yu;
        }
        function ee(Ie) {
          var Nt = Ie - D, pr = Ie - b;
          return D === i || Nt >= t || Nt < 0 || E && pr >= s;
        }
        function se() {
          var Ie = _i();
          if (ee(Ie))
            return we(Ie);
          _ = Ta(se, ce(Ie));
        }
        function we(Ie) {
          return _ = i, P && o ? q(Ie) : (o = c = i, m);
        }
        function dt() {
          _ !== i && Il(_), b = 0, o = D = c = _ = i;
        }
        function at() {
          return _ === i ? m : we(_i());
        }
        function gt() {
          var Ie = _i(), Nt = ee(Ie);
          if (o = arguments, c = this, D = Ie, Nt) {
            if (_ === i)
              return $(D);
            if (E)
              return Il(_), _ = Ta(se, t), q(D);
          }
          return _ === i && (_ = Ta(se, t)), m;
        }
        return gt.cancel = dt, gt.flush = at, gt;
      }
      var lw = he(function(e, t) {
        return Sl(e, 1, t);
      }), uw = he(function(e, t, a) {
        return Sl(e, Ht(t) || 0, a);
      });
      function cw(e) {
        return ur(e, le);
      }
      function yi(e, t) {
        if (typeof e != "function" || t != null && typeof t != "function")
          throw new Ct(S);
        var a = function() {
          var o = arguments, c = t ? t.apply(this, o) : o[0], s = a.cache;
          if (s.has(c))
            return s.get(c);
          var m = e.apply(this, o);
          return a.cache = s.set(c, m) || s, m;
        };
        return a.cache = new (yi.Cache || or)(), a;
      }
      yi.Cache = or;
      function ki(e) {
        if (typeof e != "function")
          throw new Ct(S);
        return function() {
          var t = arguments;
          switch (t.length) {
            case 0:
              return !e.call(this);
            case 1:
              return !e.call(this, t[0]);
            case 2:
              return !e.call(this, t[0], t[1]);
            case 3:
              return !e.call(this, t[0], t[1], t[2]);
          }
          return !e.apply(this, t);
        };
      }
      function hw(e) {
        return Tu(2, e);
      }
      var fw = Vs(function(e, t) {
        t = t.length == 1 && ie(t[0]) ? ve(t[0], pt(j())) : ve(Je(t, 1), pt(j()));
        var a = t.length;
        return he(function(o) {
          for (var c = -1, s = Ve(o.length, a); ++c < s; )
            o[c] = t[c].call(this, o[c]);
          return st(e, this, o);
        });
      }), Nn = he(function(e, t) {
        var a = gr(t, Vr(Nn));
        return ur(e, ne, i, t, a);
      }), Fu = he(function(e, t) {
        var a = gr(t, Vr(Fu));
        return ur(e, te, i, t, a);
      }), sw = cr(function(e, t) {
        return ur(e, x, i, i, i, t);
      });
      function pw(e, t) {
        if (typeof e != "function")
          throw new Ct(S);
        return t = t === i ? t : oe(t), he(e, t);
      }
      function Sw(e, t) {
        if (typeof e != "function")
          throw new Ct(S);
        return t = t == null ? 0 : Ue(oe(t), 0), he(function(a) {
          var o = a[t], c = _r(a, 0, t);
          return o && dr(c, o), st(e, this, c);
        });
      }
      function ww(e, t, a) {
        var o = !0, c = !0;
        if (typeof e != "function")
          throw new Ct(S);
        return We(a) && (o = "leading" in a ? !!a.leading : o, c = "trailing" in a ? !!a.trailing : c), Du(e, t, {
          leading: o,
          maxWait: t,
          trailing: c
        });
      }
      function dw(e) {
        return Lu(e, 1);
      }
      function gw(e, t) {
        return Nn(Fn(t), e);
      }
      function Aw() {
        if (!arguments.length)
          return [];
        var e = arguments[0];
        return ie(e) ? e : [e];
      }
      function mw(e) {
        return vt(e, y);
      }
      function Lw(e, t) {
        return t = typeof t == "function" ? t : i, vt(e, y, t);
      }
      function Tw(e) {
        return vt(e, g | y);
      }
      function _w(e, t) {
        return t = typeof t == "function" ? t : i, vt(e, g | y, t);
      }
      function yw(e, t) {
        return t == null || pl(e, t, Ne(t));
      }
      function Ut(e, t) {
        return e === t || e !== e && t !== t;
      }
      var kw = di(Sn), Dw = di(function(e, t) {
        return e >= t;
      }), Kr = ml(function() {
        return arguments;
      }()) ? ml : function(e) {
        return He(e) && Le.call(e, "callee") && !nl.call(e, "callee");
      }, ie = C.isArray, Fw = Go ? pt(Go) : Rs;
      function nt(e) {
        return e != null && Di(e.length) && !fr(e);
      }
      function Re(e) {
        return He(e) && nt(e);
      }
      function Cw(e) {
        return e === !0 || e === !1 || He(e) && tt(e) == It;
      }
      var yr = Uf || $n, Bw = Uo ? pt(Uo) : Is;
      function vw(e) {
        return He(e) && e.nodeType === 1 && !_a(e);
      }
      function Ww(e) {
        if (e == null)
          return !0;
        if (nt(e) && (ie(e) || typeof e == "string" || typeof e.splice == "function" || yr(e) || jr(e) || Kr(e)))
          return !e.length;
        var t = je(e);
        if (t == ht || t == J)
          return !e.size;
        if (La(e))
          return !gn(e).length;
        for (var a in e)
          if (Le.call(e, a))
            return !1;
        return !0;
      }
      function bw(e, t) {
        return ga(e, t);
      }
      function Hw(e, t, a) {
        a = typeof a == "function" ? a : i;
        var o = a ? a(e, t) : i;
        return o === i ? ga(e, t, i, a) : !!o;
      }
      function xn(e) {
        if (!He(e))
          return !1;
        var t = tt(e);
        return t == Zt || t == Xt || typeof e.message == "string" && typeof e.name == "string" && !_a(e);
      }
      function Ew(e) {
        return typeof e == "number" && ll(e);
      }
      function fr(e) {
        if (!We(e))
          return !1;
        var t = tt(e);
        return t == yt || t == ar || t == Jt || t == Gi;
      }
      function Cu(e) {
        return typeof e == "number" && e == oe(e);
      }
      function Di(e) {
        return typeof e == "number" && e > -1 && e % 1 == 0 && e <= ct;
      }
      function We(e) {
        var t = typeof e;
        return e != null && (t == "object" || t == "function");
      }
      function He(e) {
        return e != null && typeof e == "object";
      }
      var Bu = No ? pt(No) : Ms;
      function Rw(e, t) {
        return e === t || dn(e, t, En(t));
      }
      function Iw(e, t, a) {
        return a = typeof a == "function" ? a : i, dn(e, t, En(t), a);
      }
      function Kw(e) {
        return vu(e) && e != +e;
      }
      function Mw(e) {
        if (Lp(e))
          throw new ae(h);
        return Ll(e);
      }
      function Pw(e) {
        return e === null;
      }
      function Ow(e) {
        return e == null;
      }
      function vu(e) {
        return typeof e == "number" || He(e) && tt(e) == Kt;
      }
      function _a(e) {
        if (!He(e) || tt(e) != Mt)
          return !1;
        var t = ja(e);
        if (t === null)
          return !0;
        var a = Le.call(t, "constructor") && t.constructor;
        return typeof a == "function" && a instanceof a && Xa.call(a) == If;
      }
      var Yn = xo ? pt(xo) : Ps;
      function Gw(e) {
        return Cu(e) && e >= -ct && e <= ct;
      }
      var Wu = Yo ? pt(Yo) : Os;
      function Fi(e) {
        return typeof e == "string" || !ie(e) && He(e) && tt(e) == re;
      }
      function wt(e) {
        return typeof e == "symbol" || He(e) && tt(e) == Ae;
      }
      var jr = zo ? pt(zo) : Gs;
      function Uw(e) {
        return e === i;
      }
      function Nw(e) {
        return He(e) && je(e) == ue;
      }
      function xw(e) {
        return He(e) && tt(e) == Te;
      }
      var Yw = di(An), zw = di(function(e, t) {
        return e <= t;
      });
      function bu(e) {
        if (!e)
          return [];
        if (nt(e))
          return Fi(e) ? Ot(e) : it(e);
        if (ca && e[ca])
          return yf(e[ca]());
        var t = je(e), a = t == ht ? nn : t == J ? za : $r;
        return a(e);
      }
      function sr(e) {
        if (!e)
          return e === 0 ? e : 0;
        if (e = Ht(e), e === Ze || e === -Ze) {
          var t = e < 0 ? -1 : 1;
          return t * Lt;
        }
        return e === e ? e : 0;
      }
      function oe(e) {
        var t = sr(e), a = t % 1;
        return t === t ? a ? t - a : t : 0;
      }
      function Hu(e) {
        return e ? Hr(oe(e), 0, Qe) : 0;
      }
      function Ht(e) {
        if (typeof e == "number")
          return e;
        if (wt(e))
          return Sr;
        if (We(e)) {
          var t = typeof e.valueOf == "function" ? e.valueOf() : e;
          e = We(t) ? t + "" : t;
        }
        if (typeof e != "string")
          return e === 0 ? e : +e;
        e = Vo(e);
        var a = Dh.test(e);
        return a || Ch.test(e) ? of(e.slice(2), a ? 2 : 8) : kh.test(e) ? Sr : +e;
      }
      function Eu(e) {
        return er(e, ot(e));
      }
      function Jw(e) {
        return e ? Hr(oe(e), -ct, ct) : e === 0 ? e : 0;
      }
      function me(e) {
        return e == null ? "" : St(e);
      }
      var qw = Zr(function(e, t) {
        if (La(t) || nt(t)) {
          er(t, Ne(t), e);
          return;
        }
        for (var a in t)
          Le.call(t, a) && Sa(e, a, t[a]);
      }), Ru = Zr(function(e, t) {
        er(t, ot(t), e);
      }), Ci = Zr(function(e, t, a, o) {
        er(t, ot(t), e, o);
      }), Xw = Zr(function(e, t, a, o) {
        er(t, Ne(t), e, o);
      }), Zw = cr(fn);
      function Qw(e, t) {
        var a = Xr(e);
        return t == null ? a : sl(a, t);
      }
      var Vw = he(function(e, t) {
        e = ye(e);
        var a = -1, o = t.length, c = o > 2 ? t[2] : i;
        for (c && rt(t[0], t[1], c) && (o = 1); ++a < o; )
          for (var s = t[a], m = ot(s), _ = -1, D = m.length; ++_ < D; ) {
            var b = m[_], H = e[b];
            (H === i || Ut(H, zr[b]) && !Le.call(e, b)) && (e[b] = s[b]);
          }
        return e;
      }), jw = he(function(e) {
        return e.push(i, Vl), st(Iu, i, e);
      });
      function $w(e, t) {
        return qo(e, j(t, 3), $t);
      }
      function ed(e, t) {
        return qo(e, j(t, 3), pn);
      }
      function td(e, t) {
        return e == null ? e : sn(e, j(t, 3), ot);
      }
      function rd(e, t) {
        return e == null ? e : gl(e, j(t, 3), ot);
      }
      function ad(e, t) {
        return e && $t(e, j(t, 3));
      }
      function id(e, t) {
        return e && pn(e, j(t, 3));
      }
      function nd(e) {
        return e == null ? [] : ui(e, Ne(e));
      }
      function od(e) {
        return e == null ? [] : ui(e, ot(e));
      }
      function zn(e, t, a) {
        var o = e == null ? i : Er(e, t);
        return o === i ? a : o;
      }
      function ld(e, t) {
        return e != null && eu(e, t, Ws);
      }
      function Jn(e, t) {
        return e != null && eu(e, t, bs);
      }
      var ud = Jl(function(e, t, a) {
        t != null && typeof t.toString != "function" && (t = Za.call(t)), e[t] = a;
      }, Xn(lt)), cd = Jl(function(e, t, a) {
        t != null && typeof t.toString != "function" && (t = Za.call(t)), Le.call(e, t) ? e[t].push(a) : e[t] = [a];
      }, j), hd = he(da);
      function Ne(e) {
        return nt(e) ? hl(e) : gn(e);
      }
      function ot(e) {
        return nt(e) ? hl(e, !0) : Us(e);
      }
      function fd(e, t) {
        var a = {};
        return t = j(t, 3), $t(e, function(o, c, s) {
          lr(a, t(o, c, s), o);
        }), a;
      }
      function sd(e, t) {
        var a = {};
        return t = j(t, 3), $t(e, function(o, c, s) {
          lr(a, c, t(o, c, s));
        }), a;
      }
      var pd = Zr(function(e, t, a) {
        ci(e, t, a);
      }), Iu = Zr(function(e, t, a, o) {
        ci(e, t, a, o);
      }), Sd = cr(function(e, t) {
        var a = {};
        if (e == null)
          return a;
        var o = !1;
        t = ve(t, function(s) {
          return s = Tr(s, e), o || (o = s.length > 1), s;
        }), er(e, bn(e), a), o && (a = vt(a, g | L | y, up));
        for (var c = t.length; c--; )
          yn(a, t[c]);
        return a;
      });
      function wd(e, t) {
        return Ku(e, ki(j(t)));
      }
      var dd = cr(function(e, t) {
        return e == null ? {} : xs(e, t);
      });
      function Ku(e, t) {
        if (e == null)
          return {};
        var a = ve(bn(e), function(o) {
          return [o];
        });
        return t = j(t), Cl(e, a, function(o, c) {
          return t(o, c[0]);
        });
      }
      function gd(e, t, a) {
        t = Tr(t, e);
        var o = -1, c = t.length;
        for (c || (c = 1, e = i); ++o < c; ) {
          var s = e == null ? i : e[tr(t[o])];
          s === i && (o = c, s = a), e = fr(s) ? s.call(e) : s;
        }
        return e;
      }
      function Ad(e, t, a) {
        return e == null ? e : Aa(e, t, a);
      }
      function md(e, t, a, o) {
        return o = typeof o == "function" ? o : i, e == null ? e : Aa(e, t, a, o);
      }
      var Mu = Zl(Ne), Pu = Zl(ot);
      function Ld(e, t, a) {
        var o = ie(e), c = o || yr(e) || jr(e);
        if (t = j(t, 4), a == null) {
          var s = e && e.constructor;
          c ? a = o ? new s() : [] : We(e) ? a = fr(s) ? Xr(ja(e)) : {} : a = {};
        }
        return (c ? Ft : $t)(e, function(m, _, D) {
          return t(a, m, _, D);
        }), a;
      }
      function Td(e, t) {
        return e == null ? !0 : yn(e, t);
      }
      function _d(e, t, a) {
        return e == null ? e : Hl(e, t, Fn(a));
      }
      function yd(e, t, a, o) {
        return o = typeof o == "function" ? o : i, e == null ? e : Hl(e, t, Fn(a), o);
      }
      function $r(e) {
        return e == null ? [] : an(e, Ne(e));
      }
      function kd(e) {
        return e == null ? [] : an(e, ot(e));
      }
      function Dd(e, t, a) {
        return a === i && (a = t, t = i), a !== i && (a = Ht(a), a = a === a ? a : 0), t !== i && (t = Ht(t), t = t === t ? t : 0), Hr(Ht(e), t, a);
      }
      function Fd(e, t, a) {
        return t = sr(t), a === i ? (a = t, t = 0) : a = sr(a), e = Ht(e), Hs(e, t, a);
      }
      function Cd(e, t, a) {
        if (a && typeof a != "boolean" && rt(e, t, a) && (t = a = i), a === i && (typeof t == "boolean" ? (a = t, t = i) : typeof e == "boolean" && (a = e, e = i)), e === i && t === i ? (e = 0, t = 1) : (e = sr(e), t === i ? (t = e, e = 0) : t = sr(t)), e > t) {
          var o = e;
          e = t, t = o;
        }
        if (a || e % 1 || t % 1) {
          var c = ul();
          return Ve(e + c * (t - e + nf("1e-" + ((c + "").length - 1))), t);
        }
        return Ln(e, t);
      }
      var Bd = Qr(function(e, t, a) {
        return t = t.toLowerCase(), e + (a ? Ou(t) : t);
      });
      function Ou(e) {
        return qn(me(e).toLowerCase());
      }
      function Gu(e) {
        return e = me(e), e && e.replace(vh, Af).replace(Xh, "");
      }
      function vd(e, t, a) {
        e = me(e), t = St(t);
        var o = e.length;
        a = a === i ? o : Hr(oe(a), 0, o);
        var c = a;
        return a -= t.length, a >= 0 && e.slice(a, c) == t;
      }
      function Wd(e) {
        return e = me(e), e && Pa.test(e) ? e.replace(Cr, mf) : e;
      }
      function bd(e) {
        return e = me(e), e && wh.test(e) ? e.replace(Ui, "\\$&") : e;
      }
      var Hd = Qr(function(e, t, a) {
        return e + (a ? "-" : "") + t.toLowerCase();
      }), Ed = Qr(function(e, t, a) {
        return e + (a ? " " : "") + t.toLowerCase();
      }), Rd = xl("toLowerCase");
      function Id(e, t, a) {
        e = me(e), t = oe(t);
        var o = t ? xr(e) : 0;
        if (!t || o >= t)
          return e;
        var c = (t - o) / 2;
        return wi(ri(c), a) + e + wi(ti(c), a);
      }
      function Kd(e, t, a) {
        e = me(e), t = oe(t);
        var o = t ? xr(e) : 0;
        return t && o < t ? e + wi(t - o, a) : e;
      }
      function Md(e, t, a) {
        e = me(e), t = oe(t);
        var o = t ? xr(e) : 0;
        return t && o < t ? wi(t - o, a) + e : e;
      }
      function Pd(e, t, a) {
        return a || t == null ? t = 0 : t && (t = +t), zf(me(e).replace(Ni, ""), t || 0);
      }
      function Od(e, t, a) {
        return (a ? rt(e, t, a) : t === i) ? t = 1 : t = oe(t), Tn(me(e), t);
      }
      function Gd() {
        var e = arguments, t = me(e[0]);
        return e.length < 3 ? t : t.replace(e[1], e[2]);
      }
      var Ud = Qr(function(e, t, a) {
        return e + (a ? "_" : "") + t.toLowerCase();
      });
      function Nd(e, t, a) {
        return a && typeof a != "number" && rt(e, t, a) && (t = a = i), a = a === i ? Qe : a >>> 0, a ? (e = me(e), e && (typeof t == "string" || t != null && !Yn(t)) && (t = St(t), !t && Nr(e)) ? _r(Ot(e), 0, a) : e.split(t, a)) : [];
      }
      var xd = Qr(function(e, t, a) {
        return e + (a ? " " : "") + qn(t);
      });
      function Yd(e, t, a) {
        return e = me(e), a = a == null ? 0 : Hr(oe(a), 0, e.length), t = St(t), e.slice(a, a + t.length) == t;
      }
      function zd(e, t, a) {
        var o = f.templateSettings;
        a && rt(e, t, a) && (t = i), e = me(e), t = Ci({}, t, o, Ql);
        var c = Ci({}, t.imports, o.imports, Ql), s = Ne(c), m = an(c, s), _, D, b = 0, H = t.interpolate || Ga, E = "__p += '", P = on(
          (t.escape || Ga).source + "|" + H.source + "|" + (H === Ao ? yh : Ga).source + "|" + (t.evaluate || Ga).source + "|$",
          "g"
        ), q = "//# sourceURL=" + (Le.call(t, "sourceURL") ? (t.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++$h + "]") + `
`;
        e.replace(P, function(ee, se, we, dt, at, gt) {
          return we || (we = dt), E += e.slice(b, gt).replace(Wh, Lf), se && (_ = !0, E += `' +
__e(` + se + `) +
'`), at && (D = !0, E += `';
` + at + `;
__p += '`), we && (E += `' +
((__t = (` + we + `)) == null ? '' : __t) +
'`), b = gt + ee.length, ee;
        }), E += `';
`;
        var $ = Le.call(t, "variable") && t.variable;
        if (!$)
          E = `with (obj) {
` + E + `
}
`;
        else if (Th.test($))
          throw new ae(w);
        E = (D ? E.replace(Vt, "") : E).replace(Or, "$1").replace(ir, "$1;"), E = "function(" + ($ || "obj") + `) {
` + ($ ? "" : `obj || (obj = {});
`) + "var __t, __p = ''" + (_ ? ", __e = _.escape" : "") + (D ? `, __j = Array.prototype.join;
function print() { __p += __j.call(arguments, '') }
` : `;
`) + E + `return __p
}`;
        var ce = Nu(function() {
          return ge(s, q + "return " + E).apply(i, m);
        });
        if (ce.source = E, xn(ce))
          throw ce;
        return ce;
      }
      function Jd(e) {
        return me(e).toLowerCase();
      }
      function qd(e) {
        return me(e).toUpperCase();
      }
      function Xd(e, t, a) {
        if (e = me(e), e && (a || t === i))
          return Vo(e);
        if (!e || !(t = St(t)))
          return e;
        var o = Ot(e), c = Ot(t), s = jo(o, c), m = $o(o, c) + 1;
        return _r(o, s, m).join("");
      }
      function Zd(e, t, a) {
        if (e = me(e), e && (a || t === i))
          return e.slice(0, tl(e) + 1);
        if (!e || !(t = St(t)))
          return e;
        var o = Ot(e), c = $o(o, Ot(t)) + 1;
        return _r(o, 0, c).join("");
      }
      function Qd(e, t, a) {
        if (e = me(e), e && (a || t === i))
          return e.replace(Ni, "");
        if (!e || !(t = St(t)))
          return e;
        var o = Ot(e), c = jo(o, Ot(t));
        return _r(o, c).join("");
      }
      function Vd(e, t) {
        var a = R, o = K;
        if (We(t)) {
          var c = "separator" in t ? t.separator : c;
          a = "length" in t ? oe(t.length) : a, o = "omission" in t ? St(t.omission) : o;
        }
        e = me(e);
        var s = e.length;
        if (Nr(e)) {
          var m = Ot(e);
          s = m.length;
        }
        if (a >= s)
          return e;
        var _ = a - xr(o);
        if (_ < 1)
          return o;
        var D = m ? _r(m, 0, _).join("") : e.slice(0, _);
        if (c === i)
          return D + o;
        if (m && (_ += D.length - _), Yn(c)) {
          if (e.slice(_).search(c)) {
            var b, H = D;
            for (c.global || (c = on(c.source, me(mo.exec(c)) + "g")), c.lastIndex = 0; b = c.exec(H); )
              var E = b.index;
            D = D.slice(0, E === i ? _ : E);
          }
        } else if (e.indexOf(St(c), _) != _) {
          var P = D.lastIndexOf(c);
          P > -1 && (D = D.slice(0, P));
        }
        return D + o;
      }
      function jd(e) {
        return e = me(e), e && Ma.test(e) ? e.replace(jt, Cf) : e;
      }
      var $d = Qr(function(e, t, a) {
        return e + (a ? " " : "") + t.toUpperCase();
      }), qn = xl("toUpperCase");
      function Uu(e, t, a) {
        return e = me(e), t = a ? i : t, t === i ? _f(e) ? Wf(e) : pf(e) : e.match(t) || [];
      }
      var Nu = he(function(e, t) {
        try {
          return st(e, i, t);
        } catch (a) {
          return xn(a) ? a : new ae(a);
        }
      }), eg = cr(function(e, t) {
        return Ft(t, function(a) {
          a = tr(a), lr(e, a, Un(e[a], e));
        }), e;
      });
      function tg(e) {
        var t = e == null ? 0 : e.length, a = j();
        return e = t ? ve(e, function(o) {
          if (typeof o[1] != "function")
            throw new Ct(S);
          return [a(o[0]), o[1]];
        }) : [], he(function(o) {
          for (var c = -1; ++c < t; ) {
            var s = e[c];
            if (st(s[0], this, o))
              return st(s[1], this, o);
          }
        });
      }
      function rg(e) {
        return Cs(vt(e, g));
      }
      function Xn(e) {
        return function() {
          return e;
        };
      }
      function ag(e, t) {
        return e == null || e !== e ? t : e;
      }
      var ig = zl(), ng = zl(!0);
      function lt(e) {
        return e;
      }
      function Zn(e) {
        return Tl(typeof e == "function" ? e : vt(e, g));
      }
      function og(e) {
        return yl(vt(e, g));
      }
      function lg(e, t) {
        return kl(e, vt(t, g));
      }
      var ug = he(function(e, t) {
        return function(a) {
          return da(a, e, t);
        };
      }), cg = he(function(e, t) {
        return function(a) {
          return da(e, a, t);
        };
      });
      function Qn(e, t, a) {
        var o = Ne(t), c = ui(t, o);
        a == null && !(We(t) && (c.length || !o.length)) && (a = t, t = e, e = this, c = ui(t, Ne(t)));
        var s = !(We(a) && "chain" in a) || !!a.chain, m = fr(e);
        return Ft(c, function(_) {
          var D = t[_];
          e[_] = D, m && (e.prototype[_] = function() {
            var b = this.__chain__;
            if (s || b) {
              var H = e(this.__wrapped__), E = H.__actions__ = it(this.__actions__);
              return E.push({ func: D, args: arguments, thisArg: e }), H.__chain__ = b, H;
            }
            return D.apply(e, dr([this.value()], arguments));
          });
        }), e;
      }
      function hg() {
        return ze._ === this && (ze._ = Kf), this;
      }
      function Vn() {
      }
      function fg(e) {
        return e = oe(e), he(function(t) {
          return Dl(t, e);
        });
      }
      var sg = Bn(ve), pg = Bn(Jo), Sg = Bn(ji);
      function xu(e) {
        return In(e) ? $i(tr(e)) : Ys(e);
      }
      function wg(e) {
        return function(t) {
          return e == null ? i : Er(e, t);
        };
      }
      var dg = ql(), gg = ql(!0);
      function jn() {
        return [];
      }
      function $n() {
        return !1;
      }
      function Ag() {
        return {};
      }
      function mg() {
        return "";
      }
      function Lg() {
        return !0;
      }
      function Tg(e, t) {
        if (e = oe(e), e < 1 || e > ct)
          return [];
        var a = Qe, o = Ve(e, Qe);
        t = j(t), e -= Qe;
        for (var c = rn(o, t); ++a < e; )
          t(a);
        return c;
      }
      function _g(e) {
        return ie(e) ? ve(e, tr) : wt(e) ? [e] : it(cu(me(e)));
      }
      function yg(e) {
        var t = ++Rf;
        return me(e) + t;
      }
      var kg = Si(function(e, t) {
        return e + t;
      }, 0), Dg = vn("ceil"), Fg = Si(function(e, t) {
        return e / t;
      }, 1), Cg = vn("floor");
      function Bg(e) {
        return e && e.length ? li(e, lt, Sn) : i;
      }
      function vg(e, t) {
        return e && e.length ? li(e, j(t, 2), Sn) : i;
      }
      function Wg(e) {
        return Zo(e, lt);
      }
      function bg(e, t) {
        return Zo(e, j(t, 2));
      }
      function Hg(e) {
        return e && e.length ? li(e, lt, An) : i;
      }
      function Eg(e, t) {
        return e && e.length ? li(e, j(t, 2), An) : i;
      }
      var Rg = Si(function(e, t) {
        return e * t;
      }, 1), Ig = vn("round"), Kg = Si(function(e, t) {
        return e - t;
      }, 0);
      function Mg(e) {
        return e && e.length ? tn(e, lt) : 0;
      }
      function Pg(e, t) {
        return e && e.length ? tn(e, j(t, 2)) : 0;
      }
      return f.after = ow, f.ary = Lu, f.assign = qw, f.assignIn = Ru, f.assignInWith = Ci, f.assignWith = Xw, f.at = Zw, f.before = Tu, f.bind = Un, f.bindAll = eg, f.bindKey = _u, f.castArray = Aw, f.chain = gu, f.chunk = Cp, f.compact = Bp, f.concat = vp, f.cond = tg, f.conforms = rg, f.constant = Xn, f.countBy = MS, f.create = Qw, f.curry = yu, f.curryRight = ku, f.debounce = Du, f.defaults = Vw, f.defaultsDeep = jw, f.defer = lw, f.delay = uw, f.difference = Wp, f.differenceBy = bp, f.differenceWith = Hp, f.drop = Ep, f.dropRight = Rp, f.dropRightWhile = Ip, f.dropWhile = Kp, f.fill = Mp, f.filter = OS, f.flatMap = NS, f.flatMapDeep = xS, f.flatMapDepth = YS, f.flatten = pu, f.flattenDeep = Pp, f.flattenDepth = Op, f.flip = cw, f.flow = ig, f.flowRight = ng, f.fromPairs = Gp, f.functions = nd, f.functionsIn = od, f.groupBy = zS, f.initial = Np, f.intersection = xp, f.intersectionBy = Yp, f.intersectionWith = zp, f.invert = ud, f.invertBy = cd, f.invokeMap = qS, f.iteratee = Zn, f.keyBy = XS, f.keys = Ne, f.keysIn = ot, f.map = Ti, f.mapKeys = fd, f.mapValues = sd, f.matches = og, f.matchesProperty = lg, f.memoize = yi, f.merge = pd, f.mergeWith = Iu, f.method = ug, f.methodOf = cg, f.mixin = Qn, f.negate = ki, f.nthArg = fg, f.omit = Sd, f.omitBy = wd, f.once = hw, f.orderBy = ZS, f.over = sg, f.overArgs = fw, f.overEvery = pg, f.overSome = Sg, f.partial = Nn, f.partialRight = Fu, f.partition = QS, f.pick = dd, f.pickBy = Ku, f.property = xu, f.propertyOf = wg, f.pull = Zp, f.pullAll = wu, f.pullAllBy = Qp, f.pullAllWith = Vp, f.pullAt = jp, f.range = dg, f.rangeRight = gg, f.rearg = sw, f.reject = $S, f.remove = $p, f.rest = pw, f.reverse = On, f.sampleSize = tw, f.set = Ad, f.setWith = md, f.shuffle = rw, f.slice = eS, f.sortBy = nw, f.sortedUniq = lS, f.sortedUniqBy = uS, f.split = Nd, f.spread = Sw, f.tail = cS, f.take = hS, f.takeRight = fS, f.takeRightWhile = sS, f.takeWhile = pS, f.tap = BS, f.throttle = ww, f.thru = Li, f.toArray = bu, f.toPairs = Mu, f.toPairsIn = Pu, f.toPath = _g, f.toPlainObject = Eu, f.transform = Ld, f.unary = dw, f.union = SS, f.unionBy = wS, f.unionWith = dS, f.uniq = gS, f.uniqBy = AS, f.uniqWith = mS, f.unset = Td, f.unzip = Gn, f.unzipWith = du, f.update = _d, f.updateWith = yd, f.values = $r, f.valuesIn = kd, f.without = LS, f.words = Uu, f.wrap = gw, f.xor = TS, f.xorBy = _S, f.xorWith = yS, f.zip = kS, f.zipObject = DS, f.zipObjectDeep = FS, f.zipWith = CS, f.entries = Mu, f.entriesIn = Pu, f.extend = Ru, f.extendWith = Ci, Qn(f, f), f.add = kg, f.attempt = Nu, f.camelCase = Bd, f.capitalize = Ou, f.ceil = Dg, f.clamp = Dd, f.clone = mw, f.cloneDeep = Tw, f.cloneDeepWith = _w, f.cloneWith = Lw, f.conformsTo = yw, f.deburr = Gu, f.defaultTo = ag, f.divide = Fg, f.endsWith = vd, f.eq = Ut, f.escape = Wd, f.escapeRegExp = bd, f.every = PS, f.find = GS, f.findIndex = fu, f.findKey = $w, f.findLast = US, f.findLastIndex = su, f.findLastKey = ed, f.floor = Cg, f.forEach = Au, f.forEachRight = mu, f.forIn = td, f.forInRight = rd, f.forOwn = ad, f.forOwnRight = id, f.get = zn, f.gt = kw, f.gte = Dw, f.has = ld, f.hasIn = Jn, f.head = Su, f.identity = lt, f.includes = JS, f.indexOf = Up, f.inRange = Fd, f.invoke = hd, f.isArguments = Kr, f.isArray = ie, f.isArrayBuffer = Fw, f.isArrayLike = nt, f.isArrayLikeObject = Re, f.isBoolean = Cw, f.isBuffer = yr, f.isDate = Bw, f.isElement = vw, f.isEmpty = Ww, f.isEqual = bw, f.isEqualWith = Hw, f.isError = xn, f.isFinite = Ew, f.isFunction = fr, f.isInteger = Cu, f.isLength = Di, f.isMap = Bu, f.isMatch = Rw, f.isMatchWith = Iw, f.isNaN = Kw, f.isNative = Mw, f.isNil = Ow, f.isNull = Pw, f.isNumber = vu, f.isObject = We, f.isObjectLike = He, f.isPlainObject = _a, f.isRegExp = Yn, f.isSafeInteger = Gw, f.isSet = Wu, f.isString = Fi, f.isSymbol = wt, f.isTypedArray = jr, f.isUndefined = Uw, f.isWeakMap = Nw, f.isWeakSet = xw, f.join = Jp, f.kebabCase = Hd, f.last = bt, f.lastIndexOf = qp, f.lowerCase = Ed, f.lowerFirst = Rd, f.lt = Yw, f.lte = zw, f.max = Bg, f.maxBy = vg, f.mean = Wg, f.meanBy = bg, f.min = Hg, f.minBy = Eg, f.stubArray = jn, f.stubFalse = $n, f.stubObject = Ag, f.stubString = mg, f.stubTrue = Lg, f.multiply = Rg, f.nth = Xp, f.noConflict = hg, f.noop = Vn, f.now = _i, f.pad = Id, f.padEnd = Kd, f.padStart = Md, f.parseInt = Pd, f.random = Cd, f.reduce = VS, f.reduceRight = jS, f.repeat = Od, f.replace = Gd, f.result = gd, f.round = Ig, f.runInContext = k, f.sample = ew, f.size = aw, f.snakeCase = Ud, f.some = iw, f.sortedIndex = tS, f.sortedIndexBy = rS, f.sortedIndexOf = aS, f.sortedLastIndex = iS, f.sortedLastIndexBy = nS, f.sortedLastIndexOf = oS, f.startCase = xd, f.startsWith = Yd, f.subtract = Kg, f.sum = Mg, f.sumBy = Pg, f.template = zd, f.times = Tg, f.toFinite = sr, f.toInteger = oe, f.toLength = Hu, f.toLower = Jd, f.toNumber = Ht, f.toSafeInteger = Jw, f.toString = me, f.toUpper = qd, f.trim = Xd, f.trimEnd = Zd, f.trimStart = Qd, f.truncate = Vd, f.unescape = jd, f.uniqueId = yg, f.upperCase = $d, f.upperFirst = qn, f.each = Au, f.eachRight = mu, f.first = Su, Qn(f, function() {
        var e = {};
        return $t(f, function(t, a) {
          Le.call(f.prototype, a) || (e[a] = t);
        }), e;
      }(), { chain: !1 }), f.VERSION = l, Ft(["bind", "bindKey", "curry", "curryRight", "partial", "partialRight"], function(e) {
        f[e].placeholder = f;
      }), Ft(["drop", "take"], function(e, t) {
        pe.prototype[e] = function(a) {
          a = a === i ? 1 : Ue(oe(a), 0);
          var o = this.__filtered__ && !t ? new pe(this) : this.clone();
          return o.__filtered__ ? o.__takeCount__ = Ve(a, o.__takeCount__) : o.__views__.push({
            size: Ve(a, Qe),
            type: e + (o.__dir__ < 0 ? "Right" : "")
          }), o;
        }, pe.prototype[e + "Right"] = function(a) {
          return this.reverse()[e](a).reverse();
        };
      }), Ft(["filter", "map", "takeWhile"], function(e, t) {
        var a = t + 1, o = a == Be || a == Se;
        pe.prototype[e] = function(c) {
          var s = this.clone();
          return s.__iteratees__.push({
            iteratee: j(c, 3),
            type: a
          }), s.__filtered__ = s.__filtered__ || o, s;
        };
      }), Ft(["head", "last"], function(e, t) {
        var a = "take" + (t ? "Right" : "");
        pe.prototype[e] = function() {
          return this[a](1).value()[0];
        };
      }), Ft(["initial", "tail"], function(e, t) {
        var a = "drop" + (t ? "" : "Right");
        pe.prototype[e] = function() {
          return this.__filtered__ ? new pe(this) : this[a](1);
        };
      }), pe.prototype.compact = function() {
        return this.filter(lt);
      }, pe.prototype.find = function(e) {
        return this.filter(e).head();
      }, pe.prototype.findLast = function(e) {
        return this.reverse().find(e);
      }, pe.prototype.invokeMap = he(function(e, t) {
        return typeof e == "function" ? new pe(this) : this.map(function(a) {
          return da(a, e, t);
        });
      }), pe.prototype.reject = function(e) {
        return this.filter(ki(j(e)));
      }, pe.prototype.slice = function(e, t) {
        e = oe(e);
        var a = this;
        return a.__filtered__ && (e > 0 || t < 0) ? new pe(a) : (e < 0 ? a = a.takeRight(-e) : e && (a = a.drop(e)), t !== i && (t = oe(t), a = t < 0 ? a.dropRight(-t) : a.take(t - e)), a);
      }, pe.prototype.takeRightWhile = function(e) {
        return this.reverse().takeWhile(e).reverse();
      }, pe.prototype.toArray = function() {
        return this.take(Qe);
      }, $t(pe.prototype, function(e, t) {
        var a = /^(?:filter|find|map|reject)|While$/.test(t), o = /^(?:head|last)$/.test(t), c = f[o ? "take" + (t == "last" ? "Right" : "") : t], s = o || /^find/.test(t);
        c && (f.prototype[t] = function() {
          var m = this.__wrapped__, _ = o ? [1] : arguments, D = m instanceof pe, b = _[0], H = D || ie(m), E = function(se) {
            var we = c.apply(f, dr([se], _));
            return o && P ? we[0] : we;
          };
          H && a && typeof b == "function" && b.length != 1 && (D = H = !1);
          var P = this.__chain__, q = !!this.__actions__.length, $ = s && !P, ce = D && !q;
          if (!s && H) {
            m = ce ? m : new pe(this);
            var ee = e.apply(m, _);
            return ee.__actions__.push({ func: Li, args: [E], thisArg: i }), new Bt(ee, P);
          }
          return $ && ce ? e.apply(this, _) : (ee = this.thru(E), $ ? o ? ee.value()[0] : ee.value() : ee);
        });
      }), Ft(["pop", "push", "shift", "sort", "splice", "unshift"], function(e) {
        var t = Ja[e], a = /^(?:push|sort|unshift)$/.test(e) ? "tap" : "thru", o = /^(?:pop|shift)$/.test(e);
        f.prototype[e] = function() {
          var c = arguments;
          if (o && !this.__chain__) {
            var s = this.value();
            return t.apply(ie(s) ? s : [], c);
          }
          return this[a](function(m) {
            return t.apply(ie(m) ? m : [], c);
          });
        };
      }), $t(pe.prototype, function(e, t) {
        var a = f[t];
        if (a) {
          var o = a.name + "";
          Le.call(qr, o) || (qr[o] = []), qr[o].push({ name: t, func: a });
        }
      }), qr[pi(i, I).name] = [{
        name: "wrapper",
        func: i
      }], pe.prototype.clone = jf, pe.prototype.reverse = $f, pe.prototype.value = es, f.prototype.at = vS, f.prototype.chain = WS, f.prototype.commit = bS, f.prototype.next = HS, f.prototype.plant = RS, f.prototype.reverse = IS, f.prototype.toJSON = f.prototype.valueOf = f.prototype.value = KS, f.prototype.first = f.prototype.head, ca && (f.prototype[ca] = ES), f;
    }, Yr = bf();
    Br ? ((Br.exports = Yr)._ = Yr, Xi._ = Yr) : ze._ = Yr;
  }).call(ya);
})(Ki, Ki.exports);
var Zu = Ki.exports;
const jg = (n) => {
  const r = So[n];
  if (!r)
    return;
  const i = [
    [r.leftXBoundary, r.lowerYBoundary],
    [r.rightXBoundary, r.upperYBoundary]
  ];
  return [
    [i[0][0], i[0][1]],
    [i[1][0], i[1][1]]
  ];
}, lo = (n) => {
  const r = jg(n);
  if (!r)
    return;
  const i = 5, l = r[1][0] - r[0][0], u = r[1][1] - r[0][1];
  return [
    [r[0][0] + l / i, r[0][1] + u / i],
    [r[1][0] - l / i, r[1][1] - u / i]
  ];
}, ta = [];
function $g(n, r = Xe) {
  let i;
  const l = /* @__PURE__ */ new Set();
  function u(w) {
    if (Fr(n, w) && (n = w, i)) {
      const T = !ta.length;
      for (const A of l)
        A[1](), ta.push(A, n);
      if (T) {
        for (let A = 0; A < ta.length; A += 2)
          ta[A][0](ta[A + 1]);
        ta.length = 0;
      }
    }
  }
  function h(w) {
    u(w(n));
  }
  function S(w, T = Xe) {
    const A = [w, T];
    return l.add(A), l.size === 1 && (i = r(u) || Xe), w(n), () => {
      l.delete(A), l.size === 0 && i && (i(), i = null);
    };
  }
  return { set: u, update: h, subscribe: S };
}
const e1 = $g(null);
function Qu(n, r, i) {
  const l = n.slice();
  return l[11] = r[i], l;
}
function Vu(n) {
  let r, i, l, u, h, S, w, T = (
    /*showBounds*/
    n[0] && ju(n)
  ), A = (
    /*platforms*/
    n[3]
  ), d = [];
  for (let y = 0; y < A.length; y += 1)
    d[y] = $u(Qu(n, A, y));
  let g = (
    /*stage*/
    n[1].getRandallPosition && ec(n)
  ), L = (
    /*offStageZone*/
    n[4] && /*showBounds*/
    n[0] && tc(n)
  );
  return {
    c() {
      T && T.c(), r = qe(), i = X("polyline"), u = qe();
      for (let y = 0; y < d.length; y += 1)
        d[y].c();
      h = qe(), g && g.c(), S = qe(), L && L.c(), w = Pe(), p(i, "points", l = /*stage*/
      n[1].mainStage.join(" "));
    },
    m(y, F) {
      T && T.m(y, F), G(y, r, F), G(y, i, F), G(y, u, F);
      for (let B = 0; B < d.length; B += 1)
        d[B] && d[B].m(y, F);
      G(y, h, F), g && g.m(y, F), G(y, S, F), L && L.m(y, F), G(y, w, F);
    },
    p(y, F) {
      if (/*showBounds*/
      y[0] ? T ? T.p(y, F) : (T = ju(y), T.c(), T.m(r.parentNode, r)) : T && (T.d(1), T = null), F & /*stage*/
      2 && l !== (l = /*stage*/
      y[1].mainStage.join(" ")) && p(i, "points", l), F & /*platforms*/
      8) {
        A = /*platforms*/
        y[3];
        let B;
        for (B = 0; B < A.length; B += 1) {
          const v = Qu(y, A, B);
          d[B] ? d[B].p(v, F) : (d[B] = $u(v), d[B].c(), d[B].m(h.parentNode, h));
        }
        for (; B < d.length; B += 1)
          d[B].d(1);
        d.length = A.length;
      }
      /*stage*/
      y[1].getRandallPosition ? g ? g.p(y, F) : (g = ec(y), g.c(), g.m(S.parentNode, S)) : g && (g.d(1), g = null), /*offStageZone*/
      y[4] && /*showBounds*/
      y[0] ? L ? L.p(y, F) : (L = tc(y), L.c(), L.m(w.parentNode, w)) : L && (L.d(1), L = null);
    },
    d(y) {
      T && T.d(y), y && O(r), y && O(i), y && O(u), oa(d, y), y && O(h), g && g.d(y), y && O(S), L && L.d(y), y && O(w);
    }
  };
}
function ju(n) {
  let r, i, l, u, h;
  return {
    c() {
      r = X("rect"), p(r, "x", i = /*stage*/
      n[1].blastZones[0][0]), p(r, "y", l = /*stage*/
      n[1].blastZones[0][1]), p(r, "width", u = /*stage*/
      n[1].blastZones[1][0] - /*stage*/
      n[1].blastZones[0][0]), p(r, "height", h = /*stage*/
      n[1].blastZones[1][1] - /*stage*/
      n[1].blastZones[0][1]);
    },
    m(S, w) {
      G(S, r, w);
    },
    p(S, w) {
      w & /*stage*/
      2 && i !== (i = /*stage*/
      S[1].blastZones[0][0]) && p(r, "x", i), w & /*stage*/
      2 && l !== (l = /*stage*/
      S[1].blastZones[0][1]) && p(r, "y", l), w & /*stage*/
      2 && u !== (u = /*stage*/
      S[1].blastZones[1][0] - /*stage*/
      S[1].blastZones[0][0]) && p(r, "width", u), w & /*stage*/
      2 && h !== (h = /*stage*/
      S[1].blastZones[1][1] - /*stage*/
      S[1].blastZones[0][1]) && p(r, "height", h);
    },
    d(S) {
      S && O(r);
    }
  };
}
function $u(n) {
  let r, i;
  return {
    c() {
      r = X("polyline"), p(r, "points", i = /*platform*/
      n[11].join(" "));
    },
    m(l, u) {
      G(l, r, u);
    },
    p(l, u) {
      u & /*platforms*/
      8 && i !== (i = /*platform*/
      l[11].join(" ")) && p(r, "points", i);
    },
    d(l) {
      l && O(r);
    }
  };
}
function ec(n) {
  let r, i;
  return {
    c() {
      var l, u, h;
      r = X("polyline"), p(r, "points", i = /*stage*/
      (h = (u = n[1]) == null ? void 0 : u.getRandallPosition(
        /*effFrame*/
        ((l = n[2]) == null ? void 0 : l.frame) ?? 0
      )) == null ? void 0 : h.join(" "));
    },
    m(l, u) {
      G(l, r, u);
    },
    p(l, u) {
      var h, S, w;
      u & /*stage, effFrame*/
      6 && i !== (i = /*stage*/
      (w = (S = l[1]) == null ? void 0 : S.getRandallPosition(
        /*effFrame*/
        ((h = l[2]) == null ? void 0 : h.frame) ?? 0
      )) == null ? void 0 : w.join(" ")) && p(r, "points", i);
    },
    d(l) {
      l && O(r);
    }
  };
}
function tc(n) {
  let r, i, l, u, h;
  return {
    c() {
      r = X("rect"), p(r, "class", "opacity-50"), p(r, "x", i = /*offStageZone*/
      n[4][0][0]), p(r, "y", l = /*offStageZone*/
      n[4][0][1]), p(r, "width", u = /*offStageZone*/
      n[4][1][0] - /*offStageZone*/
      n[4][0][0]), p(r, "height", h = /*offStageZone*/
      n[4][1][1] - /*offStageZone*/
      n[4][0][1]);
    },
    m(S, w) {
      G(S, r, w);
    },
    p(S, w) {
      w & /*offStageZone*/
      16 && i !== (i = /*offStageZone*/
      S[4][0][0]) && p(r, "x", i), w & /*offStageZone*/
      16 && l !== (l = /*offStageZone*/
      S[4][0][1]) && p(r, "y", l), w & /*offStageZone*/
      16 && u !== (u = /*offStageZone*/
      S[4][1][0] - /*offStageZone*/
      S[4][0][0]) && p(r, "width", u), w & /*offStageZone*/
      16 && h !== (h = /*offStageZone*/
      S[4][1][1] - /*offStageZone*/
      S[4][0][1]) && p(r, "height", h);
    },
    d(S) {
      S && O(r);
    }
  };
}
function t1(n) {
  let r = !Zu.isNil(
    /*stage*/
    n[1]
  ), i, l = r && Vu(n);
  return {
    c() {
      l && l.c(), i = Pe();
    },
    m(u, h) {
      l && l.m(u, h), G(u, i, h);
    },
    p(u, [h]) {
      h & /*stage*/
      2 && (r = !Zu.isNil(
        /*stage*/
        u[1]
      )), r ? l ? l.p(u, h) : (l = Vu(u), l.c(), l.m(i.parentNode, i)) : l && (l.d(1), l = null);
    },
    i: Xe,
    o: Xe,
    d(u) {
      l && l.d(u), u && O(i);
    }
  };
}
const rc = 2, r1 = 0.80625, ac = 16.125, ic = 22.125;
function nc(n, r) {
  return n.map((i) => `${i.split(",")[0].trim()}, ${r}`);
}
function a1(n, r, i) {
  let l, u, h, S, w;
  Ug(n, e1, (F) => i(10, w = F));
  let { showBounds: T = !0 } = r, { stageId: A } = r, { frame: d = void 0 } = r, g = ac, L = ic, y = null;
  return n.$$set = (F) => {
    "showBounds" in F && i(0, T = F.showBounds), "stageId" in F && i(5, A = F.stageId), "frame" in F && i(6, d = F.frame);
  }, n.$$.update = () => {
    if (n.$$.dirty & /*stageId*/
    32 && i(1, l = So[A]), n.$$.dirty & /*stageId*/
    32 && i(4, u = lo(A)), n.$$.dirty & /*frame, $gameFrame*/
    1088 && i(2, h = d ?? w), n.$$.dirty & /*stageId, effFrame, lastFodFrame*/
    548 && A === rc && h) {
      const F = h.frame ?? 0;
      (y === null || F < y) && (i(7, g = ac), i(8, L = ic)), i(9, y = F);
      const B = h.stageEvents ?? [];
      for (const v of B)
        if (v && v.height != null && v.platform != null) {
          const I = v.height * r1;
          v.platform === 1 ? i(7, g = I) : v.platform === 0 && i(8, L = I);
        }
    }
    n.$$.dirty & /*stage, stageId, fodLeftY, fodRightY*/
    418 && i(3, S = (() => {
      if (!(l != null && l.platforms))
        return [];
      if (A !== rc)
        return l.platforms;
      const F = l.platforms.map((B) => [...B]);
      return F[0] && (F[0] = nc(l.platforms[0], g)), F[1] && (F[1] = nc(l.platforms[1], L)), F;
    })());
  }, [
    T,
    l,
    h,
    S,
    u,
    A,
    d,
    g,
    L,
    y,
    w
  ];
}
class i1 extends Ra {
  constructor(r) {
    super(), Ea(this, r, a1, t1, Fr, { showBounds: 0, stageId: 5, frame: 6 });
  }
}
const wo = [
  "Captain Falcon",
  // 0, 0x0
  "Donkey Kong",
  // 1, 0x1
  "Fox",
  // 2, 0x2
  "Mr. Game & Watch",
  // 3, 0x3
  "Kirby",
  // 4, 0x4
  "Bowser",
  // 5, 0x5
  "Link",
  // 6, 0x6
  "Luigi",
  // 7, 0x7
  "Mario",
  // 8, 0x8
  "Marth",
  // 9, 0x9
  "Mewtwo",
  // 10, 0xa
  "Ness",
  // 11, 0xb
  "Peach",
  // 12, 0xc
  "Pikachu",
  // 13, 0xd
  "Ice Climbers",
  // 14, 0xe
  "Jigglypuff",
  // 15, 0xf
  "Samus",
  // 16, 0x10
  "Yoshi",
  // 17, 0x11
  "Zelda",
  // 18, 0x12
  "Sheik",
  // 19, 0x13
  "Falco",
  // 20, 0x14
  "Young Link",
  // 21, 0x15
  "Dr. Mario",
  // 22, 0x16
  "Roy",
  // 23, 0x17
  "Pichu",
  // 24, 0x18
  "Ganondorf",
  // 25, 0x19
  "Master Hand",
  // 26, 0x1a
  "Wireframe Male",
  // 27, 0x1b
  "Wireframe Female",
  // 28, 0x1c
  "Giga Bowser",
  // 29, 0x1d
  "Crazy Hand",
  // 30, 0x1e
  "Sandbag",
  // 31, 0x1f
  "Popo"
  // 32, 0x20
], Pi = [
  "Mario",
  // 0, 0x0
  "Fox",
  // 1, 0x1
  "Captain Falcon",
  // 2, 0x2
  "Donkey Kong",
  // 3, 0x3
  "Kirby",
  // 4, 0x4
  "Bowser",
  // 5, 0x5
  "Link",
  // 6, 0x6
  "Sheik",
  // 7, 0x7
  "Ness",
  // 8, 0x8
  "Peach",
  // 9, 0x9
  "Popo",
  // 10, 0xa
  "Nana",
  // 11, 0xb
  "Pikachu",
  // 12, 0xc
  "Samus",
  // 13, 0xd
  "Yoshi",
  // 14, 0xe
  "Jigglypuff",
  // 15, 0xf
  "Mewtwo",
  // 16, 0x10
  "Luigi",
  // 17, 0x11
  "Marth",
  // 18, 0x12
  "Zelda",
  // 19, 0x13
  "Young Link",
  // 20, 0x14
  "Dr. Mario",
  // 21, 0x15
  "Falco",
  // 22, 0x16
  "Pichu",
  // 23, 0x17
  "Mr. Game & Watch",
  // 24, 0x18
  "Ganondorf",
  // 25, 0x19
  "Roy",
  // 26, 0x1a
  "Master Hand",
  // 27, 0x1b
  "Crazy Hand",
  // 28, 0x1c
  "Wireframe Male (Boy)",
  // 29, 0x1d
  "Wireframe Female (Girl)",
  // 30, 0x1e
  "Giga Bowser",
  // 31, 0x1f
  "Sandbag"
  // 32, 0x20
], n1 = [
  "DeadDown",
  // 0, 0x0
  "DeadLeft",
  // 1, 0x1
  "DeadRight",
  // 2, 0x2
  "DeadUp",
  // 3, 0x3
  "DeadUpStar",
  // 4, 0x4
  "DeadUpStarIce",
  // 5, 0x5
  "DeadUpFall",
  // 6, 0x6
  "DeadUpFallHitCamera",
  // 7, 0x7
  "DeadUpFallHitCameraFlat",
  // 8, 0x8
  "DeadUpFallIce",
  // 9, 0x9
  "DeadUpFallHitCameraIce",
  // 10, 0xa
  "Sleep",
  // 11, 0xb
  "Rebirth",
  // 12, 0xc
  "RebirthWait",
  // 13, 0xd
  "Wait",
  // 14, 0xe
  "WalkSlow",
  // 15, 0xf
  "WalkMiddle",
  // 16, 0x10
  "WalkFast",
  // 17, 0x11
  "Turn",
  // 18, 0x12
  "TurnRun",
  // 19, 0x13
  "Dash",
  // 20, 0x14
  "Run",
  // 21, 0x15
  "RunDirect",
  // 22, 0x16
  "RunBrake",
  // 23, 0x17
  "KneeBend",
  // 24, 0x18
  "JumpF",
  // 25, 0x19
  "JumpB",
  // 26, 0x1a
  "JumpAerialF",
  // 27, 0x1b
  "JumpAerialB",
  // 28, 0x1c
  "Fall",
  // 29, 0x1d
  "FallF",
  // 30, 0x1e
  "FallB",
  // 31, 0x1f
  "FallAerial",
  // 32, 0x20
  "FallAerialF",
  // 33, 0x21
  "FallAerialB",
  // 34, 0x22
  "FallSpecial",
  // 35, 0x23
  "FallSpecialF",
  // 36, 0x24
  "FallSpecialB",
  // 37, 0x25
  "DamageFall",
  // 38, 0x26
  "Squat",
  // 39, 0x27
  "SquatWait",
  // 40, 0x28
  "SquatRv",
  // 41, 0x29
  "Landing",
  // 42, 0x2a
  "LandingFallSpecial",
  // 43, 0x2b
  "Attack11",
  // 44, 0x2c
  "Attack12",
  // 45, 0x2d
  "Attack13",
  // 46, 0x2e
  "Attack100Start",
  // 47, 0x2f
  "Attack100Loop",
  // 48, 0x30
  "Attack100End",
  // 49, 0x31
  "AttackDash",
  // 50, 0x32
  "AttackS3Hi",
  // 51, 0x33
  "AttackS3HiS",
  // 52, 0x34
  "AttackS3S",
  // 53, 0x35
  "AttackS3LwS",
  // 54, 0x36
  "AttackS3Lw",
  // 55, 0x37
  "AttackHi3",
  // 56, 0x38
  "AttackLw3",
  // 57, 0x39
  "AttackS4Hi",
  // 58, 0x3a
  "AttackS4HiS",
  // 59, 0x3b
  "AttackS4S",
  // 60, 0x3c
  "AttackS4LwS",
  // 61, 0x3d
  "AttackS4Lw",
  // 62, 0x3e
  "AttackHi4",
  // 63, 0x3f
  "AttackLw4",
  // 64, 0x40
  "AttackAirN",
  // 65, 0x41
  "AttackAirF",
  // 66, 0x42
  "AttackAirB",
  // 67, 0x43
  "AttackAirHi",
  // 68, 0x44
  "AttackAirLw",
  // 69, 0x45
  "LandingAirN",
  // 70, 0x46
  "LandingAirF",
  // 71, 0x47
  "LandingAirB",
  // 72, 0x48
  "LandingAirHi",
  // 73, 0x49
  "LandingAirLw",
  // 74, 0x4a
  "DamageHi1",
  // 75, 0x4b
  "DamageHi2",
  // 76, 0x4c
  "DamageHi3",
  // 77, 0x4d
  "DamageN1",
  // 78, 0x4e
  "DamageN2",
  // 79, 0x4f
  "DamageN3",
  // 80, 0x50
  "DamageLw1",
  // 81, 0x51
  "DamageLw2",
  // 82, 0x52
  "DamageLw3",
  // 83, 0x53
  "DamageAir1",
  // 84, 0x54
  "DamageAir2",
  // 85, 0x55
  "DamageAir3",
  // 86, 0x56
  "DamageFlyHi",
  // 87, 0x57
  "DamageFlyN",
  // 88, 0x58
  "DamageFlyLw",
  // 89, 0x59
  "DamageFlyTop",
  // 90, 0x5a
  "DamageFlyRoll",
  // 91, 0x5b
  "LightGet",
  // 92, 0x5c
  "HeavyGet",
  // 93, 0x5d
  "LightThrowF",
  // 94, 0x5e
  "LightThrowB",
  // 95, 0x5f
  "LightThrowHi",
  // 96, 0x60
  "LightThrowLw",
  // 97, 0x61
  "LightThrowDash",
  // 98, 0x62
  "LightThrowDrop",
  // 99, 0x63
  "LightThrowAirF",
  // 100, 0x64
  "LightThrowAirB",
  // 101, 0x65
  "LightThrowAirHi",
  // 102, 0x66
  "LightThrowAirLw",
  // 103, 0x67
  "HeavyThrowF",
  // 104, 0x68
  "HeavyThrowB",
  // 105, 0x69
  "HeavyThrowHi",
  // 106, 0x6a
  "HeavyThrowLw",
  // 107, 0x6b
  "LightThrowF4",
  // 108, 0x6c
  "LightThrowB4",
  // 109, 0x6d
  "LightThrowHi4",
  // 110, 0x6e
  "LightThrowLw4",
  // 111, 0x6f
  "LightThrowAirF4",
  // 112, 0x70
  "LightThrowAirB4",
  // 113, 0x71
  "LightThrowAirHi4",
  // 114, 0x72
  "LightThrowAirLw4",
  // 115, 0x73
  "HeavyThrowF4",
  // 116, 0x74
  "HeavyThrowB4",
  // 117, 0x75
  "HeavyThrowHi4",
  // 118, 0x76
  "HeavyThrowLw4",
  // 119, 0x77
  "SwordSwing1",
  // 120, 0x78
  "SwordSwing3",
  // 121, 0x79
  "SwordSwing4",
  // 122, 0x7a
  "SwordSwingDash",
  // 123, 0x7b
  "BatSwing1",
  // 124, 0x7c
  "BatSwing3",
  // 125, 0x7d
  "BatSwing4",
  // 126, 0x7e
  "BatSwingDash",
  // 127, 0x7f
  "ParasolSwing1",
  // 128, 0x80
  "ParasolSwing3",
  // 129, 0x81
  "ParasolSwing4",
  // 130, 0x82
  "ParasolSwingDash",
  // 131, 0x83
  "HarisenSwing1",
  // 132, 0x84
  "HarisenSwing3",
  // 133, 0x85
  "HarisenSwing4",
  // 134, 0x86
  "HarisenSwingDash",
  // 135, 0x87
  "StarRodSwing1",
  // 136, 0x88
  "StarRodSwing3",
  // 137, 0x89
  "StarRodSwing4",
  // 138, 0x8a
  "StarRodSwingDash",
  // 139, 0x8b
  "LipStickSwing1",
  // 140, 0x8c
  "LipStickSwing3",
  // 141, 0x8d
  "LipStickSwing4",
  // 142, 0x8e
  "LipStickSwingDash",
  // 143, 0x8f
  "ItemParasolOpen",
  // 144, 0x90
  "ItemParasolFall",
  // 145, 0x91
  "ItemParasolFallSpecial",
  // 146, 0x92
  "ItemParasolDamageFall",
  // 147, 0x93
  "LGunShoot",
  // 148, 0x94
  "LGunShootAir",
  // 149, 0x95
  "LGunShootEmpty",
  // 150, 0x96
  "LGunShootAirEmpty",
  // 151, 0x97
  "FireFlowerShoot",
  // 152, 0x98
  "FireFlowerShootAir",
  // 153, 0x99
  "ItemScrew",
  // 154, 0x9a
  "ItemScrewAir",
  // 155, 0x9b
  "DamageScrew",
  // 156, 0x9c
  "DamageScrewAir",
  // 157, 0x9d
  "ItemScopeStart",
  // 158, 0x9e
  "ItemScopeRapid",
  // 159, 0x9f
  "ItemScopeFire",
  // 160, 0xa0
  "ItemScopeEnd",
  // 161, 0xa1
  "ItemScopeAirStart",
  // 162, 0xa2
  "ItemScopeAirRapid",
  // 163, 0xa3
  "ItemScopeAirFire",
  // 164, 0xa4
  "ItemScopeAirEnd",
  // 165, 0xa5
  "ItemScopeStartEmpty",
  // 166, 0xa6
  "ItemScopeRapidEmpty",
  // 167, 0xa7
  "ItemScopeFireEmpty",
  // 168, 0xa8
  "ItemScopeEndEmpty",
  // 169, 0xa9
  "ItemScopeAirStartEmpty",
  // 170, 0xaa
  "ItemScopeAirRapidEmpty",
  // 171, 0xab
  "ItemScopeAirFireEmpty",
  // 172, 0xac
  "ItemScopeAirEndEmpty",
  // 173, 0xad
  "LiftWait",
  // 174, 0xae
  "LiftWalk1",
  // 175, 0xaf
  "LiftWalk2",
  // 176, 0xb0
  "LiftTurn",
  // 177, 0xb1
  "GuardOn",
  // 178, 0xb2
  "Guard",
  // 179, 0xb3
  "GuardOff",
  // 180, 0xb4
  "GuardSetOff",
  // 181, 0xb5
  "GuardReflect",
  // 182, 0xb6
  "DownBoundU",
  // 183, 0xb7
  "DownWaitU",
  // 184, 0xb8
  "DownDamageU",
  // 185, 0xb9
  "DownStandU",
  // 186, 0xba
  "DownAttackU",
  // 187, 0xbb
  "DownFowardU",
  // 188, 0xbc
  "DownBackU",
  // 189, 0xbd
  "DownSpotU",
  // 190, 0xbe
  "DownBoundD",
  // 191, 0xbf
  "DownWaitD",
  // 192, 0xc0
  "DownDamageD",
  // 193, 0xc1
  "DownStandD",
  // 194, 0xc2
  "DownAttackD",
  // 195, 0xc3
  "DownFowardD",
  // 196, 0xc4
  "DownBackD",
  // 197, 0xc5
  "DownSpotD",
  // 198, 0xc6
  "Passive",
  // 199, 0xc7
  "PassiveStandF",
  // 200, 0xc8
  "PassiveStandB",
  // 201, 0xc9
  "PassiveWall",
  // 202, 0xca
  "PassiveWallJump",
  // 203, 0xcb
  "PassiveCeil",
  // 204, 0xcc
  "ShieldBreakFly",
  // 205, 0xcd
  "ShieldBreakFall",
  // 206, 0xce
  "ShieldBreakDownU",
  // 207, 0xcf
  "ShieldBreakDownD",
  // 208, 0xd0
  "ShieldBreakStandU",
  // 209, 0xd1
  "ShieldBreakStandD",
  // 210, 0xd2
  "FuraFura",
  // 211, 0xd3
  "Catch",
  // 212, 0xd4
  "CatchPull",
  // 213, 0xd5
  "CatchDash",
  // 214, 0xd6
  "CatchDashPull",
  // 215, 0xd7
  "CatchWait",
  // 216, 0xd8
  "CatchAttack",
  // 217, 0xd9
  "CatchCut",
  // 218, 0xda
  "ThrowF",
  // 219, 0xdb
  "ThrowB",
  // 220, 0xdc
  "ThrowHi",
  // 221, 0xdd
  "ThrowLw",
  // 222, 0xde
  "CapturePulledHi",
  // 223, 0xdf
  "CaptureWaitHi",
  // 224, 0xe0
  "CaptureDamageHi",
  // 225, 0xe1
  "CapturePulledLw",
  // 226, 0xe2
  "CaptureWaitLw",
  // 227, 0xe3
  "CaptureDamageLw",
  // 228, 0xe4
  "CaptureCut",
  // 229, 0xe5
  "CaptureJump",
  // 230, 0xe6
  "CaptureNeck",
  // 231, 0xe7
  "CaptureFoot",
  // 232, 0xe8
  "EscapeF",
  // 233, 0xe9
  "EscapeB",
  // 234, 0xea
  "Escape",
  // 235, 0xeb
  "EscapeAir",
  // 236, 0xec
  "ReboundStop",
  // 237, 0xed
  "Rebound",
  // 238, 0xee
  "ThrownF",
  // 239, 0xef
  "ThrownB",
  // 240, 0xf0
  "ThrownHi",
  // 241, 0xf1
  "ThrownLw",
  // 242, 0xf2
  "ThrownLwWomen",
  // 243, 0xf3
  "Pass",
  // 244, 0xf4
  "Ottotto",
  // 245, 0xf5
  "OttottoWait",
  // 246, 0xf6
  "FlyReflectWall",
  // 247, 0xf7
  "FlyReflectCeil",
  // 248, 0xf8
  "StopWall",
  // 249, 0xf9
  "StopCeil",
  // 250, 0xfa
  "MissFoot",
  // 251, 0xfb
  "CliffCatch",
  // 252, 0xfc
  "CliffWait",
  // 253, 0xfd
  "CliffClimbSlow",
  // 254, 0xfe
  "CliffClimbQuick",
  // 255, 0xff
  "CliffAttackSlow",
  // 256, 0x100
  "CliffAttackQuick",
  // 257, 0x101
  "CliffEscapeSlow",
  // 258, 0x102
  "CliffEscapeQuick",
  // 259, 0x103
  "CliffJumpSlow1",
  // 260, 0x104
  "CliffJumpSlow2",
  // 261, 0x105
  "CliffJumpQuick1",
  // 262, 0x106
  "CliffJumpQuick2",
  // 263, 0x107
  "AppealR",
  // 264, 0x108
  "AppealL",
  // 265, 0x109
  "ShoulderedWait",
  // 266, 0x10a
  "ShoulderedWalkSlow",
  // 267, 0x10b
  "ShoulderedWalkMiddle",
  // 268, 0x10c
  "ShoulderedWalkFast",
  // 269, 0x10d
  "ShoulderedTurn",
  // 270, 0x10e
  "ThrownFF",
  // 271, 0x10f
  "ThrownFB",
  // 272, 0x110
  "ThrownFHi",
  // 273, 0x111
  "ThrownFLw",
  // 274, 0x112
  "CaptureCaptain",
  // 275, 0x113
  "CaptureYoshi",
  // 276, 0x114
  "YoshiEgg",
  // 277, 0x115
  "CaptureKoopa",
  // 278, 0x116
  "CaptureDamageKoopa",
  // 279, 0x117
  "CaptureWaitKoopa",
  // 280, 0x118
  "ThrownKoopaF",
  // 281, 0x119
  "ThrownKoopaB",
  // 282, 0x11a
  "CaptureKoopaAir",
  // 283, 0x11b
  "CaptureDamageKoopaAir",
  // 284, 0x11c
  "CaptureWaitKoopaAir",
  // 285, 0x11d
  "ThrownKoopaAirF",
  // 286, 0x11e
  "ThrownKoopaAirB",
  // 287, 0x11f
  "CaptureKirby",
  // 288, 0x120
  "CaptureWaitKirby",
  // 289, 0x121
  "ThrownKirbyStar",
  // 290, 0x122
  "ThrownCopyStar",
  // 291, 0x123
  "ThrownKirby",
  // 292, 0x124
  "BarrelWait",
  // 293, 0x125
  "Bury",
  // 294, 0x126
  "BuryWait",
  // 295, 0x127
  "BuryJump",
  // 296, 0x128
  "DamageSong",
  // 297, 0x129
  "DamageSongWait",
  // 298, 0x12a
  "DamageSongRv",
  // 299, 0x12b
  "DamageBind",
  // 300, 0x12c
  "CaptureMewtwo",
  // 301, 0x12d
  "CaptureMewtwoAir",
  // 302, 0x12e
  "ThrownMewtwo",
  // 303, 0x12f
  "ThrownMewtwoAir",
  // 304, 0x130
  "WarpStarJump",
  // 305, 0x131
  "WarpStarFall",
  // 306, 0x132
  "HammerWait",
  // 307, 0x133
  "HammerWalk",
  // 308, 0x134
  "HammerTurn",
  // 309, 0x135
  "HammerKneeBend",
  // 310, 0x136
  "HammerFall",
  // 311, 0x137
  "HammerJump",
  // 312, 0x138
  "HammerLanding",
  // 313, 0x139
  "KinokoGiantStart",
  // 314, 0x13a
  "KinokoGiantStartAir",
  // 315, 0x13b
  "KinokoGiantEnd",
  // 316, 0x13c
  "KinokoGiantEndAir",
  // 317, 0x13d
  "KinokoSmallStart",
  // 318, 0x13e
  "KinokoSmallStartAir",
  // 319, 0x13f
  "KinokoSmallEnd",
  // 320, 0x140
  "KinokoSmallEndAir",
  // 321, 0x141
  "Entry",
  // 322, 0x142
  "EntryStart",
  // 323, 0x143
  "EntryEnd",
  // 324, 0x144
  "DamageIce",
  // 325, 0x145
  "DamageIceJump",
  // 326, 0x146
  "CaptureMasterhand",
  // 327, 0x147
  "CapturedamageMasterhand",
  // 328, 0x148
  "CapturewaitMasterhand",
  // 329, 0x149
  "ThrownMasterhand",
  // 330, 0x14a
  "CaptureKirbyYoshi",
  // 331, 0x14b
  "KirbyYoshiEgg",
  // 332, 0x14c
  "CaptureLeadead",
  // 333, 0x14d
  "CaptureLikelike",
  // 334, 0x14e
  "DownReflect",
  // 335, 0x14f
  "CaptureCrazyhand",
  // 336, 0x150
  "CapturedamageCrazyhand",
  // 337, 0x151
  "CapturewaitCrazyhand",
  // 338, 0x152
  "ThrownCrazyhand",
  // 339, 0x153
  "BarrelCannonWait"
  // 340, 0x154
], o1 = [
  // Basic Items
  "Capsule",
  // 0x00
  "Box",
  // 0x01
  "Barrel (Taru)",
  // 0x02
  "Egg",
  // 0x03
  "Party Ball (Kusudama)",
  // 0x04
  "Barrel Cannon (TaruCann)",
  // 0x05
  "Bob-omb (BombHei)",
  // 0x06
  "Mr. Saturn (Dosei)",
  // 0x07
  "Heart Container",
  // 0x08
  "Maxim Tomato",
  // 0x09
  "Starman (Super Star)",
  // 0x0A
  "Home-Run Bat",
  // 0x0B
  "Beam Sword",
  // 0x0C
  "Parasol",
  // 0x0D
  "Green Shell (G Shell)",
  // 0x0E
  "Red Shell (R Shell)",
  // 0x0F
  "Ray Gun (L Gun)",
  // 0x10
  "Freezie (Freeze)",
  // 0x11
  "Food",
  // 0x12
  "Proximity Mine (MSBomb)",
  // 0x13
  "Flipper",
  // 0x14
  "Super Scope (S Scope)",
  // 0x15
  "Star Rod",
  // 0x16
  "Lip's Stick",
  // 0x17
  "Fan (Harisen)",
  // 0x18
  "Fire Flower (F Flower)",
  // 0x19
  "Super Mushroom (Kinoko)",
  // 0x1A
  "",
  // 0x1B
  "",
  // 0x1C
  "Warp Star (WStar)",
  // 0x1D
  "Screw Attack (ScBall)",
  // 0x1E
  "Bunny Hood (RabbitC)",
  // 0x1F
  "Metal Box (MetalB)",
  // 0x20
  "Cloaking Device (SpyCloak)",
  // 0x21
  "Poké Ball (M Ball)",
  // 0x22
  // Item Related
  "Ray Gun recoil effect",
  // 0x23
  "Star Rod Star",
  // 0x24
  "Lips Stick Dust",
  // 0x25
  "Super Scope Beam",
  // 0x26
  "Ray Gun Beam",
  // 0x27
  "Hammer Head",
  // 0x28
  "Flower",
  // 0x29
  "Yoshi's egg (Event)",
  // 0x2A
  // Monsters Part 1
  "Goomba (DKuriboh)",
  // 0x2B
  "Redead (Leadead)",
  // 0x2C
  "Octarok (Octarock)",
  // 0x2D
  "Ottosea",
  // 0x2E
  "Stone(Octarok Projectile)",
  // 0x2F
  // Character Related
  "Mario's fire",
  // 0x30
  "",
  // 0x31
  "Kirby's Cutter beam",
  // 0x32
  "Kirby's Hammer",
  // 0x33
  "",
  // 0x34
  "",
  // 0x35
  "Fox's Laser",
  // 0x36
  "Falco's Laser",
  // 0x37
  "Fox's shadow",
  // 0x38
  "Falco's shadow",
  // 0x39
  "Link's bomb",
  // 0x3A
  "Young Link's bomb",
  // 0x3B
  "Link's boomerang",
  // 0x3C
  "Young Link's boomerang",
  // 0x3D
  "Link's Hookshot",
  // 0x3E
  "Young Link's Hookshot",
  // 0x3F
  "Arrow",
  // 0x40
  "Fire Arrow",
  // 0x41
  "PK Fire",
  // 0x42
  "PK Flash",
  // 0x43
  "PK Flash",
  // 0x44
  "PK Thunder (Primary)",
  // 0x45
  "PK Thunder",
  // 0x46
  "PK Thunder",
  // 0x47
  "PK Thunder",
  // 0x48
  "PK Thunder",
  // 0x49
  "Fox's Blaster",
  // 0x4A
  "Falco's Blaster",
  // 0x4B
  "Link's Arrow",
  // 0x4C
  "Young Link's arrow",
  // 0x4D
  "PK Flash (explosion)",
  // 0x4E
  "Needle(thrown)",
  // 0x4F
  "Needle",
  // 0x50
  "Pikachu's Thunder",
  // 0x51
  "Pichu's Thunder",
  // 0x52
  "Mario's cape",
  // 0x53
  "Dr.Mario's cape",
  // 0x54
  "Smoke (Sheik)",
  // 0x55
  "Yoshi's egg(thrown)",
  // 0x56
  "Yoshi's Tongue??",
  // 0x57
  "Yoshi's Star",
  // 0x58
  "Pikachu's thunder (B)",
  // 0x59
  "Pikachu's thunder (B)",
  // 0x5A
  "Pichu's thunder (B)",
  // 0x5B
  "Pichu's thunder (B)",
  // 0x5C
  "Samus's bomb",
  // 0x5D
  "Samus's chargeshot",
  // 0x5E
  "Missile",
  // 0x5F
  "Grapple beam",
  // 0x60
  "Sheik's chain",
  // 0x61
  "",
  // 0x62
  "Turnip",
  // 0x63
  "Bowser's flame",
  // 0x64
  "Ness's bat",
  // 0x65
  "Yoyo",
  // 0x66
  "Peach's parasol",
  // 0x67
  "Toad",
  // 0x68
  "Luigi's fire",
  // 0x69
  "Ice(Iceclimbers)",
  // 0x6A
  "Blizzard",
  // 0x6B
  "Zelda's fire",
  // 0x6C
  "Zelda's fire (explosion)",
  // 0x6D
  "",
  // 0x6E
  "Toad's spore",
  // 0x6F
  "Mewtwo's Shadowball",
  // 0x70
  "Iceclimbers' UpB",
  // 0x71
  "Pesticide",
  // 0x72
  "Manhole",
  // 0x73
  "Fire(G&W)",
  // 0x74
  "Parashute",
  // 0x75
  "Turtle",
  // 0x76
  "Sperky",
  // 0x77
  "Judge",
  // 0x78
  "",
  // 0x79
  "Sausage",
  // 0x7A
  "Milk (Young Link)",
  // 0x7B
  "Firefighter(G&W)",
  // 0x7C
  "Masterhand's Laser",
  // 0x7D
  "Masterhand's Bullet",
  // 0x7E
  "Crazyhand's Laser",
  // 0x7F
  "Crazyhand's Bullet",
  // 0x80
  "Crazyhand's Bomb",
  // 0x81
  "Kirby copy Mario's Fire (B)",
  // 0x82
  "Kirby copy Dr. Mario's Capsule (B)",
  // 0x83
  "Kirby copy Luigi's Fire (B)",
  // 0x84
  "Kirby copy IceClimber's IceCube (B)",
  // 0x85
  "Kirby copy Peach's Toad (B)",
  // 0x86
  "Kirby copy Toad's Spore (B)",
  // 0x87
  "Kirby copy Fox's Laser (B)",
  // 0x88
  "Kirby copy Falco's Laser (B)",
  // 0x89
  "Kirby copy Fox's Blaster (B)",
  // 0x8A
  "Kirby copy Falco's Blaster (B)",
  // 0x8B
  "Kirby copy Link's Arrow (B)",
  // 0x8C
  "Kirby copy Young Link's Arrow (B)",
  // 0x8D
  "Kirby copy Link's Arrow (B)",
  // 0x8E
  "Kirby copy Young Link's Arrow (B)",
  // 0x8F
  "Kirby copy Mewtwo's Shadowball (B)",
  // 0x90
  "Kirby copy PK Flash (B)",
  // 0x91
  "Kirby copy PK Flash Explosion (B)",
  // 0x92
  "Kirby copy Pikachu's Thunder (B)",
  // 0x93
  "Kirby copy Pikachu's Thunder (B)",
  // 0x94
  "Kirby copy Pichu's Thunder (B)",
  // 0x95
  "Kirby copy Pichu's Thunder (B)",
  // 0x96
  "Kirby copy Samus' Chargeshot (B)",
  // 0x97
  "Kirby copy Sheik's Needle (thrown) (B)",
  // 0x98
  "Kirby copy Sheik's Needle (ground) (B)",
  // 0x99
  "Kirby copy Bowser's Flame (B)",
  // 0x9A
  "Kirby copy Mr. Game & Watch's Sausage (B)",
  // 0x9B
  "(unique)",
  // 0x9C
  "Yoshi's Tongue?? (B)",
  // 0x9D
  "(unique)",
  // 0x9E
  "Coin",
  // 0x9F
  // Pokemon
  "Random Pokemon",
  // 0xA0
  "Goldeen (Tosakinto)",
  // 0xA1
  "Chicorita",
  // 0xA2
  "Snorlax",
  // 0xA3
  "Blastoise",
  // 0xA4
  "Weezing (Matadogas)",
  // 0xA5
  "Charizard (Lizardon)",
  // 0xA6
  "Moltres",
  // 0xA7
  "Zapdos",
  // 0xA8
  "Articuno",
  // 0xA9
  "Wobbuffet",
  // 0xAA
  "Scizor",
  // 0xAB
  "Unown",
  // 0xAC
  "Entei",
  // 0xAD
  "Raikou",
  // 0xAE
  "Suicune",
  // 0xAF
  "Bellossom (Kireihana)",
  // 0xB0
  "Electrode (Marumine)",
  // 0xB1
  "Lugia",
  // 0xB2
  "Ho-oh",
  // 0xB3
  "Ditto (Metamon)",
  // 0xB4
  "Clefairy",
  // 0xB5
  "Togepi",
  // 0xB6
  "Mew",
  // 0xB7
  "Celebi",
  // 0xB8
  "Staryu (Hitodeman)",
  // 0xB9
  "Chansey",
  // 0xBA
  "Porygon2",
  // 0xBB
  "Cyndaquil (Hinoarashi)",
  // 0xBC
  "Marill",
  // 0xBD
  "Venusaur (Fushigibana)",
  // 0xBE
  // Pokemon Related
  "Chicorita's Leaf",
  // 0xBF
  "Blastoise's Water",
  // 0xC0
  "Weezing's Gas",
  // 0xC1
  "Weezing's Gas",
  // 0xC2
  "Charizard's Breath",
  // 0xC3
  "Charizard's Breath",
  // 0xC4
  "Charizard's Breath",
  // 0xC5
  "Charizard's Breath",
  // 0xC6
  "Mini-Unowns",
  // 0xC7
  "Lugia's Aeroblast",
  // 0xC8
  "Lugia's Aeroblast",
  // 0xC9
  "Lugia's Aeroblast",
  // 0xCA
  "Ho-Oh's Flame",
  // 0xCB
  "Staryu's Star",
  // 0xCC
  "Healing Egg",
  // 0xCD
  "Cyndaquil's Fire",
  // 0xCE
  "",
  // 0xCF
  // Monsters Part 2
  "Old Goomba (Old-Kuri)",
  // 0xD0
  "Target (Mato)",
  // 0xD1
  "Shyguy (Heiho)",
  // 0xD2
  "Koopa(Green) (Nokonoko)",
  // 0xD3
  "Koopa(Red) (PataPata)",
  // 0xD4
  "Likelile",
  // 0xD5
  "Old Redead (old-lead) [invalid]",
  // 0xD6
  "Old Octorok(old-octa) [invalid]",
  // 0xD7
  "Old Ottosea (old-otto)",
  // 0xD8
  "White Bear (whitebea)",
  // 0xD9
  "Klap",
  // 0xDA
  "Green Shell (zgshell)",
  // 0xDB
  "Red Shell (green act) (zrshell)",
  // 0xDC
  // Stage Specific
  "Tingle (on balloon)",
  // 0xDD
  "[Invalid]",
  // 0xDE
  "[Invalid]",
  // 0xDF
  "[Invalid]",
  // 0xE0
  "Apple",
  // 0xE1
  "Healing Apple",
  // 0xE2
  "[Invalid]",
  // 0xE3
  "[Invalid]",
  // 0xE4
  "[Invalid]",
  // 0xE5
  "Tool (Flatzone)",
  // 0xE6
  "[Invalid]",
  // 0xE7
  "[Invalid]",
  // 0xE8
  "Birdo",
  // 0xE9
  "Arwing Laser",
  // 0xEA
  "Great Fox's Laser",
  // 0xEB
  "Birdo's Egg"
  // 0xEC
];
function oc(n, r, i) {
  const l = n.slice();
  return l[16] = r[i], l;
}
function lc(n, r, i) {
  const l = n.slice();
  return l[16] = r[i], l;
}
function l1(n) {
  let r;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*x*/
        n[3]
      ), p(
        r,
        "cy",
        /*y*/
        n[2]
      ), p(r, "r", 5 * 0.85), p(r, "fill", "#aa0000");
    },
    m(i, l) {
      G(i, r, l);
    },
    p(i, l) {
      l & /*x*/
      8 && p(
        r,
        "cx",
        /*x*/
        i[3]
      ), l & /*y*/
      4 && p(
        r,
        "cy",
        /*y*/
        i[2]
      );
    },
    d(i) {
      i && O(r);
    }
  };
}
function u1(n) {
  let r, i, l, u, h, S, w, T;
  return {
    c() {
      r = X("circle"), u = qe(), h = X("circle"), p(r, "cx", i = /*chargeAt*/
      n[5][0]), p(r, "cy", l = /*chargeAt*/
      n[5][1]), p(
        r,
        "r",
        /*shadowR*/
        n[4]
      ), p(r, "fill", "#3b2a63"), p(r, "opacity", "0.85"), p(h, "cx", S = /*chargeAt*/
      n[5][0]), p(h, "cy", w = /*chargeAt*/
      n[5][1]), p(h, "r", T = /*shadowR*/
      n[4] * 0.5), p(h, "fill", "#a78bfa"), p(h, "opacity", "0.7");
    },
    m(A, d) {
      G(A, r, d), G(A, u, d), G(A, h, d);
    },
    p(A, d) {
      d & /*chargeAt*/
      32 && i !== (i = /*chargeAt*/
      A[5][0]) && p(r, "cx", i), d & /*chargeAt*/
      32 && l !== (l = /*chargeAt*/
      A[5][1]) && p(r, "cy", l), d & /*shadowR*/
      16 && p(
        r,
        "r",
        /*shadowR*/
        A[4]
      ), d & /*chargeAt*/
      32 && S !== (S = /*chargeAt*/
      A[5][0]) && p(h, "cx", S), d & /*chargeAt*/
      32 && w !== (w = /*chargeAt*/
      A[5][1]) && p(h, "cy", w), d & /*shadowR*/
      16 && T !== (T = /*shadowR*/
      A[4] * 0.5) && p(h, "r", T);
    },
    d(A) {
      A && O(r), A && O(u), A && O(h);
    }
  };
}
function c1(n) {
  let r, i, l, u;
  return {
    c() {
      r = X("circle"), p(r, "cx", i = /*chargeAt*/
      n[5][0]), p(r, "cy", l = /*chargeAt*/
      n[5][1]), p(r, "r", u = /*samusChargeHitbox*/
      (n[11][
        /*item*/
        n[0].chargePower ?? 0
      ] ?? 300) / 256), p(r, "fill", "darkgray");
    },
    m(h, S) {
      G(h, r, S);
    },
    p(h, S) {
      S & /*chargeAt*/
      32 && i !== (i = /*chargeAt*/
      h[5][0]) && p(r, "cx", i), S & /*chargeAt*/
      32 && l !== (l = /*chargeAt*/
      h[5][1]) && p(r, "cy", l), S & /*item*/
      1 && u !== (u = /*samusChargeHitbox*/
      (h[11][
        /*item*/
        h[0].chargePower ?? 0
      ] ?? 300) / 256) && p(r, "r", u);
    },
    d(h) {
      h && O(r);
    }
  };
}
function h1(n) {
  let r, i;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*x*/
        n[3]
      ), p(
        r,
        "cy",
        /*y*/
        n[2]
      ), p(r, "r", i = /*item*/
      (n[0].state === 3 ? 1536 : 500) / 256), p(r, "fill", "darkgray");
    },
    m(l, u) {
      G(l, r, u);
    },
    p(l, u) {
      u & /*x*/
      8 && p(
        r,
        "cx",
        /*x*/
        l[3]
      ), u & /*y*/
      4 && p(
        r,
        "cy",
        /*y*/
        l[2]
      ), u & /*item*/
      1 && i !== (i = /*item*/
      (l[0].state === 3 ? 1536 : 500) / 256) && p(r, "r", i);
    },
    d(l) {
      l && O(r);
    }
  };
}
function f1(n) {
  let r, i;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*x*/
        n[3]
      ), p(
        r,
        "cy",
        /*y*/
        n[2]
      ), p(r, "r", i = /*item*/
      ((n[0].missileType ?? 0) === 0 ? 500 : 600) / 256), p(r, "fill", "darkgray");
    },
    m(l, u) {
      G(l, r, u);
    },
    p(l, u) {
      u & /*x*/
      8 && p(
        r,
        "cx",
        /*x*/
        l[3]
      ), u & /*y*/
      4 && p(
        r,
        "cy",
        /*y*/
        l[2]
      ), u & /*item*/
      1 && i !== (i = /*item*/
      ((l[0].missileType ?? 0) === 0 ? 500 : 600) / 256) && p(r, "r", i);
    },
    d(l) {
      l && O(r);
    }
  };
}
function s1(n) {
  let r;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*x*/
        n[3]
      ), p(
        r,
        "cy",
        /*y*/
        n[2]
      ), p(r, "r", 600 / 256), p(r, "fill", "darkgray");
    },
    m(i, l) {
      G(i, r, l);
    },
    p(i, l) {
      l & /*x*/
      8 && p(
        r,
        "cx",
        /*x*/
        i[3]
      ), l & /*y*/
      4 && p(
        r,
        "cy",
        /*y*/
        i[2]
      );
    },
    d(i) {
      i && O(r);
    }
  };
}
function p1(n) {
  let r;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*x*/
        n[3]
      ), p(
        r,
        "cy",
        /*y*/
        n[2]
      ), p(r, "r", 500 / 256), p(r, "fill", "darkgray");
    },
    m(i, l) {
      G(i, r, l);
    },
    p(i, l) {
      l & /*x*/
      8 && p(
        r,
        "cx",
        /*x*/
        i[3]
      ), l & /*y*/
      4 && p(
        r,
        "cy",
        /*y*/
        i[2]
      );
    },
    d(i) {
      i && O(r);
    }
  };
}
function S1(n) {
  let r, i, l;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*heldX*/
        n[7]
      ), p(
        r,
        "cy",
        /*heldY*/
        n[6]
      ), p(r, "r", i = /*item*/
      n[0].state === 2 ? 2500 / 256 : 1e3 / 256), p(r, "fill", "darkgray"), p(r, "opacity", l = /*item*/
      n[0].state === 1 ? 1 : 0.5);
    },
    m(u, h) {
      G(u, r, h);
    },
    p(u, h) {
      h & /*heldX*/
      128 && p(
        r,
        "cx",
        /*heldX*/
        u[7]
      ), h & /*heldY*/
      64 && p(
        r,
        "cy",
        /*heldY*/
        u[6]
      ), h & /*item*/
      1 && i !== (i = /*item*/
      u[0].state === 2 ? 2500 / 256 : 1e3 / 256) && p(r, "r", i), h & /*item*/
      1 && l !== (l = /*item*/
      u[0].state === 1 ? 1 : 0.5) && p(r, "opacity", l);
    },
    d(u) {
      u && O(r);
    }
  };
}
function w1(n) {
  let r, i;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*heldX*/
        n[7]
      ), p(
        r,
        "cy",
        /*heldY*/
        n[6]
      ), p(r, "r", 600 / 256), p(r, "fill", "darkgray"), p(r, "opacity", i = /*item*/
      n[0].state === 0 ? 0.5 : 1);
    },
    m(l, u) {
      G(l, r, u);
    },
    p(l, u) {
      u & /*heldX*/
      128 && p(
        r,
        "cx",
        /*heldX*/
        l[7]
      ), u & /*heldY*/
      64 && p(
        r,
        "cy",
        /*heldY*/
        l[6]
      ), u & /*item*/
      1 && i !== (i = /*item*/
      l[0].state === 0 ? 0.5 : 1) && p(r, "opacity", i);
    },
    d(l) {
      l && O(r);
    }
  };
}
function d1(n) {
  let r, i, l, u, h, S, w, T = (
    /*falcoLaserPts*/
    n[9]
  ), A = [];
  for (let d = 0; d < T.length; d += 1)
    A[d] = uc(oc(n, T, d));
  return {
    c() {
      var d, g, L, y;
      r = X("line"), S = qe();
      for (let F = 0; F < A.length; F += 1)
        A[F].c();
      w = Pe(), p(r, "x1", i = /*falcoLaserPts*/
      (d = n[9][0]) == null ? void 0 : d[0]), p(r, "y1", l = /*falcoLaserPts*/
      (g = n[9][0]) == null ? void 0 : g[1]), p(r, "x2", u = /*falcoLaserPts*/
      (L = n[9][3]) == null ? void 0 : L[0]), p(r, "y2", h = /*falcoLaserPts*/
      (y = n[9][3]) == null ? void 0 : y[1]), p(r, "stroke", "red");
    },
    m(d, g) {
      G(d, r, g), G(d, S, g);
      for (let L = 0; L < A.length; L += 1)
        A[L] && A[L].m(d, g);
      G(d, w, g);
    },
    p(d, g) {
      var L, y, F, B;
      if (g & /*falcoLaserPts*/
      512 && i !== (i = /*falcoLaserPts*/
      (L = d[9][0]) == null ? void 0 : L[0]) && p(r, "x1", i), g & /*falcoLaserPts*/
      512 && l !== (l = /*falcoLaserPts*/
      (y = d[9][0]) == null ? void 0 : y[1]) && p(r, "y1", l), g & /*falcoLaserPts*/
      512 && u !== (u = /*falcoLaserPts*/
      (F = d[9][3]) == null ? void 0 : F[0]) && p(r, "x2", u), g & /*falcoLaserPts*/
      512 && h !== (h = /*falcoLaserPts*/
      (B = d[9][3]) == null ? void 0 : B[1]) && p(r, "y2", h), g & /*falcoLaserPts, laserSize*/
      768) {
        T = /*falcoLaserPts*/
        d[9];
        let v;
        for (v = 0; v < T.length; v += 1) {
          const I = oc(d, T, v);
          A[v] ? A[v].p(I, g) : (A[v] = uc(I), A[v].c(), A[v].m(w.parentNode, w));
        }
        for (; v < A.length; v += 1)
          A[v].d(1);
        A.length = T.length;
      }
    },
    d(d) {
      d && O(r), d && O(S), oa(A, d), d && O(w);
    }
  };
}
function g1(n) {
  let r, i, l, u, h, S, w, T = (
    /*foxLaserPts*/
    n[10]
  ), A = [];
  for (let d = 0; d < T.length; d += 1)
    A[d] = cc(lc(n, T, d));
  return {
    c() {
      var d, g, L, y;
      r = X("line"), S = qe();
      for (let F = 0; F < A.length; F += 1)
        A[F].c();
      w = Pe(), p(r, "x1", i = /*foxLaserPts*/
      (d = n[10][0]) == null ? void 0 : d[0]), p(r, "y1", l = /*foxLaserPts*/
      (g = n[10][0]) == null ? void 0 : g[1]), p(r, "x2", u = /*foxLaserPts*/
      (L = n[10][2]) == null ? void 0 : L[0]), p(r, "y2", h = /*foxLaserPts*/
      (y = n[10][2]) == null ? void 0 : y[1]), p(r, "stroke", "red");
    },
    m(d, g) {
      G(d, r, g), G(d, S, g);
      for (let L = 0; L < A.length; L += 1)
        A[L] && A[L].m(d, g);
      G(d, w, g);
    },
    p(d, g) {
      var L, y, F, B;
      if (g & /*foxLaserPts*/
      1024 && i !== (i = /*foxLaserPts*/
      (L = d[10][0]) == null ? void 0 : L[0]) && p(r, "x1", i), g & /*foxLaserPts*/
      1024 && l !== (l = /*foxLaserPts*/
      (y = d[10][0]) == null ? void 0 : y[1]) && p(r, "y1", l), g & /*foxLaserPts*/
      1024 && u !== (u = /*foxLaserPts*/
      (F = d[10][2]) == null ? void 0 : F[0]) && p(r, "x2", u), g & /*foxLaserPts*/
      1024 && h !== (h = /*foxLaserPts*/
      (B = d[10][2]) == null ? void 0 : B[1]) && p(r, "y2", h), g & /*foxLaserPts, laserSize*/
      1280) {
        T = /*foxLaserPts*/
        d[10];
        let v;
        for (v = 0; v < T.length; v += 1) {
          const I = lc(d, T, v);
          A[v] ? A[v].p(I, g) : (A[v] = cc(I), A[v].c(), A[v].m(w.parentNode, w));
        }
        for (; v < A.length; v += 1)
          A[v].d(1);
        A.length = T.length;
      }
    },
    d(d) {
      d && O(r), d && O(S), oa(A, d), d && O(w);
    }
  };
}
function A1(n) {
  let r;
  return {
    c() {
      r = X("circle"), p(
        r,
        "cx",
        /*x*/
        n[3]
      ), p(
        r,
        "cy",
        /*y*/
        n[2]
      ), p(r, "r", 500 / 256), p(r, "fill", "darkgray");
    },
    m(i, l) {
      G(i, r, l);
    },
    p(i, l) {
      l & /*x*/
      8 && p(
        r,
        "cx",
        /*x*/
        i[3]
      ), l & /*y*/
      4 && p(
        r,
        "cy",
        /*y*/
        i[2]
      );
    },
    d(i) {
      i && O(r);
    }
  };
}
function uc(n) {
  let r, i, l;
  return {
    c() {
      r = X("circle"), p(r, "cx", i = /*p*/
      n[16][0]), p(r, "cy", l = /*p*/
      n[16][1]), p(
        r,
        "r",
        /*laserSize*/
        n[8]
      ), p(r, "fill", "red");
    },
    m(u, h) {
      G(u, r, h);
    },
    p(u, h) {
      h & /*falcoLaserPts*/
      512 && i !== (i = /*p*/
      u[16][0]) && p(r, "cx", i), h & /*falcoLaserPts*/
      512 && l !== (l = /*p*/
      u[16][1]) && p(r, "cy", l), h & /*laserSize*/
      256 && p(
        r,
        "r",
        /*laserSize*/
        u[8]
      );
    },
    d(u) {
      u && O(r);
    }
  };
}
function cc(n) {
  let r, i, l;
  return {
    c() {
      r = X("circle"), p(r, "cx", i = /*p*/
      n[16][0]), p(r, "cy", l = /*p*/
      n[16][1]), p(
        r,
        "r",
        /*laserSize*/
        n[8]
      ), p(r, "fill", "red");
    },
    m(u, h) {
      G(u, r, h);
    },
    p(u, h) {
      h & /*foxLaserPts*/
      1024 && i !== (i = /*p*/
      u[16][0]) && p(r, "cx", i), h & /*foxLaserPts*/
      1024 && l !== (l = /*p*/
      u[16][1]) && p(r, "cy", l), h & /*laserSize*/
      256 && p(
        r,
        "r",
        /*laserSize*/
        u[8]
      );
    },
    d(u) {
      u && O(r);
    }
  };
}
function m1(n) {
  let r;
  function i(h, S) {
    if (
      /*name*/
      h[1] === "Needle(thrown)"
    )
      return A1;
    if (
      /*name*/
      h[1] === "Fox's Laser"
    )
      return g1;
    if (
      /*name*/
      h[1] === "Falco's Laser"
    )
      return d1;
    if (
      /*name*/
      h[1] === "Turnip"
    )
      return w1;
    if (
      /*name*/
      h[1] === "Yoshi's egg(thrown)"
    )
      return S1;
    if (
      /*name*/
      h[1] === "Luigi's fire"
    )
      return p1;
    if (
      /*name*/
      h[1] === "Mario's fire"
    )
      return s1;
    if (
      /*name*/
      h[1] === "Missile"
    )
      return f1;
    if (
      /*name*/
      h[1] === "Samus's bomb"
    )
      return h1;
    if (
      /*name*/
      h[1] === "Samus's chargeshot"
    )
      return c1;
    if (
      /*name*/
      h[1] === "Mewtwo's Shadowball" || /*name*/
      h[1] === "Kirby copy Mewtwo's Shadowball (B)"
    )
      return u1;
    if (
      /*name*/
      h[1] === "Shyguy (Heiho)"
    )
      return l1;
  }
  let l = i(n), u = l && l(n);
  return {
    c() {
      u && u.c(), r = Pe();
    },
    m(h, S) {
      u && u.m(h, S), G(h, r, S);
    },
    p(h, [S]) {
      l === (l = i(h)) && u ? u.p(h, S) : (u && u.d(1), u = l && l(h), u && (u.c(), u.m(r.parentNode, r)));
    },
    i: Xe,
    o: Xe,
    d(h) {
      u && u.d(h), h && O(r);
    }
  };
}
function hc(n, r, i) {
  const l = n.positionX ?? 0, u = n.positionY ?? 0, h = Math.atan2(n.velocityY ?? 0, n.velocityX ?? 0), S = Math.cos(h), w = Math.sin(h), T = i ? n.facingDirection ?? 1 : 1;
  return r.map((A) => [l + A / 256 * T * S, u + A / 256 * T * w]);
}
function L1(n, r, i) {
  let l, u, h, S, w, T, A, d, g, L, { item: y } = r, { ownerX: F = null } = r, { ownerY: B = null } = r, { ownerFacing: v = 1 } = r;
  const I = [300, 400, 500, 600, 700, 800, 900, 1200], fe = {
    "Samus's chargeshot": [5, 9],
    "Mewtwo's Shadowball": [7, 10]
  };
  return n.$$set = (N) => {
    "item" in N && i(0, y = N.item), "ownerX" in N && i(12, F = N.ownerX), "ownerY" in N && i(13, B = N.ownerY), "ownerFacing" in N && i(14, v = N.ownerFacing);
  }, n.$$.update = () => {
    n.$$.dirty & /*item*/
    1 && i(1, l = o1[y.typeId ?? -1]), n.$$.dirty & /*item*/
    1 && i(3, u = y.positionX ?? 0), n.$$.dirty & /*item*/
    1 && i(2, h = y.positionY ?? 0), n.$$.dirty & /*name, item*/
    3 && i(10, S = l === "Fox's Laser" ? hc(y, [-200, -933, -1666], !0) : []), n.$$.dirty & /*name, item*/
    3 && i(9, w = l === "Falco's Laser" ? hc(y, [-200, -933, -1666, -2400], !1) : []), n.$$.dirty & /*item, ownerX, x*/
    4105 && i(7, A = y.state === 0 && F !== null ? F : u), n.$$.dirty & /*item, ownerY, y*/
    8197 && i(6, d = y.state === 0 && B !== null ? B + 8 : h), n.$$.dirty & /*item, ownerX, ownerY, ownerFacing, x, y, name*/
    28687 && i(5, g = ((N) => {
      const M = fe[N];
      return M && y.state === 0 && F !== null && B !== null ? [F + M[0] * v, B + M[1]] : [u, h];
    })(l)), n.$$.dirty & /*item*/
    1 && i(4, L = (900 + Math.min(7, y.chargePower ?? 0) * 220) / 256);
  }, i(8, T = 300 / 256), [
    y,
    l,
    h,
    u,
    L,
    g,
    d,
    A,
    T,
    w,
    S,
    I,
    F,
    B,
    v
  ];
}
class T1 extends Ra {
  constructor(r) {
    super(), Ea(this, r, L1, m1, Fr, {
      item: 0,
      ownerX: 12,
      ownerY: 13,
      ownerFacing: 14
    });
  }
}
var mt = Uint8Array, aa = Uint16Array, _1 = Int32Array, jc = new mt([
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
  /* unused */
  0,
  0,
  /* impossible */
  0
]), $c = new mt([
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
  /* unused */
  0,
  0
]), y1 = new mt([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), eh = function(n, r) {
  for (var i = new aa(31), l = 0; l < 31; ++l)
    i[l] = r += 1 << n[l - 1];
  for (var u = new _1(i[30]), l = 1; l < 30; ++l)
    for (var h = i[l]; h < i[l + 1]; ++h)
      u[h] = h - i[l] << 5 | l;
  return { b: i, r: u };
}, th = eh(jc, 2), rh = th.b, k1 = th.r;
rh[28] = 258, k1[258] = 28;
var D1 = eh($c, 0), F1 = D1.b, uo = new aa(32768);
for (var Ce = 0; Ce < 32768; ++Ce) {
  var kr = (Ce & 43690) >> 1 | (Ce & 21845) << 1;
  kr = (kr & 52428) >> 2 | (kr & 13107) << 2, kr = (kr & 61680) >> 4 | (kr & 3855) << 4, uo[Ce] = ((kr & 65280) >> 8 | (kr & 255) << 8) >> 1;
}
var Fa = function(n, r, i) {
  for (var l = n.length, u = 0, h = new aa(r); u < l; ++u)
    n[u] && ++h[n[u] - 1];
  var S = new aa(r);
  for (u = 1; u < r; ++u)
    S[u] = S[u - 1] + h[u - 1] << 1;
  var w;
  if (i) {
    w = new aa(1 << r);
    var T = 15 - r;
    for (u = 0; u < l; ++u)
      if (n[u])
        for (var A = u << 4 | n[u], d = r - n[u], g = S[n[u] - 1]++ << d, L = g | (1 << d) - 1; g <= L; ++g)
          w[uo[g] >> T] = A;
  } else
    for (w = new aa(l), u = 0; u < l; ++u)
      n[u] && (w[u] = uo[S[n[u] - 1]++] >> 15 - n[u]);
  return w;
}, Ia = new mt(288);
for (var Ce = 0; Ce < 144; ++Ce)
  Ia[Ce] = 8;
for (var Ce = 144; Ce < 256; ++Ce)
  Ia[Ce] = 9;
for (var Ce = 256; Ce < 280; ++Ce)
  Ia[Ce] = 7;
for (var Ce = 280; Ce < 288; ++Ce)
  Ia[Ce] = 8;
var ah = new mt(32);
for (var Ce = 0; Ce < 32; ++Ce)
  ah[Ce] = 5;
var C1 = /* @__PURE__ */ Fa(Ia, 9, 1), B1 = /* @__PURE__ */ Fa(ah, 5, 1), to = function(n) {
  for (var r = n[0], i = 1; i < n.length; ++i)
    n[i] > r && (r = n[i]);
  return r;
}, xt = function(n, r, i) {
  var l = r / 8 | 0;
  return (n[l] | n[l + 1] << 8) >> (r & 7) & i;
}, ro = function(n, r) {
  var i = r / 8 | 0;
  return (n[i] | n[i + 1] << 8 | n[i + 2] << 16) >> (r & 7);
}, v1 = function(n) {
  return (n + 7) / 8 | 0;
}, go = function(n, r, i) {
  return (r == null || r < 0) && (r = 0), (i == null || i > n.length) && (i = n.length), new mt(n.subarray(r, i));
}, W1 = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
], At = function(n, r, i) {
  var l = new Error(r || W1[n]);
  if (l.code = n, Error.captureStackTrace && Error.captureStackTrace(l, At), !i)
    throw l;
  return l;
}, b1 = function(n, r, i, l) {
  var u = n.length, h = l ? l.length : 0;
  if (!u || r.f && !r.l)
    return i || new mt(0);
  var S = !i, w = S || r.i != 2, T = r.i;
  S && (i = new mt(u * 3));
  var A = function(Zt) {
    var yt = i.length;
    if (Zt > yt) {
      var ar = new mt(Math.max(yt * 2, Zt));
      ar.set(i), i = ar;
    }
  }, d = r.f || 0, g = r.p || 0, L = r.b || 0, y = r.l, F = r.d, B = r.m, v = r.n, I = u * 8;
  do {
    if (!y) {
      d = xt(n, g, 1);
      var fe = xt(n, g + 1, 3);
      if (g += 3, fe)
        if (fe == 1)
          y = C1, F = B1, B = 9, v = 5;
        else if (fe == 2) {
          var te = xt(n, g, 31) + 257, V = xt(n, g + 10, 15) + 4, x = te + xt(n, g + 5, 31) + 1;
          g += 14;
          for (var le = new mt(x), R = new mt(19), K = 0; K < V; ++K)
            R[y1[K]] = xt(n, g + K * 3, 7);
          g += V * 3;
          for (var Y = to(R), _e = (1 << Y) - 1, Be = Fa(R, Y, 1), K = 0; K < x; ) {
            var Ye = Be[xt(n, g, _e)];
            g += Ye & 15;
            var N = Ye >> 4;
            if (N < 16)
              le[K++] = N;
            else {
              var Se = 0, Ze = 0;
              for (N == 16 ? (Ze = 3 + xt(n, g, 3), g += 2, Se = le[K - 1]) : N == 17 ? (Ze = 3 + xt(n, g, 7), g += 3) : N == 18 && (Ze = 11 + xt(n, g, 127), g += 7); Ze--; )
                le[K++] = Se;
            }
          }
          var ct = le.subarray(0, te), Lt = le.subarray(te);
          B = to(ct), v = to(Lt), y = Fa(ct, B, 1), F = Fa(Lt, v, 1);
        } else
          At(1);
      else {
        var N = v1(g) + 4, M = n[N - 4] | n[N - 3] << 8, ne = N + M;
        if (ne > u) {
          T && At(0);
          break;
        }
        w && A(L + M), i.set(n.subarray(N, ne), L), r.b = L += M, r.p = g = ne * 8, r.f = d;
        continue;
      }
      if (g > I) {
        T && At(0);
        break;
      }
    }
    w && A(L + 131072);
    for (var Sr = (1 << B) - 1, Qe = (1 << v) - 1, zt = g; ; zt = g) {
      var Se = y[ro(n, g) & Sr], Tt = Se >> 4;
      if (g += Se & 15, g > I) {
        T && At(0);
        break;
      }
      if (Se || At(2), Tt < 256)
        i[L++] = Tt;
      else if (Tt == 256) {
        zt = g, y = null;
        break;
      } else {
        var Rt = Tt - 254;
        if (Tt > 264) {
          var K = Tt - 257, $e = jc[K];
          Rt = xt(n, g, (1 << $e) - 1) + rh[K], g += $e;
        }
        var _t = F[ro(n, g) & Qe], Jt = _t >> 4;
        _t || At(3), g += _t & 15;
        var Lt = F1[Jt];
        if (Jt > 3) {
          var $e = $c[Jt];
          Lt += ro(n, g) & (1 << $e) - 1, g += $e;
        }
        if (g > I) {
          T && At(0);
          break;
        }
        w && A(L + 131072);
        var It = L + Rt;
        if (L < Lt) {
          var qt = h - Lt, Xt = Math.min(Lt, It);
          for (qt + L < 0 && At(3); L < Xt; ++L)
            i[L] = l[qt + L];
        }
        for (; L < It; ++L)
          i[L] = i[L - Lt];
      }
    }
    r.l = y, r.p = zt, r.b = L, r.f = d, y && (d = 1, r.m = B, r.d = F, r.n = v);
  } while (!d);
  return L != i.length && S ? go(i, 0, L) : i.subarray(0, L);
}, H1 = /* @__PURE__ */ new mt(0), rr = function(n, r) {
  return n[r] | n[r + 1] << 8;
}, Et = function(n, r) {
  return (n[r] | n[r + 1] << 8 | n[r + 2] << 16 | n[r + 3] << 24) >>> 0;
}, ao = function(n, r) {
  return Et(n, r) + Et(n, r + 4) * 4294967296;
};
function E1(n, r) {
  return b1(n, { i: 2 }, r && r.out, r && r.dictionary);
}
var co = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), R1 = 0;
try {
  co.decode(H1, { stream: !0 }), R1 = 1;
} catch {
}
var I1 = function(n) {
  for (var r = "", i = 0; ; ) {
    var l = n[i++], u = (l > 127) + (l > 223) + (l > 239);
    if (i + u > n.length)
      return { s: r, r: go(n, i - 1) };
    u ? u == 3 ? (l = ((l & 15) << 18 | (n[i++] & 63) << 12 | (n[i++] & 63) << 6 | n[i++] & 63) - 65536, r += String.fromCharCode(55296 | l >> 10, 56320 | l & 1023)) : u & 1 ? r += String.fromCharCode((l & 31) << 6 | n[i++] & 63) : r += String.fromCharCode((l & 15) << 12 | (n[i++] & 63) << 6 | n[i++] & 63) : r += String.fromCharCode(l);
  }
};
function ih(n, r) {
  if (r) {
    for (var i = "", l = 0; l < n.length; l += 16384)
      i += String.fromCharCode.apply(null, n.subarray(l, l + 16384));
    return i;
  } else {
    if (co)
      return co.decode(n);
    var u = I1(n), h = u.s, i = u.r;
    return i.length && At(8), h;
  }
}
var K1 = function(n, r) {
  return r + 30 + rr(n, r + 26) + rr(n, r + 28);
}, M1 = function(n, r, i) {
  var l = rr(n, r + 28), u = rr(n, r + 30), h = ih(n.subarray(r + 46, r + 46 + l), !(rr(n, r + 8) & 2048)), S = r + 46 + l, w = P1(n, S, u, i, Et(n, r + 20), Et(n, r + 24), Et(n, r + 42)), T = w[0], A = w[1], d = w[2];
  return [rr(n, r + 10), T, A, h, S + u + rr(n, r + 32), d];
}, P1 = function(n, r, i, l, u, h, S) {
  var w = u == 4294967295, T = h == 4294967295, A = S == 4294967295, d = r + i, g = w + T + A;
  if (l && g) {
    for (; r + 4 < d; r += 4 + rr(n, r + 2))
      if (rr(n, r) == 1)
        return [
          w ? ao(n, r + 4 + 8 * T) : u,
          T ? ao(n, r + 4) : h,
          A ? ao(n, r + 4 + 8 * (T + w)) : S,
          1
        ];
    l < 2 && At(13);
  }
  return [u, h, S, 0];
};
function O1(n, r) {
  for (var i = {}, l = n.length - 22; Et(n, l) != 101010256; --l)
    (!l || n.length - l > 65558) && At(13);
  var u = rr(n, l + 8);
  if (!u)
    return {};
  var h = Et(n, l + 16), S = Et(n, l - 20) == 117853008;
  if (S) {
    var w = Et(n, l - 12);
    S = Et(n, w) == 101075792, S && (u = Et(n, w + 32), h = Et(n, w + 48));
  }
  for (var T = r && r.filter, A = 0; A < u; ++A) {
    var d = M1(n, h, S), g = d[0], L = d[1], y = d[2], F = d[3], B = d[4], v = d[5], I = K1(n, v);
    h = B, (!T || T({
      name: F,
      size: L,
      originalSize: y,
      compression: g
    })) && (g ? g == 8 ? i[F] = E1(n.subarray(I, I + L), { out: new mt(y) }) : At(14, "unknown compression type " + g) : i[F] = go(n, I, I + L));
  }
  return i;
}
let nh = "";
const G1 = (n) => nh = n.replace(/\/$/, ""), ho = (n) => nh + n, fo = /* @__PURE__ */ new Map(), bi = /* @__PURE__ */ new Map(), U1 = [
  "/animations/captainFalcon.zip",
  "/animations/donkeyKong.zip",
  "/animations/fox.zip",
  "/animations/mrGameAndWatch.zip",
  "/animations/kirby.zip",
  "/animations/bowser.zip",
  "/animations/link.zip",
  "/animations/luigi.zip",
  "/animations/mario.zip",
  "/animations/marth.zip",
  "/animations/mewtwo.zip",
  "/animations/ness.zip",
  "/animations/peach.zip",
  "/animations/pikachu.zip",
  "/animations/iceClimbers.zip",
  "/animations/jigglypuff.zip",
  "/animations/samus.zip",
  "/animations/yoshi.zip",
  "/animations/zelda.zip",
  "/animations/sheik.zip",
  "/animations/falco.zip",
  "/animations/youngLink.zip",
  "/animations/doctorMario.zip",
  "/animations/roy.zip",
  "/animations/pichu.zip",
  "/animations/ganondorf.zip"
];
function oh(n) {
  for (const r of n)
    r >= 0 && !fo.has(r) && lh(r).catch(() => {
    });
}
async function lh(n) {
  const r = fo.get(n);
  if (r)
    return r;
  const i = bi.get(n);
  if (i)
    return i;
  const l = U1[n];
  if (!l)
    return {};
  const u = ho(l), h = N1(u).then((S) => (fo.set(n, S), bi.delete(n), S)).catch((S) => {
    throw bi.delete(n), S;
  });
  return bi.set(n, h), h;
}
async function N1(n) {
  const r = await fetch(n, { headers: { "ngrok-skip-browser-warning": "true" } }), i = new Uint8Array(await r.arrayBuffer()), l = O1(i);
  return Object.fromEntries(
    Object.entries(l).map(([u, h]) => [
      u.replace(".json", ""),
      JSON.parse(ih(h))
    ])
  );
}
const x1 = {
  scale: 0.69,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 0.69 * 31.25,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, Y1 = {
  scale: 0.97,
  shieldOffset: [0.2, 10.447],
  shieldSize: 0.97 * 15,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, z1 = {
  scale: 1.1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.1 * 10.75,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, J1 = {
  scale: 1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1 * 17.75,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // jump squat
    [357, "ThrowFWait"],
    // fall
    [358, "ThrowFWait"],
    // jump
    [359, "ThrowFWait"],
    // landing
    [360, ""],
    // unused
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
    [376, "SpecialAirNCansel"],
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
}, q1 = {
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    [364, "SpecialLw2"],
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
}, X1 = {
  scale: 0.96,
  shieldOffset: [2.724, 9.003],
  // model units
  shieldSize: 0.96 * 14.375,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, Z1 = {
  scale: 1.08,
  shieldOffset: [0.2, 10.447],
  // TODO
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, fc = {
  scale: 1.15,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.15 * 10.75,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // popo throwing nana
    [348, "SpecialHiThrow"],
    // popo animation while nana flies up
    [349, ""],
    [350, "SpecialHiStart"],
    // failed
    [351, "SpecialHiThrow"],
    // failed 2
    [352, "SpecialAirHiStart"],
    // pop throwing nana in the air
    [353, "SpecialAirHiThrow"],
    // popo air animation while nana flies up
    [354, "SpecialAirHiThrow2"],
    // popo flying up pulled by nana
    [355, "SpecialAirHiStart"],
    // failed air
    [356, "SpecialAirHiThrow"],
    // failed air 2
    [357, "SpecialLw"],
    [358, "SpecialAirLw"],
    [359, "NanaSpecialS2"],
    [360, "NanaSpecialAirS2"],
    [361, "NanaSpecialHiStart"],
    // nana getting ready to be thrown
    [362, "NanaSpecialAirHiThrow"],
    [363, ""],
    [364, ""],
    [365, "NanaSpecialHiThrow"]
    // nana being thrown by popo
  ])
}, Q1 = {
  scale: 0.94,
  shieldOffset: [0, 4.828],
  shieldSize: 0.94 * 13.125,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, V1 = {
  scale: 0.92,
  shieldOffset: [0, 4.828],
  shieldSize: 0.92 * 14.7,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // Ground Startup (Drink?)
    [354, "SpecialNLoop"],
    [355, "SpecialNEnd"],
    [356, "Eat"],
    // Capture (Eat?)
    [357, ""],
    // ???
    [358, ""],
    // Captured (used as swallowed character state? or is that ThrownKirby?)
    [359, "EatWait"],
    [360, "EatWalkSlow"],
    [361, "EatWalkMiddle"],
    [362, "EatWalkFast"],
    [363, "EatTurn"],
    [364, "EatLanding"],
    [365, "EatJump1"],
    [366, "EatLanding"],
    [367, "SpecialNDrink"],
    // Digest (Drink?)
    [368, ""],
    // ???
    [369, "SpecialNSpit"],
    // Spit
    [370, ""],
    // ???
    [371, "SpecialN"],
    // Air Startup (Drink?)
    [372, "SpecialNLoop"],
    [373, "SpecialNEnd"],
    [374, "Eat"],
    // Air Capture (Eat?)
    [375, ""],
    // ???
    [376, ""],
    // Air Captured (see 358)
    [377, "EatWait"],
    [378, "SpecialNDrink"],
    // Air Digest (Drink?)
    [379, ""],
    // ???
    [380, "SpecialNSpit"],
    // Air Spit
    [381, ""],
    // ???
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
    [398, "SpecialAirLw2"]
    // 399 - 537 are hat neutralBs
  ])
}, j1 = {
  scale: 1.22,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.22 * 11.625,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, $1 = {
  scale: 1.25,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.25 * 10.75,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // Unused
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
}, e0 = {
  scale: 1.1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.1 * 10.75,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, t0 = {
  scale: 1.15,
  shieldOffset: [0.893, 7.257],
  shieldSize: 1.15 * 11.75,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, r0 = {
  scale: 1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1 * 16.25,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, a0 = {
  scale: 1.02,
  shieldOffset: [0, 4.828],
  // TODO
  shieldSize: 1.02 * 10.75,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // 1
    [356, "SpecialS"],
    // 2
    [357, "SpecialS"],
    // 3
    [358, "SpecialS"],
    // 4
    [359, "SpecialS"],
    // 5
    [360, "SpecialS"],
    // 6
    [361, "SpecialS"],
    // 7
    [362, "SpecialS"],
    // 8
    [363, "SpecialS"],
    // 9
    [364, "SpecialAirS"],
    // 1
    [365, "SpecialAirS"],
    // 2
    [366, "SpecialAirS"],
    // 3
    [367, "SpecialAirS"],
    // 4
    [368, "SpecialAirS"],
    // 5
    [369, "SpecialAirS"],
    // 6
    [370, "SpecialAirS"],
    // 7
    [371, "SpecialAirS"],
    // 8
    [372, "SpecialAirS"],
    // 9
    [373, "SpecialHi"],
    [374, "SpecialAirHi"],
    [375, "SpecialLw"],
    [376, "SpecialLwCatch"],
    [377, "SpecialLwShoot"],
    [378, "SpecialAirLw"],
    [379, "SpecialAirLwCatch"],
    [380, "SpecialAirLwShoot"]
  ])
}, i0 = {
  scale: 1,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1 * 13.75,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, n0 = {
  scale: 1.15,
  shieldOffset: [5 / 4.5, 34 / 4.5],
  // guess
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // Golf
    [350, "AttackS4"],
    // Frying
    [351, "AttackS4"],
    // Tennis
    [352, "SpecialN"],
    [353, "SpecialAirN"],
    [354, "SpecialSStart"],
    [355, "SpecialSEnd"],
    [356, "Unsupported"],
    [357, "SpecialAirSStart"],
    [358, "SpecialAirSEnd"],
    [359, "SpecialAirS"],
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
}, o0 = {
  scale: 0.5,
  shieldOffset: [2.724, 9.003],
  // TODO
  shieldSize: 0.5 * 24.3,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, l0 = {
  scale: 0.9,
  shieldOffset: [2.724, 9.003],
  // TODO
  shieldSize: 0.9 * 12,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, u0 = {
  scale: 1.08,
  shieldOffset: [0.893, 7.257],
  // TODO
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, c0 = {
  scale: 0.88,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 0.88 * 16.25,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, h0 = {
  scale: 1.4,
  shieldOffset: [0.541, 6.969],
  shieldSize: 1.4 * 11.625,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // Invisible
    [357, "SpecialHi"],
    [358, "SpecialAirHiStart"],
    [359, "Unsupported"],
    // Invisible
    [360, "SpecialAirHi"],
    [361, "SpecialLw"],
    [362, "SpecialLw2"],
    [363, "SpecialAirLw"],
    [364, "SpecialAirLw2"]
  ])
}, f0 = {
  scale: 1.05,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 1.05 * 6,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, s0 = {
  scale: 0.96,
  shieldOffset: [2.724, 9.003],
  // model units // TODO
  shieldSize: 0.96 * 11.625,
  // world units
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
}, p0 = {
  scale: 1.26,
  shieldOffset: [0.541, 6.969],
  shieldSize: 1.26 * 11.875,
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
    ["DamageSong", ""],
    ["DamageSongRv", ""],
    ["DamageSongWait", ""],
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
    // invisible
    [351, "SpecialHi"],
    [352, "SpecialAirHiStart"],
    [353, "Unsupported"],
    // invisible
    [354, "SpecialAirHi"],
    [355, "SpecialLw"],
    [356, "SpecialLw2"],
    [357, "SpecialAirLw"],
    [358, "SpecialAirLw2"]
  ])
}, S0 = [
  e0,
  X1,
  Y1,
  J1,
  V1,
  x1,
  j1,
  h0,
  i0,
  n0,
  fc,
  // Popo
  fc,
  // Nana
  l0,
  c0,
  f0,
  Q1,
  r0,
  $1,
  t0,
  p0,
  s0,
  z1,
  q1,
  o0,
  a0,
  Z1,
  u0
], na = 10;
function sc(n) {
  return [[n.followers, na], [n.players, 0]].flatMap(
    ([r, i]) => Object.entries(r ?? {}).flatMap(([l, u]) => u != null && u.post ? [{ key: Number(l) + i, playerIndex: Number(l), post: u.post, pre: u.pre ?? void 0 }] : [])
  );
}
function uh(n, r, i) {
  return {
    playerIndex: n.playerIndex ?? 0,
    internalCharacterId: n.internalCharacterId ?? 0,
    actionStateId: n.actionStateId ?? 0,
    actionStateFrameCounter: n.actionStateCounter ?? 0,
    xPosition: n.positionX ?? 0,
    yPosition: n.positionY ?? 0,
    facingDirection: n.facingDirection ?? 1,
    shieldSize: n.shieldSize ?? 0,
    lCancelStatus: n.lCancelStatus ?? 0,
    hurtboxCollisionState: n.hurtboxCollisionState ?? 0,
    joystickX: (r == null ? void 0 : r.joystickX) ?? void 0,
    joystickY: (r == null ? void 0 : r.joystickY) ?? void 0,
    trigger: (r == null ? void 0 : r.trigger) ?? void 0,
    frameNumber: i
  };
}
const w0 = Pi.indexOf("Zelda"), d0 = Pi.indexOf("Sheik"), g0 = wo.indexOf("Zelda"), A0 = wo.indexOf("Sheik");
function so(n, r) {
  return n === w0 ? g0 : n === d0 ? A0 : r;
}
function m0(n, r, i = {}) {
  const l = S0[n.internalCharacterId];
  if (!l)
    return null;
  const u = _0(n, i) ?? n, h = n1[n.actionStateId], S = (h !== void 0 ? l.animationMap.get(h) : void 0) ?? l.specialsMap.get(n.actionStateId) ?? h ?? "", w = r[S], T = Math.floor(Math.max(0, n.actionStateFrameCounter)) % ((w == null ? void 0 : w.length) ?? 1), A = w == null ? void 0 : w[T], d = A !== void 0 && A.startsWith("frame") ? w == null ? void 0 : w[Number(A.slice(5))] : A, g = S === "DamageFlyRoll" ? y0(n, i) : k0(n) ? F0(u) : 0, L = C0(S) ? n.facingDirection : u.facingDirection, y = B0(n.playerIndex, i);
  return {
    playerState: n,
    path: d,
    innerColor: y,
    shield: T0(n, u, l, S, y),
    shine: D0(n) ? { x: n.xPosition, y: n.yPosition + l.shieldOffset[1] * l.scale } : null,
    outerColor: u.lCancelStatus === 2 ? "red" : n.hurtboxCollisionState !== 0 ? "blue" : "black",
    transforms: [
      `translate(${n.xPosition} ${n.yPosition})`,
      `rotate(${g} 0 8)`,
      `scale(${l.scale} ${l.scale})`,
      `scale(${L} 1)`,
      "scale(.1 -.1) translate(-500 -500)"
    ],
    animationName: S,
    characterData: l,
    invulnerable: n.hurtboxCollisionState !== 0
  };
}
const L0 = ["GuardOn", "Guard", "GuardReflect", "GuardDamage"];
function T0(n, r, i, l, u) {
  if (!L0.includes(l))
    return null;
  const h = l === "GuardDamage" ? r.trigger ?? n.trigger ?? 0 : n.trigger ?? 0, w = 1 - 0.5 * ((h === 0 ? 1 : h) - 0.3) / 0.7, T = n.shieldSize * w / 60 * 0.85 + 0.15;
  return {
    cx: n.xPosition + i.shieldOffset[0] * n.facingDirection,
    cy: n.yPosition + i.shieldOffset[1],
    r: i.shieldSize * T,
    color: u
  };
}
function _0(n, r) {
  if (!r.getStateOnFrame)
    return;
  let i = n;
  for (; ; ) {
    const l = r.getStateOnFrame(n.playerIndex, i.frameNumber - 1);
    if (!l || l.actionStateId !== i.actionStateId || l.actionStateFrameCounter > i.actionStateFrameCounter)
      return i;
    i = l;
  }
}
function y0(n, r) {
  var h;
  const i = (h = r.getStateOnFrame) == null ? void 0 : h.call(r, n.playerIndex, n.frameNumber - 1);
  if (!i)
    return 0;
  const l = n.xPosition - i.xPosition, u = n.yPosition - i.yPosition;
  return Math.atan2(u, l) * 180 / Math.PI - 90;
}
const ch = (n) => ["Fox", "Falco"].includes(Pi[n.internalCharacterId]);
function k0(n) {
  return ch(n) && [355, 356].includes(n.actionStateId);
}
function D0(n) {
  return ch(n) && n.actionStateId >= 360 && n.actionStateId <= 369 && ![363, 368].includes(n.actionStateId);
}
function F0(n) {
  const r = n.joystickX ?? 0, i = n.joystickY ?? 0;
  return (r === 0 && i === 0 ? Math.PI / 2 : Math.atan2(i, r)) * 180 / Math.PI - (n.facingDirection === -1 ? 180 : 0);
}
function C0(n) {
  return n.includes("Jump") || ["SpecialHi", "SpecialAirHi"].includes(n);
}
function B0(n, r) {
  var l;
  return r.isTeams && r.teamId !== void 0 ? ((l = [
    ["#991b1b", "#dc2626"],
    // red 800 / 600
    ["#166534", "#16a34a"],
    // green 800 / 600
    ["#1e40af", "#2563eb"]
    // blue 800 / 600
  ][r.teamId]) == null ? void 0 : l[r.teamShade ?? 0]) ?? "#000000" : ["#b91c1c", "#1d4ed8", "#eab308", "#15803d"][n] ?? "#000000";
}
const Ca = (n) => n == null || n < 0 ? null : n <= 3 ? "blast" : n <= 5 ? "star" : null, Ii = 131, pc = 0.6, v0 = 0.1, W0 = 1080;
function Sc(n, r, i, l = 1) {
  const u = Math.min(1, Math.max(0, i / Ii)), h = 1 - (1 - u) * (1 - u);
  return {
    x: n.x + (r.x - n.x) * h,
    y: n.y + (r.y - n.y) * h,
    scale: pc + (v0 - pc) * h,
    // The spin keeps one speed (only the fall slows down).
    angle: W0 * u * (l < 0 ? -1 : 1)
  };
}
const b0 = 30, H0 = 0.85;
function E0(n, r) {
  const i = (r.xMin + r.xMax) / 2, l = (r.yMin + r.yMax) / 2, u = l + (r.yMax - l) * H0, S = Math.max(0, n.y - u) * Math.tan(b0 * Math.PI / 180), w = n.x > i ? Math.max(i, n.x - S) : Math.min(i, n.x + S);
  return { x: Math.min(r.xMax, Math.max(r.xMin, w)), y: u };
}
function R0(n, r) {
  const i = [];
  for (const l of r) {
    const u = Ca(l.actionStateId), h = n[l.playerIndex];
    u && h !== void 0 && !Ca(h) && i.push({ ...l, kind: u });
  }
  return i;
}
const Hi = (n, r, i) => Math.min(i, Math.max(r, n));
function I0(n, r, i, l = 0.06) {
  const u = (r.xMax - r.xMin) * l, h = (r.yMax - r.yMin) * l, S = { xMin: r.xMin + u, xMax: r.xMax - u, yMin: r.yMin + h, yMax: r.yMax - h };
  if (n.kind === "star")
    return { x: Hi(n.x, S.xMin, S.xMax), y: Hi(n.y, S.yMin, S.yMax), angle: 0 };
  const w = i ?? r;
  return { ...{ x: Hi(n.x, w.xMin, w.xMax), y: Hi(n.y, w.yMin, w.yMax) }, angle: n.actionStateId === 0 ? 90 : n.actionStateId === 1 ? 0 : n.actionStateId === 3 ? -90 : 180 };
}
const wc = { blast: 1100, star: 700 };
function K0(n) {
  po(n, "svelte-5zdrfu", ".ko-beam.svelte-5zdrfu{transform-box:fill-box;transform-origin:left center;animation:svelte-5zdrfu-ko-beam 1.1s cubic-bezier(0.2, 0.9, 0.3, 1) forwards}@keyframes svelte-5zdrfu-ko-beam{0%{transform:scale(0.05, 0.5);opacity:1}14%{transform:scale(1, 1.1);opacity:1}55%{transform:scale(1.05, 0.8);opacity:0.95}100%{transform:scale(1.1, 0.05);opacity:0}}.ko-flash.svelte-5zdrfu{transform-box:fill-box;transform-origin:center;animation:svelte-5zdrfu-ko-flash 0.55s ease-out forwards}@keyframes svelte-5zdrfu-ko-flash{0%{transform:scale(0.3);opacity:1}100%{transform:scale(1.8);opacity:0}}.ko-spark.svelte-5zdrfu{transform-box:fill-box;transform-origin:center;opacity:0;animation:svelte-5zdrfu-ko-spark 0.6s ease-out forwards}@keyframes svelte-5zdrfu-ko-spark{0%{transform:scale(0) rotate(0deg);opacity:0}30%{transform:scale(1.3) rotate(30deg);opacity:1}100%{transform:scale(0) rotate(90deg);opacity:0}}.ko-star.svelte-5zdrfu{transform-box:fill-box;transform-origin:center;animation:svelte-5zdrfu-ko-star 0.7s ease-in-out forwards}@keyframes svelte-5zdrfu-ko-star{0%{transform:scale(0) rotate(0deg);opacity:0}35%{transform:scale(1.6) rotate(25deg);opacity:1}100%{transform:scale(0) rotate(60deg);opacity:0}}.char-invuln.svelte-5zdrfu{animation:svelte-5zdrfu-invuln-blink 0.5s ease-in-out infinite}@keyframes svelte-5zdrfu-invuln-blink{0%,100%{opacity:1}50%{opacity:0.45}}.star-spin.svelte-5zdrfu{transform-box:fill-box;transform-origin:center}.viewer-stage.svelte-5zdrfu polyline{fill:none;stroke:var(--secondary-color, #888);stroke-width:1.5;opacity:0.55}.viewer-stage.svelte-5zdrfu rect{fill:none;stroke:var(--secondary-color, #888);stroke-width:0.5;opacity:0.2}");
}
function dc(n, r, i) {
  const l = n.slice();
  return l[53] = r[i], l;
}
function gc(n, r, i) {
  const l = n.slice();
  return l[56] = r[i], l;
}
function Ac(n, r, i) {
  const l = n.slice();
  return l[59] = r[i][0], l[60] = r[i][1], l[61] = r[i][2], l[62] = r[i][3], l;
}
function mc(n, r, i) {
  const l = n.slice();
  return l[65] = r[i][0], l[66] = r[i][1], l[67] = r[i][2], l;
}
function Lc(n, r, i) {
  const l = n.slice();
  return l[70] = r[i], l[72] = i, l;
}
function Tc(n, r, i) {
  const l = n.slice();
  return l[73] = r[i], l;
}
function _c(n) {
  let r, i, l, u, h = [], S = /* @__PURE__ */ new Map(), w, T = [], A = /* @__PURE__ */ new Map(), d, g = [], L = /* @__PURE__ */ new Map(), y, F = [], B = /* @__PURE__ */ new Map(), v, I = (
    /*showStage*/
    n[1] && yc(n)
  ), fe = (
    /*renderDatas*/
    n[3]
  );
  const N = (R) => (
    /*rd*/
    R[73].key
  );
  for (let R = 0; R < fe.length; R += 1) {
    let K = Tc(n, fe, R), Y = N(K);
    S.set(Y, h[R] = Cc(Y, K));
  }
  let M = (
    /*items*/
    n[8]
  );
  const ne = (R) => (
    /*i*/
    R[72]
  );
  for (let R = 0; R < M.length; R += 1) {
    let K = Lc(n, M, R), Y = ne(K);
    A.set(Y, T[R] = Bc(Y, K));
  }
  let te = (
    /*effects*/
    n[2]
  );
  const V = (R) => (
    /*e*/
    R[56].id
  );
  for (let R = 0; R < te.length; R += 1) {
    let K = gc(n, te, R), Y = V(K);
    L.set(Y, g[R] = bc(Y, K));
  }
  let x = (
    /*magnifiers*/
    n[7]
  );
  const le = (R) => (
    /*g*/
    R[53].key
  );
  for (let R = 0; R < x.length; R += 1) {
    let K = dc(n, x, R), Y = le(K);
    B.set(Y, F[R] = Hc(Y, K));
  }
  return {
    c() {
      r = X("svg"), i = X("g"), l = X("g"), I && I.c(), u = Pe();
      for (let R = 0; R < h.length; R += 1)
        h[R].c();
      w = Pe();
      for (let R = 0; R < T.length; R += 1)
        T[R].c();
      d = Pe();
      for (let R = 0; R < g.length; R += 1)
        g[R].c();
      y = Pe();
      for (let R = 0; R < F.length; R += 1)
        F[R].c();
      p(
        l,
        "transform",
        /*cameraTransform*/
        n[9]
      ), p(i, "class", "-scale-y-100"), p(r, "class", "w-full h-full"), p(
        r,
        "viewBox",
        /*viewBox*/
        n[5]
      ), p(
        r,
        "preserveAspectRatio",
        /*aspect*/
        n[10]
      ), p(r, "stroke", "none"), p(r, "stroke-width", "1");
    },
    m(R, K) {
      G(R, r, K), Z(r, i), Z(i, l), I && I.m(l, null), Z(l, u);
      for (let Y = 0; Y < h.length; Y += 1)
        h[Y] && h[Y].m(l, null);
      Z(l, w);
      for (let Y = 0; Y < T.length; Y += 1)
        T[Y] && T[Y].m(l, null);
      Z(l, d);
      for (let Y = 0; Y < g.length; Y += 1)
        g[Y] && g[Y].m(l, null);
      Z(l, y);
      for (let Y = 0; Y < F.length; Y += 1)
        F[Y] && F[Y].m(l, null);
      n[39](r), v = !0;
    },
    p(R, K) {
      /*showStage*/
      R[1] ? I ? (I.p(R, K), K[0] & /*showStage*/
      2 && xe(I, 1)) : (I = yc(R), I.c(), xe(I, 1), I.m(l, u)) : I && (va(), ut(I, 1, 1, () => {
        I = null;
      }), Wa()), K[0] & /*renderDatas*/
      8 && (fe = /*renderDatas*/
      R[3], h = ka(h, K, N, 1, R, fe, S, l, Ri, Cc, w, Tc)), K[0] & /*items, frame*/
      257 && (M = /*items*/
      R[8], va(), T = ka(T, K, ne, 1, R, M, A, l, Qg, Bc, d, Lc), Wa()), K[0] & /*effects, SPARKS, BEAMS*/
      12292 && (te = /*effects*/
      R[2], g = ka(g, K, V, 1, R, te, L, l, Ri, bc, y, gc)), K[0] & /*magnifiers, uid*/
      2176 && (x = /*magnifiers*/
      R[7], F = ka(F, K, le, 1, R, x, B, l, Ri, Hc, null, dc)), (!v || K[0] & /*cameraTransform*/
      512) && p(
        l,
        "transform",
        /*cameraTransform*/
        R[9]
      ), (!v || K[0] & /*viewBox*/
      32) && p(
        r,
        "viewBox",
        /*viewBox*/
        R[5]
      ), (!v || K[0] & /*aspect*/
      1024) && p(
        r,
        "preserveAspectRatio",
        /*aspect*/
        R[10]
      );
    },
    i(R) {
      if (!v) {
        xe(I);
        for (let K = 0; K < M.length; K += 1)
          xe(T[K]);
        v = !0;
      }
    },
    o(R) {
      ut(I);
      for (let K = 0; K < T.length; K += 1)
        ut(T[K]);
      v = !1;
    },
    d(R) {
      R && O(r), I && I.d();
      for (let K = 0; K < h.length; K += 1)
        h[K].d();
      for (let K = 0; K < T.length; K += 1)
        T[K].d();
      for (let K = 0; K < g.length; K += 1)
        g[K].d();
      for (let K = 0; K < F.length; K += 1)
        F[K].d();
      n[39](null);
    }
  };
}
function yc(n) {
  let r, i, l;
  return i = new i1({
    props: {
      stageId: (
        /*stageId*/
        n[4]
      ),
      frame: (
        /*frame*/
        n[0]
      )
    }
  }), {
    c() {
      r = X("g"), Mi(i.$$.fragment), p(r, "class", "viewer-stage svelte-5zdrfu");
    },
    m(u, h) {
      G(u, r, h), ba(i, r, null), l = !0;
    },
    p(u, h) {
      const S = {};
      h[0] & /*stageId*/
      16 && (S.stageId = /*stageId*/
      u[4]), h[0] & /*frame*/
      1 && (S.frame = /*frame*/
      u[0]), i.$set(S);
    },
    i(u) {
      l || (xe(i.$$.fragment, u), l = !0);
    },
    o(u) {
      ut(i.$$.fragment, u), l = !1;
    },
    d(u) {
      u && O(r), Ha(i);
    }
  };
}
function kc(n) {
  let r, i, l, u, h, S, w;
  return {
    c() {
      r = X("g"), i = X("ellipse"), u = X("rect"), h = X("rect"), p(i, "cx", "0"), p(i, "cy", "-1.5"), p(i, "rx", "13"), p(i, "ry", "3.2"), p(i, "fill", l = /*rd*/
      n[73].innerColor), p(i, "opacity", "0.35"), p(u, "x", "-11"), p(u, "y", "-2.6"), p(u, "width", "22"), p(u, "height", "2.6"), p(u, "rx", "1.3"), p(u, "fill", "#ffffff"), p(u, "opacity", "0.9"), p(h, "x", "-11"), p(h, "y", "-2.6"), p(h, "width", "22"), p(h, "height", "1"), p(h, "rx", "0.5"), p(h, "fill", S = /*rd*/
      n[73].innerColor), p(h, "opacity", "0.8"), p(r, "transform", w = `translate(${/*rd*/
      n[73].playerState.xPosition} ${/*rd*/
      n[73].playerState.yPosition})`);
    },
    m(T, A) {
      G(T, r, A), Z(r, i), Z(r, u), Z(r, h);
    },
    p(T, A) {
      A[0] & /*renderDatas*/
      8 && l !== (l = /*rd*/
      T[73].innerColor) && p(i, "fill", l), A[0] & /*renderDatas*/
      8 && S !== (S = /*rd*/
      T[73].innerColor) && p(h, "fill", S), A[0] & /*renderDatas*/
      8 && w !== (w = `translate(${/*rd*/
      T[73].playerState.xPosition} ${/*rd*/
      T[73].playerState.yPosition})`) && p(r, "transform", w);
    },
    d(T) {
      T && O(r);
    }
  };
}
function M0(n) {
  let r, i, l, u, h, S;
  return {
    c() {
      r = X("path"), p(r, "opacity", i = /*rd*/
      n[73].key >= na ? 0.7 : 1), p(r, "transform", l = /*rd*/
      n[73].transforms.join(" ")), p(r, "d", u = /*rd*/
      n[73].path), p(r, "fill", h = /*rd*/
      n[73].innerColor), p(r, "stroke", S = /*rd*/
      n[73].outerColor), p(r, "stroke-width", "2"), p(r, "class", "svelte-5zdrfu"), la(
        r,
        "char-invuln",
        /*rd*/
        n[73].invulnerable
      );
    },
    m(w, T) {
      G(w, r, T);
    },
    p(w, T) {
      T[0] & /*renderDatas*/
      8 && i !== (i = /*rd*/
      w[73].key >= na ? 0.7 : 1) && p(r, "opacity", i), T[0] & /*renderDatas*/
      8 && l !== (l = /*rd*/
      w[73].transforms.join(" ")) && p(r, "transform", l), T[0] & /*renderDatas*/
      8 && u !== (u = /*rd*/
      w[73].path) && p(r, "d", u), T[0] & /*renderDatas*/
      8 && h !== (h = /*rd*/
      w[73].innerColor) && p(r, "fill", h), T[0] & /*renderDatas*/
      8 && S !== (S = /*rd*/
      w[73].outerColor) && p(r, "stroke", S), T[0] & /*renderDatas*/
      8 && la(
        r,
        "char-invuln",
        /*rd*/
        w[73].invulnerable
      );
    },
    d(w) {
      w && O(r);
    }
  };
}
function P0(n) {
  let r, i, l, u, h, S, w, T, A;
  return {
    c() {
      r = X("g"), i = X("g"), l = X("path"), p(l, "transform", u = /*rd*/
      n[73].transforms.join(" ")), p(l, "d", h = /*rd*/
      n[73].path), p(l, "fill", S = /*rd*/
      n[73].innerColor), p(l, "stroke", w = /*rd*/
      n[73].outerColor), p(l, "stroke-width", "2"), p(i, "class", "star-spin svelte-5zdrfu"), p(i, "style", T = `transform: rotate(${/*rd*/
      n[73].starSpin ?? 0}deg)`), p(r, "transform", A = /*rd*/
      n[73].starPlace);
    },
    m(d, g) {
      G(d, r, g), Z(r, i), Z(i, l);
    },
    p(d, g) {
      g[0] & /*renderDatas*/
      8 && u !== (u = /*rd*/
      d[73].transforms.join(" ")) && p(l, "transform", u), g[0] & /*renderDatas*/
      8 && h !== (h = /*rd*/
      d[73].path) && p(l, "d", h), g[0] & /*renderDatas*/
      8 && S !== (S = /*rd*/
      d[73].innerColor) && p(l, "fill", S), g[0] & /*renderDatas*/
      8 && w !== (w = /*rd*/
      d[73].outerColor) && p(l, "stroke", w), g[0] & /*renderDatas*/
      8 && T !== (T = `transform: rotate(${/*rd*/
      d[73].starSpin ?? 0}deg)`) && p(i, "style", T), g[0] & /*renderDatas*/
      8 && A !== (A = /*rd*/
      d[73].starPlace) && p(r, "transform", A);
    },
    d(d) {
      d && O(r);
    }
  };
}
function Dc(n) {
  let r, i, l, u, h;
  return {
    c() {
      r = X("circle"), p(r, "cx", i = /*rd*/
      n[73].shield.cx), p(r, "cy", l = /*rd*/
      n[73].shield.cy), p(r, "r", u = /*rd*/
      n[73].shield.r), p(r, "fill", h = /*rd*/
      n[73].shield.color), p(r, "opacity", "0.6");
    },
    m(S, w) {
      G(S, r, w);
    },
    p(S, w) {
      w[0] & /*renderDatas*/
      8 && i !== (i = /*rd*/
      S[73].shield.cx) && p(r, "cx", i), w[0] & /*renderDatas*/
      8 && l !== (l = /*rd*/
      S[73].shield.cy) && p(r, "cy", l), w[0] & /*renderDatas*/
      8 && u !== (u = /*rd*/
      S[73].shield.r) && p(r, "r", u), w[0] & /*renderDatas*/
      8 && h !== (h = /*rd*/
      S[73].shield.color) && p(r, "fill", h);
    },
    d(S) {
      S && O(r);
    }
  };
}
function Fc(n) {
  let r, i;
  return {
    c() {
      r = X("path"), p(r, "d", "M0 7L6.06 3.5V-3.5L0 -7L-6.06 -3.5V3.5Z"), p(r, "transform", i = `translate(${/*rd*/
      n[73].shine.x} ${/*rd*/
      n[73].shine.y})`), p(r, "fill", "#8abce9"), p(r, "fill-opacity", "0.35"), p(r, "stroke", "#8abce9"), p(r, "stroke-width", "1.8");
    },
    m(l, u) {
      G(l, r, u);
    },
    p(l, u) {
      u[0] & /*renderDatas*/
      8 && i !== (i = `translate(${/*rd*/
      l[73].shine.x} ${/*rd*/
      l[73].shine.y})`) && p(r, "transform", i);
    },
    d(l) {
      l && O(r);
    }
  };
}
function Cc(n, r) {
  let i, l, u, h, S, w = (
    /*rd*/
    (r[73].playerState.actionStateId === 12 || /*rd*/
    r[73].playerState.actionStateId === 13) && kc(r)
  );
  function T(y, F) {
    if (
      /*rd*/
      y[73].path && /*rd*/
      y[73].starPlace
    )
      return P0;
    if (
      /*rd*/
      y[73].path
    )
      return M0;
  }
  let A = T(r), d = A && A(r), g = (
    /*rd*/
    r[73].shield && Dc(r)
  ), L = (
    /*rd*/
    r[73].shine && Fc(r)
  );
  return {
    key: n,
    first: null,
    c() {
      i = Pe(), w && w.c(), l = Pe(), d && d.c(), u = Pe(), g && g.c(), h = Pe(), L && L.c(), S = Pe(), this.first = i;
    },
    m(y, F) {
      G(y, i, F), w && w.m(y, F), G(y, l, F), d && d.m(y, F), G(y, u, F), g && g.m(y, F), G(y, h, F), L && L.m(y, F), G(y, S, F);
    },
    p(y, F) {
      r = y, /*rd*/
      r[73].playerState.actionStateId === 12 || /*rd*/
      r[73].playerState.actionStateId === 13 ? w ? w.p(r, F) : (w = kc(r), w.c(), w.m(l.parentNode, l)) : w && (w.d(1), w = null), A === (A = T(r)) && d ? d.p(r, F) : (d && d.d(1), d = A && A(r), d && (d.c(), d.m(u.parentNode, u))), /*rd*/
      r[73].shield ? g ? g.p(r, F) : (g = Dc(r), g.c(), g.m(h.parentNode, h)) : g && (g.d(1), g = null), /*rd*/
      r[73].shine ? L ? L.p(r, F) : (L = Fc(r), L.c(), L.m(S.parentNode, S)) : L && (L.d(1), L = null);
    },
    d(y) {
      y && O(i), w && w.d(y), y && O(l), d && d.d(y), y && O(u), g && g.d(y), y && O(h), L && L.d(y), y && O(S);
    }
  };
}
function Bc(n, r) {
  var h, S, w, T, A, d, g, L, y, F, B, v;
  let i, l, u;
  return l = new T1({
    props: {
      item: (
        /*item*/
        r[70]
      ),
      ownerX: (
        /*item*/
        r[70].owner != null ? (
          /*frame*/
          ((T = (w = (S = (h = r[0]) == null ? void 0 : h.players) == null ? void 0 : S[
            /*item*/
            r[70].owner
          ]) == null ? void 0 : w.post) == null ? void 0 : T.positionX) ?? null
        ) : null
      ),
      ownerY: (
        /*item*/
        r[70].owner != null ? (
          /*frame*/
          ((L = (g = (d = (A = r[0]) == null ? void 0 : A.players) == null ? void 0 : d[
            /*item*/
            r[70].owner
          ]) == null ? void 0 : g.post) == null ? void 0 : L.positionY) ?? null
        ) : null
      ),
      ownerFacing: (
        /*item*/
        (r[70].owner != null ? (
          /*frame*/
          (v = (B = (F = (y = r[0]) == null ? void 0 : y.players) == null ? void 0 : F[
            /*item*/
            r[70].owner
          ]) == null ? void 0 : B.post) == null ? void 0 : v.facingDirection
        ) : 1) ?? 1
      )
    }
  }), {
    key: n,
    first: null,
    c() {
      i = Pe(), Mi(l.$$.fragment), this.first = i;
    },
    m(I, fe) {
      G(I, i, fe), ba(l, I, fe), u = !0;
    },
    p(I, fe) {
      var M, ne, te, V, x, le, R, K, Y, _e, Be, Ye;
      r = I;
      const N = {};
      fe[0] & /*items*/
      256 && (N.item = /*item*/
      r[70]), fe[0] & /*items, frame*/
      257 && (N.ownerX = /*item*/
      r[70].owner != null ? (
        /*frame*/
        ((V = (te = (ne = (M = r[0]) == null ? void 0 : M.players) == null ? void 0 : ne[
          /*item*/
          r[70].owner
        ]) == null ? void 0 : te.post) == null ? void 0 : V.positionX) ?? null
      ) : null), fe[0] & /*items, frame*/
      257 && (N.ownerY = /*item*/
      r[70].owner != null ? (
        /*frame*/
        ((K = (R = (le = (x = r[0]) == null ? void 0 : x.players) == null ? void 0 : le[
          /*item*/
          r[70].owner
        ]) == null ? void 0 : R.post) == null ? void 0 : K.positionY) ?? null
      ) : null), fe[0] & /*items, frame*/
      257 && (N.ownerFacing = /*item*/
      (r[70].owner != null ? (
        /*frame*/
        (Ye = (Be = (_e = (Y = r[0]) == null ? void 0 : Y.players) == null ? void 0 : _e[
          /*item*/
          r[70].owner
        ]) == null ? void 0 : Be.post) == null ? void 0 : Ye.facingDirection
      ) : 1) ?? 1), l.$set(N);
    },
    i(I) {
      u || (xe(l.$$.fragment, I), u = !0);
    },
    o(I) {
      ut(l.$$.fragment, I), u = !1;
    },
    d(I) {
      I && O(i), Ha(l, I);
    }
  };
}
function O0(n) {
  let r, i, l, u, h;
  return {
    c() {
      r = X("g"), i = X("circle"), l = X("path"), u = X("circle"), p(i, "r", "22"), p(i, "fill", "#fff7cc"), p(i, "opacity", "0.35"), p(l, "d", "M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z"), p(l, "fill", "#ffffff"), p(u, "r", "4"), p(u, "fill", h = /*e*/
      n[56].color), p(r, "class", "ko-star svelte-5zdrfu");
    },
    m(S, w) {
      G(S, r, w), Z(r, i), Z(r, l), Z(r, u);
    },
    p(S, w) {
      w[0] & /*effects*/
      4 && h !== (h = /*e*/
      S[56].color) && p(u, "fill", h);
    },
    d(S) {
      S && O(r);
    }
  };
}
function G0(n) {
  let r, i, l, u, h, S = (
    /*BEAMS*/
    n[12]
  ), w = [];
  for (let d = 0; d < S.length; d += 1)
    w[d] = vc(mc(n, S, d));
  let T = (
    /*SPARKS*/
    n[13]
  ), A = [];
  for (let d = 0; d < T.length; d += 1)
    A[d] = Wc(Ac(n, T, d));
  return {
    c() {
      for (let d = 0; d < w.length; d += 1)
        w[d].c();
      r = X("g"), i = X("circle"), u = X("circle");
      for (let d = 0; d < A.length; d += 1)
        A[d].c();
      h = Pe(), p(i, "r", "46"), p(i, "fill", l = /*e*/
      n[56].color), p(i, "opacity", "0.6"), p(u, "r", "26"), p(u, "fill", "#ffffff"), p(r, "class", "ko-flash svelte-5zdrfu");
    },
    m(d, g) {
      for (let L = 0; L < w.length; L += 1)
        w[L] && w[L].m(d, g);
      G(d, r, g), Z(r, i), Z(r, u);
      for (let L = 0; L < A.length; L += 1)
        A[L] && A[L].m(d, g);
      G(d, h, g);
    },
    p(d, g) {
      if (g[0] & /*BEAMS, effects*/
      4100) {
        S = /*BEAMS*/
        d[12];
        let L;
        for (L = 0; L < S.length; L += 1) {
          const y = mc(d, S, L);
          w[L] ? w[L].p(y, g) : (w[L] = vc(y), w[L].c(), w[L].m(r.parentNode, r));
        }
        for (; L < w.length; L += 1)
          w[L].d(1);
        w.length = S.length;
      }
      if (g[0] & /*effects*/
      4 && l !== (l = /*e*/
      d[56].color) && p(i, "fill", l), g[0] & /*SPARKS*/
      8192) {
        T = /*SPARKS*/
        d[13];
        let L;
        for (L = 0; L < T.length; L += 1) {
          const y = Ac(d, T, L);
          A[L] ? A[L].p(y, g) : (A[L] = Wc(y), A[L].c(), A[L].m(h.parentNode, h));
        }
        for (; L < A.length; L += 1)
          A[L].d(1);
        A.length = T.length;
      }
    },
    d(d) {
      oa(w, d), d && O(r), oa(A, d), d && O(h);
    }
  };
}
function vc(n) {
  let r, i, l, u, h, S, w;
  return {
    c() {
      r = X("g"), i = X("g"), l = X("path"), h = X("path"), w = X("path"), p(l, "d", "M0 -74 Q-26 0 0 74 Q60 64 340 3 L340 -3 Q60 -64 0 -74 Z"), p(l, "fill", u = /*e*/
      n[56].color), p(l, "opacity", "0.55"), p(h, "d", "M0 -46 Q-16 0 0 46 Q50 38 310 2 L310 -2 Q50 -38 0 -46 Z"), p(h, "fill", S = /*e*/
      n[56].color), p(w, "d", "M0 -18 Q-7 0 0 18 Q40 14 270 1 L270 -1 Q40 -14 0 -18 Z"), p(w, "fill", "#ffffff"), p(w, "opacity", "0.95"), p(i, "class", "ko-beam svelte-5zdrfu"), p(r, "transform", `rotate(${/*tilt*/
      n[65]}) scale(${/*scale*/
      n[66]})`), p(
        r,
        "opacity",
        /*opacity*/
        n[67]
      );
    },
    m(T, A) {
      G(T, r, A), Z(r, i), Z(i, l), Z(i, h), Z(i, w);
    },
    p(T, A) {
      A[0] & /*effects*/
      4 && u !== (u = /*e*/
      T[56].color) && p(l, "fill", u), A[0] & /*effects*/
      4 && S !== (S = /*e*/
      T[56].color) && p(h, "fill", S);
    },
    d(T) {
      T && O(r);
    }
  };
}
function Wc(n) {
  let r, i;
  return {
    c() {
      r = X("g"), i = X("path"), p(i, "class", "ko-spark svelte-5zdrfu"), p(i, "style", `animation-delay: ${/*delay*/
      n[61]}ms`), p(i, "d", `M0 ${-/*r*/
      n[62] * 2} L${/*r*/
      n[62] * 0.5} ${-/*r*/
      n[62] * 0.5} L${/*r*/
      n[62] * 2} 0 L${/*r*/
      n[62] * 0.5} ${/*r*/
      n[62] * 0.5} L0 ${/*r*/
      n[62] * 2} L${-/*r*/
      n[62] * 0.5} ${/*r*/
      n[62] * 0.5} L${-/*r*/
      n[62] * 2} 0 L${-/*r*/
      n[62] * 0.5} ${-/*r*/
      n[62] * 0.5} Z`), p(i, "fill", "#ffffff"), p(r, "transform", `translate(${/*x*/
      n[59]} ${/*y*/
      n[60]})`);
    },
    m(l, u) {
      G(l, r, u), Z(r, i);
    },
    p: Xe,
    d(l) {
      l && O(r);
    }
  };
}
function bc(n, r) {
  let i, l;
  function u(w, T) {
    return (
      /*e*/
      w[56].kind === "blast" ? G0 : O0
    );
  }
  let h = u(r), S = h(r);
  return {
    key: n,
    first: null,
    c() {
      i = X("g"), S.c(), p(i, "transform", l = `translate(${/*e*/
      r[56].x} ${/*e*/
      r[56].y}) rotate(${/*e*/
      r[56].angle}) scale(${/*e*/
      r[56].size})`), this.first = i;
    },
    m(w, T) {
      G(w, i, T), S.m(i, null);
    },
    p(w, T) {
      r = w, h === (h = u(r)) && S ? S.p(r, T) : (S.d(1), S = h(r), S && (S.c(), S.m(i, null))), T[0] & /*effects*/
      4 && l !== (l = `translate(${/*e*/
      r[56].x} ${/*e*/
      r[56].y}) rotate(${/*e*/
      r[56].angle}) scale(${/*e*/
      r[56].size})`) && p(i, "transform", l);
    },
    d(w) {
      w && O(i), S.d();
    }
  };
}
function Hc(n, r) {
  let i, l, u, h, S, w, T, A, d, g, L, y, F, B, v, I, fe, N, M, ne, te, V, x, le, R, K, Y, _e, Be;
  return {
    key: n,
    first: null,
    c() {
      i = X("g"), l = X("clipPath"), u = X("circle"), A = X("circle"), y = X("g"), F = X("g"), B = X("path"), te = X("circle"), K = X("g"), Y = X("path"), p(u, "cx", h = /*g*/
      r[53].bx), p(u, "cy", S = /*g*/
      r[53].by), p(u, "r", w = /*g*/
      r[53].r), p(l, "id", T = `mag-${/*uid*/
      r[11]}-${/*g*/
      r[53].key}`), p(A, "cx", d = /*g*/
      r[53].bx), p(A, "cy", g = /*g*/
      r[53].by), p(A, "r", L = /*g*/
      r[53].r), p(A, "fill", "#0b1220"), p(A, "opacity", "0.55"), p(B, "transform", v = /*g*/
      r[53].rd.transforms.join(" ")), p(B, "d", I = /*g*/
      r[53].rd.path), p(B, "fill", fe = /*g*/
      r[53].rd.innerColor), p(B, "stroke", N = /*g*/
      r[53].rd.outerColor), p(B, "stroke-width", "2"), p(F, "transform", M = `translate(${/*g*/
      r[53].bx} ${/*g*/
      r[53].by}) scale(${/*g*/
      r[53].m}) translate(${-/*g*/
      r[53].cx} ${-/*g*/
      r[53].cy})`), p(y, "clip-path", ne = `url(#mag-${/*uid*/
      r[11]}-${/*g*/
      r[53].key})`), p(te, "cx", V = /*g*/
      r[53].bx), p(te, "cy", x = /*g*/
      r[53].by), p(te, "r", le = /*g*/
      r[53].r), p(te, "fill", "none"), p(te, "stroke", "#ffffff"), p(te, "stroke-width", R = /*g*/
      r[53].r * 0.09), p(Y, "d", _e = `M${/*g*/
      r[53].r * 0.96} ${-/*g*/
      r[53].r * 0.28} L${/*g*/
      r[53].r * 1.32} 0 L${/*g*/
      r[53].r * 0.96} ${/*g*/
      r[53].r * 0.28} Z`), p(Y, "fill", "#ffffff"), p(K, "transform", Be = `translate(${/*g*/
      r[53].bx} ${/*g*/
      r[53].by}) rotate(${/*g*/
      r[53].angle})`), p(i, "class", "magnifier"), this.first = i;
    },
    m(Ye, Se) {
      G(Ye, i, Se), Z(i, l), Z(l, u), Z(i, A), Z(i, y), Z(y, F), Z(F, B), Z(i, te), Z(i, K), Z(K, Y);
    },
    p(Ye, Se) {
      r = Ye, Se[0] & /*magnifiers*/
      128 && h !== (h = /*g*/
      r[53].bx) && p(u, "cx", h), Se[0] & /*magnifiers*/
      128 && S !== (S = /*g*/
      r[53].by) && p(u, "cy", S), Se[0] & /*magnifiers*/
      128 && w !== (w = /*g*/
      r[53].r) && p(u, "r", w), Se[0] & /*magnifiers*/
      128 && T !== (T = `mag-${/*uid*/
      r[11]}-${/*g*/
      r[53].key}`) && p(l, "id", T), Se[0] & /*magnifiers*/
      128 && d !== (d = /*g*/
      r[53].bx) && p(A, "cx", d), Se[0] & /*magnifiers*/
      128 && g !== (g = /*g*/
      r[53].by) && p(A, "cy", g), Se[0] & /*magnifiers*/
      128 && L !== (L = /*g*/
      r[53].r) && p(A, "r", L), Se[0] & /*magnifiers*/
      128 && v !== (v = /*g*/
      r[53].rd.transforms.join(" ")) && p(B, "transform", v), Se[0] & /*magnifiers*/
      128 && I !== (I = /*g*/
      r[53].rd.path) && p(B, "d", I), Se[0] & /*magnifiers*/
      128 && fe !== (fe = /*g*/
      r[53].rd.innerColor) && p(B, "fill", fe), Se[0] & /*magnifiers*/
      128 && N !== (N = /*g*/
      r[53].rd.outerColor) && p(B, "stroke", N), Se[0] & /*magnifiers*/
      128 && M !== (M = `translate(${/*g*/
      r[53].bx} ${/*g*/
      r[53].by}) scale(${/*g*/
      r[53].m}) translate(${-/*g*/
      r[53].cx} ${-/*g*/
      r[53].cy})`) && p(F, "transform", M), Se[0] & /*magnifiers*/
      128 && ne !== (ne = `url(#mag-${/*uid*/
      r[11]}-${/*g*/
      r[53].key})`) && p(y, "clip-path", ne), Se[0] & /*magnifiers*/
      128 && V !== (V = /*g*/
      r[53].bx) && p(te, "cx", V), Se[0] & /*magnifiers*/
      128 && x !== (x = /*g*/
      r[53].by) && p(te, "cy", x), Se[0] & /*magnifiers*/
      128 && le !== (le = /*g*/
      r[53].r) && p(te, "r", le), Se[0] & /*magnifiers*/
      128 && R !== (R = /*g*/
      r[53].r * 0.09) && p(te, "stroke-width", R), Se[0] & /*magnifiers*/
      128 && _e !== (_e = `M${/*g*/
      r[53].r * 0.96} ${-/*g*/
      r[53].r * 0.28} L${/*g*/
      r[53].r * 1.32} 0 L${/*g*/
      r[53].r * 0.96} ${/*g*/
      r[53].r * 0.28} Z`) && p(Y, "d", _e), Se[0] & /*magnifiers*/
      128 && Be !== (Be = `translate(${/*g*/
      r[53].bx} ${/*g*/
      r[53].by}) rotate(${/*g*/
      r[53].angle})`) && p(K, "transform", Be);
    },
    d(Ye) {
      Ye && O(i);
    }
  };
}
function U0(n) {
  let r, i, l = (
    /*stageId*/
    n[4] != null && _c(n)
  );
  return {
    c() {
      l && l.c(), r = Pe();
    },
    m(u, h) {
      l && l.m(u, h), G(u, r, h), i = !0;
    },
    p(u, h) {
      /*stageId*/
      u[4] != null ? l ? (l.p(u, h), h[0] & /*stageId*/
      16 && xe(l, 1)) : (l = _c(u), l.c(), xe(l, 1), l.m(r.parentNode, r)) : l && (va(), ut(l, 1, 1, () => {
        l = null;
      }), Wa());
    },
    i(u) {
      i || (xe(l), i = !0);
    },
    o(u) {
      ut(l), i = !1;
    },
    d(u) {
      l && l.d(u), u && O(r);
    }
  };
}
const Ec = 0.025, Rc = 0.82, N0 = 34;
function x0(n, r, i) {
  let l, u, h, S, w, T, A, d, g, L, y, F, { settings: B } = r, { frame: v } = r, { showStage: I = !0 } = r, { getStateOnFrame: fe = void 0 } = r, { camera: N = "static" } = r, { zoom: M = 1 } = r, { fit: ne = "contain" } = r, te, V = 0, x = 0;
  Zc(() => {
    const Q = new ResizeObserver(([Ae]) => (i(22, V = Ae.contentRect.width), i(23, x = Ae.contentRect.height))), J = () => te && Q.observe(te);
    J();
    const re = setInterval(() => te && (J(), clearInterval(re)), 200);
    return () => (Q.disconnect(), clearInterval(re));
  });
  const le = (Q, J, re) => Q + (J - Q) * re, R = (Q) => Q != null && Q >= 0 && Q <= 10, K = Math.ceil(wc.star / 1e3 * 60);
  let Y = null, _e = null, Be = [0, 0], Ye = null, Se = {}, Ze = {};
  function ct(Q) {
    const J = Pi[Q], re = wo.indexOf(J);
    return re >= 0 ? re : 0;
  }
  function Lt(Q, J, re) {
    const Ae = re ?? ct(J), z = so(J, Ae);
    Ze[Q] !== z && (Ze = {
      ...Ze,
      [Q]: z
    }, lh(z).then((ue) => {
      i(28, Se = {
        ...Se,
        [Q]: ue
      });
    }).catch(() => {
    }));
  }
  function Sr(Q) {
    var re;
    const J = (re = B == null ? void 0 : B.players) == null ? void 0 : re.find((Ae) => (Ae == null ? void 0 : Ae.playerIndex) === Q);
    return (J == null ? void 0 : J.characterId) ?? void 0;
  }
  let { koEffects: Qe = !0 } = r, { lastFrame: zt = null } = r, { twinkling: Tt = !1 } = r, Rt = [], $e = 0, _t = {};
  const Jt = {};
  let It = {};
  const qt = (Q) => {
    const J = It[Q.playerIndex];
    return J != null && Q.stocks != null && Q.stocks < J;
  }, Xt = {}, Zt = (Q) => Xt[Q];
  let yt = {};
  const ar = /* @__PURE__ */ new Set();
  Qc(() => ar.forEach(clearTimeout));
  const ht = ["#b91c1c", "#1d4ed8", "#eab308", "#15803d"], Kt = { halfWidth: 10, height: 22 }, Oi = Math.random().toString(36).slice(2, 8), Mt = [[-17, 0.6, 0.6], [17, 0.6, 0.6], [0, 1, 1]], Ka = [
    [50, -44, 60, 7],
    [100, 30, 120, 6],
    [150, -18, 180, 8],
    [200, 12, 240, 5],
    [250, -6, 300, 6],
    [80, -58, 90, 5]
  ];
  function Gi(Q) {
    io[Q ? "unshift" : "push"](() => {
      te = Q, i(6, te);
    });
  }
  return n.$$set = (Q) => {
    "settings" in Q && i(15, B = Q.settings), "frame" in Q && i(0, v = Q.frame), "showStage" in Q && i(1, I = Q.showStage), "getStateOnFrame" in Q && i(16, fe = Q.getStateOnFrame), "camera" in Q && i(17, N = Q.camera), "zoom" in Q && i(18, M = Q.zoom), "fit" in Q && i(19, ne = Q.fit), "koEffects" in Q && i(20, Qe = Q.koEffects), "lastFrame" in Q && i(21, zt = Q.lastFrame), "twinkling" in Q && i(14, Tt = Q.twinkling);
  }, n.$$.update = () => {
    var Q;
    if (n.$$.dirty[0] & /*camera, fit*/
    655360 && i(10, l = N === "live" || ne === "contain" ? "xMidYMid meet" : "xMidYMid slice"), n.$$.dirty[0] & /*settings*/
    32768 && i(4, u = (B == null ? void 0 : B.stageId) ?? null), n.$$.dirty[0] & /*stageId*/
    16 && i(37, h = u != null ? So[u] : void 0), n.$$.dirty[0] & /*camera*/
    131072 | n.$$.dirty[1] & /*stageData*/
    64 && i(5, S = N === "live" ? "-365 -300 730 600" : (h == null ? void 0 : h.viewbox) ?? "-365 -300 730 600"), n.$$.dirty[0] & /*camera, frame, camStageId, stageId, zoom, camScale, camCenter, camVelocity*/
    252051473 && N === "live" && v) {
      Ye !== (u ?? null) && (i(27, Ye = u ?? null), i(24, Y = null), i(25, _e = null), i(26, Be = [0, 0]));
      const J = 0.04, re = 25, Ae = 100, z = [], ue = [];
      for (const [Te, de] of Object.entries(v.players ?? {})) {
        if (!(de != null && de.post))
          continue;
        const Ee = de.post.actionStateId;
        let be = de.post.positionX ?? 0, De = de.post.positionY ?? 0;
        if (Ca(Ee) === "star") {
          const Oe = Zt(Number(Te)), et = (v.frame ?? 0) - ((Oe == null ? void 0 : Oe.frame) ?? 0);
          if (!Oe || et > Ii + K)
            continue;
          const ft = Sc(Oe, Oe.end, et);
          be = ft.x, De = ft.y;
        } else if (R(Ee))
          continue;
        z.push(be), ue.push(De);
      }
      if (z.length) {
        const Te = Math.min(...z) - re, de = Math.max(...z) + re, Ee = Math.min(...ue) - re, be = Math.max(...ue) + re, De = (Te + de) / 2, Oe = (Ee + be) / 2, et = Math.max(de - Te, Ae), ft = Math.max(be - Ee, Ae), Pt = Math.min(640 / et, 480 / ft);
        i(25, _e = M * le(_e ?? 5, Pt, J));
        let Me = null;
        const kt = u != null ? lo(u) : void 0;
        if (kt) {
          const [[ir, jt], [Cr, Ma]] = kt;
          i(25, _e = Math.max(_e, 730 / (Cr - ir), 600 / (Ma - jt)));
          const Pa = 365 / _e, Oa = 300 / _e;
          Me = {
            x: [ir + Pa, Cr - Pa],
            y: [jt + Oa, Ma - Oa]
          };
        }
        const Qt = (ir, [jt, Cr]) => Math.min(Cr, Math.max(jt, ir)), Vt = Me ? [Qt(De, Me.x), Qt(Oe, Me.y)] : [De, Oe], Or = Y ?? Vt;
        if (i(26, Be = [
          Be[0] * Rc + (Vt[0] - Or[0]) * Ec,
          Be[1] * Rc + (Vt[1] - Or[1]) * Ec
        ]), i(24, Y = [Or[0] + Be[0], Or[1] + Be[1]]), Me) {
          const [ir, jt] = Y;
          i(24, Y = [Qt(ir, Me.x), Qt(jt, Me.y)]), Y[0] !== ir && i(26, Be[0] = 0, Be), Y[1] !== jt && i(26, Be[1] = 0, Be);
        }
      }
    }
    if (n.$$.dirty[0] & /*camera, camCenter, camScale*/
    50462720 && i(9, w = N === "live" && Y && _e != null ? `scale(${_e}) translate(${-Y[0]} ${-Y[1]})` : ""), n.$$.dirty[0] & /*settings*/
    32768 && B != null && B.players && oh(B.players.filter(Boolean).map((J) => so(J.characterId ?? 0, J.characterId ?? 0))), n.$$.dirty[0] & /*frame*/
    1 && v)
      for (const [J, re] of Object.entries(v.players ?? {}))
        re != null && re.post && Lt(Number(J), re.post.internalCharacterId ?? 0, Sr(Number(J)));
    if (n.$$.dirty[0] & /*settings, getStateOnFrame*/
    98304 && i(38, T = {
      isTeams: (B == null ? void 0 : B.isTeams) ?? !1,
      getStateOnFrame: fe
    }), n.$$.dirty[0] & /*frame, animationsByPlayer, settings*/
    268468225 | n.$$.dirty[1] & /*renderOptions*/
    128 && i(3, A = (() => {
      var re, Ae;
      if (!v)
        return [];
      const J = [];
      for (const z of sc(v)) {
        const { key: ue, playerIndex: Te } = z, de = Se[Te];
        if (!de)
          continue;
        const Ee = ((Ae = (re = B == null ? void 0 : B.players) == null ? void 0 : re.find((kt) => (kt == null ? void 0 : kt.playerIndex) === Te)) == null ? void 0 : Ae.teamId) ?? void 0, be = Ca(z.post.actionStateId) === "star", De = Zt(ue), Oe = (v.frame ?? 0) - ((De == null ? void 0 : De.frame) ?? 0);
        if (be && (!De || Oe >= Ii))
          continue;
        const et = uh(z.post, z.pre, v.frame ?? 0), ft = be ? {
          ...et,
          actionStateId: 88,
          actionStateFrameCounter: 0
        } : et, Pt = m0(ft, de, {
          ...T,
          teamId: Ee ?? void 0,
          ...ue >= na && { getStateOnFrame: void 0 }
        }), Me = Pt && { ...Pt, key: ue };
        if (Me && be && De) {
          const kt = z.post.positionX ?? 0, Qt = z.post.positionY ?? 0, Vt = Sc(De, De.end, Oe, et.facingDirection);
          Me.starPlace = `translate(${Vt.x} ${Vt.y}) scale(${Vt.scale}) translate(${-kt} ${-Qt})`, Me.starSpin = Vt.angle;
        }
        Me && J.push(Me);
      }
      return J;
    })()), n.$$.dirty[0] & /*frame*/
    1 && i(8, d = (v == null ? void 0 : v.items) ?? []), n.$$.dirty[0] & /*viewBox*/
    32 && i(36, L = S.split(" ").map(Number)), n.$$.dirty[0] & /*camera, camCenter, camScale, boxW, boxH*/
    63045632 | n.$$.dirty[1] & /*viewNumbers*/
    32 && i(34, y = (() => {
      if (N === "live" && Y && _e) {
        const ue = V && x ? Math.min(V / 730, x / 600) : 1, Te = (V && x ? V / ue / 2 : 365) / _e, de = (V && x ? x / ue / 2 : 300) / _e;
        return {
          xMin: Y[0] - Te,
          xMax: Y[0] + Te,
          yMin: Y[1] - de,
          yMax: Y[1] + de
        };
      }
      const [J, re, Ae, z] = L;
      return {
        xMin: J,
        xMax: J + Ae,
        yMin: -(re + z),
        yMax: -re
      };
    })()), n.$$.dirty[1] & /*stageData*/
    64 && i(35, g = ((J) => J ? {
      xMin: J[0][0],
      yMin: J[0][1],
      xMax: J[1][0],
      yMax: J[1][1]
    } : null)(h == null ? void 0 : h.blastZones)), n.$$.dirty[0] & /*frame, koEffects, prevActions, stageId, lastFrame, renderDatas, effectId, effects*/
    1613758493 | n.$$.dirty[1] & /*prevPositions, visible, starStarts, blastZone, lastColors*/
    31 && v && Qe) {
      const J = sc(v).map(({ key: z, post: ue }) => ({
        playerIndex: z,
        actionStateId: ue.actionStateId ?? -1,
        x: ue.positionX ?? 0,
        y: ue.positionY ?? 0,
        stocks: ue.stocksRemaining ?? null
      })), re = v.frame ?? 0, Ae = [];
      for (const z of R0(_t, J))
        if (z.kind === "star") {
          const ue = yt[z.playerIndex] ?? { x: z.x, y: z.y }, Te = u != null ? lo(u) : void 0, de = Te ? {
            xMin: Te[0][0],
            yMin: Te[0][1],
            xMax: Te[1][0],
            yMax: Te[1][1]
          } : y;
          i(
            32,
            Xt[z.playerIndex] = {
              frame: re,
              ...ue,
              end: E0(ue, de)
            },
            Xt
          );
        } else
          Ae.push({
            ...z,
            ...yt[z.playerIndex] ?? {}
          });
      for (const [z, ue] of Object.entries(Xt)) {
        const Te = J.find((be) => be.playerIndex === Number(z)), de = !!Te && Ca(Te.actionStateId) === "star", Ee = () => {
          ue.twinkled = !0, Ae.push({
            playerIndex: Number(z),
            actionStateId: 4,
            ...ue.end,
            kind: "star"
          });
        };
        re < ue.frame || !de ? (re >= ue.frame && !ue.twinkled && Ee(), delete Xt[Number(z)]) : !ue.twinkled && (qt(Te) || re - ue.frame >= Ii || zt != null && re >= zt) && Ee();
      }
      for (const z of Ae) {
        const ue = I0(z, y, g), Te = ((Q = A.find((De) => De.key === z.playerIndex)) == null ? void 0 : Q.innerColor) ?? Jt[z.playerIndex] ?? ht[z.playerIndex % na] ?? "#ffffff", de = z.kind === "blast" ? 0.65 : (y.xMax - y.xMin) / 700 * 0.64, Ee = {
          id: i(29, ++$e),
          kind: z.kind,
          ...ue,
          color: Te,
          size: de
        };
        i(2, Rt = [...Rt, Ee]);
        const be = setTimeout(
          () => {
            ar.delete(be), i(2, Rt = Rt.filter((De) => De.id !== Ee.id));
          },
          wc[z.kind]
        );
        ar.add(be);
      }
      for (const z of A)
        z.innerColor && !z.starPlace && i(31, Jt[z.key] = z.innerColor, Jt);
      i(30, _t = Object.fromEntries(J.map((z) => [z.playerIndex, z.actionStateId]))), It = Object.fromEntries(J.map((z) => [z.playerIndex, z.stocks])), i(33, yt = Object.fromEntries(J.map((z) => [z.playerIndex, { x: z.x, y: z.y }])));
    }
    n.$$.dirty[0] & /*effects*/
    4 && i(14, Tt = Rt.some((J) => J.kind === "star")), n.$$.dirty[0] & /*camera, camScale, renderDatas, frame*/
    33685513 | n.$$.dirty[1] & /*visible*/
    8 && i(7, F = (() => {
      if (N !== "live" || !_e)
        return [];
      const J = N0 / _e, re = J * 1.25;
      return A.flatMap((Ae) => {
        var ft, Pt, Me;
        const z = Ae.playerState, ue = (Me = (Pt = (ft = v == null ? void 0 : v.players) == null ? void 0 : ft[z.playerIndex]) == null ? void 0 : Pt.post) == null ? void 0 : Me.actionStateId;
        if (!Ae.path || Ae.key >= na || R(ue) || ue === 12 || ue === 13)
          return [];
        const Te = z.xPosition, de = z.yPosition;
        if (!(Te + Kt.halfWidth < y.xMin || Te - Kt.halfWidth > y.xMax || de + Kt.height < y.yMin || de > y.yMax))
          return [];
        const be = Te, De = de + Kt.height / 2, Oe = Math.min(y.xMax - re, Math.max(y.xMin + re, be)), et = Math.min(y.yMax - re, Math.max(y.yMin + re, De));
        return [
          {
            rd: Ae,
            key: z.playerIndex,
            bx: Oe,
            by: et,
            r: J,
            m: J * 1.3 / Kt.height,
            cx: be,
            cy: De,
            angle: Math.atan2(De - et, be - Oe) * 180 / Math.PI
          }
        ];
      });
    })());
  }, [
    v,
    I,
    Rt,
    A,
    u,
    S,
    te,
    F,
    d,
    w,
    l,
    Oi,
    Mt,
    Ka,
    Tt,
    B,
    fe,
    N,
    M,
    ne,
    Qe,
    zt,
    V,
    x,
    Y,
    _e,
    Be,
    Ye,
    Se,
    $e,
    _t,
    Jt,
    Xt,
    yt,
    y,
    g,
    L,
    h,
    T,
    Gi
  ];
}
class Y0 extends Ra {
  constructor(r) {
    super(), Ea(
      this,
      r,
      x0,
      U0,
      Fr,
      {
        settings: 15,
        frame: 0,
        showStage: 1,
        getStateOnFrame: 16,
        camera: 17,
        zoom: 18,
        fit: 19,
        koEffects: 20,
        lastFrame: 21,
        twinkling: 14
      },
      K0,
      [-1, -1, -1]
    );
  }
}
function z0(n) {
  po(n, "svelte-1so1rgj", `.live-hud-container.svelte-1so1rgj{position:absolute;inset:0;container-type:size;pointer-events:none;-webkit-text-stroke:0;--edge:0.05em 0 #000, -0.05em 0 #000, 0 0.05em #000, 0 -0.05em #000, 0.035em 0.035em #000, -0.035em 0.035em #000,
			0.035em -0.035em #000, -0.035em -0.035em #000, 0.1em 0.09em #000;font-family:'Roboto Bold Italic', system-ui, sans-serif;font-weight:800;font-synthesis:none;color:#fff;line-height:1;text-shadow:var(--edge)}.hud-top.svelte-1so1rgj{position:absolute;top:2cqmin;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:0.8cqmin}.hud-bottom.svelte-1so1rgj{position:absolute;left:50%;transform:translateX(-50%);width:min(100cqw, calc(100cqh * 73 / 60));bottom:2.5cqmin;height:15cqmin}.hud-player.svelte-1so1rgj{position:absolute;bottom:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:0.4cqmin}.hud-name.svelte-1so1rgj{font-size:2.4cqmin;color:var(--c);padding:0.15em 0.2em;text-shadow:var(--edge);max-width:22cqmin;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hud-percent.svelte-1so1rgj{font-size:7cqmin;text-shadow:var(--edge);display:inline-block;transform-origin:center;animation:svelte-1so1rgj-pct-pop 0.32s ease-out}.hud-pct-sign.svelte-1so1rgj{font-size:0.55em;text-shadow:var(--edge)}.hud-stocks.svelte-1so1rgj{display:flex;gap:0.5cqmin}.stock-icon.svelte-1so1rgj{width:2.6cqmin;height:2.6cqmin;object-fit:contain}.stock-icon--lost.svelte-1so1rgj{opacity:0.2;filter:grayscale(1)}.stock-dot.svelte-1so1rgj{width:1.4cqmin;height:1.4cqmin;border-radius:50%;background:rgba(255,255,255,0.15)}.stock-dot--on.svelte-1so1rgj{background:var(--c);box-shadow:0 0 1.2cqmin var(--c)}.hud-timer.svelte-1so1rgj{font-size:5cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge)}.hud-score.svelte-1so1rgj{font-size:3cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge)}.hud-countdown.svelte-1so1rgj{position:absolute;left:50%;top:42%;transform:translate(-50%, -50%);font-size:18cqmin;text-shadow:var(--edge);animation:svelte-1so1rgj-countdown-pop 1s ease-out forwards}@keyframes svelte-1so1rgj-countdown-pop{0%{transform:translate(-50%, -50%) scale(1.5);opacity:0}15%{transform:translate(-50%, -50%) scale(1);opacity:1}80%{opacity:1}100%{transform:translate(-50%, -50%) scale(0.9);opacity:0}}@keyframes svelte-1so1rgj-pct-pop{0%{transform:scale(1)}25%{transform:scale(1.28) translateX(-0.5cqmin)}50%{transform:scale(1.16) translateX(0.5cqmin)}75%{transform:scale(1.08) translateX(-0.3cqmin)}100%{transform:scale(1)}}`);
}
function Ic(n, r, i) {
  const l = n.slice();
  return l[17] = r[i], l[19] = i, l;
}
function Kc(n, r, i) {
  const l = n.slice();
  return l[20] = r[i], l[19] = i, l;
}
function Mc(n) {
  var w, T;
  let r, i = (
    /*score*/
    (((w = n[0]) == null ? void 0 : w[0]) ?? 0) + ""
  ), l, u, h = (
    /*score*/
    (((T = n[0]) == null ? void 0 : T[1]) ?? 0) + ""
  ), S;
  return {
    c() {
      r = Ke("div"), l = Yt(i), u = Yt(" – "), S = Yt(h), p(r, "class", "hud-score svelte-1so1rgj");
    },
    m(A, d) {
      G(A, r, d), Z(r, l), Z(r, u), Z(r, S);
    },
    p(A, d) {
      var g, L;
      d & /*score*/
      1 && i !== (i = /*score*/
      (((g = A[0]) == null ? void 0 : g[0]) ?? 0) + "") && Dr(l, i), d & /*score*/
      1 && h !== (h = /*score*/
      (((L = A[0]) == null ? void 0 : L[1]) ?? 0) + "") && Dr(S, h);
    },
    d(A) {
      A && O(r);
    }
  };
}
function Pc(n) {
  let r = (
    /*countdown*/
    n[3]
  ), i, l = Oc(n);
  return {
    c() {
      l.c(), i = Pe();
    },
    m(u, h) {
      l.m(u, h), G(u, i, h);
    },
    p(u, h) {
      h & /*countdown*/
      8 && Fr(r, r = /*countdown*/
      u[3]) ? (l.d(1), l = Oc(u), l.c(), l.m(i.parentNode, i)) : l.p(u, h);
    },
    d(u) {
      u && O(i), l.d(u);
    }
  };
}
function Oc(n) {
  let r, i;
  return {
    c() {
      r = Ke("div"), i = Yt(
        /*countdown*/
        n[3]
      ), p(r, "class", "hud-countdown svelte-1so1rgj");
    },
    m(l, u) {
      G(l, r, u), Z(r, i);
    },
    p(l, u) {
      u & /*countdown*/
      8 && Dr(
        i,
        /*countdown*/
        l[3]
      );
    },
    d(l) {
      l && O(r);
    }
  };
}
function J0(n) {
  let r;
  return {
    c() {
      r = Ke("span"), p(r, "class", "stock-dot svelte-1so1rgj"), la(
        r,
        "stock-dot--on",
        /*i*/
        n[19] < /*stocks*/
        n[7](
          /*p*/
          n[17].post
        )
      );
    },
    m(i, l) {
      G(i, r, l);
    },
    p(i, l) {
      l & /*stocks, players*/
      160 && la(
        r,
        "stock-dot--on",
        /*i*/
        i[19] < /*stocks*/
        i[7](
          /*p*/
          i[17].post
        )
      );
    },
    d(i) {
      i && O(r);
    }
  };
}
function q0(n) {
  let r, i;
  return {
    c() {
      r = Ke("img"), p(r, "class", "stock-icon svelte-1so1rgj"), Ju(r.src, i = ho(`/image/characters/${/*p*/
      n[17].characterId}/0/stock.png`)) || p(r, "src", i), p(r, "alt", ""), la(
        r,
        "stock-icon--lost",
        /*i*/
        n[19] >= /*stocks*/
        n[7](
          /*p*/
          n[17].post
        )
      );
    },
    m(l, u) {
      G(l, r, u);
    },
    p(l, u) {
      u & /*players*/
      32 && !Ju(r.src, i = ho(`/image/characters/${/*p*/
      l[17].characterId}/0/stock.png`)) && p(r, "src", i), u & /*stocks, players*/
      160 && la(
        r,
        "stock-icon--lost",
        /*i*/
        l[19] >= /*stocks*/
        l[7](
          /*p*/
          l[17].post
        )
      );
    },
    d(l) {
      l && O(r);
    }
  };
}
function Gc(n) {
  let r;
  function i(h, S) {
    return (
      /*p*/
      h[17].characterId != null ? q0 : J0
    );
  }
  let l = i(n), u = l(n);
  return {
    c() {
      u.c(), r = Pe();
    },
    m(h, S) {
      u.m(h, S), G(h, r, S);
    },
    p(h, S) {
      l === (l = i(h)) && u ? u.p(h, S) : (u.d(1), u = l(h), u && (u.c(), u.m(r.parentNode, r)));
    },
    d(h) {
      u.d(h), h && O(r);
    }
  };
}
function Uc(n) {
  let r, i = (
    /*pct*/
    n[6](
      /*p*/
      n[17].post
    ) + ""
  ), l, u;
  return {
    c() {
      r = Ke("span"), l = Yt(i), u = Ke("span"), u.textContent = "%", p(u, "class", "hud-pct-sign svelte-1so1rgj"), p(r, "class", "hud-percent svelte-1so1rgj");
    },
    m(h, S) {
      G(h, r, S), Z(r, l), Z(r, u);
    },
    p(h, S) {
      S & /*players*/
      32 && i !== (i = /*pct*/
      h[6](
        /*p*/
        h[17].post
      ) + "") && Dr(l, i);
    },
    d(h) {
      h && O(r);
    }
  };
}
function Nc(n) {
  let r, i = (
    /*p*/
    n[17].name + ""
  ), l;
  return {
    c() {
      r = Ke("span"), l = Yt(i), p(r, "class", "hud-name svelte-1so1rgj");
    },
    m(u, h) {
      G(u, r, h), Z(r, l);
    },
    p(u, h) {
      h & /*players*/
      32 && i !== (i = /*p*/
      u[17].name + "") && Dr(l, i);
    },
    d(u) {
      u && O(r);
    }
  };
}
function xc(n, r) {
  let i, l, u, h = (
    /*pct*/
    r[6](
      /*p*/
      r[17].post
    )
  ), S, w, T = Array(4), A = [];
  for (let L = 0; L < T.length; L += 1)
    A[L] = Gc(Kc(r, T, L));
  let d = Uc(r), g = (
    /*showNames*/
    r[2] && Nc(r)
  );
  return {
    key: n,
    first: null,
    c() {
      i = Ke("div"), l = Ke("span");
      for (let L = 0; L < A.length; L += 1)
        A[L].c();
      u = qe(), d.c(), S = qe(), g && g.c(), w = qe(), p(l, "class", "hud-stocks svelte-1so1rgj"), p(i, "class", "hud-player svelte-1so1rgj"), Wi(i, "left", 50 + /*i*/
      (r[19] - /*players*/
      (r[5].length - 1) / 2) * 22 + "%"), Wi(
        i,
        "--c",
        /*p*/
        r[17].color
      ), this.first = i;
    },
    m(L, y) {
      G(L, i, y), Z(i, l);
      for (let F = 0; F < A.length; F += 1)
        A[F] && A[F].m(l, null);
      Z(i, u), d.m(i, null), Z(i, S), g && g.m(i, null), Z(i, w);
    },
    p(L, y) {
      if (r = L, y & /*viewerAsset, players, stocks*/
      160) {
        T = Array(4);
        let F;
        for (F = 0; F < T.length; F += 1) {
          const B = Kc(r, T, F);
          A[F] ? A[F].p(B, y) : (A[F] = Gc(B), A[F].c(), A[F].m(l, null));
        }
        for (; F < A.length; F += 1)
          A[F].d(1);
        A.length = T.length;
      }
      y & /*players*/
      32 && Fr(h, h = /*pct*/
      r[6](
        /*p*/
        r[17].post
      )) ? (d.d(1), d = Uc(r), d.c(), d.m(i, S)) : d.p(r, y), /*showNames*/
      r[2] ? g ? g.p(r, y) : (g = Nc(r), g.c(), g.m(i, w)) : g && (g.d(1), g = null), y & /*players*/
      32 && Wi(i, "left", 50 + /*i*/
      (r[19] - /*players*/
      (r[5].length - 1) / 2) * 22 + "%"), y & /*players*/
      32 && Wi(
        i,
        "--c",
        /*p*/
        r[17].color
      );
    },
    d(L) {
      L && O(i), oa(A, L), d.d(L), g && g.d();
    }
  };
}
function X0(n) {
  let r, i, l, u, h, S, w, T, A = [], d = /* @__PURE__ */ new Map(), g = (
    /*showScore*/
    n[1] && Mc(n)
  ), L = (
    /*countdown*/
    n[3] && Pc(n)
  ), y = (
    /*players*/
    n[5]
  );
  const F = (B) => (
    /*p*/
    B[17].playerIndex
  );
  for (let B = 0; B < y.length; B += 1) {
    let v = Ic(n, y, B), I = F(v);
    d.set(I, A[B] = xc(I, v));
  }
  return {
    c() {
      r = Ke("div"), i = Ke("div"), l = Ke("div"), u = Yt(
        /*clockText*/
        n[4]
      ), h = qe(), g && g.c(), S = qe(), L && L.c(), w = qe(), T = Ke("div");
      for (let B = 0; B < A.length; B += 1)
        A[B].c();
      p(l, "class", "hud-timer svelte-1so1rgj"), p(i, "class", "hud-top svelte-1so1rgj"), p(T, "class", "hud-bottom svelte-1so1rgj"), p(r, "class", "live-hud-container svelte-1so1rgj");
    },
    m(B, v) {
      G(B, r, v), Z(r, i), Z(i, l), Z(l, u), Z(i, h), g && g.m(i, null), Z(r, S), L && L.m(r, null), Z(r, w), Z(r, T);
      for (let I = 0; I < A.length; I += 1)
        A[I] && A[I].m(T, null);
    },
    p(B, [v]) {
      v & /*clockText*/
      16 && Dr(
        u,
        /*clockText*/
        B[4]
      ), /*showScore*/
      B[1] ? g ? g.p(B, v) : (g = Mc(B), g.c(), g.m(i, null)) : g && (g.d(1), g = null), /*countdown*/
      B[3] ? L ? L.p(B, v) : (L = Pc(B), L.c(), L.m(r, w)) : L && (L.d(1), L = null), v & /*players, showNames, pct, Array, viewerAsset, stocks*/
      228 && (y = /*players*/
      B[5], A = ka(A, v, F, 1, B, y, d, T, Ri, xc, null, Ic));
    },
    i: Xe,
    o: Xe,
    d(B) {
      B && O(r), g && g.d(), L && L.d();
      for (let v = 0; v < A.length; v += 1)
        A[v].d();
    }
  };
}
function Z0(n, r) {
  return n ? !r || r <= 0 ? n : Math.max(0, n - r / 60) : 480;
}
function Q0(n, r, i) {
  let l, u, h, S, { settings: w } = r, { frame: T } = r, { p1Name: A = "Player 1" } = r, { p2Name: d = "Player 2" } = r, { p1Index: g = 0 } = r, { p2Index: L = 1 } = r, { score: y = [0, 0] } = r, { showScore: F = !0 } = r, { showNames: B = !0 } = r;
  const v = ["#ef4444", "#3b82f6", "#facc15", "#22c55e"], I = ["#ef4444", "#3b82f6", "#22c55e"], fe = (M) => (M == null ? void 0 : M.percent) != null ? Math.floor(M.percent) : 0, N = (M) => Math.max(0, (M == null ? void 0 : M.stocksRemaining) ?? 0);
  return n.$$set = (M) => {
    "settings" in M && i(8, w = M.settings), "frame" in M && i(9, T = M.frame), "p1Name" in M && i(10, A = M.p1Name), "p2Name" in M && i(11, d = M.p2Name), "p1Index" in M && i(12, g = M.p1Index), "p2Index" in M && i(13, L = M.p2Index), "score" in M && i(0, y = M.score), "showScore" in M && i(1, F = M.showScore), "showNames" in M && i(2, B = M.showNames);
  }, n.$$.update = () => {
    n.$$.dirty & /*settings, p1Index, p1Name, p2Index, p2Name, frame*/
    16128 && i(5, l = ((w == null ? void 0 : w.players) ?? []).filter((M) => (M == null ? void 0 : M.playerIndex) != null).map((M) => {
      var ne, te;
      return {
        ...M,
        port: M.playerIndex + 1,
        name: M.playerIndex === g ? A : M.playerIndex === L ? d : `P${M.playerIndex + 1}`,
        color: w != null && w.isTeams && M.teamId != null ? I[M.teamId] ?? "#fff" : v[M.playerIndex] ?? "#fff",
        post: (te = (ne = T == null ? void 0 : T.players) == null ? void 0 : ne[M.playerIndex]) == null ? void 0 : te.post
      };
    }).sort((M, ne) => M.playerIndex - ne.playerIndex)), n.$$.dirty & /*settings, frame*/
    768 && i(14, u = Z0(w == null ? void 0 : w.startingTimerSeconds, T == null ? void 0 : T.frame)), n.$$.dirty & /*clock*/
    16384 && i(4, h = `${Math.floor(u / 60)}:${String(Math.floor(u % 60)).padStart(2, "0")}`), n.$$.dirty & /*settings, clock*/
    16640 && i(3, S = w != null && w.startingTimerSeconds && u > 0 && u <= 5 ? Math.ceil(u) : null);
  }, [
    y,
    F,
    B,
    S,
    h,
    l,
    fe,
    N,
    w,
    T,
    A,
    d,
    g,
    L,
    u
  ];
}
class V0 extends Ra {
  constructor(r) {
    super(), Ea(
      this,
      r,
      Q0,
      X0,
      Fr,
      {
        settings: 8,
        frame: 9,
        p1Name: 10,
        p2Name: 11,
        p1Index: 12,
        p2Index: 13,
        score: 0,
        showScore: 1,
        showNames: 2
      },
      z0
    );
  }
}
function j0(n) {
  po(n, "svelte-nt3crq", ".replay-demo.svelte-nt3crq{display:flex;flex-direction:column;gap:0.6rem;width:100%;height:100%}.replay-stage.svelte-nt3crq{position:relative;flex:1;min-height:0}.replay-loading.svelte-nt3crq{display:flex;align-items:center;justify-content:center;width:100%;height:100%;opacity:0.5;font-size:0.85rem}.replay-controls.svelte-nt3crq{display:flex;align-items:center;gap:0.75rem}.replay-scrub.svelte-nt3crq{flex:1}.replay-frame.svelte-nt3crq{font-size:0.75rem;opacity:0.5;min-width:3rem;text-align:right}");
}
function $0(n) {
  let r;
  return {
    c() {
      r = Ke("div"), r.textContent = "Loading demo…", p(r, "class", "replay-loading svelte-nt3crq");
    },
    m(i, l) {
      G(i, r, l);
    },
    p: Xe,
    i: Xe,
    o: Xe,
    d(i) {
      i && O(r);
    }
  };
}
function e3(n) {
  let r, i, l, u;
  r = new Y0({
    props: {
      settings: (
        /*data*/
        n[3].settings
      ),
      frame: (
        /*current*/
        n[6]
      ),
      getStateOnFrame: (
        /*getStateOnFrame*/
        n[7]
      ),
      camera: (
        /*camera*/
        n[1]
      )
    }
  });
  let h = (
    /*hud*/
    n[2] && Yc(n)
  );
  return {
    c() {
      Mi(r.$$.fragment), i = qe(), h && h.c(), l = Pe();
    },
    m(S, w) {
      ba(r, S, w), G(S, i, w), h && h.m(S, w), G(S, l, w), u = !0;
    },
    p(S, w) {
      const T = {};
      w & /*data*/
      8 && (T.settings = /*data*/
      S[3].settings), w & /*current*/
      64 && (T.frame = /*current*/
      S[6]), w & /*camera*/
      2 && (T.camera = /*camera*/
      S[1]), r.$set(T), /*hud*/
      S[2] ? h ? (h.p(S, w), w & /*hud*/
      4 && xe(h, 1)) : (h = Yc(S), h.c(), xe(h, 1), h.m(l.parentNode, l)) : h && (va(), ut(h, 1, 1, () => {
        h = null;
      }), Wa());
    },
    i(S) {
      u || (xe(r.$$.fragment, S), xe(h), u = !0);
    },
    o(S) {
      ut(r.$$.fragment, S), ut(h), u = !1;
    },
    d(S) {
      Ha(r, S), S && O(i), h && h.d(S), S && O(l);
    }
  };
}
function Yc(n) {
  var l, u, h, S;
  let r, i;
  return r = new V0({
    props: {
      settings: (
        /*data*/
        n[3].settings
      ),
      frame: (
        /*current*/
        n[6]
      ),
      p1Index: (
        /*data*/
        ((u = (l = n[3].settings.players) == null ? void 0 : l[0]) == null ? void 0 : u.playerIndex) ?? 0
      ),
      p2Index: (
        /*data*/
        ((S = (h = n[3].settings.players) == null ? void 0 : h[1]) == null ? void 0 : S.playerIndex) ?? 1
      )
    }
  }), {
    c() {
      Mi(r.$$.fragment);
    },
    m(w, T) {
      ba(r, w, T), i = !0;
    },
    p(w, T) {
      var d, g, L, y;
      const A = {};
      T & /*data*/
      8 && (A.settings = /*data*/
      w[3].settings), T & /*current*/
      64 && (A.frame = /*current*/
      w[6]), T & /*data*/
      8 && (A.p1Index = /*data*/
      ((g = (d = w[3].settings.players) == null ? void 0 : d[0]) == null ? void 0 : g.playerIndex) ?? 0), T & /*data*/
      8 && (A.p2Index = /*data*/
      ((y = (L = w[3].settings.players) == null ? void 0 : L[1]) == null ? void 0 : y.playerIndex) ?? 1), r.$set(A);
    },
    i(w) {
      i || (xe(r.$$.fragment, w), i = !0);
    },
    o(w) {
      ut(r.$$.fragment, w), i = !1;
    },
    d(w) {
      Ha(r, w);
    }
  };
}
function zc(n) {
  var F;
  let r, i, l = (
    /*playing*/
    n[5] ? "Pause" : "Play"
  ), u, h, S, w, T, A, d = (
    /*current*/
    (((F = n[6]) == null ? void 0 : F.frame) ?? 0) + ""
  ), g, L, y;
  return {
    c() {
      r = Ke("div"), i = Ke("button"), u = Yt(l), h = qe(), S = Ke("input"), T = qe(), A = Ke("span"), g = Yt(d), p(i, "class", "btn text-sm h-8 px-4 border-secondary rounded"), p(S, "type", "range"), p(S, "min", "0"), p(S, "max", w = /*data*/
      n[3].frames.length - 1), p(S, "class", "replay-scrub svelte-nt3crq"), p(A, "class", "replay-frame svelte-nt3crq"), p(r, "class", "replay-controls svelte-nt3crq");
    },
    m(B, v) {
      G(B, r, v), Z(r, i), Z(i, u), Z(r, h), Z(r, S), qu(
        S,
        /*index*/
        n[4]
      ), Z(r, T), Z(r, A), Z(A, g), L || (y = [
        vi(
          i,
          "click",
          /*toggle*/
          n[9]
        ),
        vi(
          S,
          "change",
          /*input_change_input_handler*/
          n[13]
        ),
        vi(
          S,
          "input",
          /*input_change_input_handler*/
          n[13]
        ),
        vi(
          S,
          "input",
          /*stop*/
          n[8]
        )
      ], L = !0);
    },
    p(B, v) {
      var I;
      v & /*playing*/
      32 && l !== (l = /*playing*/
      B[5] ? "Pause" : "Play") && Dr(u, l), v & /*data*/
      8 && w !== (w = /*data*/
      B[3].frames.length - 1) && p(S, "max", w), v & /*index*/
      16 && qu(
        S,
        /*index*/
        B[4]
      ), v & /*current*/
      64 && d !== (d = /*current*/
      (((I = B[6]) == null ? void 0 : I.frame) ?? 0) + "") && Dr(g, d);
    },
    d(B) {
      B && O(r), L = !1, Pr(y);
    }
  };
}
function t3(n) {
  let r, i, l, u, h, S;
  const w = [e3, $0], T = [];
  function A(g, L) {
    return (
      /*data*/
      g[3] && /*current*/
      g[6] ? 0 : 1
    );
  }
  l = A(n), u = T[l] = w[l](n);
  let d = (
    /*controls*/
    n[0] && /*data*/
    n[3] && zc(n)
  );
  return {
    c() {
      r = Ke("div"), i = Ke("div"), u.c(), h = qe(), d && d.c(), p(i, "class", "replay-stage svelte-nt3crq"), p(r, "class", "replay-demo svelte-nt3crq");
    },
    m(g, L) {
      G(g, r, L), Z(r, i), T[l].m(i, null), Z(r, h), d && d.m(r, null), S = !0;
    },
    p(g, [L]) {
      let y = l;
      l = A(g), l === y ? T[l].p(g, L) : (va(), ut(T[y], 1, 1, () => {
        T[y] = null;
      }), Wa(), u = T[l], u ? u.p(g, L) : (u = T[l] = w[l](g), u.c()), xe(u, 1), u.m(i, null)), /*controls*/
      g[0] && /*data*/
      g[3] ? d ? d.p(g, L) : (d = zc(g), d.c(), d.m(r, null)) : d && (d.d(1), d = null);
    },
    i(g) {
      S || (xe(u), S = !0);
    },
    o(g) {
      ut(u), S = !1;
    },
    d(g) {
      g && O(r), T[l].d(), d && d.d();
    }
  };
}
function r3(n, r, i) {
  let l, { src: u = "/demo/sample-game.json" } = r, { autoplay: h = !0 } = r, { loop: S = !0 } = r, { controls: w = !1 } = r, { camera: T = "static" } = r, { hud: A = !1 } = r, d = null, g = 0, L = !1, y = /* @__PURE__ */ new Map(), F = null, B = 0, v = 0;
  const I = 1e3 / 60, fe = (x, le) => {
    const R = y.get(le), K = R == null ? void 0 : R.players[x];
    return K != null && K.post ? uh(K.post, K.pre ?? void 0, le) : void 0;
  };
  function N(x) {
    if (d) {
      for (B || (B = x), v += x - B, B = x; v >= I; )
        if (v -= I, i(4, g++, g), g >= d.frames.length)
          if (S)
            i(4, g = 0);
          else {
            i(4, g = d.frames.length - 1), ne();
            return;
          }
      F = requestAnimationFrame(N);
    }
  }
  function M() {
    L || !d || (i(5, L = !0), B = 0, v = 0, F = requestAnimationFrame(N));
  }
  function ne() {
    i(5, L = !1), F != null && cancelAnimationFrame(F), F = null;
  }
  function te() {
    L ? ne() : M();
  }
  Zc(async () => {
    try {
      const le = await (await fetch(u)).json();
      y = new Map(le.frames.map((R) => [R.frame ?? 0, R])), i(3, d = le), oh(le.settings.players.filter(Boolean).map((R) => so(R.characterId ?? 0, R.characterId ?? 0))), h && M();
    } catch (x) {
      console.warn("[ReplayDemo] failed to load", u, x);
    }
  }), Qc(ne);
  function V() {
    g = Yg(this.value), i(4, g);
  }
  return n.$$set = (x) => {
    "src" in x && i(10, u = x.src), "autoplay" in x && i(11, h = x.autoplay), "loop" in x && i(12, S = x.loop), "controls" in x && i(0, w = x.controls), "camera" in x && i(1, T = x.camera), "hud" in x && i(2, A = x.hud);
  }, n.$$.update = () => {
    n.$$.dirty & /*data, index*/
    24 && i(6, l = d == null ? void 0 : d.frames[g]);
  }, [
    w,
    T,
    A,
    d,
    g,
    L,
    l,
    fe,
    ne,
    te,
    u,
    h,
    S,
    V
  ];
}
class a3 extends Ra {
  constructor(r) {
    super(), Ea(
      this,
      r,
      r3,
      t3,
      Fr,
      {
        src: 10,
        autoplay: 11,
        loop: 12,
        controls: 0,
        camera: 1,
        hud: 2
      },
      j0
    );
  }
}
const hh = import.meta.url.replace(/[^/]*$/, "");
G1(hh);
document.querySelectorAll("[data-froggi-viewer]").forEach((n) => {
  new a3({ target: n, props: { src: `${hh}sample-game.json`, hud: !0, camera: "live", controls: !1 } });
});
