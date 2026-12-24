function it() {
}
function Ah(a) {
  return a();
}
function Uu() {
  return /* @__PURE__ */ Object.create(null);
}
function Sr(a) {
  a.forEach(Ah);
}
function mh(a) {
  return typeof a == "function";
}
function er(a, r) {
  return a != a ? r == r : a !== r || a && typeof a == "object" || typeof a == "function";
}
let pi;
function xu(a, r) {
  return pi || (pi = document.createElement("a")), pi.href = r, a === pi.href;
}
function sg(a) {
  return Object.keys(a).length === 0;
}
function pg(a, ...r) {
  if (a == null)
    return it;
  const n = a.subscribe(...r);
  return n.unsubscribe ? () => n.unsubscribe() : n;
}
function Sg(a, r, n) {
  a.$$.on_destroy.push(pg(r, n));
}
function Z(a, r) {
  a.appendChild(r);
}
function hl(a, r, n) {
  const o = wg(a);
  if (!o.getElementById(r)) {
    const c = qe("style");
    c.id = r, c.textContent = n, dg(o, c);
  }
}
function wg(a) {
  if (!a)
    return document;
  const r = a.getRootNode ? a.getRootNode() : a.ownerDocument;
  return r && r.host ? r : a.ownerDocument;
}
function dg(a, r) {
  return Z(a.head || a, r), r.sheet;
}
function ie(a, r, n) {
  a.insertBefore(r, n || null);
}
function re(a) {
  a.parentNode && a.parentNode.removeChild(a);
}
function dn(a, r) {
  for (let n = 0; n < a.length; n += 1)
    a[n] && a[n].d(r);
}
function qe(a) {
  return document.createElement(a);
}
function le(a) {
  return document.createElementNS("http://www.w3.org/2000/svg", a);
}
function fa(a) {
  return document.createTextNode(a);
}
function Ft() {
  return fa(" ");
}
function tt() {
  return fa("");
}
function Si(a, r, n, o) {
  return a.addEventListener(r, n, o), () => a.removeEventListener(r, n, o);
}
function m(a, r, n) {
  n == null ? a.removeAttribute(r) : a.getAttribute(r) !== n && a.setAttribute(r, n);
}
function gg(a) {
  return a === "" ? null : +a;
}
function Ag(a) {
  return Array.from(a.childNodes);
}
function ja(a, r) {
  r = "" + r, a.data !== r && (a.data = r);
}
function Yu(a, r) {
  a.value = r ?? "";
}
function wi(a, r, n, o) {
  n == null ? a.style.removeProperty(r) : a.style.setProperty(r, n, o ? "important" : "");
}
function xr(a, r, n) {
  a.classList[n ? "add" : "remove"](r);
}
let gn;
function pn(a) {
  gn = a;
}
function Lh() {
  if (!gn)
    throw new Error("Function called outside component initialization");
  return gn;
}
function Th(a) {
  Lh().$$.on_mount.push(a);
}
function yh(a) {
  Lh().$$.on_destroy.push(a);
}
const Kr = [], Vo = [];
let Pr = [];
const zu = [], mg = /* @__PURE__ */ Promise.resolve();
let jo = !1;
function Lg() {
  jo || (jo = !0, mg.then(Dh));
}
function el(a) {
  Pr.push(a);
}
const Zo = /* @__PURE__ */ new Set();
let Rr = 0;
function Dh() {
  if (Rr !== 0)
    return;
  const a = gn;
  do {
    try {
      for (; Rr < Kr.length; ) {
        const r = Kr[Rr];
        Rr++, pn(r), Tg(r.$$);
      }
    } catch (r) {
      throw Kr.length = 0, Rr = 0, r;
    }
    for (pn(null), Kr.length = 0, Rr = 0; Vo.length; )
      Vo.pop()();
    for (let r = 0; r < Pr.length; r += 1) {
      const n = Pr[r];
      Zo.has(n) || (Zo.add(n), n());
    }
    Pr.length = 0;
  } while (Kr.length);
  for (; zu.length; )
    zu.pop()();
  jo = !1, Zo.clear(), pn(a);
}
function Tg(a) {
  if (a.fragment !== null) {
    a.update(), Sr(a.before_update);
    const r = a.dirty;
    a.dirty = [-1], a.fragment && a.fragment.p(a.ctx, r), a.after_update.forEach(el);
  }
}
function yg(a) {
  const r = [], n = [];
  Pr.forEach((o) => a.indexOf(o) === -1 ? r.push(o) : n.push(o)), n.forEach((o) => o()), Pr = r;
}
const Ti = /* @__PURE__ */ new Set();
let pr;
function $a() {
  pr = {
    r: 0,
    c: [],
    p: pr
    // parent group
  };
}
function Va() {
  pr.r || Sr(pr.c), pr = pr.p;
}
function Ee(a, r) {
  a && a.i && (Ti.delete(a), a.i(r));
}
function Qe(a, r, n, o) {
  if (a && a.o) {
    if (Ti.has(a))
      return;
    Ti.add(a), pr.c.push(() => {
      Ti.delete(a), o && (n && a.d(1), o());
    }), a.o(r);
  } else
    o && o();
}
function tl(a, r) {
  a.d(1), r.delete(a.key);
}
function Zu(a, r) {
  Qe(a, 1, 1, () => {
    r.delete(a.key);
  });
}
function sn(a, r, n, o, c, f, s, S, w, g, L, A) {
  let y = a.length, k = f.length, v = y;
  const C = {};
  for (; v--; )
    C[a[v].key] = v;
  const H = [], M = /* @__PURE__ */ new Map(), X = /* @__PURE__ */ new Map(), V = [];
  for (v = k; v--; ) {
    const j = A(c, f, v), Y = n(j);
    let de = s.get(Y);
    de ? o && V.push(() => de.p(j, r)) : (de = g(Y, j), de.c()), M.set(Y, H[v] = de), Y in C && X.set(Y, Math.abs(v - C[Y]));
  }
  const Ae = /* @__PURE__ */ new Set(), O = /* @__PURE__ */ new Set();
  function $(j) {
    Ee(j, 1), j.m(S, L), s.set(j.key, j), L = j.first, k--;
  }
  for (; y && k; ) {
    const j = H[k - 1], Y = a[y - 1], de = j.key, R = Y.key;
    j === Y ? (L = j.first, y--, k--) : M.has(R) ? !s.has(de) || Ae.has(de) ? $(j) : O.has(R) ? y-- : X.get(de) > X.get(R) ? (O.add(de), $(j)) : (Ae.add(R), y--) : (w(Y, s), y--);
  }
  for (; y--; ) {
    const j = a[y];
    M.has(j.key) || w(j, s);
  }
  for (; k; )
    $(H[k - 1]);
  return Sr(V), H;
}
function zr(a) {
  a && a.c();
}
function wr(a, r, n, o) {
  const { fragment: c, after_update: f } = a.$$;
  c && c.m(r, n), o || el(() => {
    const s = a.$$.on_mount.map(Ah).filter(mh);
    a.$$.on_destroy ? a.$$.on_destroy.push(...s) : Sr(s), a.$$.on_mount = [];
  }), f.forEach(el);
}
function dr(a, r) {
  const n = a.$$;
  n.fragment !== null && (yg(n.after_update), Sr(n.on_destroy), n.fragment && n.fragment.d(r), n.on_destroy = n.fragment = null, n.ctx = []);
}
function Dg(a, r) {
  a.$$.dirty[0] === -1 && (Kr.push(a), Lg(), a.$$.dirty.fill(0)), a.$$.dirty[r / 31 | 0] |= 1 << r % 31;
}
function An(a, r, n, o, c, f, s, S = [-1]) {
  const w = gn;
  pn(a);
  const g = a.$$ = {
    fragment: null,
    ctx: [],
    // state
    props: f,
    update: it,
    not_equal: c,
    bound: Uu(),
    // lifecycle
    on_mount: [],
    on_destroy: [],
    on_disconnect: [],
    before_update: [],
    after_update: [],
    context: new Map(r.context || (w ? w.$$.context : [])),
    // everything else
    callbacks: Uu(),
    dirty: S,
    skip_bound: !1,
    root: r.target || w.$$.root
  };
  s && s(g.root);
  let L = !1;
  if (g.ctx = n ? n(a, r.props || {}, (A, y, ...k) => {
    const v = k.length ? k[0] : y;
    return g.ctx && c(g.ctx[A], g.ctx[A] = v) && (!g.skip_bound && g.bound[A] && g.bound[A](v), L && Dg(a, A)), y;
  }) : [], g.update(), L = !0, Sr(g.before_update), g.fragment = o ? o(g.ctx) : !1, r.target) {
    if (r.hydrate) {
      const A = Ag(r.target);
      g.fragment && g.fragment.l(A), A.forEach(re);
    } else
      g.fragment && g.fragment.c();
    r.intro && Ee(a.$$.fragment), wr(a, r.target, r.anchor, r.customElement), Dh();
  }
  pn(w);
}
class mn {
  $destroy() {
    dr(this, 1), this.$destroy = it;
  }
  $on(r, n) {
    if (!mh(n))
      return it;
    const o = this.$$.callbacks[r] || (this.$$.callbacks[r] = []);
    return o.push(n), () => {
      const c = o.indexOf(n);
      c !== -1 && o.splice(c, 1);
    };
  }
  $set(r) {
    this.$$set && !sg(r) && (this.$$.skip_bound = !0, this.$$set(r), this.$$.skip_bound = !1);
  }
}
const sl = {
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
    getRandallPosition: (a) => {
      const r = (a + 1200) % 1200, n = 11.9;
      if (r > 476 && r < 1016) {
        const S = 101.235443115234, w = -0.35484, g = r - 477, L = -13.64989, A = [S - n + w * g, L], y = [S + w * g, L];
        return [A, y];
      }
      if (r > 1022 && r < 1069) {
        const S = -15.2778692245483, w = -0.354839325, g = r - 1023, L = S + w * g;
        return [[-103.6, L], [-91.7, L]];
      }
      if (r > 1075 || r < 416) {
        const S = -101.850006103516, w = 0.35484, g = r + (r < 416 ? 125 : -1076), L = -33.2489, A = [S + w * g, L], y = [S + n + w * g, L];
        return [A, y];
      }
      if (r > 423 && r < 469) {
        const S = -31.16023254394531, w = 0.354839325, g = r - 424, L = S + w * g;
        return [[91.35, L], [103.25, L]];
      }
      const o = {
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
      if (!o)
        return;
      const c = o[0], f = [o[1], c], s = [o[1] + n, c];
      return [f, s];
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
var hn = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, ki = { exports: {} };
/**
 * @license
 * Lodash <https://lodash.com/>
 * Copyright OpenJS Foundation and other contributors <https://openjsf.org/>
 * Released under MIT license <https://lodash.com/license>
 * Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
 * Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
 */
ki.exports;
(function(a, r) {
  (function() {
    var n, o = "4.17.21", c = 200, f = "Unsupported core-js use. Try https://npms.io/search?q=ponyfill.", s = "Expected a function", S = "Invalid `variable` option passed into `_.template`", w = "__lodash_hash_undefined__", g = 500, L = "__lodash_placeholder__", A = 1, y = 2, k = 4, v = 1, C = 2, H = 1, M = 2, X = 4, V = 8, Ae = 16, O = 32, $ = 64, j = 128, Y = 256, de = 512, R = 30, N = "...", z = 800, Ne = 16, ze = 1, At = 2, Te = 3, at = 1 / 0, ht = 9007199254740991, Ut = 17976931348623157e292, Ka = 0 / 0, mt = 4294967295, pa = mt - 1, xt = mt >>> 1, Ta = [
      ["ary", j],
      ["bind", H],
      ["bindKey", M],
      ["curry", V],
      ["curryRight", Ae],
      ["flip", de],
      ["partial", O],
      ["partialRight", $],
      ["rearg", Y]
    ], ot = "[object Arguments]", st = "[object Array]", Na = "[object AsyncFunction]", Yt = "[object Boolean]", Wt = "[object Date]", Ar = "[object DOMException]", ya = "[object Error]", Lt = "[object Function]", Oa = "[object GeneratorFunction]", lt = "[object Map]", Da = "[object Number]", bi = "[object Null]", pt = "[object Object]", Tn = "[object Promise]", Hi = "[object Proxy]", tr = "[object RegExp]", bt = "[object Set]", q = "[object String]", J = "[object Symbol]", ue = "[object Undefined]", ke = "[object WeakMap]", U = "[object WeakSet]", he = "[object ArrayBuffer]", ye = "[object DataView]", We = "[object Float32Array]", je = "[object Float64Array]", Ue = "[object Int8Array]", Re = "[object Int16Array]", Xe = "[object Int32Array]", ct = "[object Uint8Array]", Ht = "[object Uint8ClampedArray]", ra = "[object Uint16Array]", St = "[object Uint32Array]", _a = /\b__p \+= '';/g, mr = /\b(__p \+=) '' \+/g, Tt = /(__e\(.*?\)|\b__t\)) \+\n'';/g, Jr = /&(?:amp|lt|gt|quot|#39);/g, ar = /[&<>"']/g, qr = RegExp(Jr.source), Lr = RegExp(ar.source), ka = /<%-([\s\S]+?)%>/g, Fa = /<%([\s\S]+?)%>/g, rr = /<%=([\s\S]+?)%>/g, yn = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, Dn = /^\w*$/, _n = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, Ei = /[\\^$.*+?()[\]{}|]/g, xh = RegExp(Ei.source), Mi = /^\s+/, Yh = /\s/, zh = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, Zh = /\{\n\/\* \[wrapped with (.+)\] \*/, Jh = /,? & /, qh = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, Qh = /[()=,{}\[\]\/\s]/, Xh = /\\(\\)?/g, $h = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, dl = /\w*$/, Vh = /^[-+]0x[0-9a-f]+$/i, jh = /^0b[01]+$/i, es = /^\[object .+?Constructor\]$/, ts = /^0o[0-7]+$/i, as = /^(?:0|[1-9]\d*)$/, rs = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, kn = /($^)/, ns = /['\n\r\u2028\u2029\\]/g, Fn = "\\ud800-\\udfff", is = "\\u0300-\\u036f", os = "\\ufe20-\\ufe2f", ls = "\\u20d0-\\u20ff", gl = is + os + ls, Al = "\\u2700-\\u27bf", ml = "a-z\\xdf-\\xf6\\xf8-\\xff", cs = "\\xac\\xb1\\xd7\\xf7", us = "\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf", fs = "\\u2000-\\u206f", hs = " \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", Ll = "A-Z\\xc0-\\xd6\\xd8-\\xde", Tl = "\\ufe0e\\ufe0f", yl = cs + us + fs + hs, Ri = "['’]", ss = "[" + Fn + "]", Dl = "[" + yl + "]", Cn = "[" + gl + "]", _l = "\\d+", ps = "[" + Al + "]", kl = "[" + ml + "]", Fl = "[^" + Fn + yl + _l + Al + ml + Ll + "]", Ii = "\\ud83c[\\udffb-\\udfff]", Ss = "(?:" + Cn + "|" + Ii + ")", Cl = "[^" + Fn + "]", Ki = "(?:\\ud83c[\\udde6-\\uddff]){2}", Ni = "[\\ud800-\\udbff][\\udc00-\\udfff]", Tr = "[" + Ll + "]", vl = "\\u200d", Bl = "(?:" + kl + "|" + Fl + ")", ws = "(?:" + Tr + "|" + Fl + ")", Wl = "(?:" + Ri + "(?:d|ll|m|re|s|t|ve))?", bl = "(?:" + Ri + "(?:D|LL|M|RE|S|T|VE))?", Hl = Ss + "?", El = "[" + Tl + "]?", ds = "(?:" + vl + "(?:" + [Cl, Ki, Ni].join("|") + ")" + El + Hl + ")*", gs = "\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])", As = "\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])", Ml = El + Hl + ds, ms = "(?:" + [ps, Ki, Ni].join("|") + ")" + Ml, Ls = "(?:" + [Cl + Cn + "?", Cn, Ki, Ni, ss].join("|") + ")", Ts = RegExp(Ri, "g"), ys = RegExp(Cn, "g"), Oi = RegExp(Ii + "(?=" + Ii + ")|" + Ls + Ml, "g"), Ds = RegExp([
      Tr + "?" + kl + "+" + Wl + "(?=" + [Dl, Tr, "$"].join("|") + ")",
      ws + "+" + bl + "(?=" + [Dl, Tr + Bl, "$"].join("|") + ")",
      Tr + "?" + Bl + "+" + Wl,
      Tr + "+" + bl,
      As,
      gs,
      _l,
      ms
    ].join("|"), "g"), _s = RegExp("[" + vl + Fn + gl + Tl + "]"), ks = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, Fs = [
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
    ], Cs = -1, Ie = {};
    Ie[We] = Ie[je] = Ie[Ue] = Ie[Re] = Ie[Xe] = Ie[ct] = Ie[Ht] = Ie[ra] = Ie[St] = !0, Ie[ot] = Ie[st] = Ie[he] = Ie[Yt] = Ie[ye] = Ie[Wt] = Ie[ya] = Ie[Lt] = Ie[lt] = Ie[Da] = Ie[pt] = Ie[tr] = Ie[bt] = Ie[q] = Ie[ke] = !1;
    var Me = {};
    Me[ot] = Me[st] = Me[he] = Me[ye] = Me[Yt] = Me[Wt] = Me[We] = Me[je] = Me[Ue] = Me[Re] = Me[Xe] = Me[lt] = Me[Da] = Me[pt] = Me[tr] = Me[bt] = Me[q] = Me[J] = Me[ct] = Me[Ht] = Me[ra] = Me[St] = !0, Me[ya] = Me[Lt] = Me[ke] = !1;
    var vs = {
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
    }, Bs = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }, Ws = {
      "&amp;": "&",
      "&lt;": "<",
      "&gt;": ">",
      "&quot;": '"',
      "&#39;": "'"
    }, bs = {
      "\\": "\\",
      "'": "'",
      "\n": "n",
      "\r": "r",
      "\u2028": "u2028",
      "\u2029": "u2029"
    }, Hs = parseFloat, Es = parseInt, Rl = typeof hn == "object" && hn && hn.Object === Object && hn, Ms = typeof self == "object" && self && self.Object === Object && self, rt = Rl || Ms || Function("return this")(), Pi = r && !r.nodeType && r, nr = Pi && !0 && a && !a.nodeType && a, Il = nr && nr.exports === Pi, Gi = Il && Rl.process, zt = function() {
      try {
        var D = nr && nr.require && nr.require("util").types;
        return D || Gi && Gi.binding && Gi.binding("util");
      } catch {
      }
    }(), Kl = zt && zt.isArrayBuffer, Nl = zt && zt.isDate, Ol = zt && zt.isMap, Pl = zt && zt.isRegExp, Gl = zt && zt.isSet, Ul = zt && zt.isTypedArray;
    function Et(D, B, F) {
      switch (F.length) {
        case 0:
          return D.call(B);
        case 1:
          return D.call(B, F[0]);
        case 2:
          return D.call(B, F[0], F[1]);
        case 3:
          return D.call(B, F[0], F[1], F[2]);
      }
      return D.apply(B, F);
    }
    function Rs(D, B, F, G) {
      for (var ce = -1, Fe = D == null ? 0 : D.length; ++ce < Fe; ) {
        var $e = D[ce];
        B(G, $e, F($e), D);
      }
      return G;
    }
    function Zt(D, B) {
      for (var F = -1, G = D == null ? 0 : D.length; ++F < G && B(D[F], F, D) !== !1; )
        ;
      return D;
    }
    function Is(D, B) {
      for (var F = D == null ? 0 : D.length; F-- && B(D[F], F, D) !== !1; )
        ;
      return D;
    }
    function xl(D, B) {
      for (var F = -1, G = D == null ? 0 : D.length; ++F < G; )
        if (!B(D[F], F, D))
          return !1;
      return !0;
    }
    function Pa(D, B) {
      for (var F = -1, G = D == null ? 0 : D.length, ce = 0, Fe = []; ++F < G; ) {
        var $e = D[F];
        B($e, F, D) && (Fe[ce++] = $e);
      }
      return Fe;
    }
    function vn(D, B) {
      var F = D == null ? 0 : D.length;
      return !!F && yr(D, B, 0) > -1;
    }
    function Ui(D, B, F) {
      for (var G = -1, ce = D == null ? 0 : D.length; ++G < ce; )
        if (F(B, D[G]))
          return !0;
      return !1;
    }
    function Oe(D, B) {
      for (var F = -1, G = D == null ? 0 : D.length, ce = Array(G); ++F < G; )
        ce[F] = B(D[F], F, D);
      return ce;
    }
    function Ga(D, B) {
      for (var F = -1, G = B.length, ce = D.length; ++F < G; )
        D[ce + F] = B[F];
      return D;
    }
    function xi(D, B, F, G) {
      var ce = -1, Fe = D == null ? 0 : D.length;
      for (G && Fe && (F = D[++ce]); ++ce < Fe; )
        F = B(F, D[ce], ce, D);
      return F;
    }
    function Ks(D, B, F, G) {
      var ce = D == null ? 0 : D.length;
      for (G && ce && (F = D[--ce]); ce--; )
        F = B(F, D[ce], ce, D);
      return F;
    }
    function Yi(D, B) {
      for (var F = -1, G = D == null ? 0 : D.length; ++F < G; )
        if (B(D[F], F, D))
          return !0;
      return !1;
    }
    var Ns = zi("length");
    function Os(D) {
      return D.split("");
    }
    function Ps(D) {
      return D.match(qh) || [];
    }
    function Yl(D, B, F) {
      var G;
      return F(D, function(ce, Fe, $e) {
        if (B(ce, Fe, $e))
          return G = Fe, !1;
      }), G;
    }
    function Bn(D, B, F, G) {
      for (var ce = D.length, Fe = F + (G ? 1 : -1); G ? Fe-- : ++Fe < ce; )
        if (B(D[Fe], Fe, D))
          return Fe;
      return -1;
    }
    function yr(D, B, F) {
      return B === B ? Vs(D, B, F) : Bn(D, zl, F);
    }
    function Gs(D, B, F, G) {
      for (var ce = F - 1, Fe = D.length; ++ce < Fe; )
        if (G(D[ce], B))
          return ce;
      return -1;
    }
    function zl(D) {
      return D !== D;
    }
    function Zl(D, B) {
      var F = D == null ? 0 : D.length;
      return F ? Ji(D, B) / F : Ka;
    }
    function zi(D) {
      return function(B) {
        return B == null ? n : B[D];
      };
    }
    function Zi(D) {
      return function(B) {
        return D == null ? n : D[B];
      };
    }
    function Jl(D, B, F, G, ce) {
      return ce(D, function(Fe, $e, He) {
        F = G ? (G = !1, Fe) : B(F, Fe, $e, He);
      }), F;
    }
    function Us(D, B) {
      var F = D.length;
      for (D.sort(B); F--; )
        D[F] = D[F].value;
      return D;
    }
    function Ji(D, B) {
      for (var F, G = -1, ce = D.length; ++G < ce; ) {
        var Fe = B(D[G]);
        Fe !== n && (F = F === n ? Fe : F + Fe);
      }
      return F;
    }
    function qi(D, B) {
      for (var F = -1, G = Array(D); ++F < D; )
        G[F] = B(F);
      return G;
    }
    function xs(D, B) {
      return Oe(B, function(F) {
        return [F, D[F]];
      });
    }
    function ql(D) {
      return D && D.slice(0, Vl(D) + 1).replace(Mi, "");
    }
    function Mt(D) {
      return function(B) {
        return D(B);
      };
    }
    function Qi(D, B) {
      return Oe(B, function(F) {
        return D[F];
      });
    }
    function Qr(D, B) {
      return D.has(B);
    }
    function Ql(D, B) {
      for (var F = -1, G = D.length; ++F < G && yr(B, D[F], 0) > -1; )
        ;
      return F;
    }
    function Xl(D, B) {
      for (var F = D.length; F-- && yr(B, D[F], 0) > -1; )
        ;
      return F;
    }
    function Ys(D, B) {
      for (var F = D.length, G = 0; F--; )
        D[F] === B && ++G;
      return G;
    }
    var zs = Zi(vs), Zs = Zi(Bs);
    function Js(D) {
      return "\\" + bs[D];
    }
    function qs(D, B) {
      return D == null ? n : D[B];
    }
    function Dr(D) {
      return _s.test(D);
    }
    function Qs(D) {
      return ks.test(D);
    }
    function Xs(D) {
      for (var B, F = []; !(B = D.next()).done; )
        F.push(B.value);
      return F;
    }
    function Xi(D) {
      var B = -1, F = Array(D.size);
      return D.forEach(function(G, ce) {
        F[++B] = [ce, G];
      }), F;
    }
    function $l(D, B) {
      return function(F) {
        return D(B(F));
      };
    }
    function Ua(D, B) {
      for (var F = -1, G = D.length, ce = 0, Fe = []; ++F < G; ) {
        var $e = D[F];
        ($e === B || $e === L) && (D[F] = L, Fe[ce++] = F);
      }
      return Fe;
    }
    function Wn(D) {
      var B = -1, F = Array(D.size);
      return D.forEach(function(G) {
        F[++B] = G;
      }), F;
    }
    function $s(D) {
      var B = -1, F = Array(D.size);
      return D.forEach(function(G) {
        F[++B] = [G, G];
      }), F;
    }
    function Vs(D, B, F) {
      for (var G = F - 1, ce = D.length; ++G < ce; )
        if (D[G] === B)
          return G;
      return -1;
    }
    function js(D, B, F) {
      for (var G = F + 1; G--; )
        if (D[G] === B)
          return G;
      return G;
    }
    function _r(D) {
      return Dr(D) ? tp(D) : Ns(D);
    }
    function na(D) {
      return Dr(D) ? ap(D) : Os(D);
    }
    function Vl(D) {
      for (var B = D.length; B-- && Yh.test(D.charAt(B)); )
        ;
      return B;
    }
    var ep = Zi(Ws);
    function tp(D) {
      for (var B = Oi.lastIndex = 0; Oi.test(D); )
        ++B;
      return B;
    }
    function ap(D) {
      return D.match(Oi) || [];
    }
    function rp(D) {
      return D.match(Ds) || [];
    }
    var np = function D(B) {
      B = B == null ? rt : kr.defaults(rt.Object(), B, kr.pick(rt, Fs));
      var F = B.Array, G = B.Date, ce = B.Error, Fe = B.Function, $e = B.Math, He = B.Object, $i = B.RegExp, ip = B.String, Jt = B.TypeError, bn = F.prototype, op = Fe.prototype, Fr = He.prototype, Hn = B["__core-js_shared__"], En = op.toString, be = Fr.hasOwnProperty, lp = 0, jl = function() {
        var e = /[^.]+$/.exec(Hn && Hn.keys && Hn.keys.IE_PROTO || "");
        return e ? "Symbol(src)_1." + e : "";
      }(), Mn = Fr.toString, cp = En.call(He), up = rt._, fp = $i(
        "^" + En.call(be).replace(Ei, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
      ), Rn = Il ? B.Buffer : n, xa = B.Symbol, In = B.Uint8Array, ec = Rn ? Rn.allocUnsafe : n, Kn = $l(He.getPrototypeOf, He), tc = He.create, ac = Fr.propertyIsEnumerable, Nn = bn.splice, rc = xa ? xa.isConcatSpreadable : n, Xr = xa ? xa.iterator : n, ir = xa ? xa.toStringTag : n, On = function() {
        try {
          var e = fr(He, "defineProperty");
          return e({}, "", {}), e;
        } catch {
        }
      }(), hp = B.clearTimeout !== rt.clearTimeout && B.clearTimeout, sp = G && G.now !== rt.Date.now && G.now, pp = B.setTimeout !== rt.setTimeout && B.setTimeout, Pn = $e.ceil, Gn = $e.floor, Vi = He.getOwnPropertySymbols, Sp = Rn ? Rn.isBuffer : n, nc = B.isFinite, wp = bn.join, dp = $l(He.keys, He), Ve = $e.max, ut = $e.min, gp = G.now, Ap = B.parseInt, ic = $e.random, mp = bn.reverse, ji = fr(B, "DataView"), $r = fr(B, "Map"), eo = fr(B, "Promise"), Cr = fr(B, "Set"), Vr = fr(B, "WeakMap"), jr = fr(He, "create"), Un = Vr && new Vr(), vr = {}, Lp = hr(ji), Tp = hr($r), yp = hr(eo), Dp = hr(Cr), _p = hr(Vr), xn = xa ? xa.prototype : n, en = xn ? xn.valueOf : n, oc = xn ? xn.toString : n;
      function h(e) {
        if (xe(e) && !fe(e) && !(e instanceof me)) {
          if (e instanceof qt)
            return e;
          if (be.call(e, "__wrapped__"))
            return lu(e);
        }
        return new qt(e);
      }
      var Br = function() {
        function e() {
        }
        return function(t) {
          if (!Pe(t))
            return {};
          if (tc)
            return tc(t);
          e.prototype = t;
          var i = new e();
          return e.prototype = n, i;
        };
      }();
      function Yn() {
      }
      function qt(e, t) {
        this.__wrapped__ = e, this.__actions__ = [], this.__chain__ = !!t, this.__index__ = 0, this.__values__ = n;
      }
      h.templateSettings = {
        /**
         * Used to detect `data` property values to be HTML-escaped.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        escape: ka,
        /**
         * Used to detect code to be evaluated.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        evaluate: Fa,
        /**
         * Used to detect `data` property values to inject.
         *
         * @memberOf _.templateSettings
         * @type {RegExp}
         */
        interpolate: rr,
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
          _: h
        }
      }, h.prototype = Yn.prototype, h.prototype.constructor = h, qt.prototype = Br(Yn.prototype), qt.prototype.constructor = qt;
      function me(e) {
        this.__wrapped__ = e, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, this.__iteratees__ = [], this.__takeCount__ = mt, this.__views__ = [];
      }
      function kp() {
        var e = new me(this.__wrapped__);
        return e.__actions__ = yt(this.__actions__), e.__dir__ = this.__dir__, e.__filtered__ = this.__filtered__, e.__iteratees__ = yt(this.__iteratees__), e.__takeCount__ = this.__takeCount__, e.__views__ = yt(this.__views__), e;
      }
      function Fp() {
        if (this.__filtered__) {
          var e = new me(this);
          e.__dir__ = -1, e.__filtered__ = !0;
        } else
          e = this.clone(), e.__dir__ *= -1;
        return e;
      }
      function Cp() {
        var e = this.__wrapped__.value(), t = this.__dir__, i = fe(e), l = t < 0, u = i ? e.length : 0, p = OS(0, u, this.__views__), d = p.start, T = p.end, _ = T - d, W = l ? T : d - 1, b = this.__iteratees__, E = b.length, P = 0, x = ut(_, this.__takeCount__);
        if (!i || !l && u == _ && x == _)
          return Wc(e, this.__actions__);
        var te = [];
        e:
          for (; _-- && P < x; ) {
            W += t;
            for (var pe = -1, ae = e[W]; ++pe < E; ) {
              var ge = b[pe], Le = ge.iteratee, Kt = ge.type, gt = Le(ae);
              if (Kt == At)
                ae = gt;
              else if (!gt) {
                if (Kt == ze)
                  continue e;
                break e;
              }
            }
            te[P++] = ae;
          }
        return te;
      }
      me.prototype = Br(Yn.prototype), me.prototype.constructor = me;
      function or(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.clear(); ++t < i; ) {
          var l = e[t];
          this.set(l[0], l[1]);
        }
      }
      function vp() {
        this.__data__ = jr ? jr(null) : {}, this.size = 0;
      }
      function Bp(e) {
        var t = this.has(e) && delete this.__data__[e];
        return this.size -= t ? 1 : 0, t;
      }
      function Wp(e) {
        var t = this.__data__;
        if (jr) {
          var i = t[e];
          return i === w ? n : i;
        }
        return be.call(t, e) ? t[e] : n;
      }
      function bp(e) {
        var t = this.__data__;
        return jr ? t[e] !== n : be.call(t, e);
      }
      function Hp(e, t) {
        var i = this.__data__;
        return this.size += this.has(e) ? 0 : 1, i[e] = jr && t === n ? w : t, this;
      }
      or.prototype.clear = vp, or.prototype.delete = Bp, or.prototype.get = Wp, or.prototype.has = bp, or.prototype.set = Hp;
      function Ca(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.clear(); ++t < i; ) {
          var l = e[t];
          this.set(l[0], l[1]);
        }
      }
      function Ep() {
        this.__data__ = [], this.size = 0;
      }
      function Mp(e) {
        var t = this.__data__, i = zn(t, e);
        if (i < 0)
          return !1;
        var l = t.length - 1;
        return i == l ? t.pop() : Nn.call(t, i, 1), --this.size, !0;
      }
      function Rp(e) {
        var t = this.__data__, i = zn(t, e);
        return i < 0 ? n : t[i][1];
      }
      function Ip(e) {
        return zn(this.__data__, e) > -1;
      }
      function Kp(e, t) {
        var i = this.__data__, l = zn(i, e);
        return l < 0 ? (++this.size, i.push([e, t])) : i[l][1] = t, this;
      }
      Ca.prototype.clear = Ep, Ca.prototype.delete = Mp, Ca.prototype.get = Rp, Ca.prototype.has = Ip, Ca.prototype.set = Kp;
      function va(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.clear(); ++t < i; ) {
          var l = e[t];
          this.set(l[0], l[1]);
        }
      }
      function Np() {
        this.size = 0, this.__data__ = {
          hash: new or(),
          map: new ($r || Ca)(),
          string: new or()
        };
      }
      function Op(e) {
        var t = ri(this, e).delete(e);
        return this.size -= t ? 1 : 0, t;
      }
      function Pp(e) {
        return ri(this, e).get(e);
      }
      function Gp(e) {
        return ri(this, e).has(e);
      }
      function Up(e, t) {
        var i = ri(this, e), l = i.size;
        return i.set(e, t), this.size += i.size == l ? 0 : 1, this;
      }
      va.prototype.clear = Np, va.prototype.delete = Op, va.prototype.get = Pp, va.prototype.has = Gp, va.prototype.set = Up;
      function lr(e) {
        var t = -1, i = e == null ? 0 : e.length;
        for (this.__data__ = new va(); ++t < i; )
          this.add(e[t]);
      }
      function xp(e) {
        return this.__data__.set(e, w), this;
      }
      function Yp(e) {
        return this.__data__.has(e);
      }
      lr.prototype.add = lr.prototype.push = xp, lr.prototype.has = Yp;
      function ia(e) {
        var t = this.__data__ = new Ca(e);
        this.size = t.size;
      }
      function zp() {
        this.__data__ = new Ca(), this.size = 0;
      }
      function Zp(e) {
        var t = this.__data__, i = t.delete(e);
        return this.size = t.size, i;
      }
      function Jp(e) {
        return this.__data__.get(e);
      }
      function qp(e) {
        return this.__data__.has(e);
      }
      function Qp(e, t) {
        var i = this.__data__;
        if (i instanceof Ca) {
          var l = i.__data__;
          if (!$r || l.length < c - 1)
            return l.push([e, t]), this.size = ++i.size, this;
          i = this.__data__ = new va(l);
        }
        return i.set(e, t), this.size = i.size, this;
      }
      ia.prototype.clear = zp, ia.prototype.delete = Zp, ia.prototype.get = Jp, ia.prototype.has = qp, ia.prototype.set = Qp;
      function lc(e, t) {
        var i = fe(e), l = !i && sr(e), u = !i && !l && qa(e), p = !i && !l && !u && Er(e), d = i || l || u || p, T = d ? qi(e.length, ip) : [], _ = T.length;
        for (var W in e)
          (t || be.call(e, W)) && !(d && // Safari 9 has enumerable `arguments.length` in strict mode.
          (W == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
          u && (W == "offset" || W == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
          p && (W == "buffer" || W == "byteLength" || W == "byteOffset") || // Skip index properties.
          Ha(W, _))) && T.push(W);
        return T;
      }
      function cc(e) {
        var t = e.length;
        return t ? e[ho(0, t - 1)] : n;
      }
      function Xp(e, t) {
        return ni(yt(e), cr(t, 0, e.length));
      }
      function $p(e) {
        return ni(yt(e));
      }
      function to(e, t, i) {
        (i !== n && !oa(e[t], i) || i === n && !(t in e)) && Ba(e, t, i);
      }
      function tn(e, t, i) {
        var l = e[t];
        (!(be.call(e, t) && oa(l, i)) || i === n && !(t in e)) && Ba(e, t, i);
      }
      function zn(e, t) {
        for (var i = e.length; i--; )
          if (oa(e[i][0], t))
            return i;
        return -1;
      }
      function Vp(e, t, i, l) {
        return Ya(e, function(u, p, d) {
          t(l, u, i(u), d);
        }), l;
      }
      function uc(e, t) {
        return e && wa(t, et(t), e);
      }
      function jp(e, t) {
        return e && wa(t, _t(t), e);
      }
      function Ba(e, t, i) {
        t == "__proto__" && On ? On(e, t, {
          configurable: !0,
          enumerable: !0,
          value: i,
          writable: !0
        }) : e[t] = i;
      }
      function ao(e, t) {
        for (var i = -1, l = t.length, u = F(l), p = e == null; ++i < l; )
          u[i] = p ? n : Ko(e, t[i]);
        return u;
      }
      function cr(e, t, i) {
        return e === e && (i !== n && (e = e <= i ? e : i), t !== n && (e = e >= t ? e : t)), e;
      }
      function Qt(e, t, i, l, u, p) {
        var d, T = t & A, _ = t & y, W = t & k;
        if (i && (d = u ? i(e, l, u, p) : i(e)), d !== n)
          return d;
        if (!Pe(e))
          return e;
        var b = fe(e);
        if (b) {
          if (d = GS(e), !T)
            return yt(e, d);
        } else {
          var E = ft(e), P = E == Lt || E == Oa;
          if (qa(e))
            return Ec(e, T);
          if (E == pt || E == ot || P && !u) {
            if (d = _ || P ? {} : Vc(e), !T)
              return _ ? WS(e, jp(d, e)) : BS(e, uc(d, e));
          } else {
            if (!Me[E])
              return u ? e : {};
            d = US(e, E, T);
          }
        }
        p || (p = new ia());
        var x = p.get(e);
        if (x)
          return x;
        p.set(e, d), Cu(e) ? e.forEach(function(ae) {
          d.add(Qt(ae, t, i, ae, e, p));
        }) : ku(e) && e.forEach(function(ae, ge) {
          d.set(ge, Qt(ae, t, i, ge, e, p));
        });
        var te = W ? _ ? Do : yo : _ ? _t : et, pe = b ? n : te(e);
        return Zt(pe || e, function(ae, ge) {
          pe && (ge = ae, ae = e[ge]), tn(d, ge, Qt(ae, t, i, ge, e, p));
        }), d;
      }
      function eS(e) {
        var t = et(e);
        return function(i) {
          return fc(i, e, t);
        };
      }
      function fc(e, t, i) {
        var l = i.length;
        if (e == null)
          return !l;
        for (e = He(e); l--; ) {
          var u = i[l], p = t[u], d = e[u];
          if (d === n && !(u in e) || !p(d))
            return !1;
        }
        return !0;
      }
      function hc(e, t, i) {
        if (typeof e != "function")
          throw new Jt(s);
        return un(function() {
          e.apply(n, i);
        }, t);
      }
      function an(e, t, i, l) {
        var u = -1, p = vn, d = !0, T = e.length, _ = [], W = t.length;
        if (!T)
          return _;
        i && (t = Oe(t, Mt(i))), l ? (p = Ui, d = !1) : t.length >= c && (p = Qr, d = !1, t = new lr(t));
        e:
          for (; ++u < T; ) {
            var b = e[u], E = i == null ? b : i(b);
            if (b = l || b !== 0 ? b : 0, d && E === E) {
              for (var P = W; P--; )
                if (t[P] === E)
                  continue e;
              _.push(b);
            } else
              p(t, E, l) || _.push(b);
          }
        return _;
      }
      var Ya = Nc(Sa), sc = Nc(no, !0);
      function tS(e, t) {
        var i = !0;
        return Ya(e, function(l, u, p) {
          return i = !!t(l, u, p), i;
        }), i;
      }
      function Zn(e, t, i) {
        for (var l = -1, u = e.length; ++l < u; ) {
          var p = e[l], d = t(p);
          if (d != null && (T === n ? d === d && !It(d) : i(d, T)))
            var T = d, _ = p;
        }
        return _;
      }
      function aS(e, t, i, l) {
        var u = e.length;
        for (i = se(i), i < 0 && (i = -i > u ? 0 : u + i), l = l === n || l > u ? u : se(l), l < 0 && (l += u), l = i > l ? 0 : Bu(l); i < l; )
          e[i++] = t;
        return e;
      }
      function pc(e, t) {
        var i = [];
        return Ya(e, function(l, u, p) {
          t(l, u, p) && i.push(l);
        }), i;
      }
      function nt(e, t, i, l, u) {
        var p = -1, d = e.length;
        for (i || (i = YS), u || (u = []); ++p < d; ) {
          var T = e[p];
          t > 0 && i(T) ? t > 1 ? nt(T, t - 1, i, l, u) : Ga(u, T) : l || (u[u.length] = T);
        }
        return u;
      }
      var ro = Oc(), Sc = Oc(!0);
      function Sa(e, t) {
        return e && ro(e, t, et);
      }
      function no(e, t) {
        return e && Sc(e, t, et);
      }
      function Jn(e, t) {
        return Pa(t, function(i) {
          return Ea(e[i]);
        });
      }
      function ur(e, t) {
        t = Za(t, e);
        for (var i = 0, l = t.length; e != null && i < l; )
          e = e[da(t[i++])];
        return i && i == l ? e : n;
      }
      function wc(e, t, i) {
        var l = t(e);
        return fe(e) ? l : Ga(l, i(e));
      }
      function wt(e) {
        return e == null ? e === n ? ue : bi : ir && ir in He(e) ? NS(e) : $S(e);
      }
      function io(e, t) {
        return e > t;
      }
      function rS(e, t) {
        return e != null && be.call(e, t);
      }
      function nS(e, t) {
        return e != null && t in He(e);
      }
      function iS(e, t, i) {
        return e >= ut(t, i) && e < Ve(t, i);
      }
      function oo(e, t, i) {
        for (var l = i ? Ui : vn, u = e[0].length, p = e.length, d = p, T = F(p), _ = 1 / 0, W = []; d--; ) {
          var b = e[d];
          d && t && (b = Oe(b, Mt(t))), _ = ut(b.length, _), T[d] = !i && (t || u >= 120 && b.length >= 120) ? new lr(d && b) : n;
        }
        b = e[0];
        var E = -1, P = T[0];
        e:
          for (; ++E < u && W.length < _; ) {
            var x = b[E], te = t ? t(x) : x;
            if (x = i || x !== 0 ? x : 0, !(P ? Qr(P, te) : l(W, te, i))) {
              for (d = p; --d; ) {
                var pe = T[d];
                if (!(pe ? Qr(pe, te) : l(e[d], te, i)))
                  continue e;
              }
              P && P.push(te), W.push(x);
            }
          }
        return W;
      }
      function oS(e, t, i, l) {
        return Sa(e, function(u, p, d) {
          t(l, i(u), p, d);
        }), l;
      }
      function rn(e, t, i) {
        t = Za(t, e), e = au(e, t);
        var l = e == null ? e : e[da($t(t))];
        return l == null ? n : Et(l, e, i);
      }
      function dc(e) {
        return xe(e) && wt(e) == ot;
      }
      function lS(e) {
        return xe(e) && wt(e) == he;
      }
      function cS(e) {
        return xe(e) && wt(e) == Wt;
      }
      function nn(e, t, i, l, u) {
        return e === t ? !0 : e == null || t == null || !xe(e) && !xe(t) ? e !== e && t !== t : uS(e, t, i, l, nn, u);
      }
      function uS(e, t, i, l, u, p) {
        var d = fe(e), T = fe(t), _ = d ? st : ft(e), W = T ? st : ft(t);
        _ = _ == ot ? pt : _, W = W == ot ? pt : W;
        var b = _ == pt, E = W == pt, P = _ == W;
        if (P && qa(e)) {
          if (!qa(t))
            return !1;
          d = !0, b = !1;
        }
        if (P && !b)
          return p || (p = new ia()), d || Er(e) ? Qc(e, t, i, l, u, p) : IS(e, t, _, i, l, u, p);
        if (!(i & v)) {
          var x = b && be.call(e, "__wrapped__"), te = E && be.call(t, "__wrapped__");
          if (x || te) {
            var pe = x ? e.value() : e, ae = te ? t.value() : t;
            return p || (p = new ia()), u(pe, ae, i, l, p);
          }
        }
        return P ? (p || (p = new ia()), KS(e, t, i, l, u, p)) : !1;
      }
      function fS(e) {
        return xe(e) && ft(e) == lt;
      }
      function lo(e, t, i, l) {
        var u = i.length, p = u, d = !l;
        if (e == null)
          return !p;
        for (e = He(e); u--; ) {
          var T = i[u];
          if (d && T[2] ? T[1] !== e[T[0]] : !(T[0] in e))
            return !1;
        }
        for (; ++u < p; ) {
          T = i[u];
          var _ = T[0], W = e[_], b = T[1];
          if (d && T[2]) {
            if (W === n && !(_ in e))
              return !1;
          } else {
            var E = new ia();
            if (l)
              var P = l(W, b, _, e, t, E);
            if (!(P === n ? nn(b, W, v | C, l, E) : P))
              return !1;
          }
        }
        return !0;
      }
      function gc(e) {
        if (!Pe(e) || ZS(e))
          return !1;
        var t = Ea(e) ? fp : es;
        return t.test(hr(e));
      }
      function hS(e) {
        return xe(e) && wt(e) == tr;
      }
      function sS(e) {
        return xe(e) && ft(e) == bt;
      }
      function pS(e) {
        return xe(e) && fi(e.length) && !!Ie[wt(e)];
      }
      function Ac(e) {
        return typeof e == "function" ? e : e == null ? kt : typeof e == "object" ? fe(e) ? Tc(e[0], e[1]) : Lc(e) : Pu(e);
      }
      function co(e) {
        if (!cn(e))
          return dp(e);
        var t = [];
        for (var i in He(e))
          be.call(e, i) && i != "constructor" && t.push(i);
        return t;
      }
      function SS(e) {
        if (!Pe(e))
          return XS(e);
        var t = cn(e), i = [];
        for (var l in e)
          l == "constructor" && (t || !be.call(e, l)) || i.push(l);
        return i;
      }
      function uo(e, t) {
        return e < t;
      }
      function mc(e, t) {
        var i = -1, l = Dt(e) ? F(e.length) : [];
        return Ya(e, function(u, p, d) {
          l[++i] = t(u, p, d);
        }), l;
      }
      function Lc(e) {
        var t = ko(e);
        return t.length == 1 && t[0][2] ? eu(t[0][0], t[0][1]) : function(i) {
          return i === e || lo(i, e, t);
        };
      }
      function Tc(e, t) {
        return Co(e) && jc(t) ? eu(da(e), t) : function(i) {
          var l = Ko(i, e);
          return l === n && l === t ? No(i, e) : nn(t, l, v | C);
        };
      }
      function qn(e, t, i, l, u) {
        e !== t && ro(t, function(p, d) {
          if (u || (u = new ia()), Pe(p))
            wS(e, t, d, i, qn, l, u);
          else {
            var T = l ? l(Bo(e, d), p, d + "", e, t, u) : n;
            T === n && (T = p), to(e, d, T);
          }
        }, _t);
      }
      function wS(e, t, i, l, u, p, d) {
        var T = Bo(e, i), _ = Bo(t, i), W = d.get(_);
        if (W) {
          to(e, i, W);
          return;
        }
        var b = p ? p(T, _, i + "", e, t, d) : n, E = b === n;
        if (E) {
          var P = fe(_), x = !P && qa(_), te = !P && !x && Er(_);
          b = _, P || x || te ? fe(T) ? b = T : Ze(T) ? b = yt(T) : x ? (E = !1, b = Ec(_, !0)) : te ? (E = !1, b = Mc(_, !0)) : b = [] : fn(_) || sr(_) ? (b = T, sr(T) ? b = Wu(T) : (!Pe(T) || Ea(T)) && (b = Vc(_))) : E = !1;
        }
        E && (d.set(_, b), u(b, _, l, p, d), d.delete(_)), to(e, i, b);
      }
      function yc(e, t) {
        var i = e.length;
        if (i)
          return t += t < 0 ? i : 0, Ha(t, i) ? e[t] : n;
      }
      function Dc(e, t, i) {
        t.length ? t = Oe(t, function(p) {
          return fe(p) ? function(d) {
            return ur(d, p.length === 1 ? p[0] : p);
          } : p;
        }) : t = [kt];
        var l = -1;
        t = Oe(t, Mt(ee()));
        var u = mc(e, function(p, d, T) {
          var _ = Oe(t, function(W) {
            return W(p);
          });
          return { criteria: _, index: ++l, value: p };
        });
        return Us(u, function(p, d) {
          return vS(p, d, i);
        });
      }
      function dS(e, t) {
        return _c(e, t, function(i, l) {
          return No(e, l);
        });
      }
      function _c(e, t, i) {
        for (var l = -1, u = t.length, p = {}; ++l < u; ) {
          var d = t[l], T = ur(e, d);
          i(T, d) && on(p, Za(d, e), T);
        }
        return p;
      }
      function gS(e) {
        return function(t) {
          return ur(t, e);
        };
      }
      function fo(e, t, i, l) {
        var u = l ? Gs : yr, p = -1, d = t.length, T = e;
        for (e === t && (t = yt(t)), i && (T = Oe(e, Mt(i))); ++p < d; )
          for (var _ = 0, W = t[p], b = i ? i(W) : W; (_ = u(T, b, _, l)) > -1; )
            T !== e && Nn.call(T, _, 1), Nn.call(e, _, 1);
        return e;
      }
      function kc(e, t) {
        for (var i = e ? t.length : 0, l = i - 1; i--; ) {
          var u = t[i];
          if (i == l || u !== p) {
            var p = u;
            Ha(u) ? Nn.call(e, u, 1) : So(e, u);
          }
        }
        return e;
      }
      function ho(e, t) {
        return e + Gn(ic() * (t - e + 1));
      }
      function AS(e, t, i, l) {
        for (var u = -1, p = Ve(Pn((t - e) / (i || 1)), 0), d = F(p); p--; )
          d[l ? p : ++u] = e, e += i;
        return d;
      }
      function so(e, t) {
        var i = "";
        if (!e || t < 1 || t > ht)
          return i;
        do
          t % 2 && (i += e), t = Gn(t / 2), t && (e += e);
        while (t);
        return i;
      }
      function Se(e, t) {
        return Wo(tu(e, t, kt), e + "");
      }
      function mS(e) {
        return cc(Mr(e));
      }
      function LS(e, t) {
        var i = Mr(e);
        return ni(i, cr(t, 0, i.length));
      }
      function on(e, t, i, l) {
        if (!Pe(e))
          return e;
        t = Za(t, e);
        for (var u = -1, p = t.length, d = p - 1, T = e; T != null && ++u < p; ) {
          var _ = da(t[u]), W = i;
          if (_ === "__proto__" || _ === "constructor" || _ === "prototype")
            return e;
          if (u != d) {
            var b = T[_];
            W = l ? l(b, _, T) : n, W === n && (W = Pe(b) ? b : Ha(t[u + 1]) ? [] : {});
          }
          tn(T, _, W), T = T[_];
        }
        return e;
      }
      var Fc = Un ? function(e, t) {
        return Un.set(e, t), e;
      } : kt, TS = On ? function(e, t) {
        return On(e, "toString", {
          configurable: !0,
          enumerable: !1,
          value: Po(t),
          writable: !0
        });
      } : kt;
      function yS(e) {
        return ni(Mr(e));
      }
      function Xt(e, t, i) {
        var l = -1, u = e.length;
        t < 0 && (t = -t > u ? 0 : u + t), i = i > u ? u : i, i < 0 && (i += u), u = t > i ? 0 : i - t >>> 0, t >>>= 0;
        for (var p = F(u); ++l < u; )
          p[l] = e[l + t];
        return p;
      }
      function DS(e, t) {
        var i;
        return Ya(e, function(l, u, p) {
          return i = t(l, u, p), !i;
        }), !!i;
      }
      function Qn(e, t, i) {
        var l = 0, u = e == null ? l : e.length;
        if (typeof t == "number" && t === t && u <= xt) {
          for (; l < u; ) {
            var p = l + u >>> 1, d = e[p];
            d !== null && !It(d) && (i ? d <= t : d < t) ? l = p + 1 : u = p;
          }
          return u;
        }
        return po(e, t, kt, i);
      }
      function po(e, t, i, l) {
        var u = 0, p = e == null ? 0 : e.length;
        if (p === 0)
          return 0;
        t = i(t);
        for (var d = t !== t, T = t === null, _ = It(t), W = t === n; u < p; ) {
          var b = Gn((u + p) / 2), E = i(e[b]), P = E !== n, x = E === null, te = E === E, pe = It(E);
          if (d)
            var ae = l || te;
          else
            W ? ae = te && (l || P) : T ? ae = te && P && (l || !x) : _ ? ae = te && P && !x && (l || !pe) : x || pe ? ae = !1 : ae = l ? E <= t : E < t;
          ae ? u = b + 1 : p = b;
        }
        return ut(p, pa);
      }
      function Cc(e, t) {
        for (var i = -1, l = e.length, u = 0, p = []; ++i < l; ) {
          var d = e[i], T = t ? t(d) : d;
          if (!i || !oa(T, _)) {
            var _ = T;
            p[u++] = d === 0 ? 0 : d;
          }
        }
        return p;
      }
      function vc(e) {
        return typeof e == "number" ? e : It(e) ? Ka : +e;
      }
      function Rt(e) {
        if (typeof e == "string")
          return e;
        if (fe(e))
          return Oe(e, Rt) + "";
        if (It(e))
          return oc ? oc.call(e) : "";
        var t = e + "";
        return t == "0" && 1 / e == -at ? "-0" : t;
      }
      function za(e, t, i) {
        var l = -1, u = vn, p = e.length, d = !0, T = [], _ = T;
        if (i)
          d = !1, u = Ui;
        else if (p >= c) {
          var W = t ? null : MS(e);
          if (W)
            return Wn(W);
          d = !1, u = Qr, _ = new lr();
        } else
          _ = t ? [] : T;
        e:
          for (; ++l < p; ) {
            var b = e[l], E = t ? t(b) : b;
            if (b = i || b !== 0 ? b : 0, d && E === E) {
              for (var P = _.length; P--; )
                if (_[P] === E)
                  continue e;
              t && _.push(E), T.push(b);
            } else
              u(_, E, i) || (_ !== T && _.push(E), T.push(b));
          }
        return T;
      }
      function So(e, t) {
        return t = Za(t, e), e = au(e, t), e == null || delete e[da($t(t))];
      }
      function Bc(e, t, i, l) {
        return on(e, t, i(ur(e, t)), l);
      }
      function Xn(e, t, i, l) {
        for (var u = e.length, p = l ? u : -1; (l ? p-- : ++p < u) && t(e[p], p, e); )
          ;
        return i ? Xt(e, l ? 0 : p, l ? p + 1 : u) : Xt(e, l ? p + 1 : 0, l ? u : p);
      }
      function Wc(e, t) {
        var i = e;
        return i instanceof me && (i = i.value()), xi(t, function(l, u) {
          return u.func.apply(u.thisArg, Ga([l], u.args));
        }, i);
      }
      function wo(e, t, i) {
        var l = e.length;
        if (l < 2)
          return l ? za(e[0]) : [];
        for (var u = -1, p = F(l); ++u < l; )
          for (var d = e[u], T = -1; ++T < l; )
            T != u && (p[u] = an(p[u] || d, e[T], t, i));
        return za(nt(p, 1), t, i);
      }
      function bc(e, t, i) {
        for (var l = -1, u = e.length, p = t.length, d = {}; ++l < u; ) {
          var T = l < p ? t[l] : n;
          i(d, e[l], T);
        }
        return d;
      }
      function go(e) {
        return Ze(e) ? e : [];
      }
      function Ao(e) {
        return typeof e == "function" ? e : kt;
      }
      function Za(e, t) {
        return fe(e) ? e : Co(e, t) ? [e] : ou(Be(e));
      }
      var _S = Se;
      function Ja(e, t, i) {
        var l = e.length;
        return i = i === n ? l : i, !t && i >= l ? e : Xt(e, t, i);
      }
      var Hc = hp || function(e) {
        return rt.clearTimeout(e);
      };
      function Ec(e, t) {
        if (t)
          return e.slice();
        var i = e.length, l = ec ? ec(i) : new e.constructor(i);
        return e.copy(l), l;
      }
      function mo(e) {
        var t = new e.constructor(e.byteLength);
        return new In(t).set(new In(e)), t;
      }
      function kS(e, t) {
        var i = t ? mo(e.buffer) : e.buffer;
        return new e.constructor(i, e.byteOffset, e.byteLength);
      }
      function FS(e) {
        var t = new e.constructor(e.source, dl.exec(e));
        return t.lastIndex = e.lastIndex, t;
      }
      function CS(e) {
        return en ? He(en.call(e)) : {};
      }
      function Mc(e, t) {
        var i = t ? mo(e.buffer) : e.buffer;
        return new e.constructor(i, e.byteOffset, e.length);
      }
      function Rc(e, t) {
        if (e !== t) {
          var i = e !== n, l = e === null, u = e === e, p = It(e), d = t !== n, T = t === null, _ = t === t, W = It(t);
          if (!T && !W && !p && e > t || p && d && _ && !T && !W || l && d && _ || !i && _ || !u)
            return 1;
          if (!l && !p && !W && e < t || W && i && u && !l && !p || T && i && u || !d && u || !_)
            return -1;
        }
        return 0;
      }
      function vS(e, t, i) {
        for (var l = -1, u = e.criteria, p = t.criteria, d = u.length, T = i.length; ++l < d; ) {
          var _ = Rc(u[l], p[l]);
          if (_) {
            if (l >= T)
              return _;
            var W = i[l];
            return _ * (W == "desc" ? -1 : 1);
          }
        }
        return e.index - t.index;
      }
      function Ic(e, t, i, l) {
        for (var u = -1, p = e.length, d = i.length, T = -1, _ = t.length, W = Ve(p - d, 0), b = F(_ + W), E = !l; ++T < _; )
          b[T] = t[T];
        for (; ++u < d; )
          (E || u < p) && (b[i[u]] = e[u]);
        for (; W--; )
          b[T++] = e[u++];
        return b;
      }
      function Kc(e, t, i, l) {
        for (var u = -1, p = e.length, d = -1, T = i.length, _ = -1, W = t.length, b = Ve(p - T, 0), E = F(b + W), P = !l; ++u < b; )
          E[u] = e[u];
        for (var x = u; ++_ < W; )
          E[x + _] = t[_];
        for (; ++d < T; )
          (P || u < p) && (E[x + i[d]] = e[u++]);
        return E;
      }
      function yt(e, t) {
        var i = -1, l = e.length;
        for (t || (t = F(l)); ++i < l; )
          t[i] = e[i];
        return t;
      }
      function wa(e, t, i, l) {
        var u = !i;
        i || (i = {});
        for (var p = -1, d = t.length; ++p < d; ) {
          var T = t[p], _ = l ? l(i[T], e[T], T, i, e) : n;
          _ === n && (_ = e[T]), u ? Ba(i, T, _) : tn(i, T, _);
        }
        return i;
      }
      function BS(e, t) {
        return wa(e, Fo(e), t);
      }
      function WS(e, t) {
        return wa(e, Xc(e), t);
      }
      function $n(e, t) {
        return function(i, l) {
          var u = fe(i) ? Rs : Vp, p = t ? t() : {};
          return u(i, e, ee(l, 2), p);
        };
      }
      function Wr(e) {
        return Se(function(t, i) {
          var l = -1, u = i.length, p = u > 1 ? i[u - 1] : n, d = u > 2 ? i[2] : n;
          for (p = e.length > 3 && typeof p == "function" ? (u--, p) : n, d && dt(i[0], i[1], d) && (p = u < 3 ? n : p, u = 1), t = He(t); ++l < u; ) {
            var T = i[l];
            T && e(t, T, l, p);
          }
          return t;
        });
      }
      function Nc(e, t) {
        return function(i, l) {
          if (i == null)
            return i;
          if (!Dt(i))
            return e(i, l);
          for (var u = i.length, p = t ? u : -1, d = He(i); (t ? p-- : ++p < u) && l(d[p], p, d) !== !1; )
            ;
          return i;
        };
      }
      function Oc(e) {
        return function(t, i, l) {
          for (var u = -1, p = He(t), d = l(t), T = d.length; T--; ) {
            var _ = d[e ? T : ++u];
            if (i(p[_], _, p) === !1)
              break;
          }
          return t;
        };
      }
      function bS(e, t, i) {
        var l = t & H, u = ln(e);
        function p() {
          var d = this && this !== rt && this instanceof p ? u : e;
          return d.apply(l ? i : this, arguments);
        }
        return p;
      }
      function Pc(e) {
        return function(t) {
          t = Be(t);
          var i = Dr(t) ? na(t) : n, l = i ? i[0] : t.charAt(0), u = i ? Ja(i, 1).join("") : t.slice(1);
          return l[e]() + u;
        };
      }
      function br(e) {
        return function(t) {
          return xi(Nu(Ku(t).replace(Ts, "")), e, "");
        };
      }
      function ln(e) {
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
          var i = Br(e.prototype), l = e.apply(i, t);
          return Pe(l) ? l : i;
        };
      }
      function HS(e, t, i) {
        var l = ln(e);
        function u() {
          for (var p = arguments.length, d = F(p), T = p, _ = Hr(u); T--; )
            d[T] = arguments[T];
          var W = p < 3 && d[0] !== _ && d[p - 1] !== _ ? [] : Ua(d, _);
          if (p -= W.length, p < i)
            return zc(
              e,
              t,
              Vn,
              u.placeholder,
              n,
              d,
              W,
              n,
              n,
              i - p
            );
          var b = this && this !== rt && this instanceof u ? l : e;
          return Et(b, this, d);
        }
        return u;
      }
      function Gc(e) {
        return function(t, i, l) {
          var u = He(t);
          if (!Dt(t)) {
            var p = ee(i, 3);
            t = et(t), i = function(T) {
              return p(u[T], T, u);
            };
          }
          var d = e(t, i, l);
          return d > -1 ? u[p ? t[d] : d] : n;
        };
      }
      function Uc(e) {
        return ba(function(t) {
          var i = t.length, l = i, u = qt.prototype.thru;
          for (e && t.reverse(); l--; ) {
            var p = t[l];
            if (typeof p != "function")
              throw new Jt(s);
            if (u && !d && ai(p) == "wrapper")
              var d = new qt([], !0);
          }
          for (l = d ? l : i; ++l < i; ) {
            p = t[l];
            var T = ai(p), _ = T == "wrapper" ? _o(p) : n;
            _ && vo(_[0]) && _[1] == (j | V | O | Y) && !_[4].length && _[9] == 1 ? d = d[ai(_[0])].apply(d, _[3]) : d = p.length == 1 && vo(p) ? d[T]() : d.thru(p);
          }
          return function() {
            var W = arguments, b = W[0];
            if (d && W.length == 1 && fe(b))
              return d.plant(b).value();
            for (var E = 0, P = i ? t[E].apply(this, W) : b; ++E < i; )
              P = t[E].call(this, P);
            return P;
          };
        });
      }
      function Vn(e, t, i, l, u, p, d, T, _, W) {
        var b = t & j, E = t & H, P = t & M, x = t & (V | Ae), te = t & de, pe = P ? n : ln(e);
        function ae() {
          for (var ge = arguments.length, Le = F(ge), Kt = ge; Kt--; )
            Le[Kt] = arguments[Kt];
          if (x)
            var gt = Hr(ae), Nt = Ys(Le, gt);
          if (l && (Le = Ic(Le, l, u, x)), p && (Le = Kc(Le, p, d, x)), ge -= Nt, x && ge < W) {
            var Je = Ua(Le, gt);
            return zc(
              e,
              t,
              Vn,
              ae.placeholder,
              i,
              Le,
              Je,
              T,
              _,
              W - ge
            );
          }
          var la = E ? i : this, Ra = P ? la[e] : e;
          return ge = Le.length, T ? Le = VS(Le, T) : te && ge > 1 && Le.reverse(), b && _ < ge && (Le.length = _), this && this !== rt && this instanceof ae && (Ra = pe || ln(Ra)), Ra.apply(la, Le);
        }
        return ae;
      }
      function xc(e, t) {
        return function(i, l) {
          return oS(i, e, t(l), {});
        };
      }
      function jn(e, t) {
        return function(i, l) {
          var u;
          if (i === n && l === n)
            return t;
          if (i !== n && (u = i), l !== n) {
            if (u === n)
              return l;
            typeof i == "string" || typeof l == "string" ? (i = Rt(i), l = Rt(l)) : (i = vc(i), l = vc(l)), u = e(i, l);
          }
          return u;
        };
      }
      function Lo(e) {
        return ba(function(t) {
          return t = Oe(t, Mt(ee())), Se(function(i) {
            var l = this;
            return e(t, function(u) {
              return Et(u, l, i);
            });
          });
        });
      }
      function ei(e, t) {
        t = t === n ? " " : Rt(t);
        var i = t.length;
        if (i < 2)
          return i ? so(t, e) : t;
        var l = so(t, Pn(e / _r(t)));
        return Dr(t) ? Ja(na(l), 0, e).join("") : l.slice(0, e);
      }
      function ES(e, t, i, l) {
        var u = t & H, p = ln(e);
        function d() {
          for (var T = -1, _ = arguments.length, W = -1, b = l.length, E = F(b + _), P = this && this !== rt && this instanceof d ? p : e; ++W < b; )
            E[W] = l[W];
          for (; _--; )
            E[W++] = arguments[++T];
          return Et(P, u ? i : this, E);
        }
        return d;
      }
      function Yc(e) {
        return function(t, i, l) {
          return l && typeof l != "number" && dt(t, i, l) && (i = l = n), t = Ma(t), i === n ? (i = t, t = 0) : i = Ma(i), l = l === n ? t < i ? 1 : -1 : Ma(l), AS(t, i, l, e);
        };
      }
      function ti(e) {
        return function(t, i) {
          return typeof t == "string" && typeof i == "string" || (t = Vt(t), i = Vt(i)), e(t, i);
        };
      }
      function zc(e, t, i, l, u, p, d, T, _, W) {
        var b = t & V, E = b ? d : n, P = b ? n : d, x = b ? p : n, te = b ? n : p;
        t |= b ? O : $, t &= ~(b ? $ : O), t & X || (t &= ~(H | M));
        var pe = [
          e,
          t,
          u,
          x,
          E,
          te,
          P,
          T,
          _,
          W
        ], ae = i.apply(n, pe);
        return vo(e) && ru(ae, pe), ae.placeholder = l, nu(ae, e, t);
      }
      function To(e) {
        var t = $e[e];
        return function(i, l) {
          if (i = Vt(i), l = l == null ? 0 : ut(se(l), 292), l && nc(i)) {
            var u = (Be(i) + "e").split("e"), p = t(u[0] + "e" + (+u[1] + l));
            return u = (Be(p) + "e").split("e"), +(u[0] + "e" + (+u[1] - l));
          }
          return t(i);
        };
      }
      var MS = Cr && 1 / Wn(new Cr([, -0]))[1] == at ? function(e) {
        return new Cr(e);
      } : xo;
      function Zc(e) {
        return function(t) {
          var i = ft(t);
          return i == lt ? Xi(t) : i == bt ? $s(t) : xs(t, e(t));
        };
      }
      function Wa(e, t, i, l, u, p, d, T) {
        var _ = t & M;
        if (!_ && typeof e != "function")
          throw new Jt(s);
        var W = l ? l.length : 0;
        if (W || (t &= ~(O | $), l = u = n), d = d === n ? d : Ve(se(d), 0), T = T === n ? T : se(T), W -= u ? u.length : 0, t & $) {
          var b = l, E = u;
          l = u = n;
        }
        var P = _ ? n : _o(e), x = [
          e,
          t,
          i,
          l,
          u,
          b,
          E,
          p,
          d,
          T
        ];
        if (P && QS(x, P), e = x[0], t = x[1], i = x[2], l = x[3], u = x[4], T = x[9] = x[9] === n ? _ ? 0 : e.length : Ve(x[9] - W, 0), !T && t & (V | Ae) && (t &= ~(V | Ae)), !t || t == H)
          var te = bS(e, t, i);
        else
          t == V || t == Ae ? te = HS(e, t, T) : (t == O || t == (H | O)) && !u.length ? te = ES(e, t, i, l) : te = Vn.apply(n, x);
        var pe = P ? Fc : ru;
        return nu(pe(te, x), e, t);
      }
      function Jc(e, t, i, l) {
        return e === n || oa(e, Fr[i]) && !be.call(l, i) ? t : e;
      }
      function qc(e, t, i, l, u, p) {
        return Pe(e) && Pe(t) && (p.set(t, e), qn(e, t, n, qc, p), p.delete(t)), e;
      }
      function RS(e) {
        return fn(e) ? n : e;
      }
      function Qc(e, t, i, l, u, p) {
        var d = i & v, T = e.length, _ = t.length;
        if (T != _ && !(d && _ > T))
          return !1;
        var W = p.get(e), b = p.get(t);
        if (W && b)
          return W == t && b == e;
        var E = -1, P = !0, x = i & C ? new lr() : n;
        for (p.set(e, t), p.set(t, e); ++E < T; ) {
          var te = e[E], pe = t[E];
          if (l)
            var ae = d ? l(pe, te, E, t, e, p) : l(te, pe, E, e, t, p);
          if (ae !== n) {
            if (ae)
              continue;
            P = !1;
            break;
          }
          if (x) {
            if (!Yi(t, function(ge, Le) {
              if (!Qr(x, Le) && (te === ge || u(te, ge, i, l, p)))
                return x.push(Le);
            })) {
              P = !1;
              break;
            }
          } else if (!(te === pe || u(te, pe, i, l, p))) {
            P = !1;
            break;
          }
        }
        return p.delete(e), p.delete(t), P;
      }
      function IS(e, t, i, l, u, p, d) {
        switch (i) {
          case ye:
            if (e.byteLength != t.byteLength || e.byteOffset != t.byteOffset)
              return !1;
            e = e.buffer, t = t.buffer;
          case he:
            return !(e.byteLength != t.byteLength || !p(new In(e), new In(t)));
          case Yt:
          case Wt:
          case Da:
            return oa(+e, +t);
          case ya:
            return e.name == t.name && e.message == t.message;
          case tr:
          case q:
            return e == t + "";
          case lt:
            var T = Xi;
          case bt:
            var _ = l & v;
            if (T || (T = Wn), e.size != t.size && !_)
              return !1;
            var W = d.get(e);
            if (W)
              return W == t;
            l |= C, d.set(e, t);
            var b = Qc(T(e), T(t), l, u, p, d);
            return d.delete(e), b;
          case J:
            if (en)
              return en.call(e) == en.call(t);
        }
        return !1;
      }
      function KS(e, t, i, l, u, p) {
        var d = i & v, T = yo(e), _ = T.length, W = yo(t), b = W.length;
        if (_ != b && !d)
          return !1;
        for (var E = _; E--; ) {
          var P = T[E];
          if (!(d ? P in t : be.call(t, P)))
            return !1;
        }
        var x = p.get(e), te = p.get(t);
        if (x && te)
          return x == t && te == e;
        var pe = !0;
        p.set(e, t), p.set(t, e);
        for (var ae = d; ++E < _; ) {
          P = T[E];
          var ge = e[P], Le = t[P];
          if (l)
            var Kt = d ? l(Le, ge, P, t, e, p) : l(ge, Le, P, e, t, p);
          if (!(Kt === n ? ge === Le || u(ge, Le, i, l, p) : Kt)) {
            pe = !1;
            break;
          }
          ae || (ae = P == "constructor");
        }
        if (pe && !ae) {
          var gt = e.constructor, Nt = t.constructor;
          gt != Nt && "constructor" in e && "constructor" in t && !(typeof gt == "function" && gt instanceof gt && typeof Nt == "function" && Nt instanceof Nt) && (pe = !1);
        }
        return p.delete(e), p.delete(t), pe;
      }
      function ba(e) {
        return Wo(tu(e, n, fu), e + "");
      }
      function yo(e) {
        return wc(e, et, Fo);
      }
      function Do(e) {
        return wc(e, _t, Xc);
      }
      var _o = Un ? function(e) {
        return Un.get(e);
      } : xo;
      function ai(e) {
        for (var t = e.name + "", i = vr[t], l = be.call(vr, t) ? i.length : 0; l--; ) {
          var u = i[l], p = u.func;
          if (p == null || p == e)
            return u.name;
        }
        return t;
      }
      function Hr(e) {
        var t = be.call(h, "placeholder") ? h : e;
        return t.placeholder;
      }
      function ee() {
        var e = h.iteratee || Go;
        return e = e === Go ? Ac : e, arguments.length ? e(arguments[0], arguments[1]) : e;
      }
      function ri(e, t) {
        var i = e.__data__;
        return zS(t) ? i[typeof t == "string" ? "string" : "hash"] : i.map;
      }
      function ko(e) {
        for (var t = et(e), i = t.length; i--; ) {
          var l = t[i], u = e[l];
          t[i] = [l, u, jc(u)];
        }
        return t;
      }
      function fr(e, t) {
        var i = qs(e, t);
        return gc(i) ? i : n;
      }
      function NS(e) {
        var t = be.call(e, ir), i = e[ir];
        try {
          e[ir] = n;
          var l = !0;
        } catch {
        }
        var u = Mn.call(e);
        return l && (t ? e[ir] = i : delete e[ir]), u;
      }
      var Fo = Vi ? function(e) {
        return e == null ? [] : (e = He(e), Pa(Vi(e), function(t) {
          return ac.call(e, t);
        }));
      } : Yo, Xc = Vi ? function(e) {
        for (var t = []; e; )
          Ga(t, Fo(e)), e = Kn(e);
        return t;
      } : Yo, ft = wt;
      (ji && ft(new ji(new ArrayBuffer(1))) != ye || $r && ft(new $r()) != lt || eo && ft(eo.resolve()) != Tn || Cr && ft(new Cr()) != bt || Vr && ft(new Vr()) != ke) && (ft = function(e) {
        var t = wt(e), i = t == pt ? e.constructor : n, l = i ? hr(i) : "";
        if (l)
          switch (l) {
            case Lp:
              return ye;
            case Tp:
              return lt;
            case yp:
              return Tn;
            case Dp:
              return bt;
            case _p:
              return ke;
          }
        return t;
      });
      function OS(e, t, i) {
        for (var l = -1, u = i.length; ++l < u; ) {
          var p = i[l], d = p.size;
          switch (p.type) {
            case "drop":
              e += d;
              break;
            case "dropRight":
              t -= d;
              break;
            case "take":
              t = ut(t, e + d);
              break;
            case "takeRight":
              e = Ve(e, t - d);
              break;
          }
        }
        return { start: e, end: t };
      }
      function PS(e) {
        var t = e.match(Zh);
        return t ? t[1].split(Jh) : [];
      }
      function $c(e, t, i) {
        t = Za(t, e);
        for (var l = -1, u = t.length, p = !1; ++l < u; ) {
          var d = da(t[l]);
          if (!(p = e != null && i(e, d)))
            break;
          e = e[d];
        }
        return p || ++l != u ? p : (u = e == null ? 0 : e.length, !!u && fi(u) && Ha(d, u) && (fe(e) || sr(e)));
      }
      function GS(e) {
        var t = e.length, i = new e.constructor(t);
        return t && typeof e[0] == "string" && be.call(e, "index") && (i.index = e.index, i.input = e.input), i;
      }
      function Vc(e) {
        return typeof e.constructor == "function" && !cn(e) ? Br(Kn(e)) : {};
      }
      function US(e, t, i) {
        var l = e.constructor;
        switch (t) {
          case he:
            return mo(e);
          case Yt:
          case Wt:
            return new l(+e);
          case ye:
            return kS(e, i);
          case We:
          case je:
          case Ue:
          case Re:
          case Xe:
          case ct:
          case Ht:
          case ra:
          case St:
            return Mc(e, i);
          case lt:
            return new l();
          case Da:
          case q:
            return new l(e);
          case tr:
            return FS(e);
          case bt:
            return new l();
          case J:
            return CS(e);
        }
      }
      function xS(e, t) {
        var i = t.length;
        if (!i)
          return e;
        var l = i - 1;
        return t[l] = (i > 1 ? "& " : "") + t[l], t = t.join(i > 2 ? ", " : " "), e.replace(zh, `{
/* [wrapped with ` + t + `] */
`);
      }
      function YS(e) {
        return fe(e) || sr(e) || !!(rc && e && e[rc]);
      }
      function Ha(e, t) {
        var i = typeof e;
        return t = t ?? ht, !!t && (i == "number" || i != "symbol" && as.test(e)) && e > -1 && e % 1 == 0 && e < t;
      }
      function dt(e, t, i) {
        if (!Pe(i))
          return !1;
        var l = typeof t;
        return (l == "number" ? Dt(i) && Ha(t, i.length) : l == "string" && t in i) ? oa(i[t], e) : !1;
      }
      function Co(e, t) {
        if (fe(e))
          return !1;
        var i = typeof e;
        return i == "number" || i == "symbol" || i == "boolean" || e == null || It(e) ? !0 : Dn.test(e) || !yn.test(e) || t != null && e in He(t);
      }
      function zS(e) {
        var t = typeof e;
        return t == "string" || t == "number" || t == "symbol" || t == "boolean" ? e !== "__proto__" : e === null;
      }
      function vo(e) {
        var t = ai(e), i = h[t];
        if (typeof i != "function" || !(t in me.prototype))
          return !1;
        if (e === i)
          return !0;
        var l = _o(i);
        return !!l && e === l[0];
      }
      function ZS(e) {
        return !!jl && jl in e;
      }
      var JS = Hn ? Ea : zo;
      function cn(e) {
        var t = e && e.constructor, i = typeof t == "function" && t.prototype || Fr;
        return e === i;
      }
      function jc(e) {
        return e === e && !Pe(e);
      }
      function eu(e, t) {
        return function(i) {
          return i == null ? !1 : i[e] === t && (t !== n || e in He(i));
        };
      }
      function qS(e) {
        var t = ci(e, function(l) {
          return i.size === g && i.clear(), l;
        }), i = t.cache;
        return t;
      }
      function QS(e, t) {
        var i = e[1], l = t[1], u = i | l, p = u < (H | M | j), d = l == j && i == V || l == j && i == Y && e[7].length <= t[8] || l == (j | Y) && t[7].length <= t[8] && i == V;
        if (!(p || d))
          return e;
        l & H && (e[2] = t[2], u |= i & H ? 0 : X);
        var T = t[3];
        if (T) {
          var _ = e[3];
          e[3] = _ ? Ic(_, T, t[4]) : T, e[4] = _ ? Ua(e[3], L) : t[4];
        }
        return T = t[5], T && (_ = e[5], e[5] = _ ? Kc(_, T, t[6]) : T, e[6] = _ ? Ua(e[5], L) : t[6]), T = t[7], T && (e[7] = T), l & j && (e[8] = e[8] == null ? t[8] : ut(e[8], t[8])), e[9] == null && (e[9] = t[9]), e[0] = t[0], e[1] = u, e;
      }
      function XS(e) {
        var t = [];
        if (e != null)
          for (var i in He(e))
            t.push(i);
        return t;
      }
      function $S(e) {
        return Mn.call(e);
      }
      function tu(e, t, i) {
        return t = Ve(t === n ? e.length - 1 : t, 0), function() {
          for (var l = arguments, u = -1, p = Ve(l.length - t, 0), d = F(p); ++u < p; )
            d[u] = l[t + u];
          u = -1;
          for (var T = F(t + 1); ++u < t; )
            T[u] = l[u];
          return T[t] = i(d), Et(e, this, T);
        };
      }
      function au(e, t) {
        return t.length < 2 ? e : ur(e, Xt(t, 0, -1));
      }
      function VS(e, t) {
        for (var i = e.length, l = ut(t.length, i), u = yt(e); l--; ) {
          var p = t[l];
          e[l] = Ha(p, i) ? u[p] : n;
        }
        return e;
      }
      function Bo(e, t) {
        if (!(t === "constructor" && typeof e[t] == "function") && t != "__proto__")
          return e[t];
      }
      var ru = iu(Fc), un = pp || function(e, t) {
        return rt.setTimeout(e, t);
      }, Wo = iu(TS);
      function nu(e, t, i) {
        var l = t + "";
        return Wo(e, xS(l, jS(PS(l), i)));
      }
      function iu(e) {
        var t = 0, i = 0;
        return function() {
          var l = gp(), u = Ne - (l - i);
          if (i = l, u > 0) {
            if (++t >= z)
              return arguments[0];
          } else
            t = 0;
          return e.apply(n, arguments);
        };
      }
      function ni(e, t) {
        var i = -1, l = e.length, u = l - 1;
        for (t = t === n ? l : t; ++i < t; ) {
          var p = ho(i, u), d = e[p];
          e[p] = e[i], e[i] = d;
        }
        return e.length = t, e;
      }
      var ou = qS(function(e) {
        var t = [];
        return e.charCodeAt(0) === 46 && t.push(""), e.replace(_n, function(i, l, u, p) {
          t.push(u ? p.replace(Xh, "$1") : l || i);
        }), t;
      });
      function da(e) {
        if (typeof e == "string" || It(e))
          return e;
        var t = e + "";
        return t == "0" && 1 / e == -at ? "-0" : t;
      }
      function hr(e) {
        if (e != null) {
          try {
            return En.call(e);
          } catch {
          }
          try {
            return e + "";
          } catch {
          }
        }
        return "";
      }
      function jS(e, t) {
        return Zt(Ta, function(i) {
          var l = "_." + i[0];
          t & i[1] && !vn(e, l) && e.push(l);
        }), e.sort();
      }
      function lu(e) {
        if (e instanceof me)
          return e.clone();
        var t = new qt(e.__wrapped__, e.__chain__);
        return t.__actions__ = yt(e.__actions__), t.__index__ = e.__index__, t.__values__ = e.__values__, t;
      }
      function ew(e, t, i) {
        (i ? dt(e, t, i) : t === n) ? t = 1 : t = Ve(se(t), 0);
        var l = e == null ? 0 : e.length;
        if (!l || t < 1)
          return [];
        for (var u = 0, p = 0, d = F(Pn(l / t)); u < l; )
          d[p++] = Xt(e, u, u += t);
        return d;
      }
      function tw(e) {
        for (var t = -1, i = e == null ? 0 : e.length, l = 0, u = []; ++t < i; ) {
          var p = e[t];
          p && (u[l++] = p);
        }
        return u;
      }
      function aw() {
        var e = arguments.length;
        if (!e)
          return [];
        for (var t = F(e - 1), i = arguments[0], l = e; l--; )
          t[l - 1] = arguments[l];
        return Ga(fe(i) ? yt(i) : [i], nt(t, 1));
      }
      var rw = Se(function(e, t) {
        return Ze(e) ? an(e, nt(t, 1, Ze, !0)) : [];
      }), nw = Se(function(e, t) {
        var i = $t(t);
        return Ze(i) && (i = n), Ze(e) ? an(e, nt(t, 1, Ze, !0), ee(i, 2)) : [];
      }), iw = Se(function(e, t) {
        var i = $t(t);
        return Ze(i) && (i = n), Ze(e) ? an(e, nt(t, 1, Ze, !0), n, i) : [];
      });
      function ow(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (t = i || t === n ? 1 : se(t), Xt(e, t < 0 ? 0 : t, l)) : [];
      }
      function lw(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (t = i || t === n ? 1 : se(t), t = l - t, Xt(e, 0, t < 0 ? 0 : t)) : [];
      }
      function cw(e, t) {
        return e && e.length ? Xn(e, ee(t, 3), !0, !0) : [];
      }
      function uw(e, t) {
        return e && e.length ? Xn(e, ee(t, 3), !0) : [];
      }
      function fw(e, t, i, l) {
        var u = e == null ? 0 : e.length;
        return u ? (i && typeof i != "number" && dt(e, t, i) && (i = 0, l = u), aS(e, t, i, l)) : [];
      }
      function cu(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var u = i == null ? 0 : se(i);
        return u < 0 && (u = Ve(l + u, 0)), Bn(e, ee(t, 3), u);
      }
      function uu(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var u = l - 1;
        return i !== n && (u = se(i), u = i < 0 ? Ve(l + u, 0) : ut(u, l - 1)), Bn(e, ee(t, 3), u, !0);
      }
      function fu(e) {
        var t = e == null ? 0 : e.length;
        return t ? nt(e, 1) : [];
      }
      function hw(e) {
        var t = e == null ? 0 : e.length;
        return t ? nt(e, at) : [];
      }
      function sw(e, t) {
        var i = e == null ? 0 : e.length;
        return i ? (t = t === n ? 1 : se(t), nt(e, t)) : [];
      }
      function pw(e) {
        for (var t = -1, i = e == null ? 0 : e.length, l = {}; ++t < i; ) {
          var u = e[t];
          l[u[0]] = u[1];
        }
        return l;
      }
      function hu(e) {
        return e && e.length ? e[0] : n;
      }
      function Sw(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var u = i == null ? 0 : se(i);
        return u < 0 && (u = Ve(l + u, 0)), yr(e, t, u);
      }
      function ww(e) {
        var t = e == null ? 0 : e.length;
        return t ? Xt(e, 0, -1) : [];
      }
      var dw = Se(function(e) {
        var t = Oe(e, go);
        return t.length && t[0] === e[0] ? oo(t) : [];
      }), gw = Se(function(e) {
        var t = $t(e), i = Oe(e, go);
        return t === $t(i) ? t = n : i.pop(), i.length && i[0] === e[0] ? oo(i, ee(t, 2)) : [];
      }), Aw = Se(function(e) {
        var t = $t(e), i = Oe(e, go);
        return t = typeof t == "function" ? t : n, t && i.pop(), i.length && i[0] === e[0] ? oo(i, n, t) : [];
      });
      function mw(e, t) {
        return e == null ? "" : wp.call(e, t);
      }
      function $t(e) {
        var t = e == null ? 0 : e.length;
        return t ? e[t - 1] : n;
      }
      function Lw(e, t, i) {
        var l = e == null ? 0 : e.length;
        if (!l)
          return -1;
        var u = l;
        return i !== n && (u = se(i), u = u < 0 ? Ve(l + u, 0) : ut(u, l - 1)), t === t ? js(e, t, u) : Bn(e, zl, u, !0);
      }
      function Tw(e, t) {
        return e && e.length ? yc(e, se(t)) : n;
      }
      var yw = Se(su);
      function su(e, t) {
        return e && e.length && t && t.length ? fo(e, t) : e;
      }
      function Dw(e, t, i) {
        return e && e.length && t && t.length ? fo(e, t, ee(i, 2)) : e;
      }
      function _w(e, t, i) {
        return e && e.length && t && t.length ? fo(e, t, n, i) : e;
      }
      var kw = ba(function(e, t) {
        var i = e == null ? 0 : e.length, l = ao(e, t);
        return kc(e, Oe(t, function(u) {
          return Ha(u, i) ? +u : u;
        }).sort(Rc)), l;
      });
      function Fw(e, t) {
        var i = [];
        if (!(e && e.length))
          return i;
        var l = -1, u = [], p = e.length;
        for (t = ee(t, 3); ++l < p; ) {
          var d = e[l];
          t(d, l, e) && (i.push(d), u.push(l));
        }
        return kc(e, u), i;
      }
      function bo(e) {
        return e == null ? e : mp.call(e);
      }
      function Cw(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (i && typeof i != "number" && dt(e, t, i) ? (t = 0, i = l) : (t = t == null ? 0 : se(t), i = i === n ? l : se(i)), Xt(e, t, i)) : [];
      }
      function vw(e, t) {
        return Qn(e, t);
      }
      function Bw(e, t, i) {
        return po(e, t, ee(i, 2));
      }
      function Ww(e, t) {
        var i = e == null ? 0 : e.length;
        if (i) {
          var l = Qn(e, t);
          if (l < i && oa(e[l], t))
            return l;
        }
        return -1;
      }
      function bw(e, t) {
        return Qn(e, t, !0);
      }
      function Hw(e, t, i) {
        return po(e, t, ee(i, 2), !0);
      }
      function Ew(e, t) {
        var i = e == null ? 0 : e.length;
        if (i) {
          var l = Qn(e, t, !0) - 1;
          if (oa(e[l], t))
            return l;
        }
        return -1;
      }
      function Mw(e) {
        return e && e.length ? Cc(e) : [];
      }
      function Rw(e, t) {
        return e && e.length ? Cc(e, ee(t, 2)) : [];
      }
      function Iw(e) {
        var t = e == null ? 0 : e.length;
        return t ? Xt(e, 1, t) : [];
      }
      function Kw(e, t, i) {
        return e && e.length ? (t = i || t === n ? 1 : se(t), Xt(e, 0, t < 0 ? 0 : t)) : [];
      }
      function Nw(e, t, i) {
        var l = e == null ? 0 : e.length;
        return l ? (t = i || t === n ? 1 : se(t), t = l - t, Xt(e, t < 0 ? 0 : t, l)) : [];
      }
      function Ow(e, t) {
        return e && e.length ? Xn(e, ee(t, 3), !1, !0) : [];
      }
      function Pw(e, t) {
        return e && e.length ? Xn(e, ee(t, 3)) : [];
      }
      var Gw = Se(function(e) {
        return za(nt(e, 1, Ze, !0));
      }), Uw = Se(function(e) {
        var t = $t(e);
        return Ze(t) && (t = n), za(nt(e, 1, Ze, !0), ee(t, 2));
      }), xw = Se(function(e) {
        var t = $t(e);
        return t = typeof t == "function" ? t : n, za(nt(e, 1, Ze, !0), n, t);
      });
      function Yw(e) {
        return e && e.length ? za(e) : [];
      }
      function zw(e, t) {
        return e && e.length ? za(e, ee(t, 2)) : [];
      }
      function Zw(e, t) {
        return t = typeof t == "function" ? t : n, e && e.length ? za(e, n, t) : [];
      }
      function Ho(e) {
        if (!(e && e.length))
          return [];
        var t = 0;
        return e = Pa(e, function(i) {
          if (Ze(i))
            return t = Ve(i.length, t), !0;
        }), qi(t, function(i) {
          return Oe(e, zi(i));
        });
      }
      function pu(e, t) {
        if (!(e && e.length))
          return [];
        var i = Ho(e);
        return t == null ? i : Oe(i, function(l) {
          return Et(t, n, l);
        });
      }
      var Jw = Se(function(e, t) {
        return Ze(e) ? an(e, t) : [];
      }), qw = Se(function(e) {
        return wo(Pa(e, Ze));
      }), Qw = Se(function(e) {
        var t = $t(e);
        return Ze(t) && (t = n), wo(Pa(e, Ze), ee(t, 2));
      }), Xw = Se(function(e) {
        var t = $t(e);
        return t = typeof t == "function" ? t : n, wo(Pa(e, Ze), n, t);
      }), $w = Se(Ho);
      function Vw(e, t) {
        return bc(e || [], t || [], tn);
      }
      function jw(e, t) {
        return bc(e || [], t || [], on);
      }
      var ed = Se(function(e) {
        var t = e.length, i = t > 1 ? e[t - 1] : n;
        return i = typeof i == "function" ? (e.pop(), i) : n, pu(e, i);
      });
      function Su(e) {
        var t = h(e);
        return t.__chain__ = !0, t;
      }
      function td(e, t) {
        return t(e), e;
      }
      function ii(e, t) {
        return t(e);
      }
      var ad = ba(function(e) {
        var t = e.length, i = t ? e[0] : 0, l = this.__wrapped__, u = function(p) {
          return ao(p, e);
        };
        return t > 1 || this.__actions__.length || !(l instanceof me) || !Ha(i) ? this.thru(u) : (l = l.slice(i, +i + (t ? 1 : 0)), l.__actions__.push({
          func: ii,
          args: [u],
          thisArg: n
        }), new qt(l, this.__chain__).thru(function(p) {
          return t && !p.length && p.push(n), p;
        }));
      });
      function rd() {
        return Su(this);
      }
      function nd() {
        return new qt(this.value(), this.__chain__);
      }
      function id() {
        this.__values__ === n && (this.__values__ = vu(this.value()));
        var e = this.__index__ >= this.__values__.length, t = e ? n : this.__values__[this.__index__++];
        return { done: e, value: t };
      }
      function od() {
        return this;
      }
      function ld(e) {
        for (var t, i = this; i instanceof Yn; ) {
          var l = lu(i);
          l.__index__ = 0, l.__values__ = n, t ? u.__wrapped__ = l : t = l;
          var u = l;
          i = i.__wrapped__;
        }
        return u.__wrapped__ = e, t;
      }
      function cd() {
        var e = this.__wrapped__;
        if (e instanceof me) {
          var t = e;
          return this.__actions__.length && (t = new me(this)), t = t.reverse(), t.__actions__.push({
            func: ii,
            args: [bo],
            thisArg: n
          }), new qt(t, this.__chain__);
        }
        return this.thru(bo);
      }
      function ud() {
        return Wc(this.__wrapped__, this.__actions__);
      }
      var fd = $n(function(e, t, i) {
        be.call(e, i) ? ++e[i] : Ba(e, i, 1);
      });
      function hd(e, t, i) {
        var l = fe(e) ? xl : tS;
        return i && dt(e, t, i) && (t = n), l(e, ee(t, 3));
      }
      function sd(e, t) {
        var i = fe(e) ? Pa : pc;
        return i(e, ee(t, 3));
      }
      var pd = Gc(cu), Sd = Gc(uu);
      function wd(e, t) {
        return nt(oi(e, t), 1);
      }
      function dd(e, t) {
        return nt(oi(e, t), at);
      }
      function gd(e, t, i) {
        return i = i === n ? 1 : se(i), nt(oi(e, t), i);
      }
      function wu(e, t) {
        var i = fe(e) ? Zt : Ya;
        return i(e, ee(t, 3));
      }
      function du(e, t) {
        var i = fe(e) ? Is : sc;
        return i(e, ee(t, 3));
      }
      var Ad = $n(function(e, t, i) {
        be.call(e, i) ? e[i].push(t) : Ba(e, i, [t]);
      });
      function md(e, t, i, l) {
        e = Dt(e) ? e : Mr(e), i = i && !l ? se(i) : 0;
        var u = e.length;
        return i < 0 && (i = Ve(u + i, 0)), hi(e) ? i <= u && e.indexOf(t, i) > -1 : !!u && yr(e, t, i) > -1;
      }
      var Ld = Se(function(e, t, i) {
        var l = -1, u = typeof t == "function", p = Dt(e) ? F(e.length) : [];
        return Ya(e, function(d) {
          p[++l] = u ? Et(t, d, i) : rn(d, t, i);
        }), p;
      }), Td = $n(function(e, t, i) {
        Ba(e, i, t);
      });
      function oi(e, t) {
        var i = fe(e) ? Oe : mc;
        return i(e, ee(t, 3));
      }
      function yd(e, t, i, l) {
        return e == null ? [] : (fe(t) || (t = t == null ? [] : [t]), i = l ? n : i, fe(i) || (i = i == null ? [] : [i]), Dc(e, t, i));
      }
      var Dd = $n(function(e, t, i) {
        e[i ? 0 : 1].push(t);
      }, function() {
        return [[], []];
      });
      function _d(e, t, i) {
        var l = fe(e) ? xi : Jl, u = arguments.length < 3;
        return l(e, ee(t, 4), i, u, Ya);
      }
      function kd(e, t, i) {
        var l = fe(e) ? Ks : Jl, u = arguments.length < 3;
        return l(e, ee(t, 4), i, u, sc);
      }
      function Fd(e, t) {
        var i = fe(e) ? Pa : pc;
        return i(e, ui(ee(t, 3)));
      }
      function Cd(e) {
        var t = fe(e) ? cc : mS;
        return t(e);
      }
      function vd(e, t, i) {
        (i ? dt(e, t, i) : t === n) ? t = 1 : t = se(t);
        var l = fe(e) ? Xp : LS;
        return l(e, t);
      }
      function Bd(e) {
        var t = fe(e) ? $p : yS;
        return t(e);
      }
      function Wd(e) {
        if (e == null)
          return 0;
        if (Dt(e))
          return hi(e) ? _r(e) : e.length;
        var t = ft(e);
        return t == lt || t == bt ? e.size : co(e).length;
      }
      function bd(e, t, i) {
        var l = fe(e) ? Yi : DS;
        return i && dt(e, t, i) && (t = n), l(e, ee(t, 3));
      }
      var Hd = Se(function(e, t) {
        if (e == null)
          return [];
        var i = t.length;
        return i > 1 && dt(e, t[0], t[1]) ? t = [] : i > 2 && dt(t[0], t[1], t[2]) && (t = [t[0]]), Dc(e, nt(t, 1), []);
      }), li = sp || function() {
        return rt.Date.now();
      };
      function Ed(e, t) {
        if (typeof t != "function")
          throw new Jt(s);
        return e = se(e), function() {
          if (--e < 1)
            return t.apply(this, arguments);
        };
      }
      function gu(e, t, i) {
        return t = i ? n : t, t = e && t == null ? e.length : t, Wa(e, j, n, n, n, n, t);
      }
      function Au(e, t) {
        var i;
        if (typeof t != "function")
          throw new Jt(s);
        return e = se(e), function() {
          return --e > 0 && (i = t.apply(this, arguments)), e <= 1 && (t = n), i;
        };
      }
      var Eo = Se(function(e, t, i) {
        var l = H;
        if (i.length) {
          var u = Ua(i, Hr(Eo));
          l |= O;
        }
        return Wa(e, l, t, i, u);
      }), mu = Se(function(e, t, i) {
        var l = H | M;
        if (i.length) {
          var u = Ua(i, Hr(mu));
          l |= O;
        }
        return Wa(t, l, e, i, u);
      });
      function Lu(e, t, i) {
        t = i ? n : t;
        var l = Wa(e, V, n, n, n, n, n, t);
        return l.placeholder = Lu.placeholder, l;
      }
      function Tu(e, t, i) {
        t = i ? n : t;
        var l = Wa(e, Ae, n, n, n, n, n, t);
        return l.placeholder = Tu.placeholder, l;
      }
      function yu(e, t, i) {
        var l, u, p, d, T, _, W = 0, b = !1, E = !1, P = !0;
        if (typeof e != "function")
          throw new Jt(s);
        t = Vt(t) || 0, Pe(i) && (b = !!i.leading, E = "maxWait" in i, p = E ? Ve(Vt(i.maxWait) || 0, t) : p, P = "trailing" in i ? !!i.trailing : P);
        function x(Je) {
          var la = l, Ra = u;
          return l = u = n, W = Je, d = e.apply(Ra, la), d;
        }
        function te(Je) {
          return W = Je, T = un(ge, t), b ? x(Je) : d;
        }
        function pe(Je) {
          var la = Je - _, Ra = Je - W, Gu = t - la;
          return E ? ut(Gu, p - Ra) : Gu;
        }
        function ae(Je) {
          var la = Je - _, Ra = Je - W;
          return _ === n || la >= t || la < 0 || E && Ra >= p;
        }
        function ge() {
          var Je = li();
          if (ae(Je))
            return Le(Je);
          T = un(ge, pe(Je));
        }
        function Le(Je) {
          return T = n, P && l ? x(Je) : (l = u = n, d);
        }
        function Kt() {
          T !== n && Hc(T), W = 0, l = _ = u = T = n;
        }
        function gt() {
          return T === n ? d : Le(li());
        }
        function Nt() {
          var Je = li(), la = ae(Je);
          if (l = arguments, u = this, _ = Je, la) {
            if (T === n)
              return te(_);
            if (E)
              return Hc(T), T = un(ge, t), x(_);
          }
          return T === n && (T = un(ge, t)), d;
        }
        return Nt.cancel = Kt, Nt.flush = gt, Nt;
      }
      var Md = Se(function(e, t) {
        return hc(e, 1, t);
      }), Rd = Se(function(e, t, i) {
        return hc(e, Vt(t) || 0, i);
      });
      function Id(e) {
        return Wa(e, de);
      }
      function ci(e, t) {
        if (typeof e != "function" || t != null && typeof t != "function")
          throw new Jt(s);
        var i = function() {
          var l = arguments, u = t ? t.apply(this, l) : l[0], p = i.cache;
          if (p.has(u))
            return p.get(u);
          var d = e.apply(this, l);
          return i.cache = p.set(u, d) || p, d;
        };
        return i.cache = new (ci.Cache || va)(), i;
      }
      ci.Cache = va;
      function ui(e) {
        if (typeof e != "function")
          throw new Jt(s);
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
      function Kd(e) {
        return Au(2, e);
      }
      var Nd = _S(function(e, t) {
        t = t.length == 1 && fe(t[0]) ? Oe(t[0], Mt(ee())) : Oe(nt(t, 1), Mt(ee()));
        var i = t.length;
        return Se(function(l) {
          for (var u = -1, p = ut(l.length, i); ++u < p; )
            l[u] = t[u].call(this, l[u]);
          return Et(e, this, l);
        });
      }), Mo = Se(function(e, t) {
        var i = Ua(t, Hr(Mo));
        return Wa(e, O, n, t, i);
      }), Du = Se(function(e, t) {
        var i = Ua(t, Hr(Du));
        return Wa(e, $, n, t, i);
      }), Od = ba(function(e, t) {
        return Wa(e, Y, n, n, n, t);
      });
      function Pd(e, t) {
        if (typeof e != "function")
          throw new Jt(s);
        return t = t === n ? t : se(t), Se(e, t);
      }
      function Gd(e, t) {
        if (typeof e != "function")
          throw new Jt(s);
        return t = t == null ? 0 : Ve(se(t), 0), Se(function(i) {
          var l = i[t], u = Ja(i, 0, t);
          return l && Ga(u, l), Et(e, this, u);
        });
      }
      function Ud(e, t, i) {
        var l = !0, u = !0;
        if (typeof e != "function")
          throw new Jt(s);
        return Pe(i) && (l = "leading" in i ? !!i.leading : l, u = "trailing" in i ? !!i.trailing : u), yu(e, t, {
          leading: l,
          maxWait: t,
          trailing: u
        });
      }
      function xd(e) {
        return gu(e, 1);
      }
      function Yd(e, t) {
        return Mo(Ao(t), e);
      }
      function zd() {
        if (!arguments.length)
          return [];
        var e = arguments[0];
        return fe(e) ? e : [e];
      }
      function Zd(e) {
        return Qt(e, k);
      }
      function Jd(e, t) {
        return t = typeof t == "function" ? t : n, Qt(e, k, t);
      }
      function qd(e) {
        return Qt(e, A | k);
      }
      function Qd(e, t) {
        return t = typeof t == "function" ? t : n, Qt(e, A | k, t);
      }
      function Xd(e, t) {
        return t == null || fc(e, t, et(t));
      }
      function oa(e, t) {
        return e === t || e !== e && t !== t;
      }
      var $d = ti(io), Vd = ti(function(e, t) {
        return e >= t;
      }), sr = dc(function() {
        return arguments;
      }()) ? dc : function(e) {
        return xe(e) && be.call(e, "callee") && !ac.call(e, "callee");
      }, fe = F.isArray, jd = Kl ? Mt(Kl) : lS;
      function Dt(e) {
        return e != null && fi(e.length) && !Ea(e);
      }
      function Ze(e) {
        return xe(e) && Dt(e);
      }
      function e0(e) {
        return e === !0 || e === !1 || xe(e) && wt(e) == Yt;
      }
      var qa = Sp || zo, t0 = Nl ? Mt(Nl) : cS;
      function a0(e) {
        return xe(e) && e.nodeType === 1 && !fn(e);
      }
      function r0(e) {
        if (e == null)
          return !0;
        if (Dt(e) && (fe(e) || typeof e == "string" || typeof e.splice == "function" || qa(e) || Er(e) || sr(e)))
          return !e.length;
        var t = ft(e);
        if (t == lt || t == bt)
          return !e.size;
        if (cn(e))
          return !co(e).length;
        for (var i in e)
          if (be.call(e, i))
            return !1;
        return !0;
      }
      function n0(e, t) {
        return nn(e, t);
      }
      function i0(e, t, i) {
        i = typeof i == "function" ? i : n;
        var l = i ? i(e, t) : n;
        return l === n ? nn(e, t, n, i) : !!l;
      }
      function Ro(e) {
        if (!xe(e))
          return !1;
        var t = wt(e);
        return t == ya || t == Ar || typeof e.message == "string" && typeof e.name == "string" && !fn(e);
      }
      function o0(e) {
        return typeof e == "number" && nc(e);
      }
      function Ea(e) {
        if (!Pe(e))
          return !1;
        var t = wt(e);
        return t == Lt || t == Oa || t == Na || t == Hi;
      }
      function _u(e) {
        return typeof e == "number" && e == se(e);
      }
      function fi(e) {
        return typeof e == "number" && e > -1 && e % 1 == 0 && e <= ht;
      }
      function Pe(e) {
        var t = typeof e;
        return e != null && (t == "object" || t == "function");
      }
      function xe(e) {
        return e != null && typeof e == "object";
      }
      var ku = Ol ? Mt(Ol) : fS;
      function l0(e, t) {
        return e === t || lo(e, t, ko(t));
      }
      function c0(e, t, i) {
        return i = typeof i == "function" ? i : n, lo(e, t, ko(t), i);
      }
      function u0(e) {
        return Fu(e) && e != +e;
      }
      function f0(e) {
        if (JS(e))
          throw new ce(f);
        return gc(e);
      }
      function h0(e) {
        return e === null;
      }
      function s0(e) {
        return e == null;
      }
      function Fu(e) {
        return typeof e == "number" || xe(e) && wt(e) == Da;
      }
      function fn(e) {
        if (!xe(e) || wt(e) != pt)
          return !1;
        var t = Kn(e);
        if (t === null)
          return !0;
        var i = be.call(t, "constructor") && t.constructor;
        return typeof i == "function" && i instanceof i && En.call(i) == cp;
      }
      var Io = Pl ? Mt(Pl) : hS;
      function p0(e) {
        return _u(e) && e >= -ht && e <= ht;
      }
      var Cu = Gl ? Mt(Gl) : sS;
      function hi(e) {
        return typeof e == "string" || !fe(e) && xe(e) && wt(e) == q;
      }
      function It(e) {
        return typeof e == "symbol" || xe(e) && wt(e) == J;
      }
      var Er = Ul ? Mt(Ul) : pS;
      function S0(e) {
        return e === n;
      }
      function w0(e) {
        return xe(e) && ft(e) == ke;
      }
      function d0(e) {
        return xe(e) && wt(e) == U;
      }
      var g0 = ti(uo), A0 = ti(function(e, t) {
        return e <= t;
      });
      function vu(e) {
        if (!e)
          return [];
        if (Dt(e))
          return hi(e) ? na(e) : yt(e);
        if (Xr && e[Xr])
          return Xs(e[Xr]());
        var t = ft(e), i = t == lt ? Xi : t == bt ? Wn : Mr;
        return i(e);
      }
      function Ma(e) {
        if (!e)
          return e === 0 ? e : 0;
        if (e = Vt(e), e === at || e === -at) {
          var t = e < 0 ? -1 : 1;
          return t * Ut;
        }
        return e === e ? e : 0;
      }
      function se(e) {
        var t = Ma(e), i = t % 1;
        return t === t ? i ? t - i : t : 0;
      }
      function Bu(e) {
        return e ? cr(se(e), 0, mt) : 0;
      }
      function Vt(e) {
        if (typeof e == "number")
          return e;
        if (It(e))
          return Ka;
        if (Pe(e)) {
          var t = typeof e.valueOf == "function" ? e.valueOf() : e;
          e = Pe(t) ? t + "" : t;
        }
        if (typeof e != "string")
          return e === 0 ? e : +e;
        e = ql(e);
        var i = jh.test(e);
        return i || ts.test(e) ? Es(e.slice(2), i ? 2 : 8) : Vh.test(e) ? Ka : +e;
      }
      function Wu(e) {
        return wa(e, _t(e));
      }
      function m0(e) {
        return e ? cr(se(e), -ht, ht) : e === 0 ? e : 0;
      }
      function Be(e) {
        return e == null ? "" : Rt(e);
      }
      var L0 = Wr(function(e, t) {
        if (cn(t) || Dt(t)) {
          wa(t, et(t), e);
          return;
        }
        for (var i in t)
          be.call(t, i) && tn(e, i, t[i]);
      }), bu = Wr(function(e, t) {
        wa(t, _t(t), e);
      }), si = Wr(function(e, t, i, l) {
        wa(t, _t(t), e, l);
      }), T0 = Wr(function(e, t, i, l) {
        wa(t, et(t), e, l);
      }), y0 = ba(ao);
      function D0(e, t) {
        var i = Br(e);
        return t == null ? i : uc(i, t);
      }
      var _0 = Se(function(e, t) {
        e = He(e);
        var i = -1, l = t.length, u = l > 2 ? t[2] : n;
        for (u && dt(t[0], t[1], u) && (l = 1); ++i < l; )
          for (var p = t[i], d = _t(p), T = -1, _ = d.length; ++T < _; ) {
            var W = d[T], b = e[W];
            (b === n || oa(b, Fr[W]) && !be.call(e, W)) && (e[W] = p[W]);
          }
        return e;
      }), k0 = Se(function(e) {
        return e.push(n, qc), Et(Hu, n, e);
      });
      function F0(e, t) {
        return Yl(e, ee(t, 3), Sa);
      }
      function C0(e, t) {
        return Yl(e, ee(t, 3), no);
      }
      function v0(e, t) {
        return e == null ? e : ro(e, ee(t, 3), _t);
      }
      function B0(e, t) {
        return e == null ? e : Sc(e, ee(t, 3), _t);
      }
      function W0(e, t) {
        return e && Sa(e, ee(t, 3));
      }
      function b0(e, t) {
        return e && no(e, ee(t, 3));
      }
      function H0(e) {
        return e == null ? [] : Jn(e, et(e));
      }
      function E0(e) {
        return e == null ? [] : Jn(e, _t(e));
      }
      function Ko(e, t, i) {
        var l = e == null ? n : ur(e, t);
        return l === n ? i : l;
      }
      function M0(e, t) {
        return e != null && $c(e, t, rS);
      }
      function No(e, t) {
        return e != null && $c(e, t, nS);
      }
      var R0 = xc(function(e, t, i) {
        t != null && typeof t.toString != "function" && (t = Mn.call(t)), e[t] = i;
      }, Po(kt)), I0 = xc(function(e, t, i) {
        t != null && typeof t.toString != "function" && (t = Mn.call(t)), be.call(e, t) ? e[t].push(i) : e[t] = [i];
      }, ee), K0 = Se(rn);
      function et(e) {
        return Dt(e) ? lc(e) : co(e);
      }
      function _t(e) {
        return Dt(e) ? lc(e, !0) : SS(e);
      }
      function N0(e, t) {
        var i = {};
        return t = ee(t, 3), Sa(e, function(l, u, p) {
          Ba(i, t(l, u, p), l);
        }), i;
      }
      function O0(e, t) {
        var i = {};
        return t = ee(t, 3), Sa(e, function(l, u, p) {
          Ba(i, u, t(l, u, p));
        }), i;
      }
      var P0 = Wr(function(e, t, i) {
        qn(e, t, i);
      }), Hu = Wr(function(e, t, i, l) {
        qn(e, t, i, l);
      }), G0 = ba(function(e, t) {
        var i = {};
        if (e == null)
          return i;
        var l = !1;
        t = Oe(t, function(p) {
          return p = Za(p, e), l || (l = p.length > 1), p;
        }), wa(e, Do(e), i), l && (i = Qt(i, A | y | k, RS));
        for (var u = t.length; u--; )
          So(i, t[u]);
        return i;
      });
      function U0(e, t) {
        return Eu(e, ui(ee(t)));
      }
      var x0 = ba(function(e, t) {
        return e == null ? {} : dS(e, t);
      });
      function Eu(e, t) {
        if (e == null)
          return {};
        var i = Oe(Do(e), function(l) {
          return [l];
        });
        return t = ee(t), _c(e, i, function(l, u) {
          return t(l, u[0]);
        });
      }
      function Y0(e, t, i) {
        t = Za(t, e);
        var l = -1, u = t.length;
        for (u || (u = 1, e = n); ++l < u; ) {
          var p = e == null ? n : e[da(t[l])];
          p === n && (l = u, p = i), e = Ea(p) ? p.call(e) : p;
        }
        return e;
      }
      function z0(e, t, i) {
        return e == null ? e : on(e, t, i);
      }
      function Z0(e, t, i, l) {
        return l = typeof l == "function" ? l : n, e == null ? e : on(e, t, i, l);
      }
      var Mu = Zc(et), Ru = Zc(_t);
      function J0(e, t, i) {
        var l = fe(e), u = l || qa(e) || Er(e);
        if (t = ee(t, 4), i == null) {
          var p = e && e.constructor;
          u ? i = l ? new p() : [] : Pe(e) ? i = Ea(p) ? Br(Kn(e)) : {} : i = {};
        }
        return (u ? Zt : Sa)(e, function(d, T, _) {
          return t(i, d, T, _);
        }), i;
      }
      function q0(e, t) {
        return e == null ? !0 : So(e, t);
      }
      function Q0(e, t, i) {
        return e == null ? e : Bc(e, t, Ao(i));
      }
      function X0(e, t, i, l) {
        return l = typeof l == "function" ? l : n, e == null ? e : Bc(e, t, Ao(i), l);
      }
      function Mr(e) {
        return e == null ? [] : Qi(e, et(e));
      }
      function $0(e) {
        return e == null ? [] : Qi(e, _t(e));
      }
      function V0(e, t, i) {
        return i === n && (i = t, t = n), i !== n && (i = Vt(i), i = i === i ? i : 0), t !== n && (t = Vt(t), t = t === t ? t : 0), cr(Vt(e), t, i);
      }
      function j0(e, t, i) {
        return t = Ma(t), i === n ? (i = t, t = 0) : i = Ma(i), e = Vt(e), iS(e, t, i);
      }
      function e1(e, t, i) {
        if (i && typeof i != "boolean" && dt(e, t, i) && (t = i = n), i === n && (typeof t == "boolean" ? (i = t, t = n) : typeof e == "boolean" && (i = e, e = n)), e === n && t === n ? (e = 0, t = 1) : (e = Ma(e), t === n ? (t = e, e = 0) : t = Ma(t)), e > t) {
          var l = e;
          e = t, t = l;
        }
        if (i || e % 1 || t % 1) {
          var u = ic();
          return ut(e + u * (t - e + Hs("1e-" + ((u + "").length - 1))), t);
        }
        return ho(e, t);
      }
      var t1 = br(function(e, t, i) {
        return t = t.toLowerCase(), e + (i ? Iu(t) : t);
      });
      function Iu(e) {
        return Oo(Be(e).toLowerCase());
      }
      function Ku(e) {
        return e = Be(e), e && e.replace(rs, zs).replace(ys, "");
      }
      function a1(e, t, i) {
        e = Be(e), t = Rt(t);
        var l = e.length;
        i = i === n ? l : cr(se(i), 0, l);
        var u = i;
        return i -= t.length, i >= 0 && e.slice(i, u) == t;
      }
      function r1(e) {
        return e = Be(e), e && Lr.test(e) ? e.replace(ar, Zs) : e;
      }
      function n1(e) {
        return e = Be(e), e && xh.test(e) ? e.replace(Ei, "\\$&") : e;
      }
      var i1 = br(function(e, t, i) {
        return e + (i ? "-" : "") + t.toLowerCase();
      }), o1 = br(function(e, t, i) {
        return e + (i ? " " : "") + t.toLowerCase();
      }), l1 = Pc("toLowerCase");
      function c1(e, t, i) {
        e = Be(e), t = se(t);
        var l = t ? _r(e) : 0;
        if (!t || l >= t)
          return e;
        var u = (t - l) / 2;
        return ei(Gn(u), i) + e + ei(Pn(u), i);
      }
      function u1(e, t, i) {
        e = Be(e), t = se(t);
        var l = t ? _r(e) : 0;
        return t && l < t ? e + ei(t - l, i) : e;
      }
      function f1(e, t, i) {
        e = Be(e), t = se(t);
        var l = t ? _r(e) : 0;
        return t && l < t ? ei(t - l, i) + e : e;
      }
      function h1(e, t, i) {
        return i || t == null ? t = 0 : t && (t = +t), Ap(Be(e).replace(Mi, ""), t || 0);
      }
      function s1(e, t, i) {
        return (i ? dt(e, t, i) : t === n) ? t = 1 : t = se(t), so(Be(e), t);
      }
      function p1() {
        var e = arguments, t = Be(e[0]);
        return e.length < 3 ? t : t.replace(e[1], e[2]);
      }
      var S1 = br(function(e, t, i) {
        return e + (i ? "_" : "") + t.toLowerCase();
      });
      function w1(e, t, i) {
        return i && typeof i != "number" && dt(e, t, i) && (t = i = n), i = i === n ? mt : i >>> 0, i ? (e = Be(e), e && (typeof t == "string" || t != null && !Io(t)) && (t = Rt(t), !t && Dr(e)) ? Ja(na(e), 0, i) : e.split(t, i)) : [];
      }
      var d1 = br(function(e, t, i) {
        return e + (i ? " " : "") + Oo(t);
      });
      function g1(e, t, i) {
        return e = Be(e), i = i == null ? 0 : cr(se(i), 0, e.length), t = Rt(t), e.slice(i, i + t.length) == t;
      }
      function A1(e, t, i) {
        var l = h.templateSettings;
        i && dt(e, t, i) && (t = n), e = Be(e), t = si({}, t, l, Jc);
        var u = si({}, t.imports, l.imports, Jc), p = et(u), d = Qi(u, p), T, _, W = 0, b = t.interpolate || kn, E = "__p += '", P = $i(
          (t.escape || kn).source + "|" + b.source + "|" + (b === rr ? $h : kn).source + "|" + (t.evaluate || kn).source + "|$",
          "g"
        ), x = "//# sourceURL=" + (be.call(t, "sourceURL") ? (t.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++Cs + "]") + `
`;
        e.replace(P, function(ae, ge, Le, Kt, gt, Nt) {
          return Le || (Le = Kt), E += e.slice(W, Nt).replace(ns, Js), ge && (T = !0, E += `' +
__e(` + ge + `) +
'`), gt && (_ = !0, E += `';
` + gt + `;
__p += '`), Le && (E += `' +
((__t = (` + Le + `)) == null ? '' : __t) +
'`), W = Nt + ae.length, ae;
        }), E += `';
`;
        var te = be.call(t, "variable") && t.variable;
        if (!te)
          E = `with (obj) {
` + E + `
}
`;
        else if (Qh.test(te))
          throw new ce(S);
        E = (_ ? E.replace(_a, "") : E).replace(mr, "$1").replace(Tt, "$1;"), E = "function(" + (te || "obj") + `) {
` + (te ? "" : `obj || (obj = {});
`) + "var __t, __p = ''" + (T ? ", __e = _.escape" : "") + (_ ? `, __j = Array.prototype.join;
function print() { __p += __j.call(arguments, '') }
` : `;
`) + E + `return __p
}`;
        var pe = Ou(function() {
          return Fe(p, x + "return " + E).apply(n, d);
        });
        if (pe.source = E, Ro(pe))
          throw pe;
        return pe;
      }
      function m1(e) {
        return Be(e).toLowerCase();
      }
      function L1(e) {
        return Be(e).toUpperCase();
      }
      function T1(e, t, i) {
        if (e = Be(e), e && (i || t === n))
          return ql(e);
        if (!e || !(t = Rt(t)))
          return e;
        var l = na(e), u = na(t), p = Ql(l, u), d = Xl(l, u) + 1;
        return Ja(l, p, d).join("");
      }
      function y1(e, t, i) {
        if (e = Be(e), e && (i || t === n))
          return e.slice(0, Vl(e) + 1);
        if (!e || !(t = Rt(t)))
          return e;
        var l = na(e), u = Xl(l, na(t)) + 1;
        return Ja(l, 0, u).join("");
      }
      function D1(e, t, i) {
        if (e = Be(e), e && (i || t === n))
          return e.replace(Mi, "");
        if (!e || !(t = Rt(t)))
          return e;
        var l = na(e), u = Ql(l, na(t));
        return Ja(l, u).join("");
      }
      function _1(e, t) {
        var i = R, l = N;
        if (Pe(t)) {
          var u = "separator" in t ? t.separator : u;
          i = "length" in t ? se(t.length) : i, l = "omission" in t ? Rt(t.omission) : l;
        }
        e = Be(e);
        var p = e.length;
        if (Dr(e)) {
          var d = na(e);
          p = d.length;
        }
        if (i >= p)
          return e;
        var T = i - _r(l);
        if (T < 1)
          return l;
        var _ = d ? Ja(d, 0, T).join("") : e.slice(0, T);
        if (u === n)
          return _ + l;
        if (d && (T += _.length - T), Io(u)) {
          if (e.slice(T).search(u)) {
            var W, b = _;
            for (u.global || (u = $i(u.source, Be(dl.exec(u)) + "g")), u.lastIndex = 0; W = u.exec(b); )
              var E = W.index;
            _ = _.slice(0, E === n ? T : E);
          }
        } else if (e.indexOf(Rt(u), T) != T) {
          var P = _.lastIndexOf(u);
          P > -1 && (_ = _.slice(0, P));
        }
        return _ + l;
      }
      function k1(e) {
        return e = Be(e), e && qr.test(e) ? e.replace(Jr, ep) : e;
      }
      var F1 = br(function(e, t, i) {
        return e + (i ? " " : "") + t.toUpperCase();
      }), Oo = Pc("toUpperCase");
      function Nu(e, t, i) {
        return e = Be(e), t = i ? n : t, t === n ? Qs(e) ? rp(e) : Ps(e) : e.match(t) || [];
      }
      var Ou = Se(function(e, t) {
        try {
          return Et(e, n, t);
        } catch (i) {
          return Ro(i) ? i : new ce(i);
        }
      }), C1 = ba(function(e, t) {
        return Zt(t, function(i) {
          i = da(i), Ba(e, i, Eo(e[i], e));
        }), e;
      });
      function v1(e) {
        var t = e == null ? 0 : e.length, i = ee();
        return e = t ? Oe(e, function(l) {
          if (typeof l[1] != "function")
            throw new Jt(s);
          return [i(l[0]), l[1]];
        }) : [], Se(function(l) {
          for (var u = -1; ++u < t; ) {
            var p = e[u];
            if (Et(p[0], this, l))
              return Et(p[1], this, l);
          }
        });
      }
      function B1(e) {
        return eS(Qt(e, A));
      }
      function Po(e) {
        return function() {
          return e;
        };
      }
      function W1(e, t) {
        return e == null || e !== e ? t : e;
      }
      var b1 = Uc(), H1 = Uc(!0);
      function kt(e) {
        return e;
      }
      function Go(e) {
        return Ac(typeof e == "function" ? e : Qt(e, A));
      }
      function E1(e) {
        return Lc(Qt(e, A));
      }
      function M1(e, t) {
        return Tc(e, Qt(t, A));
      }
      var R1 = Se(function(e, t) {
        return function(i) {
          return rn(i, e, t);
        };
      }), I1 = Se(function(e, t) {
        return function(i) {
          return rn(e, i, t);
        };
      });
      function Uo(e, t, i) {
        var l = et(t), u = Jn(t, l);
        i == null && !(Pe(t) && (u.length || !l.length)) && (i = t, t = e, e = this, u = Jn(t, et(t)));
        var p = !(Pe(i) && "chain" in i) || !!i.chain, d = Ea(e);
        return Zt(u, function(T) {
          var _ = t[T];
          e[T] = _, d && (e.prototype[T] = function() {
            var W = this.__chain__;
            if (p || W) {
              var b = e(this.__wrapped__), E = b.__actions__ = yt(this.__actions__);
              return E.push({ func: _, args: arguments, thisArg: e }), b.__chain__ = W, b;
            }
            return _.apply(e, Ga([this.value()], arguments));
          });
        }), e;
      }
      function K1() {
        return rt._ === this && (rt._ = up), this;
      }
      function xo() {
      }
      function N1(e) {
        return e = se(e), Se(function(t) {
          return yc(t, e);
        });
      }
      var O1 = Lo(Oe), P1 = Lo(xl), G1 = Lo(Yi);
      function Pu(e) {
        return Co(e) ? zi(da(e)) : gS(e);
      }
      function U1(e) {
        return function(t) {
          return e == null ? n : ur(e, t);
        };
      }
      var x1 = Yc(), Y1 = Yc(!0);
      function Yo() {
        return [];
      }
      function zo() {
        return !1;
      }
      function z1() {
        return {};
      }
      function Z1() {
        return "";
      }
      function J1() {
        return !0;
      }
      function q1(e, t) {
        if (e = se(e), e < 1 || e > ht)
          return [];
        var i = mt, l = ut(e, mt);
        t = ee(t), e -= mt;
        for (var u = qi(l, t); ++i < e; )
          t(i);
        return u;
      }
      function Q1(e) {
        return fe(e) ? Oe(e, da) : It(e) ? [e] : yt(ou(Be(e)));
      }
      function X1(e) {
        var t = ++lp;
        return Be(e) + t;
      }
      var $1 = jn(function(e, t) {
        return e + t;
      }, 0), V1 = To("ceil"), j1 = jn(function(e, t) {
        return e / t;
      }, 1), eg = To("floor");
      function tg(e) {
        return e && e.length ? Zn(e, kt, io) : n;
      }
      function ag(e, t) {
        return e && e.length ? Zn(e, ee(t, 2), io) : n;
      }
      function rg(e) {
        return Zl(e, kt);
      }
      function ng(e, t) {
        return Zl(e, ee(t, 2));
      }
      function ig(e) {
        return e && e.length ? Zn(e, kt, uo) : n;
      }
      function og(e, t) {
        return e && e.length ? Zn(e, ee(t, 2), uo) : n;
      }
      var lg = jn(function(e, t) {
        return e * t;
      }, 1), cg = To("round"), ug = jn(function(e, t) {
        return e - t;
      }, 0);
      function fg(e) {
        return e && e.length ? Ji(e, kt) : 0;
      }
      function hg(e, t) {
        return e && e.length ? Ji(e, ee(t, 2)) : 0;
      }
      return h.after = Ed, h.ary = gu, h.assign = L0, h.assignIn = bu, h.assignInWith = si, h.assignWith = T0, h.at = y0, h.before = Au, h.bind = Eo, h.bindAll = C1, h.bindKey = mu, h.castArray = zd, h.chain = Su, h.chunk = ew, h.compact = tw, h.concat = aw, h.cond = v1, h.conforms = B1, h.constant = Po, h.countBy = fd, h.create = D0, h.curry = Lu, h.curryRight = Tu, h.debounce = yu, h.defaults = _0, h.defaultsDeep = k0, h.defer = Md, h.delay = Rd, h.difference = rw, h.differenceBy = nw, h.differenceWith = iw, h.drop = ow, h.dropRight = lw, h.dropRightWhile = cw, h.dropWhile = uw, h.fill = fw, h.filter = sd, h.flatMap = wd, h.flatMapDeep = dd, h.flatMapDepth = gd, h.flatten = fu, h.flattenDeep = hw, h.flattenDepth = sw, h.flip = Id, h.flow = b1, h.flowRight = H1, h.fromPairs = pw, h.functions = H0, h.functionsIn = E0, h.groupBy = Ad, h.initial = ww, h.intersection = dw, h.intersectionBy = gw, h.intersectionWith = Aw, h.invert = R0, h.invertBy = I0, h.invokeMap = Ld, h.iteratee = Go, h.keyBy = Td, h.keys = et, h.keysIn = _t, h.map = oi, h.mapKeys = N0, h.mapValues = O0, h.matches = E1, h.matchesProperty = M1, h.memoize = ci, h.merge = P0, h.mergeWith = Hu, h.method = R1, h.methodOf = I1, h.mixin = Uo, h.negate = ui, h.nthArg = N1, h.omit = G0, h.omitBy = U0, h.once = Kd, h.orderBy = yd, h.over = O1, h.overArgs = Nd, h.overEvery = P1, h.overSome = G1, h.partial = Mo, h.partialRight = Du, h.partition = Dd, h.pick = x0, h.pickBy = Eu, h.property = Pu, h.propertyOf = U1, h.pull = yw, h.pullAll = su, h.pullAllBy = Dw, h.pullAllWith = _w, h.pullAt = kw, h.range = x1, h.rangeRight = Y1, h.rearg = Od, h.reject = Fd, h.remove = Fw, h.rest = Pd, h.reverse = bo, h.sampleSize = vd, h.set = z0, h.setWith = Z0, h.shuffle = Bd, h.slice = Cw, h.sortBy = Hd, h.sortedUniq = Mw, h.sortedUniqBy = Rw, h.split = w1, h.spread = Gd, h.tail = Iw, h.take = Kw, h.takeRight = Nw, h.takeRightWhile = Ow, h.takeWhile = Pw, h.tap = td, h.throttle = Ud, h.thru = ii, h.toArray = vu, h.toPairs = Mu, h.toPairsIn = Ru, h.toPath = Q1, h.toPlainObject = Wu, h.transform = J0, h.unary = xd, h.union = Gw, h.unionBy = Uw, h.unionWith = xw, h.uniq = Yw, h.uniqBy = zw, h.uniqWith = Zw, h.unset = q0, h.unzip = Ho, h.unzipWith = pu, h.update = Q0, h.updateWith = X0, h.values = Mr, h.valuesIn = $0, h.without = Jw, h.words = Nu, h.wrap = Yd, h.xor = qw, h.xorBy = Qw, h.xorWith = Xw, h.zip = $w, h.zipObject = Vw, h.zipObjectDeep = jw, h.zipWith = ed, h.entries = Mu, h.entriesIn = Ru, h.extend = bu, h.extendWith = si, Uo(h, h), h.add = $1, h.attempt = Ou, h.camelCase = t1, h.capitalize = Iu, h.ceil = V1, h.clamp = V0, h.clone = Zd, h.cloneDeep = qd, h.cloneDeepWith = Qd, h.cloneWith = Jd, h.conformsTo = Xd, h.deburr = Ku, h.defaultTo = W1, h.divide = j1, h.endsWith = a1, h.eq = oa, h.escape = r1, h.escapeRegExp = n1, h.every = hd, h.find = pd, h.findIndex = cu, h.findKey = F0, h.findLast = Sd, h.findLastIndex = uu, h.findLastKey = C0, h.floor = eg, h.forEach = wu, h.forEachRight = du, h.forIn = v0, h.forInRight = B0, h.forOwn = W0, h.forOwnRight = b0, h.get = Ko, h.gt = $d, h.gte = Vd, h.has = M0, h.hasIn = No, h.head = hu, h.identity = kt, h.includes = md, h.indexOf = Sw, h.inRange = j0, h.invoke = K0, h.isArguments = sr, h.isArray = fe, h.isArrayBuffer = jd, h.isArrayLike = Dt, h.isArrayLikeObject = Ze, h.isBoolean = e0, h.isBuffer = qa, h.isDate = t0, h.isElement = a0, h.isEmpty = r0, h.isEqual = n0, h.isEqualWith = i0, h.isError = Ro, h.isFinite = o0, h.isFunction = Ea, h.isInteger = _u, h.isLength = fi, h.isMap = ku, h.isMatch = l0, h.isMatchWith = c0, h.isNaN = u0, h.isNative = f0, h.isNil = s0, h.isNull = h0, h.isNumber = Fu, h.isObject = Pe, h.isObjectLike = xe, h.isPlainObject = fn, h.isRegExp = Io, h.isSafeInteger = p0, h.isSet = Cu, h.isString = hi, h.isSymbol = It, h.isTypedArray = Er, h.isUndefined = S0, h.isWeakMap = w0, h.isWeakSet = d0, h.join = mw, h.kebabCase = i1, h.last = $t, h.lastIndexOf = Lw, h.lowerCase = o1, h.lowerFirst = l1, h.lt = g0, h.lte = A0, h.max = tg, h.maxBy = ag, h.mean = rg, h.meanBy = ng, h.min = ig, h.minBy = og, h.stubArray = Yo, h.stubFalse = zo, h.stubObject = z1, h.stubString = Z1, h.stubTrue = J1, h.multiply = lg, h.nth = Tw, h.noConflict = K1, h.noop = xo, h.now = li, h.pad = c1, h.padEnd = u1, h.padStart = f1, h.parseInt = h1, h.random = e1, h.reduce = _d, h.reduceRight = kd, h.repeat = s1, h.replace = p1, h.result = Y0, h.round = cg, h.runInContext = D, h.sample = Cd, h.size = Wd, h.snakeCase = S1, h.some = bd, h.sortedIndex = vw, h.sortedIndexBy = Bw, h.sortedIndexOf = Ww, h.sortedLastIndex = bw, h.sortedLastIndexBy = Hw, h.sortedLastIndexOf = Ew, h.startCase = d1, h.startsWith = g1, h.subtract = ug, h.sum = fg, h.sumBy = hg, h.template = A1, h.times = q1, h.toFinite = Ma, h.toInteger = se, h.toLength = Bu, h.toLower = m1, h.toNumber = Vt, h.toSafeInteger = m0, h.toString = Be, h.toUpper = L1, h.trim = T1, h.trimEnd = y1, h.trimStart = D1, h.truncate = _1, h.unescape = k1, h.uniqueId = X1, h.upperCase = F1, h.upperFirst = Oo, h.each = wu, h.eachRight = du, h.first = hu, Uo(h, function() {
        var e = {};
        return Sa(h, function(t, i) {
          be.call(h.prototype, i) || (e[i] = t);
        }), e;
      }(), { chain: !1 }), h.VERSION = o, Zt(["bind", "bindKey", "curry", "curryRight", "partial", "partialRight"], function(e) {
        h[e].placeholder = h;
      }), Zt(["drop", "take"], function(e, t) {
        me.prototype[e] = function(i) {
          i = i === n ? 1 : Ve(se(i), 0);
          var l = this.__filtered__ && !t ? new me(this) : this.clone();
          return l.__filtered__ ? l.__takeCount__ = ut(i, l.__takeCount__) : l.__views__.push({
            size: ut(i, mt),
            type: e + (l.__dir__ < 0 ? "Right" : "")
          }), l;
        }, me.prototype[e + "Right"] = function(i) {
          return this.reverse()[e](i).reverse();
        };
      }), Zt(["filter", "map", "takeWhile"], function(e, t) {
        var i = t + 1, l = i == ze || i == Te;
        me.prototype[e] = function(u) {
          var p = this.clone();
          return p.__iteratees__.push({
            iteratee: ee(u, 3),
            type: i
          }), p.__filtered__ = p.__filtered__ || l, p;
        };
      }), Zt(["head", "last"], function(e, t) {
        var i = "take" + (t ? "Right" : "");
        me.prototype[e] = function() {
          return this[i](1).value()[0];
        };
      }), Zt(["initial", "tail"], function(e, t) {
        var i = "drop" + (t ? "" : "Right");
        me.prototype[e] = function() {
          return this.__filtered__ ? new me(this) : this[i](1);
        };
      }), me.prototype.compact = function() {
        return this.filter(kt);
      }, me.prototype.find = function(e) {
        return this.filter(e).head();
      }, me.prototype.findLast = function(e) {
        return this.reverse().find(e);
      }, me.prototype.invokeMap = Se(function(e, t) {
        return typeof e == "function" ? new me(this) : this.map(function(i) {
          return rn(i, e, t);
        });
      }), me.prototype.reject = function(e) {
        return this.filter(ui(ee(e)));
      }, me.prototype.slice = function(e, t) {
        e = se(e);
        var i = this;
        return i.__filtered__ && (e > 0 || t < 0) ? new me(i) : (e < 0 ? i = i.takeRight(-e) : e && (i = i.drop(e)), t !== n && (t = se(t), i = t < 0 ? i.dropRight(-t) : i.take(t - e)), i);
      }, me.prototype.takeRightWhile = function(e) {
        return this.reverse().takeWhile(e).reverse();
      }, me.prototype.toArray = function() {
        return this.take(mt);
      }, Sa(me.prototype, function(e, t) {
        var i = /^(?:filter|find|map|reject)|While$/.test(t), l = /^(?:head|last)$/.test(t), u = h[l ? "take" + (t == "last" ? "Right" : "") : t], p = l || /^find/.test(t);
        u && (h.prototype[t] = function() {
          var d = this.__wrapped__, T = l ? [1] : arguments, _ = d instanceof me, W = T[0], b = _ || fe(d), E = function(ge) {
            var Le = u.apply(h, Ga([ge], T));
            return l && P ? Le[0] : Le;
          };
          b && i && typeof W == "function" && W.length != 1 && (_ = b = !1);
          var P = this.__chain__, x = !!this.__actions__.length, te = p && !P, pe = _ && !x;
          if (!p && b) {
            d = pe ? d : new me(this);
            var ae = e.apply(d, T);
            return ae.__actions__.push({ func: ii, args: [E], thisArg: n }), new qt(ae, P);
          }
          return te && pe ? e.apply(this, T) : (ae = this.thru(E), te ? l ? ae.value()[0] : ae.value() : ae);
        });
      }), Zt(["pop", "push", "shift", "sort", "splice", "unshift"], function(e) {
        var t = bn[e], i = /^(?:push|sort|unshift)$/.test(e) ? "tap" : "thru", l = /^(?:pop|shift)$/.test(e);
        h.prototype[e] = function() {
          var u = arguments;
          if (l && !this.__chain__) {
            var p = this.value();
            return t.apply(fe(p) ? p : [], u);
          }
          return this[i](function(d) {
            return t.apply(fe(d) ? d : [], u);
          });
        };
      }), Sa(me.prototype, function(e, t) {
        var i = h[t];
        if (i) {
          var l = i.name + "";
          be.call(vr, l) || (vr[l] = []), vr[l].push({ name: t, func: i });
        }
      }), vr[Vn(n, M).name] = [{
        name: "wrapper",
        func: n
      }], me.prototype.clone = kp, me.prototype.reverse = Fp, me.prototype.value = Cp, h.prototype.at = ad, h.prototype.chain = rd, h.prototype.commit = nd, h.prototype.next = id, h.prototype.plant = ld, h.prototype.reverse = cd, h.prototype.toJSON = h.prototype.valueOf = h.prototype.value = ud, h.prototype.first = h.prototype.head, Xr && (h.prototype[Xr] = od), h;
    }, kr = np();
    nr ? ((nr.exports = kr)._ = kr, Pi._ = kr) : rt._ = kr;
  }).call(hn);
})(ki, ki.exports);
var Ju = ki.exports;
const _g = (a) => {
  const r = sl[a];
  if (!r)
    return;
  const n = [
    [r.leftXBoundary, r.lowerYBoundary],
    [r.rightXBoundary, r.upperYBoundary]
  ];
  return [
    [n[0][0], n[0][1]],
    [n[1][0], n[1][1]]
  ];
}, al = (a) => {
  const r = _g(a);
  if (!r)
    return;
  const n = 5, o = r[1][0] - r[0][0], c = r[1][1] - r[0][1];
  return [
    [r[0][0] + o / n, r[0][1] + c / n],
    [r[1][0] - o / n, r[1][1] - c / n]
  ];
}, Ir = [];
function kg(a, r = it) {
  let n;
  const o = /* @__PURE__ */ new Set();
  function c(S) {
    if (er(a, S) && (a = S, n)) {
      const w = !Ir.length;
      for (const g of o)
        g[1](), Ir.push(g, a);
      if (w) {
        for (let g = 0; g < Ir.length; g += 2)
          Ir[g][0](Ir[g + 1]);
        Ir.length = 0;
      }
    }
  }
  function f(S) {
    c(S(a));
  }
  function s(S, w = it) {
    const g = [S, w];
    return o.add(g), o.size === 1 && (n = r(c) || it), S(a), () => {
      o.delete(g), o.size === 0 && n && (n(), n = null);
    };
  }
  return { set: c, update: f, subscribe: s };
}
const Fg = kg(null);
function qu(a, r, n) {
  const o = a.slice();
  return o[11] = r[n], o;
}
function Qu(a) {
  let r, n, o, c, f, s, S, w = (
    /*showBounds*/
    a[0] && Xu(a)
  ), g = (
    /*platforms*/
    a[3]
  ), L = [];
  for (let k = 0; k < g.length; k += 1)
    L[k] = $u(qu(a, g, k));
  let A = (
    /*stage*/
    a[1].getRandallPosition && Vu(a)
  ), y = (
    /*offStageZone*/
    a[4] && /*showBounds*/
    a[0] && ju(a)
  );
  return {
    c() {
      w && w.c(), r = Ft(), n = le("polyline"), c = Ft();
      for (let k = 0; k < L.length; k += 1)
        L[k].c();
      f = Ft(), A && A.c(), s = Ft(), y && y.c(), S = tt(), m(n, "points", o = /*stage*/
      a[1].mainStage.join(" "));
    },
    m(k, v) {
      w && w.m(k, v), ie(k, r, v), ie(k, n, v), ie(k, c, v);
      for (let C = 0; C < L.length; C += 1)
        L[C] && L[C].m(k, v);
      ie(k, f, v), A && A.m(k, v), ie(k, s, v), y && y.m(k, v), ie(k, S, v);
    },
    p(k, v) {
      if (/*showBounds*/
      k[0] ? w ? w.p(k, v) : (w = Xu(k), w.c(), w.m(r.parentNode, r)) : w && (w.d(1), w = null), v & /*stage*/
      2 && o !== (o = /*stage*/
      k[1].mainStage.join(" ")) && m(n, "points", o), v & /*platforms*/
      8) {
        g = /*platforms*/
        k[3];
        let C;
        for (C = 0; C < g.length; C += 1) {
          const H = qu(k, g, C);
          L[C] ? L[C].p(H, v) : (L[C] = $u(H), L[C].c(), L[C].m(f.parentNode, f));
        }
        for (; C < L.length; C += 1)
          L[C].d(1);
        L.length = g.length;
      }
      /*stage*/
      k[1].getRandallPosition ? A ? A.p(k, v) : (A = Vu(k), A.c(), A.m(s.parentNode, s)) : A && (A.d(1), A = null), /*offStageZone*/
      k[4] && /*showBounds*/
      k[0] ? y ? y.p(k, v) : (y = ju(k), y.c(), y.m(S.parentNode, S)) : y && (y.d(1), y = null);
    },
    d(k) {
      w && w.d(k), k && re(r), k && re(n), k && re(c), dn(L, k), k && re(f), A && A.d(k), k && re(s), y && y.d(k), k && re(S);
    }
  };
}
function Xu(a) {
  let r, n, o, c, f;
  return {
    c() {
      r = le("rect"), m(r, "x", n = /*stage*/
      a[1].blastZones[0][0]), m(r, "y", o = /*stage*/
      a[1].blastZones[0][1]), m(r, "width", c = /*stage*/
      a[1].blastZones[1][0] - /*stage*/
      a[1].blastZones[0][0]), m(r, "height", f = /*stage*/
      a[1].blastZones[1][1] - /*stage*/
      a[1].blastZones[0][1]);
    },
    m(s, S) {
      ie(s, r, S);
    },
    p(s, S) {
      S & /*stage*/
      2 && n !== (n = /*stage*/
      s[1].blastZones[0][0]) && m(r, "x", n), S & /*stage*/
      2 && o !== (o = /*stage*/
      s[1].blastZones[0][1]) && m(r, "y", o), S & /*stage*/
      2 && c !== (c = /*stage*/
      s[1].blastZones[1][0] - /*stage*/
      s[1].blastZones[0][0]) && m(r, "width", c), S & /*stage*/
      2 && f !== (f = /*stage*/
      s[1].blastZones[1][1] - /*stage*/
      s[1].blastZones[0][1]) && m(r, "height", f);
    },
    d(s) {
      s && re(r);
    }
  };
}
function $u(a) {
  let r, n;
  return {
    c() {
      r = le("polyline"), m(r, "points", n = /*platform*/
      a[11].join(" "));
    },
    m(o, c) {
      ie(o, r, c);
    },
    p(o, c) {
      c & /*platforms*/
      8 && n !== (n = /*platform*/
      o[11].join(" ")) && m(r, "points", n);
    },
    d(o) {
      o && re(r);
    }
  };
}
function Vu(a) {
  let r, n;
  return {
    c() {
      var o, c, f;
      r = le("polyline"), m(r, "points", n = /*stage*/
      (f = (c = a[1]) == null ? void 0 : c.getRandallPosition(
        /*effFrame*/
        ((o = a[2]) == null ? void 0 : o.frame) ?? 0
      )) == null ? void 0 : f.join(" "));
    },
    m(o, c) {
      ie(o, r, c);
    },
    p(o, c) {
      var f, s, S;
      c & /*stage, effFrame*/
      6 && n !== (n = /*stage*/
      (S = (s = o[1]) == null ? void 0 : s.getRandallPosition(
        /*effFrame*/
        ((f = o[2]) == null ? void 0 : f.frame) ?? 0
      )) == null ? void 0 : S.join(" ")) && m(r, "points", n);
    },
    d(o) {
      o && re(r);
    }
  };
}
function ju(a) {
  let r, n, o, c, f;
  return {
    c() {
      r = le("rect"), m(r, "class", "opacity-50"), m(r, "x", n = /*offStageZone*/
      a[4][0][0]), m(r, "y", o = /*offStageZone*/
      a[4][0][1]), m(r, "width", c = /*offStageZone*/
      a[4][1][0] - /*offStageZone*/
      a[4][0][0]), m(r, "height", f = /*offStageZone*/
      a[4][1][1] - /*offStageZone*/
      a[4][0][1]);
    },
    m(s, S) {
      ie(s, r, S);
    },
    p(s, S) {
      S & /*offStageZone*/
      16 && n !== (n = /*offStageZone*/
      s[4][0][0]) && m(r, "x", n), S & /*offStageZone*/
      16 && o !== (o = /*offStageZone*/
      s[4][0][1]) && m(r, "y", o), S & /*offStageZone*/
      16 && c !== (c = /*offStageZone*/
      s[4][1][0] - /*offStageZone*/
      s[4][0][0]) && m(r, "width", c), S & /*offStageZone*/
      16 && f !== (f = /*offStageZone*/
      s[4][1][1] - /*offStageZone*/
      s[4][0][1]) && m(r, "height", f);
    },
    d(s) {
      s && re(r);
    }
  };
}
function Cg(a) {
  let r = !Ju.isNil(
    /*stage*/
    a[1]
  ), n, o = r && Qu(a);
  return {
    c() {
      o && o.c(), n = tt();
    },
    m(c, f) {
      o && o.m(c, f), ie(c, n, f);
    },
    p(c, [f]) {
      f & /*stage*/
      2 && (r = !Ju.isNil(
        /*stage*/
        c[1]
      )), r ? o ? o.p(c, f) : (o = Qu(c), o.c(), o.m(n.parentNode, n)) : o && (o.d(1), o = null);
    },
    i: it,
    o: it,
    d(c) {
      o && o.d(c), c && re(n);
    }
  };
}
const ef = 2, vg = 0.80625, tf = 16.125, af = 22.125;
function rf(a, r) {
  return a.map((n) => `${n.split(",")[0].trim()}, ${r}`);
}
function Bg(a, r, n) {
  let o, c, f, s, S;
  Sg(a, Fg, (v) => n(10, S = v));
  let { showBounds: w = !0 } = r, { stageId: g } = r, { frame: L = void 0 } = r, A = tf, y = af, k = null;
  return a.$$set = (v) => {
    "showBounds" in v && n(0, w = v.showBounds), "stageId" in v && n(5, g = v.stageId), "frame" in v && n(6, L = v.frame);
  }, a.$$.update = () => {
    if (a.$$.dirty & /*stageId*/
    32 && n(1, o = sl[g]), a.$$.dirty & /*stageId*/
    32 && n(4, c = al(g)), a.$$.dirty & /*frame, $gameFrame*/
    1088 && n(2, f = L ?? S), a.$$.dirty & /*stageId, effFrame, lastFodFrame*/
    548 && g === ef && f) {
      const v = f.frame ?? 0;
      (k === null || v < k) && (n(7, A = tf), n(8, y = af)), n(9, k = v);
      const C = f.stageEvents ?? [];
      for (const H of C)
        if (H && H.height != null && H.platform != null) {
          const M = H.height * vg;
          H.platform === 1 ? n(7, A = M) : H.platform === 0 && n(8, y = M);
        }
    }
    a.$$.dirty & /*stage, stageId, fodLeftY, fodRightY*/
    418 && n(3, s = (() => {
      if (!(o != null && o.platforms))
        return [];
      if (g !== ef)
        return o.platforms;
      const v = o.platforms.map((C) => [...C]);
      return v[0] && (v[0] = rf(o.platforms[0], A)), v[1] && (v[1] = rf(o.platforms[1], y)), v;
    })());
  }, [
    w,
    o,
    f,
    s,
    c,
    g,
    L,
    A,
    y,
    k,
    S
  ];
}
class Wg extends mn {
  constructor(r) {
    super(), An(this, r, Bg, Cg, er, { showBounds: 0, stageId: 5, frame: 6 });
  }
}
const nf = (a) => `translate(${I(a.x)} ${I(a.y)}) scale(${I(a.flip ? -a.size : a.size)} ${I(a.size)}) rotate(${I(a.turn)})`, I = (a) => Math.round(a * 100) / 100, ta = (a, r = 0, n = 1) => Math.min(n, Math.max(r, a)), _e = (a, r, n = 0) => Math.sin((a / r + n) * 2 * Math.PI), we = (a, r, n) => ta((a - r) / (n - r)), Ct = (a) => {
  const r = Math.sin(a * 127.1 + 11.7) * 43758.5453;
  return r - Math.floor(r);
}, bg = "#141414", Q = (a, r, n) => ({ d: a, fill: r, stroke: bg, width: 0.3, opacity: n }), K = (a, r, n) => ({ d: a, fill: r, opacity: n }), ne = (a, r, n, o) => ({ d: a, fill: "none", stroke: r, width: n, opacity: o }), Ge = (a, r) => [a * Math.cos(r * Math.PI / 180), a * Math.sin(r * Math.PI / 180)], sa = (a, r = !0) => `M${a.map(([n, o]) => `${I(n)} ${I(o)}`).join("L")}${r ? "Z" : ""}`, ve = (a, r, n = 0, o = 0) => `M${I(n - a)} ${I(o)}a${I(a)} ${I(r)} 0 1 0 ${I(2 * a)} 0a${I(a)} ${I(r)} 0 1 0 ${I(-2 * a)} 0Z`, oe = (a, r = 0, n = 0) => ve(a, a, r, n), aa = (a, r, n, o) => `M${I(a)} ${I(r)}h${I(n)}v${I(o)}h${I(-n)}Z`, Ce = (a, r, n, o = 90, c = 0, f = 0) => sa(Array.from({ length: a * 2 }, (s, S) => Ge(S % 2 ? r * n : r, o + S * 180 / a)).map(([s, S]) => [s + c, S + f])), Fi = (a, r, n, o = 0) => {
  const c = a * 0.7 * _e(n, 7), f = r * (1 + 0.18 * _e(n, 5, 0.3));
  return `M${I(o)} ${I(-a)}A${I(a)} ${I(a)} 0 0 1 ${I(o)} ${I(a)}Q${I(o - f * 0.45)} ${I(a * 0.95 + c * 0.3)} ${I(o - f)} ${I(c)}Q${I(o - f * 0.45)} ${I(-a * 0.95 + c * 0.3)} ${I(o)} ${I(-a)}Z`;
}, La = (a, r, n, [o, c]) => [
  Q(Fi(a, r, n), o),
  K(Fi(a * 0.58, r * 0.55, n + 2), c)
], Gr = (a, r, n, o, c = 0, f = 0) => {
  const s = a / n, S = (g) => r * (0.55 + 0.45 * Math.sin(Math.PI * (g + 0.5) / n)) * (0.82 + 0.18 * _e(o, 9, Ct(g))), w = (g) => {
    const L = c - a / 2 + g * s, A = L + s * (0.5 + 0.22 * _e(o, 11, Ct(g + 9)));
    return `Q${I(L - s * 0.1)} ${I(f + S(g) * 0.55)} ${I(A)} ${I(f + S(g))}Q${I(L + s * 1.1)} ${I(f + S(g) * 0.5)} ${I(L + s)} ${I(f + (g === n - 1 ? 0 : r * 0.22))}`;
  };
  return `M${I(c - a / 2)} ${I(f)}${Array.from({ length: n }, (g, L) => w(L)).join("")}Z`;
}, rl = (a, r, n, o = 5) => {
  const c = Math.max(2, Math.round(a / o)), f = Math.floor(n / 2) * 31;
  return sa(Array.from({ length: c + 1 }, (s, S) => [a * S / c, S && S < c ? (Ct(f + S) - 0.5) * 2 * r : 0]), !1);
}, vt = (a, r, n, o) => {
  const c = Math.floor(o / 2) * 17;
  return Array.from({ length: a }, (f, s) => {
    const S = 360 * (s + Ct(c + s)) / a, w = (g) => r + (n - r) * g;
    return sa([Ge(w(0), S), Ge(w(0.4), S + 13), Ge(w(0.6), S - 9), Ge(w(1), S + 5)], !1);
  }).join("");
}, Ci = (a, r, n, [o, c]) => {
  const f = a / r;
  if (f >= 1)
    return null;
  const s = n * (1 - 0.65 * (1 - ta(f)) ** 8), S = 1 - we(f, 0.3, 0.75);
  return {
    opacity: 1 - ta(f) ** 3,
    shapes: [
      ...[0, 1, 2, 3, 4, 5].map((w) => {
        const [g, L] = Ge(s * (0.35 + 0.3 * f), w * 60 + 20);
        return K(oe(s * (0.42 - 0.2 * f), g, L + f * 3), "#57534e", 0.55 * we(f, 0.1, 0.5));
      }),
      ...S > 0 ? [Q(Ce(11, s, 0.68, a * 2), o, S), K(Ce(9, s * 0.66, 0.7, -a * 3), c, S), K(oe(s * 0.34 * S), "#ffffff", S)] : []
    ]
  };
};
function of(a, r, n) {
  const o = a.slice();
  return o[1] = r[n].d, o[2] = r[n].fill, o[3] = r[n].stroke, o[4] = r[n].width, o[5] = r[n].opacity, o;
}
function lf(a) {
  let r, n, o, c, f, s;
  return {
    c() {
      r = le("path"), m(r, "d", n = /*d*/
      a[1]), m(r, "fill", o = /*fill*/
      a[2] ?? "none"), m(r, "stroke", c = /*stroke*/
      a[3]), m(r, "stroke-width", f = /*width*/
      a[4]), m(r, "opacity", s = /*opacity*/
      a[5]), m(r, "stroke-linejoin", "round");
    },
    m(S, w) {
      ie(S, r, w);
    },
    p(S, w) {
      w & /*art*/
      1 && n !== (n = /*d*/
      S[1]) && m(r, "d", n), w & /*art*/
      1 && o !== (o = /*fill*/
      S[2] ?? "none") && m(r, "fill", o), w & /*art*/
      1 && c !== (c = /*stroke*/
      S[3]) && m(r, "stroke", c), w & /*art*/
      1 && f !== (f = /*width*/
      S[4]) && m(r, "stroke-width", f), w & /*art*/
      1 && s !== (s = /*opacity*/
      S[5]) && m(r, "opacity", s);
    },
    d(S) {
      S && re(r);
    }
  };
}
function Hg(a) {
  let r, n, o, c = (
    /*art*/
    a[0].shapes
  ), f = [];
  for (let s = 0; s < c.length; s += 1)
    f[s] = lf(of(a, c, s));
  return {
    c() {
      r = le("g");
      for (let s = 0; s < f.length; s += 1)
        f[s].c();
      m(r, "transform", n = nf(
        /*art*/
        a[0]
      )), m(r, "opacity", o = /*art*/
      a[0].opacity);
    },
    m(s, S) {
      ie(s, r, S);
      for (let w = 0; w < f.length; w += 1)
        f[w] && f[w].m(r, null);
    },
    p(s, [S]) {
      if (S & /*art*/
      1) {
        c = /*art*/
        s[0].shapes;
        let w;
        for (w = 0; w < c.length; w += 1) {
          const g = of(s, c, w);
          f[w] ? f[w].p(g, S) : (f[w] = lf(g), f[w].c(), f[w].m(r, null));
        }
        for (; w < f.length; w += 1)
          f[w].d(1);
        f.length = c.length;
      }
      S & /*art*/
      1 && n !== (n = nf(
        /*art*/
        s[0]
      )) && m(r, "transform", n), S & /*art*/
      1 && o !== (o = /*art*/
      s[0].opacity) && m(r, "opacity", o);
    },
    i: it,
    o: it,
    d(s) {
      s && re(r), dn(f, s);
    }
  };
}
function Eg(a, r, n) {
  let { art: o } = r;
  return a.$$set = (c) => {
    "art" in c && n(0, o = c.art);
  }, [o];
}
class pl extends mn {
  constructor(r) {
    super(), An(this, r, Eg, Hg, er, { art: 0 });
  }
}
var Pt = Uint8Array, Nr = Uint16Array, Mg = Int32Array, _h = new Pt([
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
]), kh = new Pt([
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
]), Rg = new Pt([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Fh = function(a, r) {
  for (var n = new Nr(31), o = 0; o < 31; ++o)
    n[o] = r += 1 << a[o - 1];
  for (var c = new Mg(n[30]), o = 1; o < 30; ++o)
    for (var f = n[o]; f < n[o + 1]; ++f)
      c[f] = f - n[o] << 5 | o;
  return { b: n, r: c };
}, Ch = Fh(_h, 2), vh = Ch.b, Ig = Ch.r;
vh[28] = 258, Ig[258] = 28;
var Kg = Fh(kh, 0), Ng = Kg.b, nl = new Nr(32768);
for (var Ke = 0; Ke < 32768; ++Ke) {
  var Qa = (Ke & 43690) >> 1 | (Ke & 21845) << 1;
  Qa = (Qa & 52428) >> 2 | (Qa & 13107) << 2, Qa = (Qa & 61680) >> 4 | (Qa & 3855) << 4, nl[Ke] = ((Qa & 65280) >> 8 | (Qa & 255) << 8) >> 1;
}
var Sn = function(a, r, n) {
  for (var o = a.length, c = 0, f = new Nr(r); c < o; ++c)
    a[c] && ++f[a[c] - 1];
  var s = new Nr(r);
  for (c = 1; c < r; ++c)
    s[c] = s[c - 1] + f[c - 1] << 1;
  var S;
  if (n) {
    S = new Nr(1 << r);
    var w = 15 - r;
    for (c = 0; c < o; ++c)
      if (a[c])
        for (var g = c << 4 | a[c], L = r - a[c], A = s[a[c] - 1]++ << L, y = A | (1 << L) - 1; A <= y; ++A)
          S[nl[A] >> w] = g;
  } else
    for (S = new Nr(o), c = 0; c < o; ++c)
      a[c] && (S[c] = nl[s[a[c] - 1]++] >> 15 - a[c]);
  return S;
}, Ln = new Pt(288);
for (var Ke = 0; Ke < 144; ++Ke)
  Ln[Ke] = 8;
for (var Ke = 144; Ke < 256; ++Ke)
  Ln[Ke] = 9;
for (var Ke = 256; Ke < 280; ++Ke)
  Ln[Ke] = 7;
for (var Ke = 280; Ke < 288; ++Ke)
  Ln[Ke] = 8;
var Bh = new Pt(32);
for (var Ke = 0; Ke < 32; ++Ke)
  Bh[Ke] = 5;
var Og = /* @__PURE__ */ Sn(Ln, 9, 1), Pg = /* @__PURE__ */ Sn(Bh, 5, 1), Jo = function(a) {
  for (var r = a[0], n = 1; n < a.length; ++n)
    a[n] > r && (r = a[n]);
  return r;
}, ca = function(a, r, n) {
  var o = r / 8 | 0;
  return (a[o] | a[o + 1] << 8) >> (r & 7) & n;
}, qo = function(a, r) {
  var n = r / 8 | 0;
  return (a[n] | a[n + 1] << 8 | a[n + 2] << 16) >> (r & 7);
}, Gg = function(a) {
  return (a + 7) / 8 | 0;
}, Sl = function(a, r, n) {
  return (r == null || r < 0) && (r = 0), (n == null || n > a.length) && (n = a.length), new Pt(a.subarray(r, n));
}, Ug = [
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
], Ot = function(a, r, n) {
  var o = new Error(r || Ug[a]);
  if (o.code = a, Error.captureStackTrace && Error.captureStackTrace(o, Ot), !n)
    throw o;
  return o;
}, xg = function(a, r, n, o) {
  var c = a.length, f = o ? o.length : 0;
  if (!c || r.f && !r.l)
    return n || new Pt(0);
  var s = !n, S = s || r.i != 2, w = r.i;
  s && (n = new Pt(c * 3));
  var g = function(ya) {
    var Lt = n.length;
    if (ya > Lt) {
      var Oa = new Pt(Math.max(Lt * 2, ya));
      Oa.set(n), n = Oa;
    }
  }, L = r.f || 0, A = r.p || 0, y = r.b || 0, k = r.l, v = r.d, C = r.m, H = r.n, M = c * 8;
  do {
    if (!k) {
      L = ca(a, A, 1);
      var X = ca(a, A + 1, 3);
      if (A += 3, X)
        if (X == 1)
          k = Og, v = Pg, C = 9, H = 5;
        else if (X == 2) {
          var $ = ca(a, A, 31) + 257, j = ca(a, A + 10, 15) + 4, Y = $ + ca(a, A + 5, 31) + 1;
          A += 14;
          for (var de = new Pt(Y), R = new Pt(19), N = 0; N < j; ++N)
            R[Rg[N]] = ca(a, A + N * 3, 7);
          A += j * 3;
          for (var z = Jo(R), Ne = (1 << z) - 1, ze = Sn(R, z, 1), N = 0; N < Y; ) {
            var At = ze[ca(a, A, Ne)];
            A += At & 15;
            var V = At >> 4;
            if (V < 16)
              de[N++] = V;
            else {
              var Te = 0, at = 0;
              for (V == 16 ? (at = 3 + ca(a, A, 3), A += 2, Te = de[N - 1]) : V == 17 ? (at = 3 + ca(a, A, 7), A += 3) : V == 18 && (at = 11 + ca(a, A, 127), A += 7); at--; )
                de[N++] = Te;
            }
          }
          var ht = de.subarray(0, $), Ut = de.subarray($);
          C = Jo(ht), H = Jo(Ut), k = Sn(ht, C, 1), v = Sn(Ut, H, 1);
        } else
          Ot(1);
      else {
        var V = Gg(A) + 4, Ae = a[V - 4] | a[V - 3] << 8, O = V + Ae;
        if (O > c) {
          w && Ot(0);
          break;
        }
        S && g(y + Ae), n.set(a.subarray(V, O), y), r.b = y += Ae, r.p = A = O * 8, r.f = L;
        continue;
      }
      if (A > M) {
        w && Ot(0);
        break;
      }
    }
    S && g(y + 131072);
    for (var Ka = (1 << C) - 1, mt = (1 << H) - 1, pa = A; ; pa = A) {
      var Te = k[qo(a, A) & Ka], xt = Te >> 4;
      if (A += Te & 15, A > M) {
        w && Ot(0);
        break;
      }
      if (Te || Ot(2), xt < 256)
        n[y++] = xt;
      else if (xt == 256) {
        pa = A, k = null;
        break;
      } else {
        var Ta = xt - 254;
        if (xt > 264) {
          var N = xt - 257, ot = _h[N];
          Ta = ca(a, A, (1 << ot) - 1) + vh[N], A += ot;
        }
        var st = v[qo(a, A) & mt], Na = st >> 4;
        st || Ot(3), A += st & 15;
        var Ut = Ng[Na];
        if (Na > 3) {
          var ot = kh[Na];
          Ut += qo(a, A) & (1 << ot) - 1, A += ot;
        }
        if (A > M) {
          w && Ot(0);
          break;
        }
        S && g(y + 131072);
        var Yt = y + Ta;
        if (y < Ut) {
          var Wt = f - Ut, Ar = Math.min(Ut, Yt);
          for (Wt + y < 0 && Ot(3); y < Ar; ++y)
            n[y] = o[Wt + y];
        }
        for (; y < Yt; ++y)
          n[y] = n[y - Ut];
      }
    }
    r.l = k, r.p = pa, r.b = y, r.f = L, k && (L = 1, r.m = C, r.d = v, r.n = H);
  } while (!L);
  return y != n.length && s ? Sl(n, 0, y) : n.subarray(0, y);
}, Yg = /* @__PURE__ */ new Pt(0), Aa = function(a, r) {
  return a[r] | a[r + 1] << 8;
}, jt = function(a, r) {
  return (a[r] | a[r + 1] << 8 | a[r + 2] << 16 | a[r + 3] << 24) >>> 0;
}, Qo = function(a, r) {
  return jt(a, r) + jt(a, r + 4) * 4294967296;
};
function zg(a, r) {
  return xg(a, { i: 2 }, r && r.out, r && r.dictionary);
}
var il = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Zg = 0;
try {
  il.decode(Yg, { stream: !0 }), Zg = 1;
} catch {
}
var Jg = function(a) {
  for (var r = "", n = 0; ; ) {
    var o = a[n++], c = (o > 127) + (o > 223) + (o > 239);
    if (n + c > a.length)
      return { s: r, r: Sl(a, n - 1) };
    c ? c == 3 ? (o = ((o & 15) << 18 | (a[n++] & 63) << 12 | (a[n++] & 63) << 6 | a[n++] & 63) - 65536, r += String.fromCharCode(55296 | o >> 10, 56320 | o & 1023)) : c & 1 ? r += String.fromCharCode((o & 31) << 6 | a[n++] & 63) : r += String.fromCharCode((o & 15) << 12 | (a[n++] & 63) << 6 | a[n++] & 63) : r += String.fromCharCode(o);
  }
};
function Wh(a, r) {
  if (r) {
    for (var n = "", o = 0; o < a.length; o += 16384)
      n += String.fromCharCode.apply(null, a.subarray(o, o + 16384));
    return n;
  } else {
    if (il)
      return il.decode(a);
    var c = Jg(a), f = c.s, n = c.r;
    return n.length && Ot(8), f;
  }
}
var qg = function(a, r) {
  return r + 30 + Aa(a, r + 26) + Aa(a, r + 28);
}, Qg = function(a, r, n) {
  var o = Aa(a, r + 28), c = Aa(a, r + 30), f = Wh(a.subarray(r + 46, r + 46 + o), !(Aa(a, r + 8) & 2048)), s = r + 46 + o, S = Xg(a, s, c, n, jt(a, r + 20), jt(a, r + 24), jt(a, r + 42)), w = S[0], g = S[1], L = S[2];
  return [Aa(a, r + 10), w, g, f, s + c + Aa(a, r + 32), L];
}, Xg = function(a, r, n, o, c, f, s) {
  var S = c == 4294967295, w = f == 4294967295, g = s == 4294967295, L = r + n, A = S + w + g;
  if (o && A) {
    for (; r + 4 < L; r += 4 + Aa(a, r + 2))
      if (Aa(a, r) == 1)
        return [
          S ? Qo(a, r + 4 + 8 * w) : c,
          w ? Qo(a, r + 4) : f,
          g ? Qo(a, r + 4 + 8 * (w + S)) : s,
          1
        ];
    o < 2 && Ot(13);
  }
  return [c, f, s, 0];
};
function $g(a, r) {
  for (var n = {}, o = a.length - 22; jt(a, o) != 101010256; --o)
    (!o || a.length - o > 65558) && Ot(13);
  var c = Aa(a, o + 8);
  if (!c)
    return {};
  var f = jt(a, o + 16), s = jt(a, o - 20) == 117853008;
  if (s) {
    var S = jt(a, o - 12);
    s = jt(a, S) == 101075792, s && (c = jt(a, S + 32), f = jt(a, S + 48));
  }
  for (var w = r && r.filter, g = 0; g < c; ++g) {
    var L = Qg(a, f, s), A = L[0], y = L[1], k = L[2], v = L[3], C = L[4], H = L[5], M = qg(a, H);
    f = C, (!w || w({
      name: v,
      size: y,
      originalSize: k,
      compression: A
    })) && (A ? A == 8 ? n[v] = zg(a.subarray(M, M + y), { out: new Pt(k) }) : Ot(14, "unknown compression type " + A) : n[v] = Sl(a, M, M + y));
  }
  return n;
}
let bh = "";
const Vg = (a) => bh = a.replace(/\/$/, ""), ol = (a) => bh + a, ll = /* @__PURE__ */ new Map(), di = /* @__PURE__ */ new Map(), jg = [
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
function Hh(a) {
  for (const r of a)
    r >= 0 && !ll.has(r) && Eh(r).catch(() => {
    });
}
async function Eh(a) {
  const r = ll.get(a);
  if (r)
    return r;
  const n = di.get(a);
  if (n)
    return n;
  const o = jg[a];
  if (!o)
    return {};
  const c = ol(o), f = e3(c).then((s) => (ll.set(a, s), di.delete(a), s)).catch((s) => {
    throw di.delete(a), s;
  });
  return di.set(a, f), f;
}
async function e3(a) {
  const r = await fetch(a, { headers: { "ngrok-skip-browser-warning": "true" } }), n = new Uint8Array(await r.arrayBuffer()), o = $g(n);
  return Object.fromEntries(
    Object.entries(o).map(([c, f]) => [
      c.replace(".json", ""),
      JSON.parse(Wh(f))
    ])
  );
}
const wl = [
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
], gr = [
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
], t3 = [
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
], a3 = {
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
}, r3 = {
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
}, n3 = {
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
}, i3 = {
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
}, o3 = {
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
}, l3 = {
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
}, c3 = {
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
}, cf = {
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
}, u3 = {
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
}, gi = "SpecialNStart SpecialNLoop SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd", ga = "SpecialN SpecialAirN", f3 = "SpecialNStart SpecialNHold SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialNHold SpecialNHold SpecialNCancel SpecialAirN", uf = "SpecialNStart SpecialNLoop SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNEnd SpecialAirNEnd", h3 = [
  ["Mr", ga],
  ["Lk", gi],
  ["Ss", "SpecialNStart SpecialNHold SpecialNCancel SpecialN SpecialAirNStart SpecialAirN"],
  ["Ys", "SpecialN1 SpecialN2 SpecialN2 SpecialN2 SpecialN2 SpecialAirN1 SpecialAirN2 SpecialAirN2 SpecialAirN2 SpecialAirN2"],
  ["Fx", gi],
  ["Pk", ga],
  ["Lg", ga],
  ["Ca", ga],
  ["Ns", "SpecialNStart SpecialNHold SpecialNEnd SpecialNEnd SpecialAirNStart SpecialAirNHold SpecialAirNEnd SpecialAirNEnd"],
  ["Kp", "SpecialNStart SpecialN SpecialNEnd SpecialAirNStart SpecialAirN SpecialAirNEnd"],
  ["Pe", "SpecialLw SpecialLwHit SpecialAirLw SpecialAirLwHit"],
  ["Pp", ga],
  ["Dk", "SpecialNStart SpecialNLoop SpecialNCansel SpecialN SpecialN SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirN SpecialAirN"],
  ["Zd", ga],
  ["Sk", "SpecialNStart SpecialNLoop SpecialNCancel SpecialNEnd SpecialAirNStart SpecialAirNLoop SpecialAirNCancel SpecialAirNEnd"],
  ["", "- - - - - - - - - - - - - - - - -"],
  // Jigglypuff's roll: no drawings
  ["Ms", uf],
  ["Ss", f3],
  // Mewtwo's: no drawings, Samus's come close
  ["Gw", ga],
  ["Mr", ga],
  // Dr. Mario
  ["Lk", gi],
  // Young Link
  ["Fc", gi],
  ["Pk", ga],
  // Pichu
  ["Gn", ga],
  ["Ms", uf]
  // Roy
].flatMap(([a, r]) => r.split(" ").map((n) => a + n)).map((a, r) => [399 + r, a]), s3 = {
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
    // Ground Startup (Drink?)
    [354, "SpecialNLoop"],
    [355, "SpecialNEnd"],
    [356, "Eat"],
    // Capture (Eat?)
    [357, ""],
    // ???
    [358, "EatWait"],
    // Captured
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
    [376, "EatWait"],
    // Air Captured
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
    [398, "SpecialAirLw2"],
    ...h3
  ])
}, p3 = {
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
}, S3 = {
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
}, w3 = {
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
}, d3 = {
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
}, g3 = {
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
}, A3 = {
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
}, m3 = {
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
}, L3 = {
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
    // Golf
    [350, "AttackS4"],
    // Frying
    [351, "AttackS4"],
    // Tennis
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
}, T3 = {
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
}, y3 = {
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
}, D3 = {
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
}, _3 = {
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
}, k3 = {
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
}, F3 = {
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
}, C3 = {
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
}, v3 = {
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
}, B3 = [
  w3,
  l3,
  r3,
  i3,
  s3,
  a3,
  p3,
  k3,
  m3,
  L3,
  cf,
  // Popo
  cf,
  // Nana
  y3,
  _3,
  F3,
  u3,
  g3,
  S3,
  d3,
  v3,
  C3,
  n3,
  o3,
  T3,
  A3,
  c3,
  D3
], Xa = ["#f97316", "#fde047"], Xo = ["#16a34a", "#bbf7d0"], W3 = ["#6d28d9", "#c4b5fd"], Or = "#facc15", ff = "#bae6fd", Ye = "#ffffff", Mh = "#cbd5e1", Yr = "#a16207", ua = (a, r, n = r / 4) => a.left == null || a.left > r ? n : r - a.left, Wi = (a) => {
  const r = Math.cos(a.dir * Math.PI / 180) < -1e-3;
  return { flip: r, turn: r ? 180 - a.dir : a.dir };
}, ea = (a, r) => ({ flip: !1, turn: -(a.frame * r + a.id * 40) * (Math.cos(a.dir * Math.PI / 180) < 0 ? -1 : 1) }), De = (a, r, n, o = 0) => a.owner ? { x: a.owner.x + a.owner.facing * r, y: a.owner.y + n, flip: a.owner.facing < 0, turn: o } : { flip: a.facing < 0, turn: o }, vi = (a, r, n, o, c) => {
  var f;
  return o + (c - o) * we(((f = a.owner) == null ? void 0 : f.counter) ?? n, r, n);
}, ha = (a, ...r) => !!a.owner && r.includes(a.owner.action), yi = (a, r, n, o) => [
  K(oe(a * (1.3 + 0.1 * _e(o, 8))), r, 0.35),
  Q(oe(a), r),
  K(oe(a * 0.62, -a * 0.1, a * 0.1), n),
  K(oe(a * 0.3, -a * 0.2, a * 0.2), Ye)
], hf = (a, r) => (n) => ({
  turn: n.dir,
  shapes: [K(`M${-a} 0L-2 -1.1H0.4L1.6 0L0.4 1.1H-2Z`, r), K(`M${-a * 0.75} 0L-2 -0.45H0.2L0.8 0L0.2 0.45H-2Z`, Ye)]
}), sf = (a) => (r) => {
  if (r.state === 5)
    return Ci(ua(r, 80, 5), 34, 10, Xa);
  const n = r.left != null && r.left < 60 && r.frame % 8 < 4, o = r.state === 0 && ha(r, 358, 359);
  return {
    ...r.state === 0 ? De(r, o ? 1 : 4, o ? 13 : 8) : r.state === 4 ? ea(r, 9) : ea(r, r.still ? 0 : 6),
    shapes: [
      ne("M0 2Q0.4 3.8 1.8 3.9", Yr, 0.6),
      Q(aa(-0.8, 1.6, 1.6, 1), "#64748b"),
      Q(oe(2.2), n ? "#dc2626" : a),
      K(ve(0.6, 0.9, -0.8, 0.8), Ye, 0.6),
      K(Ce(5, 1.1, 0.45, r.frame * 25, 1.9, 4), r.frame % 6 < 3 ? Or : "#f97316")
    ]
  };
}, pf = (a, r) => (n) => ({
  ...n.state === 0 ? De(n, -4, 11, 60) : ea(n, 38),
  size: a,
  shapes: [Q("M-3.2 -2.6L-0.9 1.7Q0 3 0.9 1.7L3.2 -2.6L1.9 -3.1L0 0.2L-1.9 -3.1Z", r), ne("M-2.5 -2.7L-1.9 -1.5M2.5 -2.7L1.9 -1.5", "#b91c1c", 0.7)]
}), b3 = [ne("M-6.6 0H-0.6", Yr, 0.6), Q("M1.4 0L-1 1L-0.4 0L-1 -1Z", Mh), K("M-6.8 0L-7.8 1.1H-6L-5 0L-6 -1.1H-7.8Z", "#e2e8f0")], Sf = (a) => (r) => {
  const n = a && (r.state !== 4 || (r.left ?? 0) > 0);
  return {
    ...r.state === 0 ? De(r, 8.5, 9.5) : r.state === 4 ? { flip: r.facing < 0, turn: -28 } : Wi(r),
    opacity: r.state === 4 ? 0.8 : 1,
    shapes: [...b3, ...n ? La(1.4, 5, r.frame, Xa) : []]
  };
}, wf = (a) => {
  var n;
  const r = ha(a, 344, 345, 347, 348) ? 2.6 * we(((n = a.owner) == null ? void 0 : n.counter) ?? 0, 4, 16) || 0.4 : 0;
  return { ...De(a, 5.5, 9.5), shapes: [ne("M0.6 5.4Q3.6 2.4 2.2 0Q3.6 -2.4 0.6 -5.4", Yr, 0.9), ne(`M0.6 5.4L${I(0.4 - r)} 0L0.6 -5.4`, "#e2e8f0", 0.25)] };
}, $o = (a, r, n) => (o) => {
  var g;
  const c = ((g = o.owner) == null ? void 0 : g.counter) ?? 14, f = o.state >= 6, s = ha(o, 357, 358, 360, 361);
  if (o.state === 0)
    return null;
  const S = f ? a * 0.6 : o.state === 1 ? a * we(c, s ? 7 : 9, s ? 13 : 15) : o.state === 3 ? a * (1 - 0.75 * we(c, 17, 50)) : a * 0.25;
  if (S < 1.5)
    return null;
  const w = Array.from({ length: Math.floor(S / 2.2) }, (L, A) => ve(0.95, A % 2 ? 0.25 : 0.65, A * 2.2 + 1, 0.5 * _e(o.frame, 10, A / 9))).join("");
  return { ...De(o, 4, 9, f ? 15 : 0), shapes: [ne(w, r, 0.45), n(S)] };
}, df = (a) => Q(`M${I(a + 2.4)} 0L${I(a - 0.4)} 1.2L${I(a + 0.3)} 0L${I(a - 0.4)} -1.2Z`, "#e2e8f0"), gf = (a) => (r) => ({
  // In the throws he points it at the one he threw.
  ...ha(r, 221) ? De(r, 1, 14, 80) : ha(r, 222) ? De(r, 4, 6, -80) : ha(r, 220) ? De(r, -5, 10, 160) : De(r, 6.5, 11.3),
  shapes: [Q("M-1.6 -1.7H-0.4L0 -0.5H3.4V0.9H-1.8Z", "#94a3b8"), K(aa(1.4, 0.1, 1.8, 0.5), a)]
}), Di = Q("M2.4 0L-1.6 0.5L-2.4 0L-1.6 -0.5Z", "#e2e8f0"), H3 = (a) => a.state === 2 ? { flip: a.facing < 0, turn: -50, y: a.y + 1.2, opacity: 0.4 + 0.6 * ta((a.left ?? 120) / 40), shapes: [Di] } : a.state === 4 ? { ...ea(a, 33), shapes: [Di] } : { ...Wi(a), shapes: [K("M-8 0L-2 0.3V-0.3Z", Ye, 0.5), Di] }, Af = (a, r) => (n) => {
  if (n.state === 0)
    return { shapes: [K(ve(9, 3.4, -4, 0) + ve(7, 4.6, 4, 1.6) + ve(9, 3, 7, -0.6), "#475569", 0.9), ne(vt(4, 3, 8, n.frame), r, 0.6)] };
  const o = rl(n.state === 1 ? Math.min(ua(n, a, 8) * 5, 40) : 40, 3.2, n.frame + n.id, 7);
  return { turn: 90, opacity: n.state === 2 ? 0.35 + 0.65 * ta((n.left ?? 8) / 8) : 1, shapes: [ne(o, r, 3.4, 0.45), ne(o, r, 1.8), ne(o, Ye, 0.8), K(Ce(6, 4.4, 0.45, n.frame * 17), r, 0.8), K(oe(1.8), Ye)] };
}, mf = (a) => (r) => ({ size: a, shapes: [K(oe(2.4 + 0.4 * _e(r.frame, 6)), Or, 0.4), ne(vt(6, 0.8, 3.6, r.frame), "#eab308", 0.9), ne(vt(6, 0.8, 3.4, r.frame), Ye, 0.35), K(oe(1.1), Ye)] }), Lf = (a) => (r) => ({ size: a, shapes: [ne(sa([[-2.4, 0], [-1.1, 2.4 + _e(r.frame, 5)], [0, 0.6], [1, 3.4 + _e(r.frame, 7)], [2.4, 0]], !1), "#eab308", 1), ne(sa([[-2.4, 0], [-1.1, 2.2 + _e(r.frame, 5)], [0, 0.6], [1, 3 + _e(r.frame, 7)], [2.4, 0]], !1), Ye, 0.4)] }), Tf = (a) => (r) => {
  var s;
  const n = ((s = r.owner) == null ? void 0 : s.counter) ?? 14, o = we(n, 5, 11) * (1 - 0.7 * we(n, 24, 34));
  if (o < 0.1)
    return null;
  const c = 9 * o, f = _e(r.frame, 12);
  return { ...De(r, 2.5, 10.5), shapes: [Q(`M0 0.6Q${I(c * 0.5)} ${I(2 + f)} ${I(c)} ${I(1 + f * 0.8)}Q${I(c * 1.12)} -4 ${I(c * 0.92)} ${I(-8 - f)}Q${I(c * 0.55)} -6.4 ${I(c * 0.3)} -7.6Q${I(c * 0.1)} -4 0 0.6Z`, a), ne(`M${I(c * 0.45)} ${I(1 + f * 0.6)}Q${I(c * 0.6)} -3.4 ${I(c * 0.52)} -6.6`, "#000000", 0.35, 0.25)] };
}, E3 = (a) => {
  const r = ua(a, 80) / 45;
  return r >= 1 ? null : { opacity: 0.85 * (1 - r ** 2), shapes: [7, 0, 1, 2, 3, 4, 5, 6].map((n) => {
    const [o, c] = Ge(n === 7 ? 0 : 2.5 + 6 * Math.sqrt(r) * (0.6 + 0.6 * Ct(n)), n * 52 + 15);
    return K(oe(2.2 + 2.6 * Math.sqrt(r) * (0.6 + 0.6 * Ct(n + 7)), o, c + 5), n % 2 ? "#e7e5e4" : "#d6d3d1");
  }) };
}, M3 = (a, r) => `M0 ${r}C${I(a * 0.85)} ${r} ${a} ${I(r * 0.1)} ${a} ${I(-r * 0.25)}A${a} ${I(r * 0.75)} 0 0 0 ${-a} ${I(-r * 0.25)}C${-a} ${I(r * 0.1)} ${I(-a * 0.85)} ${r} 0 ${r}Z`, Bi = (a) => {
  const r = a / 4;
  return [Q(M3(I(3.1 * r), a), "#fefce8"), ...[[-1, 1.2, 0.8], [1.3, 0.2, 1], [-1.1, -1.6, 1], [0.7, -2.3, 0.6]].map(([n, o, c]) => K(oe(c * r, n * r, o * r), "#22c55e"))];
}, R3 = (a) => {
  if (a.state !== 2)
    return a.state === 0 ? { ...De(a, 1, 14), shapes: Bi(3.4) } : { ...ea(a, 14), shapes: Bi(3.4) };
  const r = ua(a, 20, 4) / 20;
  return { opacity: 1 - r ** 3, shapes: [K(Ce(9, 8.5 * (0.5 + 0.5 * Math.sqrt(r)), 0.65, a.id * 9), "#fef08a", 0.8 * (1 - we(r, 0.1, 0.5))), ...[0, 1, 2, 3, 4, 5, 6].map((n) => {
    const [o, c] = Ge(2 + 7 * Math.sqrt(r), n * 51 + 12);
    return Q(sa([Ge(1.5, n * 70 + r * 200), Ge(1.5, n * 70 + 110 + r * 200), Ge(1.3, n * 70 + 230 + r * 200)].map(([f, s]) => [f + o, s + c - 4 * r * r])), n % 3 ? "#fefce8" : "#22c55e");
  })] };
}, I3 = [1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4.7], K3 = (a) => {
  const r = I3[Math.min(7, a.charge)] ?? 1.2, n = a.state === 0 ? 1 + 0.12 * _e(a.frame, 6) : 1;
  return { ...a.state === 0 ? De(a, 7.5, 9) : { turn: a.dir }, shapes: [...a.state ? [K(Fi(r * 1.15, r * 4, a.frame), "#0ea5e9", 0.45)] : [], ...yi(r * n, "#0ea5e9", "#a5f3fc", a.frame), ...a.charge > 5 ? [ne(vt(5, r, r * 1.7, a.frame), Ye, 0.4)] : []] };
}, N3 = (a) => {
  const r = (900 + Math.min(7, a.charge) * 220) / 256, n = a.state === 9 ? 2 : r, o = a.state === 0 ? 0 : 1.2 * _e(a.frame, 14);
  return {
    ...a.state === 0 ? De(a, 6.5, 9) : { turn: a.dir, y: a.y + o },
    shapes: [
      K(Ce(11, n * 1.22, 0.8, a.frame * 13), "#7c3aed", 0.5),
      Q(oe(n), "#4c1d95"),
      ...[0, 120, 240].map((c) => ne(sa([0, 25, 50, 75, 100].map((f) => Ge(n * (0.8 - f / 160), c + f - a.frame * 15)), !1), W3[1], n * 0.13, 0.85)),
      K(oe(n * 0.16), Ye, 0.9)
    ]
  };
}, O3 = (a) => {
  const r = a.state === 1 || a.state === 3;
  return a.state >= 2 ? Ci(ua(a, 80, 5), 32, r ? 9 : 6.5, Xa) : { ...Wi(a), size: r ? 1.25 : 1, shapes: [K(Fi(0.9, 5, a.frame, -2.6), "#f97316"), Q("M-2.8 -1.1H1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1H-2.8Z", r ? "#16a34a" : "#cbd5e1"), Q("M-2.8 1.1L-3.9 2.2H-2.2L-1.2 1.1ZM-2.8 -1.1L-3.9 -2.2H-2.2L-1.2 -1.1Z", "#dc2626"), Q("M1 -1.1Q2.9 -0.9 3.2 0Q2.9 0.9 1 1.1Z", "#dc2626")] };
}, yf = ["M-0.9 0.7V-0.3M0.9 0.7V-0.3", "M-1.4 0.6H-0.4M-0.9 0.6V-0.4M0.4 0.6H1.4M0.9 0.6V-0.4", "M-1.4 0.2H-0.4M0.4 0.2H1.4", "M-1.3 0.2a0.4 0.4 0 1 0 0.8 0a0.4 0.4 0 1 0 -0.8 0M0.5 0.2a0.4 0.4 0 1 0 0.8 0a0.4 0.4 0 1 0 -0.8 0", "M-1.4 0Q-0.9 0.9 -0.4 0M0.4 0Q0.9 0.9 1.4 0", "M-0.9 0.7V-0.3M0.4 0.4L1.4 0L0.4 -0.3", "M-0.95 0.3V0.1M0.95 0.3V0.1", "M-1.5 0.7L-0.5 -0.3M-1.5 -0.3L-0.5 0.7M0.5 0.7L1.5 -0.3M0.5 -0.3L1.5 0.7"], P3 = (a) => {
  var r;
  return {
    // Plucked out of the ground first, then carried in front of her.
    ...a.state === 0 ? ha(a, 366, 368) ? De(a, 4, 5 + 5 * we(((r = a.owner) == null ? void 0 : r.counter) ?? 0, 4, 16)) : De(a, 4.5, 8.5) : ea(a, a.still ? 0 : a.state === 4 ? 4 : 11),
    shapes: [
      Q("M-0.2 2Q-2.8 3.2 -2.6 5.2Q-0.9 4.8 0 2.8Q0.4 5.4 2.2 5.4Q2.6 3.4 0.4 2Z", "#22c55e"),
      Q("M0 -3Q-2.9 -1.9 -2.7 0.5Q-2.4 2.5 0 2.4Q2.4 2.5 2.7 0.5Q2.9 -1.9 0 -3Z", "#fdf2f8"),
      ne(yf[a.face] ?? yf[0], "#1c1917", 0.42),
      ne(a.face === 7 ? "M-1 -1.3H1M-0.6 -1V-1.6M0 -1V-1.6M0.6 -1V-1.6" : "M-0.7 -1.1Q0 -1.7 0.7 -1.1", "#1c1917", 0.35)
    ]
  };
}, G3 = (a) => {
  const r = "#f472b6", n = "M-6.4 0Q-5.6 5 0 5.4Q5.6 5 6.4 0Q4.8 1.1 3.2 0Q1.6 1.1 0 0Q-1.6 1.1 -3.2 0Q-4.8 1.1 -6.4 0Z";
  return a.state === 2 || ha(a, 369, 370) ? { ...De(a, 2.2, 17 + 0.3 * _e(a.frame, 30)), shapes: [ne("M0 -6V0.4", Yr, 0.6), Q(n, r), K("M-1.9 0.4Q-2.2 3.4 0 5.2Q2.2 3.4 1.9 0.4Q1 0.9 0 0Q-1 0.9 -1.9 0.4Z", "#fce7f3", 0.9)] } : { ...De(a, 3.4, 10, 62), shapes: [ne("M-3.4 0H6", Yr, 0.6), Q("M-0.5 0L4.4 1.3L7 0L4.4 -1.3Z", r)] };
}, U3 = (a) => ({
  ...De(a, 6.5, 4.5 + (ha(a, 366, 368) ? 0.5 * _e(a.frame, 4) : 0)),
  shapes: [Q("M-1.7 0.4L-1.9 -3.6H1.9L1.7 0.4Z", "#3b82f6"), Q(ve(2.2, 1.9, 0, 1), "#fde2c8"), Q("M-3.4 2.1Q-3.4 5.8 0 5.8Q3.4 5.8 3.4 2.1Q0 1 -3.4 2.1Z", "#fafafa"), K(oe(1.1, 0, 4) + oe(0.7, -2.4, 3.2) + oe(0.7, 2.4, 3.2), "#dc2626"), K(ve(0.25, 0.45, -0.7, 1) + ve(0.25, 0.45, 0.7, 1), "#1c1917")]
}), Ia = (a, ...r) => (n) => ({ ...a(n), shapes: r.map((o) => {
  var c;
  return { d: o(n), fill: ((c = n.owner) == null ? void 0 : c.color) ?? "#18181b", stroke: "#000000", width: 0.2 };
}) }), x3 = Ia((a) => De(a, 6.5, 7), () => "M-1.6 -2.4H1.6V1.4H-1.6ZM-0.6 1.4H0.6V2.6H1.8V3.6H-0.6Z", (a) => [0, 1, 2, 3].map((r) => {
  const n = (a.frame + r * 3) % 12 / 12;
  return oe(0.35 + n * 0.7, 2.6 + n * 5, 3.1 + (r - 1.5) * n * 1.5);
}).join("")), Y3 = Ia((a) => {
  var r, n, o, c;
  return De(a, 11, 1 + 3.5 * we(((r = a.owner) == null ? void 0 : r.counter) ?? 8, 3, 6) * (1 - we(((n = a.owner) == null ? void 0 : n.counter) ?? 8, 9, 18)), 20 * we(((o = a.owner) == null ? void 0 : o.counter) ?? 8, 3, 6) * (1 - we(((c = a.owner) == null ? void 0 : c.counter) ?? 8, 9, 18)));
}, () => ve(5, 1.1)), z3 = Ia((a) => De(a, 5, 9, vi(a, 14, 18, 110, 0)), () => "M-0.4 -0.6H6.5V0.6H-0.4Z", (a) => Gr(3.6, 5.5, 3, a.frame, 6.8, -0.8)), Z3 = Ia((a) => De(a, 0, 15), () => "M-7 0Q-7 7 0 7.2Q7 7 7 0Q5 1.4 3.4 0Q1.7 1.4 0 0Q-1.7 1.4 -3.4 0Q-5 1.4 -7 0Z", () => "M-6.6 0L0 -6L0.3 -6L-3.2 0ZM6.6 0L0 -6L-0.3 -6L3.2 0Z"), J3 = Ia((a) => De(a, -7, 7), () => "M-3.6 -1.6Q-3.4 2.4 0.4 2.4Q3.6 2.2 3.6 -1.6Z", () => "M-3.4 -0.8L-6.6 0.9Q-7.2 -0.4 -6 -1.1L-3.4 -1.8Z", (a) => {
  const r = _e(a.frame, 10) * 0.6;
  return aa(-2.4 + r, -3, 1.4, 1.6) + aa(1.4 - r, -3, 1.4, 1.6);
}), q3 = Ia((a) => De(a, 0, 17), (a) => Ce(8, 3.6, 0.6, a.frame * 9), (a) => Ce(8, 6, 0.18, a.frame * -13)), Q3 = Ia((a) => De(a, 3, 9, vi(a, 12, 16, 120, -20)), () => "M0 -0.45H8V0.45H0Z", () => "M7 -2.6H10.4V2.6H7Z"), X3 = Ia((a) => a.state === 1 ? { turn: 0, y: a.y + 0.8 } : ea(a, 16), () => "M-1.8 -1.2H1.8A1.2 1.2 0 0 1 1.8 1.2H-1.8A1.2 1.2 0 0 1 -1.8 -1.2Z"), $3 = Ia(() => ({ turn: 0 }), (a) => {
  var n;
  const r = -1.6 * _e(ta(((n = a.owner) == null ? void 0 : n.counter) ?? 0, 0, 12), 24);
  return `M-5.5 1.8Q0 ${I(1.8 + 2 * r)} 5.5 1.8V2.5Q0 ${I(2.5 + 2 * r)} -5.5 2.5Z`;
}, () => [-6.6, 6.6].map((a) => oe(1.1, a, 4.4) + aa(a - 0.8, -0.4, 1.6, 3.8) + aa(a - 1, -2.6, 0.8, 2.4) + aa(a + 0.2, -2.6, 0.8, 2.4)).join("")), V3 = (a) => {
  const r = a.state === 3 || a.state === 4;
  return {
    flip: a.facing < 0,
    turn: r ? a.frame * 14 : 6 * _e(a.frame, 60, a.id / 7),
    y: a.y + 1,
    shapes: [
      ...r ? [] : [ne(`M0 3.6V5.2M${I(-3.2 * _e(a.frame, 6))} 5.4H${I(3.2 * _e(a.frame, 6))}`, "#a1a1aa", 0.7)],
      Q("M-3 -3.4Q-3.6 3.8 0 3.9Q3.6 3.8 3 -3.4Q0 -4.4 -3 -3.4Z", "#dc2626"),
      Q(ve(1.9, 2.1, 0.5, 1), "#fafafa"),
      K(ve(0.42, 0.6, -0.2, 1.6) + ve(0.42, 0.6, 1.3, 1.6) + ve(0.4, 0.5, 0.55, 0.1), "#18181b")
    ]
  };
}, Df = (a) => ({ flip: a.facing < 0, y: a.y + 6, opacity: 0.25 + 0.45 * ta((a.left ?? 2) / 4), shapes: [K("M9 0Q4 6 -14 4.6Q-6 2.4 -20 0.6Q-6 -0.6 -16 -3.6Q4 -6 9 0Z", "#60a5fa", 0.7), K("M7 0Q2 3.2 -9 2.2Q-2 0.6 -11 -1.4Q2 -3.2 7 0Z", "#dbeafe")] }), j3 = {
  // What Peach pulls besides turnips. Which state is a hand is not known: without speed it is hers.
  6: (a) => ({ ...a.still && a.owner ? De(a, 4.5, 8) : { flip: a.facing < 0 }, shapes: [Q(ve(0.9, 0.6, -1.4, -2.6) + ve(0.9, 0.6, 1.2, -2.6), Or), ne("M0 2.4L0.4 4", Mh, 0.6), Q(oe(2.6), "#52525b"), K(oe(0.8, -1, 1.1), "#a1a1aa"), K(ve(0.4, 0.8, 0.6, 0.4) + ve(0.4, 0.8, 1.8, 0.4), Ye), K(Ce(5, 1, 0.45, a.frame * 25, 0.6, 4.4), Xa[a.frame % 6 < 3 ? 0 : 1])] }),
  7: (a) => ({ ...a.still && a.owner ? De(a, 4.5, 8) : { flip: a.facing < 0 }, shapes: [Q(ve(0.9, 0.5, -1.2, -2.5) + ve(0.9, 0.5, 1.2, -2.5), "#fcd9b8"), Q(oe(2.6), "#fcd9b8"), Q(oe(1.05, 2, -0.2), "#f5c39a"), K(oe(0.32, 0.6, 0.9) + oe(0.32, 2, 1.2), "#1c1917"), ne("M-0.4 2.5V4.4", "#1c1917", 0.3), K("M-0.4 4.4L-1.8 5.2V3.6ZM-0.4 4.4L1 5.2V3.6Z", "#dc2626")] }),
  12: (a) => ({ ...a.still && a.owner ? De(a, 4.5, 8, 55) : ea(a, 16), shapes: [K("M0.8 -0.9H9.4L10.2 0L9.4 0.9H0.8Z", "#f472b6", 0.55), K("M0.8 -0.4H9.2V0.4H0.8Z", Ye), Q("M-2 -0.6H0.8V0.6H-2Z", "#71717a")] }),
  48: (a) => ({ turn: a.dir, shapes: La(2.3, 6, a.frame, Xa) }),
  49: (a) => {
    const [r, n] = [["#dc2626", "#fafafa"], ["#2563eb", "#facc15"], ["#16a34a", "#fafafa"], ["#facc15", "#dc2626"]][a.id % 4];
    return { ...ea(a, 17), shapes: [Q("M0 -1.35H1.4A1.35 1.35 0 0 1 1.4 1.35H0Z", r), Q("M0 -1.35H-1.4A1.35 1.35 0 0 0 -1.4 1.35H0Z", n), K("M-1.6 0.5H1.6V0.9H-1.6Z", Ye, 0.5)] };
  },
  50: (a) => ({ ...Wi(a), y: a.y + 5, opacity: 0.25 + 0.75 * ta((a.left ?? 14) / 14), shapes: [Q("M-1.6 -6.6Q5.4 0 -1.6 6.6Q1.4 0 -1.6 -6.6Z", "#7dd3fc"), K("M-0.2 -4.4Q3.6 0 -0.2 4.4Q1.8 0 -0.2 -4.4Z", Ye)] }),
  51: (a) => {
    var r;
    return { ...De(a, 2, 5.5, ha(a, 384) ? 150 - 720 * we(((r = a.owner) == null ? void 0 : r.counter) ?? 30, 14, 44) : vi(a, 10, 17, 150, -10)), shapes: [Q(aa(0, -0.45, 6, 0.9), Yr), Q("M5 -3.2H9.6V3.2H5Z", "#d97706"), K(aa(5, -2.6, 0.9, 5.2) + aa(8.6, -2.6, 0.9, 5.2), "#fbbf24")] };
  },
  52: (a) => ({ ...ea(a, 12), opacity: ta((a.left ?? 20) / 12), shapes: [Q(Ce(5, 3.6, 0.5), Or), K(ve(0.35, 0.7, -0.7, 0.5) + ve(0.35, 0.7, 0.7, 0.5), "#1c1917")] }),
  54: hf(9, "#ef4444"),
  55: hf(11, "#3b82f6"),
  56: Df,
  57: Df,
  58: sf("#2f55c9"),
  59: sf("#2f55c9"),
  60: pf(1.1, "#eab308"),
  61: pf(0.95, "#eab308"),
  62: $o(29, "#cbd5e1", df),
  63: $o(25, "#cbd5e1", df),
  64: Sf(!1),
  65: Sf(!0),
  66: (a) => ({ turn: a.dir, shapes: [ne(rl(5, 1.4, a.frame, 1.6), Or, 1.2), ne(rl(5, 1.4, a.frame, 1.6), Ye, 0.4), K(Ce(4, 1.7, 0.4, a.frame * 21, 5), "#f97316")] }),
  67: (a) => {
    const r = Math.min(1, (a.left ?? 60) / 25), n = 5 + 10 * r;
    return { y: a.y - 1.5, shapes: [Q(Gr(9, n, 3, a.frame), Xa[0]), K(Gr(6, n * 0.68, 3, a.frame + 4), Xa[1]), K(Gr(3, n * 0.35, 2, a.frame + 8), Ye, 0.8)] };
  },
  68: (a) => ({ size: a.state === 0 ? 0.6 + 0.9 * ta(ua(a, 119, 60) / 119) : 1.5, shapes: [K(Ce(8, 5, 0.55, a.frame * 7), Xo[0], 0.45), ...yi(2.4, "#22c55e", "#dcfce7", a.frame), ne(vt(5, 2.6, 5, a.frame), Xo[1], 0.35)] }),
  78: (a) => ({ shapes: [K(oe(13 + _e(a.frame, 6)), "#22c55e", 0.35), Q(Ce(12, 11, 0.7, a.frame * 6), "#4ade80"), K(Ce(9, 7.5, 0.7, -a.frame * 9), "#dcfce7"), K(oe(3.6), Ye)] }),
  69: (a) => ({ shapes: [K(oe(3 + 0.4 * _e(a.frame, 6)), "#60a5fa", 0.5), ne(vt(6, 1.4, 4.4, a.frame), "#93c5fd", 0.7), Q(oe(1.8), "#3b82f6"), K(oe(1.1), Ye)] }),
  ...Object.fromEntries([70, 71, 72, 73].map((a, r) => [a, (n) => ({ shapes: [K(oe(2.2 - r * 0.35), "#60a5fa", 0.55 - r * 0.08), ne(vt(4, 0.4, 3 - r * 0.4, n.frame + r), "#bfdbfe", 0.5), K(oe(1 - r * 0.15), Ye, 0.9)] })])),
  74: gf("#ef4444"),
  75: gf("#3b82f6"),
  76: wf,
  77: wf,
  79: H3,
  80: (a) => ({ ...De(a, 4.6, 9), size: 0.75, shapes: [-28, 0, 28].map((r) => ({ ...Di, d: sa([Ge(5, r), Ge(1.4, r + 16), Ge(0.6, r), Ge(1.4, r - 16)]) })) }),
  81: Af(60, "#facc15"),
  82: Af(40, "#facc15"),
  83: Tf("#facc15"),
  84: Tf("#f8fafc"),
  85: E3,
  86: R3,
  88: (a) => ({ ...ea(a, 18), shapes: [Q(Ce(5, 2.4, 0.5), Or)] }),
  89: mf(1.15),
  90: Lf(1.15),
  91: mf(1),
  92: Lf(1),
  93: (a) => a.state === 3 ? Ci(ua(a, 80, 5), 26, 6, ["#38bdf8", "#e0f2fe"]) : { shapes: [K(oe(2.4 + 0.4 * _e(a.frame, a.left != null && a.left < 20 ? 6 : 18)), "#38bdf8", 0.4), ...yi(1.7, "#0284c7", "#a5f3fc", a.frame)] },
  94: K3,
  95: O3,
  96: $o(38, "#38bdf8", (a) => K(oe(1.3, a), "#e0f2fe")),
  97: (a) => {
    var n;
    const r = a.state === 0 ? 4 : a.state === 1 ? 22 * we(((n = a.owner) == null ? void 0 : n.counter) ?? 25, 16, 26) || 8 : a.state === 4 ? 9 : 26;
    return { ...De(a, 4, 9.5), shapes: [ne(`M0 0${Array.from({ length: 16 }, (o, c) => `L${I(r * (c + 1) / 16)} ${I((c + 1) / 16 * 2.6 * _e(a.frame, 16, -c / 10))}`).join("")}`, "#cbd5e1", 0.7)] };
  },
  98: (a) => ({ shapes: [Q(Ce(10, 6.5, 0.65, a.frame * 9), "#f472b6"), K(Ce(8, 4, 0.65, -a.frame * 9), "#fce7f3")] }),
  99: P3,
  100: (a) => {
    const r = ua(a, 28, 12) / 28, n = 1.4 + 2.6 * Math.sqrt(r);
    return { turn: a.dir, opacity: 1 - r ** 4, shapes: La(n, n * 2, a.frame + a.id * 3, Xa) };
  },
  101: (a) => ({ ...De(a, 3, 6, vi(a, 18, 23, 140, -10)), shapes: [Q("M-0.4 -0.4H3L9 -1.1A1.1 1.1 0 0 1 9 1.1L3 0.4H-0.4Z", "#d6a35c"), K(aa(0, -0.42, 1.6, 0.84), "#b91c1c")] }),
  102: (a) => {
    var s;
    const r = ((s = a.owner) == null ? void 0 : s.counter) ?? 20, n = !ha(a, 345, 346, 347), o = n ? -20 + 200 * we(r, 6, 34) : 0, [c, f] = n ? Ge(10, o) : [-9 + 18 * we(r, 18, 34), -4.6];
    return { ...De(a, 1.5, 7), shapes: [ne(`M0 0L${I(c)} ${I(f)}`, "#e2e8f0", 0.3), Q(oe(1.9, c, f), "#dc2626"), K(Ce(4, 1.5, 0.4, a.frame * 30, c, f), "#fecaca")] };
  },
  103: G3,
  104: U3,
  105: (a) => ({ turn: a.dir, shapes: La(2, 5, a.frame, Xo) }),
  106: (a) => ({ ...a.state === 1 ? { flip: a.facing < 0 } : ea(a, a.state === 3 ? 7 : 0), opacity: a.left != null && a.left < 8 && a.state > 1 ? 0.5 : 1, shapes: [Q("M-2.6 -1.9L-1.8 1.9L1.4 2.4L2.7 0.4L2.1 -2Z", ff), K("M-1.8 1.9L-0.4 0.3L2.7 0.4L1.4 2.4Z", "#f0f9ff")] }),
  107: (a) => {
    const r = ua(a, 10, 4) / 11;
    return { turn: a.dir, opacity: 0.9 * (1 - r ** 3), shapes: [0, 1, 2].map((n) => K(oe(1.2 + r * 1.8, (n - 1) * 2.2, (Ct(a.id + n) - 0.5) * 3), n % 2 ? Ye : ff, 0.75)).concat(K(Ce(6, 1.4, 0.35, a.frame * 12), Ye)) };
  },
  108: (a) => {
    const r = a.state === 1 ? 2.4 : 1.2 + 1.4 * ta(ua(a, 64, 30) / 64);
    return { shapes: [K(Ce(7, r * 1.9, 0.6, a.frame * 11), "#f97316", 0.6), ...yi(r, "#dc2626", "#fdba74", a.frame)] };
  },
  109: (a) => Ci(ua(a, 58, 6), 34, 8, ["#dc2626", "#fdba74"]),
  110: (a) => ({ turn: a.dir, shapes: [K(ve(3, 1.1), "#a3e635", 0.5), Q(Ce(4, 1.9, 0.35, a.frame * 24), "#ecfccb")] }),
  111: (a) => ({ turn: a.dir, shapes: [0, 1, 2, 3, 4].map((r) => K(oe(0.7 + 0.5 * Ct(r), (r - 2) * 1.8, 3 * (Ct(r + a.id) - 0.5)), r % 2 ? "#fef08a" : "#facc15", 0.85)) }),
  112: N3,
  113: (a) => {
    const r = a.owner, n = r == null ? void 0 : r.partner;
    if (!r || !n)
      return null;
    const o = n.x - r.x, c = n.y - r.y;
    return { x: r.x, y: r.y + 5, shapes: [ne(`M0 0Q${I(o / 2)} ${I(c / 2 - 3)} ${I(o)} ${I(c)}`, "#fde68a", 0.6)] };
  },
  114: x3,
  115: Y3,
  116: z3,
  117: Z3,
  118: J3,
  119: q3,
  120: Q3,
  122: X3,
  124: $3,
  210: V3
}, e4 = { 130: 48, 131: 49, 132: 105, 133: 106, 134: 104, 135: 111, 136: 54, 137: 55, 138: 74, 139: 75, 140: 64, 141: 65, 142: 76, 143: 77, 144: 112, 145: 68, 146: 78, 147: 89, 148: 90, 149: 91, 150: 92, 151: 94, 152: 79, 153: 80, 154: 100, 155: 122 };
function t4(a, { frame: r, owner: n }) {
  const o = a.typeId ?? -1, c = j3[e4[o] ?? o];
  if (!c)
    return null;
  const f = a.positionX ?? 0, s = a.positionY ?? 0, S = a.velocityX ?? 0, w = a.velocityY ?? 0, g = (a.facingDirection ?? 1) < 0 ? -1 : 1, L = Math.hypot(S, w) < 0.01, A = c({ state: a.state ?? 0, x: f, y: s, facing: g, still: L, dir: L ? g < 0 ? 180 : 0 : Math.atan2(w, S) * 180 / Math.PI, left: a.expirationTimer ?? null, frame: r, charge: a.chargePower ?? 0, face: a.turnipFace ?? 0, id: Math.abs(a.spawnId ?? 0), owner: n });
  return A && { x: f, y: s, flip: !1, turn: 0, size: 1, opacity: 1, ...A };
}
const ma = ["#f97316", "#fde047"], Ai = ["#7e22ce", "#e879f9"], Gt = "#ffffff", Rh = (a, r, n, o = 4) => we(a, r - 1, r + o - 1) * (1 - we(a, n - o, n)), Bt = (a, r, n) => (o) => {
  const c = Rh(o.c, a, r);
  return c > 0 ? n(o, c) : null;
}, Zr = (a, r, n, o, c, f = 0) => Array.from({ length: a }, (s, S) => {
  const w = (o / 22 + Ct(S)) % 1, g = Math.floor(o / 22 + Ct(S));
  return K(Ce(4, 1.7 * Math.sin(Math.PI * w), 0.28, 90, (Ct(S * 7 + g) - 0.5) * r, f + (Ct(S * 3 + g * 5) - 0.5) * n + w * 2), S % 2 ? Gt : c);
}), _f = (a, r) => ({ c: n, frame: o }) => n < a - 3 ? n < 14 ? null : { x: -5, y: 9, turn: 90, opacity: 0.9, shapes: La(0.8 + 1.8 * we(n, 14, a - 3), 5, o, r) } : n < a + 22 ? { x: 9 + 6 * we(n, a - 3, a + 2), y: 9.5, behind: !0, opacity: 1 - we(n, a + 12, a + 22), shapes: La(4.6, 17, o, r) } : null, mi = (a, r, n, o, c) => Bt(o, 60, ({ frame: f }, s) => ({ x: a, y: r, turn: n, opacity: s, behind: !0, shapes: La(4.2, 17, f, c) })), kf = (a) => Bt(1, 20, ({ c: r, frame: n }, o) => ({ x: 6, y: 8 + 9 * we(r, 0, 9), turn: 75, opacity: o, shapes: La(2.8, 9, n, a) })), a4 = ({ c: a, frame: r }) => ({ behind: !0, opacity: we(a, 0, 8), shapes: [Q(Gr(15, 13 + 7 * we(a, 0, 40), 4, r, 0, -2), ma[0]), K(Gr(10, 10 + 4 * we(a, 0, 40), 3, r + 4, 0, -1), ma[1], 0.9)] }), r4 = ({ frame: a, rotation: r }) => {
  const [n, o] = Ge(3, r - 90);
  return { x: n, y: 8 + o, turn: r, behind: !0, shapes: La(6.8, 23, a, ma) };
}, Ff = sa([90, 30, -30, -90, -150, 150].map((a) => Ge(7, a))), n4 = ({ middle: a }) => ({ y: a, shapes: [{ d: Ff, fill: "#8abce9", opacity: 0.35 }, ne(Ff, "#8abce9", 1.8)] }), i4 = (a) => Bt(3, 30, ({ c: r, frame: n, middle: o }, c) => ({ y: o, opacity: c, shapes: [K(oe(9 + 1.5 * _e(r, 12)), a, 0.25), ne(oe(9 + 1.5 * _e(r, 12)), a, 0.7, 0.8), K(Ce(4, 5, 0.18, r * 3, 4, 7), Gt), ne(vt(4, 9, 11.5, n), Gt, 0.4)] })), o4 = (a) => Bt(1, 16, ({ c: r }, n) => ({ x: 9, y: 9, opacity: n, turn: -20, shapes: [Q(Ce(8, 4 + 6 * we(r, 0, 6), 0.35, 0), a), K(Ce(8, 2 + 4 * we(r, 0, 6), 0.35, 22), Gt)] })), l4 = (a) => ({ c: r, frame: n, middle: o }) => ({ y: o, opacity: 0.8, shapes: Zr(4, 14, 12, r + n * 0.5, a) }), c4 = Bt(5, 20, ({ c: a }, r) => ({ x: 16, y: 5, opacity: r, shapes: [K("M-13 0L4 -1.6L9 0L4 1.6Z", "#bae6fd", 0.8), K(Ce(4, 3 + 5 * we(a, 2, 7), 0.2, 45), Gt)] })), u4 = Bt(3, 24, ({ c: a, frame: r }, n) => ({ x: 14, y: 8, opacity: n, shapes: [Q(Ce(10, 4 + 5 * we(a, 2, 8), 0.65, r * 5), ma[0]), K(Ce(8, 2.5 + 3.5 * we(a, 2, 8), 0.65, -r * 7), ma[1])] })), f4 = Bt(1, 20, ({ c: a, frame: r, middle: n }, o) => ({ y: n, opacity: o, shapes: [K(oe(8 + 6 * we(a, 0, 5)), "#facc15", 0.3), ne(vt(8, 4, 15, r), "#facc15", 1.1), ne(vt(8, 4, 14, r), Gt, 0.4)] })), h4 = ({ frame: a, middle: r }) => ({ y: r, behind: !0, shapes: [K(oe(7), "#fde047", 0.35), ne(vt(6, 5, 10, a), "#facc15", 0.6)] }), Cf = ({ c: a, frame: r, middle: n }) => {
  const o = we(a, 4, 40);
  return o ? { y: n, opacity: 0.9, shapes: [K(ve(9 * o, 12 * o), "#c4b5fd", 0.35 * o), ne(ve(13 - 6 * o, 15 - 5 * o), "#a78bfa", 0.7, o), ...Zr(6, 18, 20, r, "#c4b5fd")] } : null;
}, vf = ({ c: a, frame: r, middle: n }) => {
  const o = we(a, 0, 24);
  return o < 1 ? { y: n, opacity: 1 - o, shapes: [K(ve(9, 12), "#c4b5fd", 0.4), ne(ve(8 + 8 * o, 11 + 8 * o), "#a78bfa", 0.7), ...Zr(6, 18, 20, r, "#c4b5fd")] } : null;
}, Bf = (a, r) => Bt(a, r, ({ frame: n, middle: o }, c) => ({ y: o, opacity: c, shapes: [K(ve(8, 11), "#4ade80", 0.25), ...Zr(7, 16, 20, n, "#86efac")] })), s4 = Bt(4, 42, ({ c: a, middle: r }, n) => {
  const o = (f) => `M0 13L${I(f)} 5V-5L0 -13`, c = (f) => 10 * Math.cos((a / 24 + f / 6) * Math.PI);
  return { y: r, opacity: n, shapes: [K("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#38bdf8", 0.35), ne("M0 13L10 5V-5L0 -13L-10 -5V5Z", "#e0f2fe", 0.7), ne([0, 1, 2, 3, 4, 5].map((f) => o(c(f))).join(""), "#7dd3fc", 0.4, 0.8)] };
}), p4 = ({ c: a, frame: r, middle: n }) => a < 44 ? { y: n, opacity: 1 - we(a, 34, 44), shapes: [K(oe(8.5), "#60a5fa", 0.35), ne(vt(8, 4, 12, r), "#93c5fd", 0.9), ne(vt(8, 4, 11, r), Gt, 0.35)] } : null, S4 = ({ frame: a, middle: r }) => ({ y: r, shapes: [K(oe(9), "#3b82f6", 0.25), ...[0, 1, 2].map((n) => {
  const o = 1 - (a + n * 8) % 24 / 24;
  return ne(oe(2 + 8 * o), n % 2 ? "#22c55e" : "#60a5fa", 0.6, 0.9 - 0.6 * o);
})] }), w4 = Bt(3, 40, ({ frame: a, middle: r }, n) => ({ y: r, opacity: n, shapes: [ne(vt(7, 6, 12, a), "#facc15", 0.8), ne(ve(11, 3 + _e(a, 6)), "#fde68a", 0.5, 0.7)] })), d4 = Bt(11, 38, ({ c: a, frame: r, middle: n }, o) => ({ x: 11, y: n, opacity: o, shapes: [K(oe(6 + 0.6 * _e(r, 8)), "#a855f7", 0.35), ...[0, 1, 2].map((c) => ne(sa(Array.from({ length: 9 }, (f, s) => Ge(1 + s * 0.7, a * 16 + c * 120 + s * 26)), !1), c ? "#d8b4fe" : Gt, 0.6))] })), Wf = (a, r) => Bt(a, r, ({ frame: n, middle: o }, c) => ({ y: o, opacity: c, shapes: [K(ve(7, 11), "#7e22ce", 0.3), ...Zr(6, 16, 20, n, "#c084fc")] })), g4 = (a, r, n) => `M${I(a)} ${I(r + n)}h${I(n)}L${I(a)} ${I(r)}h${I(n)}`, Ih = (a, r) => [0, 1, 2].map((n) => {
  const o = (r / 66 + n / 3) % 1;
  return ne(g4(3 + o * 5 + 0.6 * _e(r, 40, n / 3), a + o * 9, 1 + 1.6 * o), Gt, 0.55, Math.sin(Math.PI * o));
}), A4 = ({ c: a, frame: r, middle: n }) => a < 10 ? { y: n, behind: !0, opacity: 1 - we(a, 5, 10), shapes: [Q(Ce(10, 6 + 5 * we(a, 0, 4), 0.55, 0), "#f472b6"), K(Ce(8, 4 + 3 * we(a, 0, 4), 0.55, 20), Gt)] } : { shapes: Ih(9, r) }, m4 = (a, r) => oe(0.9, a, r) + aa(a + 0.5, r, 0.4, 3.4) + `M${I(a + 0.5)} ${I(r + 3.4)}l1.8 -0.8v-0.9l-1.8 0.8Z`, L4 = ({ frame: a }) => ({ shapes: [0, 1, 2, 3].map((r) => {
  const n = (a / 56 + r / 4) % 1, [o, c] = Ge(6 + 9 * n, 25 + r * 45);
  return K(m4(o, c + 6), ["#f9a8d4", "#93c5fd", "#fde047", "#86efac"][r], Math.sin(Math.PI * n));
}) }), T4 = Bt(6, 62, ({ c: a, middle: r }, n) => ({ y: r - 1, opacity: 0.9 * n, shapes: [0, 1].map((o) => {
  const c = a * 24 + o * 180, f = (s, S = 1) => {
    const [w, g] = Ge(14 * S, c - s);
    return [w, g * 0.26];
  };
  return K(sa([...[0, 25, 50, 75, 100].map((s) => f(s)), ...[75, 50, 25].map((s) => f(s, 0.55 + s / 260))]), o ? "#bae6fd" : Gt, 0.75);
}) })), bf = (a) => ({ c: r, middle: n }) => {
  const o = Rh(r, 1, 18, 5);
  return o > 0 ? { x: 7, y: n + (a ? 6 : -4), turn: a ? 25 : -25, opacity: o, shapes: [Q("M-4 -10Q9 -4 2 11Q4 0 -4 -10Z", "#7dd3fc"), K("M-1 -6Q6 -2 2 7Q3 0 -1 -6Z", Gt)] } : null;
}, y4 = ({ action: a, before: r, frame: n, c: o }) => [348, 354].includes(a) || r !== void 0 && [348, 354].includes(r) ? { x: -4, y: 5, behind: !0, shapes: La(5, 20, n, ma) } : { x: -9, y: 5, behind: !0, shapes: [0, 1, 2].map((c) => {
  const f = (o + c * 4) % 12 / 12;
  return K(oe(1.4 + 1.6 * f, -8 * f, (Ct(c) - 0.5) * 4), "#e7e5e4", 0.6 * (1 - f));
}) }, D4 = Bt(3, 26, ({ c: a }, r) => ({ x: 5, opacity: r, shapes: [0, 1, 2].map((n) => {
  const o = (a + n * 5) % 15 / 15;
  return Q(ve(0.35 + 1.1 * Math.abs(_e(a, 12, n / 3)), 1.5, n * 1.6 - 1, 15 + 7 * o - 5 * o * o), "#facc15");
}) })), _4 = ({ frame: a }) => ({ behind: !0, opacity: 0.6, shapes: Zr(4, 11, 3, a, "#f9a8d4", -1) }), Kh = (a) => ({ c: r }) => ({ y: a, turn: 5 * _e(r, 16), shapes: Bi(a) }), k4 = ({ frame: a }) => ({ y: 7, turn: -a * 13, shapes: Bi(7) }), F4 = ({ middle: a }) => ({ y: a, shapes: [Q("M-7 -6L-8 1L-5 6L1 7.5L6 5.5L8 0L7 -6Z", "#78716c"), K("M-5 1L-4 5L0.5 6.3L3 4L-1 2Z", "#a8a29e")] }), C4 = ({ middle: a }) => ({ y: a, shapes: [{ ...Q("M-7 -9L-8 6L-3 10.5L5 9.5L8.5 3L7 -9Z", "#bae6fd"), opacity: 0.6 }, K("M-5 4L-2 8L0 7.4L-4 0Z", Gt, 0.7)] }), v4 = ({ frame: a, middle: r }) => ({ y: r * 2, shapes: [0, 1, 2].map((n) => {
  const [o, c] = Ge(5.5, a * 6 + n * 120);
  return Q(Ce(5, 1.3, 0.5, 90, o, c * 0.28), "#facc15");
}) }), Hf = [[[353, 354], a4], [[355, 356], r4], [[360, 361, 362, 364, 365, 366, 367, 369], n4]], Ef = (a, r, n) => [[[369, 371], i4(a)], [[370, 372], o4(a)], [[342, 346], l4(n)], [[343, 344, 347, 348], r]], Mf = [[[362, 366], f4], [[354, 357], h4]], Rf = [[[347, 348], D4]], If = [[[356, 357], T4]], B4 = {
  "Captain Falcon": [[[347, 348], _f(53, ma)], [[350, 352], kf(ma)], [[357], mi(9, 5, 0, 13, ma)], [[359], mi(6, 0, -42, 13, ma)]],
  Ganondorf: [[[347, 348], _f(71, Ai)], [[350, 352], kf(Ai)], [[357], mi(9, 5, 0, 13, Ai)], [[359], mi(6, 0, -42, 13, Ai)]],
  Fox: Hf,
  Falco: Hf,
  Marth: Ef("#93c5fd", c4, "#93c5fd"),
  Roy: Ef("#fb923c", u4, "#fb923c"),
  Pikachu: Mf,
  Pichu: Mf,
  Zelda: [[[341, 342], s4], [[349, 352], Bf(10, 36)], [[351, 354], Bf(1, 18)], [[355, 357], Cf], [[356, 358], vf]],
  Sheik: [[[361, 363], Cf], [[362, 364], vf]],
  Ness: [[[361, 365], p4], [[368, 369, 373, 374], S4]],
  Samus: [[[353, 354], w4]],
  Mewtwo: [[[351, 352], d4], [[353, 356], Wf(1, 12)], [[355, 358], Wf(1, 14)]],
  Jigglypuff: [[[369, 370, 371, 372], A4], [[365, 366, 367, 368], L4]],
  Mario: Rf,
  "Dr. Mario": Rf,
  Luigi: [[[347, 348, 351, 353, 354], y4]],
  Link: If,
  "Young Link": If,
  Kirby: [[[386, 390], bf(!0)], [[387, 391], bf(!1)], [[394, 397], F4]],
  // His shield is an egg.
  Yoshi: [[[341, 342, 344], Kh(8.5)], [[357, 358, 361, 362], k4]],
  Peach: [[[341, 344, 345, 346, 347, 348], _4]]
}, W4 = [[[277, 332], Kh(7)], [[325], C4], [[297, 298], ({ frame: a, middle: r }) => ({ shapes: Ih(r * 1.5, a) })], [[211], v4]], Nh = (a) => new Map(a.flatMap(([r, n]) => r.map((o) => [o, n]))), b4 = Nh(W4), H4 = Object.fromEntries(Object.entries(B4).map(([a, r]) => [a, Nh(r)]));
function E4(a, { facing: r, middle: n, rotation: o, before: c }) {
  var v;
  const f = ((v = H4[gr[a.internalCharacterId]]) == null ? void 0 : v.get(a.actionStateId)) ?? b4.get(a.actionStateId), s = f == null ? void 0 : f({ action: a.actionStateId, before: c, c: Math.max(0, a.actionStateFrameCounter), frame: a.frameNumber, rotation: o, middle: n });
  if (!s)
    return null;
  const { x: S = 0, y: w = 0, turn: g = 0, size: L = 1, opacity: A = 1, behind: y = !1, shapes: k } = s;
  return { x: a.xPosition + S * r, y: a.yPosition + w, flip: r < 0, turn: g, size: L, opacity: ta(A), behind: y, shapes: k };
}
const Ur = 10;
function cl(a) {
  return [[a.followers, Ur], [a.players, 0]].flatMap(
    ([r, n]) => Object.entries(r ?? {}).flatMap(([o, c]) => c != null && c.post ? [{ key: Number(o) + n, playerIndex: Number(o), post: c.post, pre: c.pre ?? void 0 }] : [])
  );
}
function Oh(a, r, n) {
  return {
    playerIndex: a.playerIndex ?? 0,
    internalCharacterId: a.internalCharacterId ?? 0,
    actionStateId: a.actionStateId ?? 0,
    actionStateFrameCounter: a.actionStateCounter ?? 0,
    xPosition: a.positionX ?? 0,
    yPosition: a.positionY ?? 0,
    facingDirection: a.facingDirection ?? 1,
    shieldSize: a.shieldSize ?? 0,
    lCancelStatus: a.lCancelStatus ?? 0,
    hurtboxCollisionState: a.hurtboxCollisionState ?? 0,
    joystickX: (r == null ? void 0 : r.joystickX) ?? void 0,
    joystickY: (r == null ? void 0 : r.joystickY) ?? void 0,
    trigger: (r == null ? void 0 : r.trigger) ?? void 0,
    frameNumber: n
  };
}
const Ph = gr.indexOf("Zelda"), Gh = gr.indexOf("Sheik"), M4 = wl.indexOf("Zelda"), R4 = wl.indexOf("Sheik");
function ul(a, r) {
  return a === Ph ? M4 : a === Gh ? R4 : r;
}
function I4(a, r, n = {}) {
  var C, H, M, X, V, Ae;
  const o = B3[a.internalCharacterId];
  if (!o)
    return null;
  const c = ((C = n.since) == null ? void 0 : C.start) ?? Z4(a, n) ?? a, f = t3[a.actionStateId], s = (f !== void 0 ? o.animationMap.get(f) : void 0) ?? o.specialsMap.get(a.actionStateId) ?? f ?? "", S = K4(a, f) ? "" : r[s] ? s : P4(f, r, n.thrownBy), w = r[S], g = (S === fl && s !== fl ? N4 : Math.floor(Math.max(0, a.actionStateFrameCounter))) % ((w == null ? void 0 : w.length) ?? 1), L = w == null ? void 0 : w[g], A = L !== void 0 && L.startsWith("frame") ? w == null ? void 0 : w[Number(L.slice(5))] : L, y = S === "DamageFlyRoll" ? J4(a, ((H = n.since) == null ? void 0 : H.previous) ?? ((M = n.getStateOnFrame) == null ? void 0 : M.call(n, a.playerIndex, a.frameNumber - 1))) : Kf(a) ? Q4(c) : 0, k = X4(S) ? a.facingDirection : c.facingDirection, v = $4(a.playerIndex, n);
  return {
    playerState: a,
    path: A,
    innerColor: v,
    shield: Y4(a, c, o, S, v),
    effect: E4(a, {
      facing: k,
      middle: o.shieldOffset[1] * o.scale,
      rotation: Kf(a) ? y * k : 0,
      before: ((X = n.since) == null ? void 0 : X.before) ?? ((Ae = (V = n.getStateOnFrame) == null ? void 0 : V.call(n, a.playerIndex, c.frameNumber - 1)) == null ? void 0 : Ae.actionStateId)
    }),
    outerColor: c.lCancelStatus === 2 ? "red" : a.hurtboxCollisionState !== 0 ? "blue" : "black",
    transforms: [
      `translate(${a.xPosition} ${a.yPosition})`,
      `rotate(${y} 0 8)`,
      `scale(${o.scale} ${o.scale})`,
      `scale(${k} 1)`,
      "scale(.1 -.1) translate(-500 -500)"
    ],
    animationName: S,
    characterData: o,
    invulnerable: a.hurtboxCollisionState !== 0
  };
}
const K4 = (a, r = "") => a.actionStateId <= 10 || ["YoshiEgg", "KirbyYoshiEgg", "CaptureWaitKirby", "ThrownKirby", "ThrownKirbyStar", "ThrownCopyStar"].includes(r) || a.internalCharacterId === Gh && [356, 359].includes(a.actionStateId) || a.internalCharacterId === Ph && [350, 353].includes(a.actionStateId) || gr[a.internalCharacterId] === "Yoshi" && [341, 342, 344, 357, 358, 361, 362].includes(a.actionStateId), fl = "DamageFlyHi", N4 = 15, O4 = { "Captain Falcon": "Captain", Fox: "Fox", Falco: "Falco", Sheik: "Seak", Marth: "Mars", Peach: "Peach" };
function P4(a, r, n) {
  return [
    a != null && a.startsWith("Thrown") && n !== void 0 ? `T${O4[gr[n]]}${a.replace("Thrown", "Throw")}` : "",
    a === "CaptureCaptain" ? "TCaptainSpecialHi" : "",
    a === "DamageBind" ? "FuraFura" : "",
    a === "DownReflect" ? "DownBoundU" : "",
    a === "FlyReflectCeil" ? "WallDamage" : ""
  ].find((c) => r[c]) ?? (a && /^(Thrown|Capture|Shouldered|DamageIce|Bury|DownReflect|FlyReflect)/.test(a) ? fl : "Fall");
}
function G4(a, { actionStateId: r }) {
  var n;
  return r != null && r >= 239 && r <= 242 ? ((n = cl(a).find((o) => o.post.actionStateId === r - 20)) == null ? void 0 : n.post.internalCharacterId) ?? void 0 : void 0;
}
function U4(a, r, n = "#18181b") {
  var f, s, S, w;
  const o = a.owner == null ? null : (s = (f = r.players) == null ? void 0 : f[a.owner]) == null ? void 0 : s.post;
  if (!o)
    return null;
  const c = (w = (S = r.followers) == null ? void 0 : S[a.owner]) == null ? void 0 : w.post;
  return { x: o.positionX ?? 0, y: o.positionY ?? 0, facing: (o.facingDirection ?? 1) < 0 ? -1 : 1, color: n, action: o.actionStateId ?? 0, counter: Math.max(0, o.actionStateCounter ?? 0), partner: c ? { x: c.positionX ?? 0, y: c.positionY ?? 0 } : null };
}
const x4 = ["GuardOn", "Guard", "GuardReflect", "GuardDamage"];
function Y4(a, r, n, o, c) {
  if (!x4.includes(o))
    return null;
  const f = o === "GuardDamage" ? r.trigger ?? a.trigger ?? 0 : a.trigger ?? 0, S = 1 - 0.5 * ((f === 0 ? 1 : f) - 0.3) / 0.7, w = a.shieldSize * S / 60 * 0.85 + 0.15;
  return {
    cx: a.xPosition + n.shieldOffset[0] * a.facingDirection,
    cy: a.yPosition + n.shieldOffset[1],
    r: n.shieldSize * w,
    color: c
  };
}
function z4(a, r) {
  if ((a == null ? void 0 : a.state.frameNumber) === r.frameNumber)
    return a;
  if (!a || r.frameNumber < a.start.frameNumber)
    return { state: r, start: r };
  const n = r.frameNumber < a.state.frameNumber, o = a.state.actionStateId === r.actionStateId && (n || a.state.actionStateFrameCounter <= r.actionStateFrameCounter), c = [a.state, a.previous].find((f) => f && f.frameNumber < r.frameNumber);
  return { state: r, previous: c, ...o ? { start: a.start, before: a.before } : { start: r, before: a.state.actionStateId } };
}
function Z4(a, r) {
  if (!r.getStateOnFrame)
    return;
  let n = a;
  for (; ; ) {
    const o = r.getStateOnFrame(a.playerIndex, n.frameNumber - 1);
    if (!o || o.actionStateId !== n.actionStateId || o.actionStateFrameCounter > n.actionStateFrameCounter)
      return n;
    n = o;
  }
}
function J4(a, r) {
  if (!r)
    return 0;
  const n = a.xPosition - r.xPosition, o = a.yPosition - r.yPosition;
  return Math.atan2(o, n) * 180 / Math.PI - 90;
}
const q4 = (a) => ["Fox", "Falco"].includes(gr[a.internalCharacterId]);
function Kf(a) {
  return q4(a) && [355, 356].includes(a.actionStateId);
}
function Q4(a) {
  const r = a.joystickX ?? 0, n = a.joystickY ?? 0;
  return (r === 0 && n === 0 ? Math.PI / 2 : Math.atan2(n, r)) * 180 / Math.PI - (a.facingDirection === -1 ? 180 : 0);
}
function X4(a) {
  return a.includes("Jump") || ["SpecialHi", "SpecialAirHi"].includes(a);
}
function $4(a, r) {
  var o;
  return r.isTeams && r.teamId !== void 0 ? ((o = [
    ["#991b1b", "#dc2626"],
    // red 800 / 600
    ["#1e40af", "#2563eb"],
    // blue 800 / 600
    ["#166534", "#16a34a"]
    // green 800 / 600
  ][r.teamId]) == null ? void 0 : o[r.teamShade ?? 0]) ?? "#000000" : ["#b91c1c", "#1d4ed8", "#eab308", "#15803d"][a] ?? "#000000";
}
const wn = (a) => a == null || a < 0 ? null : a <= 3 ? "blast" : a <= 5 ? "star" : null, _i = 131, Nf = 0.6, V4 = 0.1, j4 = 1080;
function Of(a, r, n, o = 1) {
  const c = Math.min(1, Math.max(0, n / _i)), f = 1 - (1 - c) * (1 - c);
  return {
    x: a.x + (r.x - a.x) * f,
    y: a.y + (r.y - a.y) * f,
    scale: Nf + (V4 - Nf) * f,
    // The spin keeps one speed (only the fall slows down).
    angle: j4 * c * (o < 0 ? -1 : 1)
  };
}
const e5 = 30, t5 = 0.85;
function a5(a, r) {
  const n = (r.xMin + r.xMax) / 2, o = (r.yMin + r.yMax) / 2, c = o + (r.yMax - o) * t5, s = Math.max(0, a.y - c) * Math.tan(e5 * Math.PI / 180), S = a.x > n ? Math.max(n, a.x - s) : Math.min(n, a.x + s);
  return { x: Math.min(r.xMax, Math.max(r.xMin, S)), y: c };
}
function r5(a, r) {
  const n = [];
  for (const o of r) {
    const c = wn(o.actionStateId), f = a[o.playerIndex];
    c && f !== void 0 && !wn(f) && n.push({ ...o, kind: c });
  }
  return n;
}
const Li = (a, r, n) => Math.min(n, Math.max(r, a));
function n5(a, r, n, o = 0.06) {
  const c = (r.xMax - r.xMin) * o, f = (r.yMax - r.yMin) * o, s = { xMin: r.xMin + c, xMax: r.xMax - c, yMin: r.yMin + f, yMax: r.yMax - f };
  if (a.kind === "star")
    return { x: Li(a.x, s.xMin, s.xMax), y: Li(a.y, s.yMin, s.yMax), angle: 0 };
  const S = n ?? r;
  return { ...{ x: Li(a.x, S.xMin, S.xMax), y: Li(a.y, S.yMin, S.yMax) }, angle: a.actionStateId === 0 ? 90 : a.actionStateId === 1 ? 0 : a.actionStateId === 3 ? -90 : 180 };
}
const Pf = { blast: 1100, star: 700 };
function i5(a) {
  hl(a, "svelte-5zdrfu", ".ko-beam.svelte-5zdrfu{transform-box:fill-box;transform-origin:left center;animation:svelte-5zdrfu-ko-beam 1.1s cubic-bezier(0.2, 0.9, 0.3, 1) forwards}@keyframes svelte-5zdrfu-ko-beam{0%{transform:scale(0.05, 0.5);opacity:1}14%{transform:scale(1, 1.1);opacity:1}55%{transform:scale(1.05, 0.8);opacity:0.95}100%{transform:scale(1.1, 0.05);opacity:0}}.ko-flash.svelte-5zdrfu{transform-box:fill-box;transform-origin:center;animation:svelte-5zdrfu-ko-flash 0.55s ease-out forwards}@keyframes svelte-5zdrfu-ko-flash{0%{transform:scale(0.3);opacity:1}100%{transform:scale(1.8);opacity:0}}.ko-spark.svelte-5zdrfu{transform-box:fill-box;transform-origin:center;opacity:0;animation:svelte-5zdrfu-ko-spark 0.6s ease-out forwards}@keyframes svelte-5zdrfu-ko-spark{0%{transform:scale(0) rotate(0deg);opacity:0}30%{transform:scale(1.3) rotate(30deg);opacity:1}100%{transform:scale(0) rotate(90deg);opacity:0}}.ko-star.svelte-5zdrfu{transform-box:fill-box;transform-origin:center;animation:svelte-5zdrfu-ko-star 0.7s ease-in-out forwards}@keyframes svelte-5zdrfu-ko-star{0%{transform:scale(0) rotate(0deg);opacity:0}35%{transform:scale(1.6) rotate(25deg);opacity:1}100%{transform:scale(0) rotate(60deg);opacity:0}}.char-invuln.svelte-5zdrfu{animation:svelte-5zdrfu-invuln-blink 0.5s ease-in-out infinite}@keyframes svelte-5zdrfu-invuln-blink{0%,100%{opacity:1}50%{opacity:0.45}}.star-spin.svelte-5zdrfu{transform-box:fill-box;transform-origin:center}.viewer-stage.svelte-5zdrfu polyline{fill:none;stroke:var(--secondary-color, #888);stroke-width:1.5;opacity:0.55}.viewer-stage.svelte-5zdrfu rect{fill:none;stroke:var(--secondary-color, #888);stroke-width:0.5;opacity:0.2}");
}
function Gf(a, r, n) {
  const o = a.slice();
  return o[55] = r[n], o;
}
function Uf(a, r, n) {
  const o = a.slice();
  return o[58] = r[n], o;
}
function xf(a, r, n) {
  const o = a.slice();
  return o[61] = r[n][0], o[62] = r[n][1], o[63] = r[n][2], o[64] = r[n][3], o;
}
function Yf(a, r, n) {
  const o = a.slice();
  return o[67] = r[n][0], o[68] = r[n][1], o[69] = r[n][2], o;
}
function zf(a, r, n) {
  const o = a.slice();
  return o[72] = r[n], o[74] = n, o;
}
function Zf(a, r, n) {
  const o = a.slice();
  return o[75] = r[n], o;
}
function Jf(a) {
  let r, n, o, c, f = [], s = /* @__PURE__ */ new Map(), S, w = [], g = /* @__PURE__ */ new Map(), L, A = [], y = /* @__PURE__ */ new Map(), k, v = [], C = /* @__PURE__ */ new Map(), H, M = (
    /*showStage*/
    a[1] && qf(a)
  ), X = (
    /*renderDatas*/
    a[3]
  );
  const V = (R) => (
    /*rd*/
    R[75].key
  );
  for (let R = 0; R < X.length; R += 1) {
    let N = Zf(a, X, R), z = V(N);
    s.set(z, f[R] = jf(z, N));
  }
  let Ae = (
    /*items*/
    a[8]
  );
  const O = (R) => (
    /*i*/
    R[74]
  );
  for (let R = 0; R < Ae.length; R += 1) {
    let N = zf(a, Ae, R), z = O(N);
    g.set(z, w[R] = eh(z, N));
  }
  let $ = (
    /*effects*/
    a[2]
  );
  const j = (R) => (
    /*e*/
    R[58].id
  );
  for (let R = 0; R < $.length; R += 1) {
    let N = Uf(a, $, R), z = j(N);
    y.set(z, A[R] = rh(z, N));
  }
  let Y = (
    /*magnifiers*/
    a[7]
  );
  const de = (R) => (
    /*g*/
    R[55].key
  );
  for (let R = 0; R < Y.length; R += 1) {
    let N = Gf(a, Y, R), z = de(N);
    C.set(z, v[R] = nh(z, N));
  }
  return {
    c() {
      r = le("svg"), n = le("g"), o = le("g"), M && M.c(), c = tt();
      for (let R = 0; R < f.length; R += 1)
        f[R].c();
      S = tt();
      for (let R = 0; R < w.length; R += 1)
        w[R].c();
      L = tt();
      for (let R = 0; R < A.length; R += 1)
        A[R].c();
      k = tt();
      for (let R = 0; R < v.length; R += 1)
        v[R].c();
      m(
        o,
        "transform",
        /*cameraTransform*/
        a[9]
      ), m(n, "class", "-scale-y-100"), m(r, "class", "w-full h-full"), m(
        r,
        "viewBox",
        /*viewBox*/
        a[5]
      ), m(
        r,
        "preserveAspectRatio",
        /*aspect*/
        a[10]
      ), m(r, "stroke", "none"), m(r, "stroke-width", "1");
    },
    m(R, N) {
      ie(R, r, N), Z(r, n), Z(n, o), M && M.m(o, null), Z(o, c);
      for (let z = 0; z < f.length; z += 1)
        f[z] && f[z].m(o, null);
      Z(o, S);
      for (let z = 0; z < w.length; z += 1)
        w[z] && w[z].m(o, null);
      Z(o, L);
      for (let z = 0; z < A.length; z += 1)
        A[z] && A[z].m(o, null);
      Z(o, k);
      for (let z = 0; z < v.length; z += 1)
        v[z] && v[z].m(o, null);
      a[41](r), H = !0;
    },
    p(R, N) {
      /*showStage*/
      R[1] ? M ? (M.p(R, N), N[0] & /*showStage*/
      2 && Ee(M, 1)) : (M = qf(R), M.c(), Ee(M, 1), M.m(o, c)) : M && ($a(), Qe(M, 1, 1, () => {
        M = null;
      }), Va()), N[0] & /*renderDatas*/
      8 && (X = /*renderDatas*/
      R[3], $a(), f = sn(f, N, V, 1, R, X, s, o, Zu, jf, S, Zf), Va()), N[0] & /*items*/
      256 && (Ae = /*items*/
      R[8], $a(), w = sn(w, N, O, 1, R, Ae, g, o, Zu, eh, L, zf), Va()), N[0] & /*effects, SPARKS, BEAMS*/
      12292 && ($ = /*effects*/
      R[2], A = sn(A, N, j, 1, R, $, y, o, tl, rh, k, Uf)), N[0] & /*magnifiers, uid*/
      2176 && (Y = /*magnifiers*/
      R[7], v = sn(v, N, de, 1, R, Y, C, o, tl, nh, null, Gf)), (!H || N[0] & /*cameraTransform*/
      512) && m(
        o,
        "transform",
        /*cameraTransform*/
        R[9]
      ), (!H || N[0] & /*viewBox*/
      32) && m(
        r,
        "viewBox",
        /*viewBox*/
        R[5]
      ), (!H || N[0] & /*aspect*/
      1024) && m(
        r,
        "preserveAspectRatio",
        /*aspect*/
        R[10]
      );
    },
    i(R) {
      if (!H) {
        Ee(M);
        for (let N = 0; N < X.length; N += 1)
          Ee(f[N]);
        for (let N = 0; N < Ae.length; N += 1)
          Ee(w[N]);
        H = !0;
      }
    },
    o(R) {
      Qe(M);
      for (let N = 0; N < f.length; N += 1)
        Qe(f[N]);
      for (let N = 0; N < w.length; N += 1)
        Qe(w[N]);
      H = !1;
    },
    d(R) {
      R && re(r), M && M.d();
      for (let N = 0; N < f.length; N += 1)
        f[N].d();
      for (let N = 0; N < w.length; N += 1)
        w[N].d();
      for (let N = 0; N < A.length; N += 1)
        A[N].d();
      for (let N = 0; N < v.length; N += 1)
        v[N].d();
      a[41](null);
    }
  };
}
function qf(a) {
  let r, n, o;
  return n = new Wg({
    props: {
      stageId: (
        /*stageId*/
        a[4]
      ),
      frame: (
        /*frame*/
        a[0]
      )
    }
  }), {
    c() {
      r = le("g"), zr(n.$$.fragment), m(r, "class", "viewer-stage svelte-5zdrfu");
    },
    m(c, f) {
      ie(c, r, f), wr(n, r, null), o = !0;
    },
    p(c, f) {
      const s = {};
      f[0] & /*stageId*/
      16 && (s.stageId = /*stageId*/
      c[4]), f[0] & /*frame*/
      1 && (s.frame = /*frame*/
      c[0]), n.$set(s);
    },
    i(c) {
      o || (Ee(n.$$.fragment, c), o = !0);
    },
    o(c) {
      Qe(n.$$.fragment, c), o = !1;
    },
    d(c) {
      c && re(r), dr(n);
    }
  };
}
function Qf(a) {
  let r, n, o, c, f, s, S;
  return {
    c() {
      r = le("g"), n = le("ellipse"), c = le("rect"), f = le("rect"), m(n, "cx", "0"), m(n, "cy", "-1.5"), m(n, "rx", "13"), m(n, "ry", "3.2"), m(n, "fill", o = /*rd*/
      a[75].innerColor), m(n, "opacity", "0.35"), m(c, "x", "-11"), m(c, "y", "-2.6"), m(c, "width", "22"), m(c, "height", "2.6"), m(c, "rx", "1.3"), m(c, "fill", "#ffffff"), m(c, "opacity", "0.9"), m(f, "x", "-11"), m(f, "y", "-2.6"), m(f, "width", "22"), m(f, "height", "1"), m(f, "rx", "0.5"), m(f, "fill", s = /*rd*/
      a[75].innerColor), m(f, "opacity", "0.8"), m(r, "transform", S = `translate(${/*rd*/
      a[75].playerState.xPosition} ${/*rd*/
      a[75].playerState.yPosition})`);
    },
    m(w, g) {
      ie(w, r, g), Z(r, n), Z(r, c), Z(r, f);
    },
    p(w, g) {
      g[0] & /*renderDatas*/
      8 && o !== (o = /*rd*/
      w[75].innerColor) && m(n, "fill", o), g[0] & /*renderDatas*/
      8 && s !== (s = /*rd*/
      w[75].innerColor) && m(f, "fill", s), g[0] & /*renderDatas*/
      8 && S !== (S = `translate(${/*rd*/
      w[75].playerState.xPosition} ${/*rd*/
      w[75].playerState.yPosition})`) && m(r, "transform", S);
    },
    d(w) {
      w && re(r);
    }
  };
}
function Xf(a) {
  let r, n;
  return r = new pl({ props: { art: (
    /*rd*/
    a[75].effect
  ) } }), {
    c() {
      zr(r.$$.fragment);
    },
    m(o, c) {
      wr(r, o, c), n = !0;
    },
    p(o, c) {
      const f = {};
      c[0] & /*renderDatas*/
      8 && (f.art = /*rd*/
      o[75].effect), r.$set(f);
    },
    i(o) {
      n || (Ee(r.$$.fragment, o), n = !0);
    },
    o(o) {
      Qe(r.$$.fragment, o), n = !1;
    },
    d(o) {
      dr(r, o);
    }
  };
}
function o5(a) {
  let r, n, o, c, f, s;
  return {
    c() {
      r = le("path"), m(r, "opacity", n = /*rd*/
      a[75].key >= Ur ? 0.7 : 1), m(r, "transform", o = /*rd*/
      a[75].transforms.join(" ")), m(r, "d", c = /*rd*/
      a[75].path), m(r, "fill", f = /*rd*/
      a[75].innerColor), m(r, "stroke", s = /*rd*/
      a[75].outerColor), m(r, "stroke-width", "2"), m(r, "class", "svelte-5zdrfu"), xr(
        r,
        "char-invuln",
        /*rd*/
        a[75].invulnerable
      );
    },
    m(S, w) {
      ie(S, r, w);
    },
    p(S, w) {
      w[0] & /*renderDatas*/
      8 && n !== (n = /*rd*/
      S[75].key >= Ur ? 0.7 : 1) && m(r, "opacity", n), w[0] & /*renderDatas*/
      8 && o !== (o = /*rd*/
      S[75].transforms.join(" ")) && m(r, "transform", o), w[0] & /*renderDatas*/
      8 && c !== (c = /*rd*/
      S[75].path) && m(r, "d", c), w[0] & /*renderDatas*/
      8 && f !== (f = /*rd*/
      S[75].innerColor) && m(r, "fill", f), w[0] & /*renderDatas*/
      8 && s !== (s = /*rd*/
      S[75].outerColor) && m(r, "stroke", s), w[0] & /*renderDatas*/
      8 && xr(
        r,
        "char-invuln",
        /*rd*/
        S[75].invulnerable
      );
    },
    d(S) {
      S && re(r);
    }
  };
}
function l5(a) {
  let r, n, o, c, f, s, S, w, g;
  return {
    c() {
      r = le("g"), n = le("g"), o = le("path"), m(o, "transform", c = /*rd*/
      a[75].transforms.join(" ")), m(o, "d", f = /*rd*/
      a[75].path), m(o, "fill", s = /*rd*/
      a[75].innerColor), m(o, "stroke", S = /*rd*/
      a[75].outerColor), m(o, "stroke-width", "2"), m(n, "class", "star-spin svelte-5zdrfu"), m(n, "style", w = `transform: rotate(${/*rd*/
      a[75].starSpin ?? 0}deg)`), m(r, "transform", g = /*rd*/
      a[75].starPlace);
    },
    m(L, A) {
      ie(L, r, A), Z(r, n), Z(n, o);
    },
    p(L, A) {
      A[0] & /*renderDatas*/
      8 && c !== (c = /*rd*/
      L[75].transforms.join(" ")) && m(o, "transform", c), A[0] & /*renderDatas*/
      8 && f !== (f = /*rd*/
      L[75].path) && m(o, "d", f), A[0] & /*renderDatas*/
      8 && s !== (s = /*rd*/
      L[75].innerColor) && m(o, "fill", s), A[0] & /*renderDatas*/
      8 && S !== (S = /*rd*/
      L[75].outerColor) && m(o, "stroke", S), A[0] & /*renderDatas*/
      8 && w !== (w = `transform: rotate(${/*rd*/
      L[75].starSpin ?? 0}deg)`) && m(n, "style", w), A[0] & /*renderDatas*/
      8 && g !== (g = /*rd*/
      L[75].starPlace) && m(r, "transform", g);
    },
    d(L) {
      L && re(r);
    }
  };
}
function $f(a) {
  let r, n, o, c, f;
  return {
    c() {
      r = le("circle"), m(r, "cx", n = /*rd*/
      a[75].shield.cx), m(r, "cy", o = /*rd*/
      a[75].shield.cy), m(r, "r", c = /*rd*/
      a[75].shield.r), m(r, "fill", f = /*rd*/
      a[75].shield.color), m(r, "opacity", "0.6");
    },
    m(s, S) {
      ie(s, r, S);
    },
    p(s, S) {
      S[0] & /*renderDatas*/
      8 && n !== (n = /*rd*/
      s[75].shield.cx) && m(r, "cx", n), S[0] & /*renderDatas*/
      8 && o !== (o = /*rd*/
      s[75].shield.cy) && m(r, "cy", o), S[0] & /*renderDatas*/
      8 && c !== (c = /*rd*/
      s[75].shield.r) && m(r, "r", c), S[0] & /*renderDatas*/
      8 && f !== (f = /*rd*/
      s[75].shield.color) && m(r, "fill", f);
    },
    d(s) {
      s && re(r);
    }
  };
}
function Vf(a) {
  let r, n;
  return r = new pl({ props: { art: (
    /*rd*/
    a[75].effect
  ) } }), {
    c() {
      zr(r.$$.fragment);
    },
    m(o, c) {
      wr(r, o, c), n = !0;
    },
    p(o, c) {
      const f = {};
      c[0] & /*renderDatas*/
      8 && (f.art = /*rd*/
      o[75].effect), r.$set(f);
    },
    i(o) {
      n || (Ee(r.$$.fragment, o), n = !0);
    },
    o(o) {
      Qe(r.$$.fragment, o), n = !1;
    },
    d(o) {
      dr(r, o);
    }
  };
}
function jf(a, r) {
  var H;
  let n, o, c, f, s, S, w, g = (
    /*rd*/
    (r[75].playerState.actionStateId === 12 || /*rd*/
    r[75].playerState.actionStateId === 13) && Qf(r)
  ), L = (
    /*rd*/
    ((H = r[75].effect) == null ? void 0 : H.behind) && Xf(r)
  );
  function A(M, X) {
    if (
      /*rd*/
      M[75].path && /*rd*/
      M[75].starPlace
    )
      return l5;
    if (
      /*rd*/
      M[75].path
    )
      return o5;
  }
  let y = A(r), k = y && y(r), v = (
    /*rd*/
    r[75].shield && $f(r)
  ), C = (
    /*rd*/
    r[75].effect && !/*rd*/
    r[75].effect.behind && Vf(r)
  );
  return {
    key: a,
    first: null,
    c() {
      n = tt(), g && g.c(), o = tt(), L && L.c(), c = tt(), k && k.c(), f = tt(), v && v.c(), s = tt(), C && C.c(), S = tt(), this.first = n;
    },
    m(M, X) {
      ie(M, n, X), g && g.m(M, X), ie(M, o, X), L && L.m(M, X), ie(M, c, X), k && k.m(M, X), ie(M, f, X), v && v.m(M, X), ie(M, s, X), C && C.m(M, X), ie(M, S, X), w = !0;
    },
    p(M, X) {
      var V;
      r = M, /*rd*/
      r[75].playerState.actionStateId === 12 || /*rd*/
      r[75].playerState.actionStateId === 13 ? g ? g.p(r, X) : (g = Qf(r), g.c(), g.m(o.parentNode, o)) : g && (g.d(1), g = null), /*rd*/
      (V = r[75].effect) != null && V.behind ? L ? (L.p(r, X), X[0] & /*renderDatas*/
      8 && Ee(L, 1)) : (L = Xf(r), L.c(), Ee(L, 1), L.m(c.parentNode, c)) : L && ($a(), Qe(L, 1, 1, () => {
        L = null;
      }), Va()), y === (y = A(r)) && k ? k.p(r, X) : (k && k.d(1), k = y && y(r), k && (k.c(), k.m(f.parentNode, f))), /*rd*/
      r[75].shield ? v ? v.p(r, X) : (v = $f(r), v.c(), v.m(s.parentNode, s)) : v && (v.d(1), v = null), /*rd*/
      r[75].effect && !/*rd*/
      r[75].effect.behind ? C ? (C.p(r, X), X[0] & /*renderDatas*/
      8 && Ee(C, 1)) : (C = Vf(r), C.c(), Ee(C, 1), C.m(S.parentNode, S)) : C && ($a(), Qe(C, 1, 1, () => {
        C = null;
      }), Va());
    },
    i(M) {
      w || (Ee(L), Ee(C), w = !0);
    },
    o(M) {
      Qe(L), Qe(C), w = !1;
    },
    d(M) {
      M && re(n), g && g.d(M), M && re(o), L && L.d(M), M && re(c), k && k.d(M), M && re(f), v && v.d(M), M && re(s), C && C.d(M), M && re(S);
    }
  };
}
function eh(a, r) {
  let n, o, c;
  return o = new pl({ props: { art: (
    /*art*/
    r[72]
  ) } }), {
    key: a,
    first: null,
    c() {
      n = tt(), zr(o.$$.fragment), this.first = n;
    },
    m(f, s) {
      ie(f, n, s), wr(o, f, s), c = !0;
    },
    p(f, s) {
      r = f;
      const S = {};
      s[0] & /*items*/
      256 && (S.art = /*art*/
      r[72]), o.$set(S);
    },
    i(f) {
      c || (Ee(o.$$.fragment, f), c = !0);
    },
    o(f) {
      Qe(o.$$.fragment, f), c = !1;
    },
    d(f) {
      f && re(n), dr(o, f);
    }
  };
}
function c5(a) {
  let r, n, o, c, f;
  return {
    c() {
      r = le("g"), n = le("circle"), o = le("path"), c = le("circle"), m(n, "r", "22"), m(n, "fill", "#fff7cc"), m(n, "opacity", "0.35"), m(o, "d", "M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z"), m(o, "fill", "#ffffff"), m(c, "r", "4"), m(c, "fill", f = /*e*/
      a[58].color), m(r, "class", "ko-star svelte-5zdrfu");
    },
    m(s, S) {
      ie(s, r, S), Z(r, n), Z(r, o), Z(r, c);
    },
    p(s, S) {
      S[0] & /*effects*/
      4 && f !== (f = /*e*/
      s[58].color) && m(c, "fill", f);
    },
    d(s) {
      s && re(r);
    }
  };
}
function u5(a) {
  let r, n, o, c, f, s = (
    /*BEAMS*/
    a[12]
  ), S = [];
  for (let L = 0; L < s.length; L += 1)
    S[L] = th(Yf(a, s, L));
  let w = (
    /*SPARKS*/
    a[13]
  ), g = [];
  for (let L = 0; L < w.length; L += 1)
    g[L] = ah(xf(a, w, L));
  return {
    c() {
      for (let L = 0; L < S.length; L += 1)
        S[L].c();
      r = le("g"), n = le("circle"), c = le("circle");
      for (let L = 0; L < g.length; L += 1)
        g[L].c();
      f = tt(), m(n, "r", "46"), m(n, "fill", o = /*e*/
      a[58].color), m(n, "opacity", "0.6"), m(c, "r", "26"), m(c, "fill", "#ffffff"), m(r, "class", "ko-flash svelte-5zdrfu");
    },
    m(L, A) {
      for (let y = 0; y < S.length; y += 1)
        S[y] && S[y].m(L, A);
      ie(L, r, A), Z(r, n), Z(r, c);
      for (let y = 0; y < g.length; y += 1)
        g[y] && g[y].m(L, A);
      ie(L, f, A);
    },
    p(L, A) {
      if (A[0] & /*BEAMS, effects*/
      4100) {
        s = /*BEAMS*/
        L[12];
        let y;
        for (y = 0; y < s.length; y += 1) {
          const k = Yf(L, s, y);
          S[y] ? S[y].p(k, A) : (S[y] = th(k), S[y].c(), S[y].m(r.parentNode, r));
        }
        for (; y < S.length; y += 1)
          S[y].d(1);
        S.length = s.length;
      }
      if (A[0] & /*effects*/
      4 && o !== (o = /*e*/
      L[58].color) && m(n, "fill", o), A[0] & /*SPARKS*/
      8192) {
        w = /*SPARKS*/
        L[13];
        let y;
        for (y = 0; y < w.length; y += 1) {
          const k = xf(L, w, y);
          g[y] ? g[y].p(k, A) : (g[y] = ah(k), g[y].c(), g[y].m(f.parentNode, f));
        }
        for (; y < g.length; y += 1)
          g[y].d(1);
        g.length = w.length;
      }
    },
    d(L) {
      dn(S, L), L && re(r), dn(g, L), L && re(f);
    }
  };
}
function th(a) {
  let r, n, o, c, f, s, S;
  return {
    c() {
      r = le("g"), n = le("g"), o = le("path"), f = le("path"), S = le("path"), m(o, "d", "M0 -74 Q-26 0 0 74 Q60 64 340 3 L340 -3 Q60 -64 0 -74 Z"), m(o, "fill", c = /*e*/
      a[58].color), m(o, "opacity", "0.55"), m(f, "d", "M0 -46 Q-16 0 0 46 Q50 38 310 2 L310 -2 Q50 -38 0 -46 Z"), m(f, "fill", s = /*e*/
      a[58].color), m(S, "d", "M0 -18 Q-7 0 0 18 Q40 14 270 1 L270 -1 Q40 -14 0 -18 Z"), m(S, "fill", "#ffffff"), m(S, "opacity", "0.95"), m(n, "class", "ko-beam svelte-5zdrfu"), m(r, "transform", `rotate(${/*tilt*/
      a[67]}) scale(${/*scale*/
      a[68]})`), m(
        r,
        "opacity",
        /*opacity*/
        a[69]
      );
    },
    m(w, g) {
      ie(w, r, g), Z(r, n), Z(n, o), Z(n, f), Z(n, S);
    },
    p(w, g) {
      g[0] & /*effects*/
      4 && c !== (c = /*e*/
      w[58].color) && m(o, "fill", c), g[0] & /*effects*/
      4 && s !== (s = /*e*/
      w[58].color) && m(f, "fill", s);
    },
    d(w) {
      w && re(r);
    }
  };
}
function ah(a) {
  let r, n;
  return {
    c() {
      r = le("g"), n = le("path"), m(n, "class", "ko-spark svelte-5zdrfu"), m(n, "style", `animation-delay: ${/*delay*/
      a[63]}ms`), m(n, "d", `M0 ${-/*r*/
      a[64] * 2} L${/*r*/
      a[64] * 0.5} ${-/*r*/
      a[64] * 0.5} L${/*r*/
      a[64] * 2} 0 L${/*r*/
      a[64] * 0.5} ${/*r*/
      a[64] * 0.5} L0 ${/*r*/
      a[64] * 2} L${-/*r*/
      a[64] * 0.5} ${/*r*/
      a[64] * 0.5} L${-/*r*/
      a[64] * 2} 0 L${-/*r*/
      a[64] * 0.5} ${-/*r*/
      a[64] * 0.5} Z`), m(n, "fill", "#ffffff"), m(r, "transform", `translate(${/*x*/
      a[61]} ${/*y*/
      a[62]})`);
    },
    m(o, c) {
      ie(o, r, c), Z(r, n);
    },
    p: it,
    d(o) {
      o && re(r);
    }
  };
}
function rh(a, r) {
  let n, o;
  function c(S, w) {
    return (
      /*e*/
      S[58].kind === "blast" ? u5 : c5
    );
  }
  let f = c(r), s = f(r);
  return {
    key: a,
    first: null,
    c() {
      n = le("g"), s.c(), m(n, "transform", o = `translate(${/*e*/
      r[58].x} ${/*e*/
      r[58].y}) rotate(${/*e*/
      r[58].angle}) scale(${/*e*/
      r[58].size})`), this.first = n;
    },
    m(S, w) {
      ie(S, n, w), s.m(n, null);
    },
    p(S, w) {
      r = S, f === (f = c(r)) && s ? s.p(r, w) : (s.d(1), s = f(r), s && (s.c(), s.m(n, null))), w[0] & /*effects*/
      4 && o !== (o = `translate(${/*e*/
      r[58].x} ${/*e*/
      r[58].y}) rotate(${/*e*/
      r[58].angle}) scale(${/*e*/
      r[58].size})`) && m(n, "transform", o);
    },
    d(S) {
      S && re(n), s.d();
    }
  };
}
function nh(a, r) {
  let n, o, c, f, s, S, w, g, L, A, y, k, v, C, H, M, X, V, Ae, O, $, j, Y, de, R, N, z, Ne, ze;
  return {
    key: a,
    first: null,
    c() {
      n = le("g"), o = le("clipPath"), c = le("circle"), g = le("circle"), k = le("g"), v = le("g"), C = le("path"), $ = le("circle"), N = le("g"), z = le("path"), m(c, "cx", f = /*g*/
      r[55].bx), m(c, "cy", s = /*g*/
      r[55].by), m(c, "r", S = /*g*/
      r[55].r), m(o, "id", w = `mag-${/*uid*/
      r[11]}-${/*g*/
      r[55].key}`), m(g, "cx", L = /*g*/
      r[55].bx), m(g, "cy", A = /*g*/
      r[55].by), m(g, "r", y = /*g*/
      r[55].r), m(g, "fill", "#0b1220"), m(g, "opacity", "0.55"), m(C, "transform", H = /*g*/
      r[55].rd.transforms.join(" ")), m(C, "d", M = /*g*/
      r[55].rd.path), m(C, "fill", X = /*g*/
      r[55].rd.innerColor), m(C, "stroke", V = /*g*/
      r[55].rd.outerColor), m(C, "stroke-width", "2"), m(v, "transform", Ae = `translate(${/*g*/
      r[55].bx} ${/*g*/
      r[55].by}) scale(${/*g*/
      r[55].m}) translate(${-/*g*/
      r[55].cx} ${-/*g*/
      r[55].cy})`), m(k, "clip-path", O = `url(#mag-${/*uid*/
      r[11]}-${/*g*/
      r[55].key})`), m($, "cx", j = /*g*/
      r[55].bx), m($, "cy", Y = /*g*/
      r[55].by), m($, "r", de = /*g*/
      r[55].r), m($, "fill", "none"), m($, "stroke", "#ffffff"), m($, "stroke-width", R = /*g*/
      r[55].r * 0.09), m(z, "d", Ne = `M${/*g*/
      r[55].r * 0.96} ${-/*g*/
      r[55].r * 0.28} L${/*g*/
      r[55].r * 1.32} 0 L${/*g*/
      r[55].r * 0.96} ${/*g*/
      r[55].r * 0.28} Z`), m(z, "fill", "#ffffff"), m(N, "transform", ze = `translate(${/*g*/
      r[55].bx} ${/*g*/
      r[55].by}) rotate(${/*g*/
      r[55].angle})`), m(n, "class", "magnifier"), this.first = n;
    },
    m(At, Te) {
      ie(At, n, Te), Z(n, o), Z(o, c), Z(n, g), Z(n, k), Z(k, v), Z(v, C), Z(n, $), Z(n, N), Z(N, z);
    },
    p(At, Te) {
      r = At, Te[0] & /*magnifiers*/
      128 && f !== (f = /*g*/
      r[55].bx) && m(c, "cx", f), Te[0] & /*magnifiers*/
      128 && s !== (s = /*g*/
      r[55].by) && m(c, "cy", s), Te[0] & /*magnifiers*/
      128 && S !== (S = /*g*/
      r[55].r) && m(c, "r", S), Te[0] & /*magnifiers*/
      128 && w !== (w = `mag-${/*uid*/
      r[11]}-${/*g*/
      r[55].key}`) && m(o, "id", w), Te[0] & /*magnifiers*/
      128 && L !== (L = /*g*/
      r[55].bx) && m(g, "cx", L), Te[0] & /*magnifiers*/
      128 && A !== (A = /*g*/
      r[55].by) && m(g, "cy", A), Te[0] & /*magnifiers*/
      128 && y !== (y = /*g*/
      r[55].r) && m(g, "r", y), Te[0] & /*magnifiers*/
      128 && H !== (H = /*g*/
      r[55].rd.transforms.join(" ")) && m(C, "transform", H), Te[0] & /*magnifiers*/
      128 && M !== (M = /*g*/
      r[55].rd.path) && m(C, "d", M), Te[0] & /*magnifiers*/
      128 && X !== (X = /*g*/
      r[55].rd.innerColor) && m(C, "fill", X), Te[0] & /*magnifiers*/
      128 && V !== (V = /*g*/
      r[55].rd.outerColor) && m(C, "stroke", V), Te[0] & /*magnifiers*/
      128 && Ae !== (Ae = `translate(${/*g*/
      r[55].bx} ${/*g*/
      r[55].by}) scale(${/*g*/
      r[55].m}) translate(${-/*g*/
      r[55].cx} ${-/*g*/
      r[55].cy})`) && m(v, "transform", Ae), Te[0] & /*magnifiers*/
      128 && O !== (O = `url(#mag-${/*uid*/
      r[11]}-${/*g*/
      r[55].key})`) && m(k, "clip-path", O), Te[0] & /*magnifiers*/
      128 && j !== (j = /*g*/
      r[55].bx) && m($, "cx", j), Te[0] & /*magnifiers*/
      128 && Y !== (Y = /*g*/
      r[55].by) && m($, "cy", Y), Te[0] & /*magnifiers*/
      128 && de !== (de = /*g*/
      r[55].r) && m($, "r", de), Te[0] & /*magnifiers*/
      128 && R !== (R = /*g*/
      r[55].r * 0.09) && m($, "stroke-width", R), Te[0] & /*magnifiers*/
      128 && Ne !== (Ne = `M${/*g*/
      r[55].r * 0.96} ${-/*g*/
      r[55].r * 0.28} L${/*g*/
      r[55].r * 1.32} 0 L${/*g*/
      r[55].r * 0.96} ${/*g*/
      r[55].r * 0.28} Z`) && m(z, "d", Ne), Te[0] & /*magnifiers*/
      128 && ze !== (ze = `translate(${/*g*/
      r[55].bx} ${/*g*/
      r[55].by}) rotate(${/*g*/
      r[55].angle})`) && m(N, "transform", ze);
    },
    d(At) {
      At && re(n);
    }
  };
}
function f5(a) {
  let r, n, o = (
    /*stageId*/
    a[4] != null && Jf(a)
  );
  return {
    c() {
      o && o.c(), r = tt();
    },
    m(c, f) {
      o && o.m(c, f), ie(c, r, f), n = !0;
    },
    p(c, f) {
      /*stageId*/
      c[4] != null ? o ? (o.p(c, f), f[0] & /*stageId*/
      16 && Ee(o, 1)) : (o = Jf(c), o.c(), Ee(o, 1), o.m(r.parentNode, r)) : o && ($a(), Qe(o, 1, 1, () => {
        o = null;
      }), Va());
    },
    i(c) {
      n || (Ee(o), n = !0);
    },
    o(c) {
      Qe(o), n = !1;
    },
    d(c) {
      o && o.d(c), c && re(r);
    }
  };
}
const ih = 0.025, oh = 0.82, h5 = 34;
function s5(a, r, n) {
  let o, c, f, s, S, w, g, L, A, y, k, v, { settings: C } = r, { frame: H } = r, { showStage: M = !0 } = r, { getStateOnFrame: X = void 0 } = r, { camera: V = "static" } = r, { zoom: Ae = 1 } = r, { fit: O = "contain" } = r, $, j = 0, Y = 0;
  Th(() => {
    const q = new ResizeObserver(() => (n(22, j = ($ == null ? void 0 : $.clientWidth) ?? 0), n(23, Y = ($ == null ? void 0 : $.clientHeight) ?? 0))), J = () => ($ == null ? void 0 : $.parentElement) && q.observe($.parentElement);
    J();
    const ue = setInterval(() => $ && (J(), clearInterval(ue)), 200);
    return () => (q.disconnect(), clearInterval(ue));
  });
  const de = (q, J, ue) => q + (J - q) * ue, R = (q) => q != null && q >= 0 && q <= 10, N = Math.ceil(Pf.star / 1e3 * 60);
  let z = null, Ne = null, ze = [0, 0], At = null, Te = 0, at = {}, ht = {};
  function Ut(q) {
    const J = gr[q], ue = wl.indexOf(J);
    return ue >= 0 ? ue : 0;
  }
  function Ka(q, J, ue) {
    const ke = ue ?? Ut(J), U = ul(J, ke);
    ht[q] !== U && (ht = {
      ...ht,
      [q]: U
    }, Eh(U).then((he) => {
      n(29, at = {
        ...at,
        [q]: he
      });
    }).catch(() => {
    }));
  }
  function mt(q) {
    var ue;
    const J = (ue = C == null ? void 0 : C.players) == null ? void 0 : ue.find((ke) => (ke == null ? void 0 : ke.playerIndex) === q);
    return (J == null ? void 0 : J.characterId) ?? void 0;
  }
  const pa = {};
  let { koEffects: xt = !0 } = r, { lastFrame: Ta = null } = r, { twinkling: ot = !1 } = r, st = [], Na = 0, Yt = {};
  const Wt = {};
  let Ar = {};
  const ya = (q) => {
    const J = Ar[q.playerIndex];
    return J != null && q.stocks != null && q.stocks < J;
  }, Lt = {}, Oa = (q) => Lt[q];
  let lt = {};
  const Da = /* @__PURE__ */ new Set();
  yh(() => Da.forEach(clearTimeout));
  const bi = ["#b91c1c", "#1d4ed8", "#eab308", "#15803d"], pt = { halfWidth: 10, height: 22 }, Tn = Math.random().toString(36).slice(2, 8), Hi = [[-17, 0.6, 0.6], [17, 0.6, 0.6], [0, 1, 1]], tr = [
    [50, -44, 60, 7],
    [100, 30, 120, 6],
    [150, -18, 180, 8],
    [200, 12, 240, 5],
    [250, -6, 300, 6],
    [80, -58, 90, 5]
  ];
  function bt(q) {
    Vo[q ? "unshift" : "push"](() => {
      $ = q, n(6, $);
    });
  }
  return a.$$set = (q) => {
    "settings" in q && n(15, C = q.settings), "frame" in q && n(0, H = q.frame), "showStage" in q && n(1, M = q.showStage), "getStateOnFrame" in q && n(16, X = q.getStateOnFrame), "camera" in q && n(17, V = q.camera), "zoom" in q && n(18, Ae = q.zoom), "fit" in q && n(19, O = q.fit), "koEffects" in q && n(20, xt = q.koEffects), "lastFrame" in q && n(21, Ta = q.lastFrame), "twinkling" in q && n(14, ot = q.twinkling);
  }, a.$$.update = () => {
    var q;
    if (a.$$.dirty[0] & /*camera, fit*/
    655360 && n(10, o = V === "live" || O === "contain" ? "xMidYMid meet" : "xMidYMid slice"), a.$$.dirty[0] & /*settings*/
    32768 && n(4, c = (C == null ? void 0 : C.stageId) ?? null), a.$$.dirty[0] & /*stageId*/
    16 && n(39, f = c != null ? sl[c] : void 0), a.$$.dirty[0] & /*camera*/
    131072 | a.$$.dirty[1] & /*stageData*/
    256 && n(5, s = V === "live" ? "-365 -300 730 600" : (f == null ? void 0 : f.viewbox) ?? "-365 -300 730 600"), a.$$.dirty[0] & /*camera, frame, camStageId, stageId, camFrame, zoom, camScale, camCenter, camVelocity*/
    520486929 && V === "live" && H) {
      At !== (c ?? null) && (n(27, At = c ?? null), n(24, z = null), n(25, Ne = null), n(26, ze = [0, 0]));
      const J = 0.04, ue = 25, ke = 100, U = [], he = [];
      for (const [ye, We] of Object.entries(H.players ?? {})) {
        if (!(We != null && We.post))
          continue;
        const je = We.post.actionStateId;
        let Ue = We.post.positionX ?? 0, Re = We.post.positionY ?? 0;
        if (wn(je) === "star") {
          const Xe = Oa(Number(ye)), ct = (H.frame ?? 0) - ((Xe == null ? void 0 : Xe.frame) ?? 0);
          if (!Xe || ct > _i + N)
            continue;
          const Ht = Of(Xe, Xe.end, ct);
          Ue = Ht.x, Re = Ht.y;
        } else if (R(je))
          continue;
        U.push(Ue), he.push(Re);
      }
      if (U.length) {
        const ye = Math.min(...U) - ue, We = Math.max(...U) + ue, je = Math.min(...he) - ue, Ue = Math.max(...he) + ue, Re = (ye + We) / 2, Xe = (je + Ue) / 2, ct = Math.max(We - ye, ke), Ht = Math.max(Ue - je, ke), ra = Math.min(640 / ct, 480 / Ht), St = H.frame ?? 0, _a = Math.min(4, Math.max(1, St - Te));
        n(28, Te = St);
        for (let mr = 0; mr < _a; mr++) {
          n(25, Ne = Ae * de(Ne ?? 5, ra, J));
          let Tt = null;
          const Jr = c != null ? al(c) : void 0;
          if (Jr) {
            const [[ka, Fa], [rr, yn]] = Jr;
            n(25, Ne = Math.max(Ne, 730 / (rr - ka), 600 / (yn - Fa)));
            const Dn = 365 / Ne, _n = 300 / Ne;
            Tt = {
              x: [ka + Dn, rr - Dn],
              y: [Fa + _n, yn - _n]
            };
          }
          const ar = (ka, [Fa, rr]) => Math.min(rr, Math.max(Fa, ka)), qr = Tt ? [ar(Re, Tt.x), ar(Xe, Tt.y)] : [Re, Xe], Lr = z ?? qr;
          if (n(26, ze = [
            ze[0] * oh + (qr[0] - Lr[0]) * ih,
            ze[1] * oh + (qr[1] - Lr[1]) * ih
          ]), n(24, z = [Lr[0] + ze[0], Lr[1] + ze[1]]), Tt) {
            const [ka, Fa] = z;
            n(24, z = [ar(ka, Tt.x), ar(Fa, Tt.y)]), z[0] !== ka && n(26, ze[0] = 0, ze), z[1] !== Fa && n(26, ze[1] = 0, ze);
          }
        }
      }
    }
    if (a.$$.dirty[0] & /*camera, camCenter, camScale*/
    50462720 && n(9, S = V === "live" && z && Ne != null ? `scale(${Ne}) translate(${-z[0]} ${-z[1]})` : ""), a.$$.dirty[0] & /*settings*/
    32768 && C != null && C.players && Hh(C.players.filter(Boolean).map((J) => ul(J.characterId ?? 0, J.characterId ?? 0))), a.$$.dirty[0] & /*frame*/
    1 && H)
      for (const [J, ue] of Object.entries(H.players ?? {}))
        ue != null && ue.post && Ka(Number(J), ue.post.internalCharacterId ?? 0, mt(Number(J)));
    if (a.$$.dirty[0] & /*settings, getStateOnFrame*/
    98304 && n(40, w = {
      isTeams: (C == null ? void 0 : C.isTeams) ?? !1,
      getStateOnFrame: X
    }), a.$$.dirty[0] & /*frame, animationsByPlayer, settings, getStateOnFrame, seen*/
    1610711041 | a.$$.dirty[1] & /*renderOptions*/
    512 && n(3, g = (() => {
      var ue, ke;
      if (!H)
        return [];
      const J = [];
      for (const U of cl(H)) {
        const { key: he, playerIndex: ye } = U, We = at[ye];
        if (!We)
          continue;
        const je = ((ke = (ue = C == null ? void 0 : C.players) == null ? void 0 : ue.find((_a) => (_a == null ? void 0 : _a.playerIndex) === ye)) == null ? void 0 : ke.teamId) ?? void 0, Ue = wn(U.post.actionStateId) === "star", Re = Oa(he), Xe = (H.frame ?? 0) - ((Re == null ? void 0 : Re.frame) ?? 0);
        if (Ue && (!Re || Xe >= _i))
          continue;
        const ct = Oh(U.post, U.pre, H.frame ?? 0), Ht = Ue ? {
          ...ct,
          actionStateId: 88,
          actionStateFrameCounter: 0
        } : ct, ra = I4(Ht, We, {
          ...w,
          teamId: je ?? void 0,
          thrownBy: G4(H, U.post),
          ...(he >= Ur || !X) && {
            getStateOnFrame: void 0,
            since: n(30, pa[he] = z4(pa[he], ct), pa)
          }
        }), St = ra && { ...ra, key: he };
        if (St && Ue && Re) {
          const _a = U.post.positionX ?? 0, mr = U.post.positionY ?? 0, Tt = Of(Re, Re.end, Xe, ct.facingDirection);
          St.starPlace = `translate(${Tt.x} ${Tt.y}) scale(${Tt.scale}) translate(${-_a} ${-mr})`, St.starSpin = Tt.angle;
        }
        St && J.push(St);
      }
      return J;
    })()), a.$$.dirty[0] & /*frame, renderDatas*/
    9 && n(8, L = ((H == null ? void 0 : H.items) ?? []).flatMap((J) => {
      var ke;
      const ue = (ke = g.find((U) => U.key === J.owner)) == null ? void 0 : ke.innerColor;
      return t4(J, {
        frame: (H == null ? void 0 : H.frame) ?? 0,
        owner: U4(J, H, ue)
      }) ?? [];
    })), a.$$.dirty[0] & /*viewBox*/
    32 && n(38, y = s.split(" ").map(Number)), a.$$.dirty[0] & /*camera, camCenter, camScale, boxW, boxH*/
    63045632 | a.$$.dirty[1] & /*viewNumbers*/
    128 && n(36, k = (() => {
      if (V === "live" && z && Ne) {
        const he = j && Y ? Math.min(j / 730, Y / 600) : 1, ye = (j && Y ? j / he / 2 : 365) / Ne, We = (j && Y ? Y / he / 2 : 300) / Ne;
        return {
          xMin: z[0] - ye,
          xMax: z[0] + ye,
          yMin: z[1] - We,
          yMax: z[1] + We
        };
      }
      const [J, ue, ke, U] = y;
      return {
        xMin: J,
        xMax: J + ke,
        yMin: -(ue + U),
        yMax: -ue
      };
    })()), a.$$.dirty[1] & /*stageData*/
    256 && n(37, A = ((J) => J ? {
      xMin: J[0][0],
      yMin: J[0][1],
      xMax: J[1][0],
      yMax: J[1][1]
    } : null)(f == null ? void 0 : f.blastZones)), a.$$.dirty[0] & /*frame, koEffects, stageId, lastFrame, renderDatas, effects*/
    3145757 | a.$$.dirty[1] & /*prevActions, prevPositions, visible, starStarts, blastZone, lastColors, effectId*/
    127 && H && xt) {
      const J = cl(H).map(({ key: U, post: he }) => ({
        playerIndex: U,
        actionStateId: he.actionStateId ?? -1,
        x: he.positionX ?? 0,
        y: he.positionY ?? 0,
        stocks: he.stocksRemaining ?? null
      })), ue = H.frame ?? 0, ke = [];
      for (const U of r5(Yt, J))
        if (U.kind === "star") {
          const he = lt[U.playerIndex] ?? { x: U.x, y: U.y }, ye = c != null ? al(c) : void 0, We = ye ? {
            xMin: ye[0][0],
            yMin: ye[0][1],
            xMax: ye[1][0],
            yMax: ye[1][1]
          } : k;
          n(
            34,
            Lt[U.playerIndex] = {
              frame: ue,
              ...he,
              end: a5(he, We)
            },
            Lt
          );
        } else
          ke.push({
            ...U,
            ...lt[U.playerIndex] ?? {}
          });
      for (const [U, he] of Object.entries(Lt)) {
        const ye = J.find((Ue) => Ue.playerIndex === Number(U)), We = !!ye && wn(ye.actionStateId) === "star", je = () => {
          he.twinkled = !0, ke.push({
            playerIndex: Number(U),
            actionStateId: 4,
            ...he.end,
            kind: "star"
          });
        };
        ue < he.frame || !We ? (ue >= he.frame && !he.twinkled && je(), delete Lt[Number(U)]) : !he.twinkled && (ya(ye) || ue - he.frame >= _i || Ta != null && ue >= Ta) && je();
      }
      for (const U of ke) {
        const he = n5(U, k, A), ye = ((q = g.find((Re) => Re.key === U.playerIndex)) == null ? void 0 : q.innerColor) ?? Wt[U.playerIndex] ?? bi[U.playerIndex % Ur] ?? "#ffffff", We = U.kind === "blast" ? 0.65 : (k.xMax - k.xMin) / 700 * 0.64, je = {
          id: n(31, ++Na),
          kind: U.kind,
          ...he,
          color: ye,
          size: We
        };
        n(2, st = [...st, je]);
        const Ue = setTimeout(
          () => {
            Da.delete(Ue), n(2, st = st.filter((Re) => Re.id !== je.id));
          },
          Pf[U.kind]
        );
        Da.add(Ue);
      }
      for (const U of g)
        U.innerColor && !U.starPlace && n(33, Wt[U.key] = U.innerColor, Wt);
      n(32, Yt = Object.fromEntries(J.map((U) => [U.playerIndex, U.actionStateId]))), Ar = Object.fromEntries(J.map((U) => [U.playerIndex, U.stocks])), n(35, lt = Object.fromEntries(J.map((U) => [U.playerIndex, { x: U.x, y: U.y }])));
    }
    a.$$.dirty[0] & /*effects*/
    4 && n(14, ot = st.some((J) => J.kind === "star")), a.$$.dirty[0] & /*camera, camScale, renderDatas, frame*/
    33685513 | a.$$.dirty[1] & /*visible*/
    32 && n(7, v = (() => {
      if (V !== "live" || !Ne)
        return [];
      const J = h5 / Ne, ue = J * 1.25;
      return g.flatMap((ke) => {
        var Ht, ra, St;
        const U = ke.playerState, he = (St = (ra = (Ht = H == null ? void 0 : H.players) == null ? void 0 : Ht[U.playerIndex]) == null ? void 0 : ra.post) == null ? void 0 : St.actionStateId;
        if (!ke.path || ke.key >= Ur || R(he) || he === 12 || he === 13)
          return [];
        const ye = U.xPosition, We = U.yPosition;
        if (!(ye + pt.halfWidth < k.xMin || ye - pt.halfWidth > k.xMax || We + pt.height < k.yMin || We > k.yMax))
          return [];
        const Ue = ye, Re = We + pt.height / 2, Xe = Math.min(k.xMax - ue, Math.max(k.xMin + ue, Ue)), ct = Math.min(k.yMax - ue, Math.max(k.yMin + ue, Re));
        return [
          {
            rd: ke,
            key: U.playerIndex,
            bx: Xe,
            by: ct,
            r: J,
            m: J * 1.3 / pt.height,
            cx: Ue,
            cy: Re,
            angle: Math.atan2(Re - ct, Ue - Xe) * 180 / Math.PI
          }
        ];
      });
    })());
  }, [
    H,
    M,
    st,
    g,
    c,
    s,
    $,
    v,
    L,
    S,
    o,
    Tn,
    Hi,
    tr,
    ot,
    C,
    X,
    V,
    Ae,
    O,
    xt,
    Ta,
    j,
    Y,
    z,
    Ne,
    ze,
    At,
    Te,
    at,
    pa,
    Na,
    Yt,
    Wt,
    Lt,
    lt,
    k,
    A,
    y,
    f,
    w,
    bt
  ];
}
class p5 extends mn {
  constructor(r) {
    super(), An(
      this,
      r,
      s5,
      f5,
      er,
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
      i5,
      [-1, -1, -1]
    );
  }
}
function S5(a) {
  hl(a, "svelte-1so1rgj", `.live-hud-container.svelte-1so1rgj{position:absolute;inset:0;container-type:size;pointer-events:none;-webkit-text-stroke:0;--edge:0.05em 0 #000, -0.05em 0 #000, 0 0.05em #000, 0 -0.05em #000, 0.035em 0.035em #000, -0.035em 0.035em #000,
			0.035em -0.035em #000, -0.035em -0.035em #000, 0.1em 0.09em #000;font-family:'Roboto Bold Italic', system-ui, sans-serif;font-weight:800;font-synthesis:none;color:#fff;line-height:1;text-shadow:var(--edge)}.hud-top.svelte-1so1rgj{position:absolute;top:2cqmin;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:0.8cqmin}.hud-bottom.svelte-1so1rgj{position:absolute;left:50%;transform:translateX(-50%);width:min(100cqw, calc(100cqh * 73 / 60));bottom:2.5cqmin;height:15cqmin}.hud-player.svelte-1so1rgj{position:absolute;bottom:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:0.4cqmin}.hud-name.svelte-1so1rgj{font-size:2.4cqmin;color:var(--c);padding:0.15em 0.2em;text-shadow:var(--edge);max-width:22cqmin;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hud-percent.svelte-1so1rgj{font-size:7cqmin;text-shadow:var(--edge);display:inline-block;transform-origin:center;animation:svelte-1so1rgj-pct-pop 0.32s ease-out}.hud-pct-sign.svelte-1so1rgj{font-size:0.55em;text-shadow:var(--edge)}.hud-stocks.svelte-1so1rgj{display:flex;gap:0.5cqmin}.stock-icon.svelte-1so1rgj{width:2.6cqmin;height:2.6cqmin;object-fit:contain}.stock-icon--lost.svelte-1so1rgj{opacity:0.2;filter:grayscale(1)}.stock-dot.svelte-1so1rgj{width:1.4cqmin;height:1.4cqmin;border-radius:50%;background:rgba(255,255,255,0.15)}.stock-dot--on.svelte-1so1rgj{background:var(--c);box-shadow:0 0 1.2cqmin var(--c)}.hud-timer.svelte-1so1rgj{font-size:5cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge)}.hud-score.svelte-1so1rgj{font-size:3cqmin;font-variant-numeric:tabular-nums;text-shadow:var(--edge)}.hud-countdown.svelte-1so1rgj{position:absolute;left:50%;top:42%;transform:translate(-50%, -50%);font-size:18cqmin;text-shadow:var(--edge);animation:svelte-1so1rgj-countdown-pop 1s ease-out forwards}@keyframes svelte-1so1rgj-countdown-pop{0%{transform:translate(-50%, -50%) scale(1.5);opacity:0}15%{transform:translate(-50%, -50%) scale(1);opacity:1}80%{opacity:1}100%{transform:translate(-50%, -50%) scale(0.9);opacity:0}}@keyframes svelte-1so1rgj-pct-pop{0%{transform:scale(1)}25%{transform:scale(1.28) translateX(-0.5cqmin)}50%{transform:scale(1.16) translateX(0.5cqmin)}75%{transform:scale(1.08) translateX(-0.3cqmin)}100%{transform:scale(1)}}`);
}
function lh(a, r, n) {
  const o = a.slice();
  return o[18] = r[n], o[20] = n, o;
}
function ch(a, r, n) {
  const o = a.slice();
  return o[21] = r[n], o[20] = n, o;
}
function uh(a) {
  var S, w;
  let r, n = (
    /*score*/
    (((S = a[0]) == null ? void 0 : S[0]) ?? 0) + ""
  ), o, c, f = (
    /*score*/
    (((w = a[0]) == null ? void 0 : w[1]) ?? 0) + ""
  ), s;
  return {
    c() {
      r = qe("div"), o = fa(n), c = fa(" – "), s = fa(f), m(r, "class", "hud-score svelte-1so1rgj");
    },
    m(g, L) {
      ie(g, r, L), Z(r, o), Z(r, c), Z(r, s);
    },
    p(g, L) {
      var A, y;
      L & /*score*/
      1 && n !== (n = /*score*/
      (((A = g[0]) == null ? void 0 : A[0]) ?? 0) + "") && ja(o, n), L & /*score*/
      1 && f !== (f = /*score*/
      (((y = g[0]) == null ? void 0 : y[1]) ?? 0) + "") && ja(s, f);
    },
    d(g) {
      g && re(r);
    }
  };
}
function fh(a) {
  let r = (
    /*countdown*/
    a[3]
  ), n, o = hh(a);
  return {
    c() {
      o.c(), n = tt();
    },
    m(c, f) {
      o.m(c, f), ie(c, n, f);
    },
    p(c, f) {
      f & /*countdown*/
      8 && er(r, r = /*countdown*/
      c[3]) ? (o.d(1), o = hh(c), o.c(), o.m(n.parentNode, n)) : o.p(c, f);
    },
    d(c) {
      c && re(n), o.d(c);
    }
  };
}
function hh(a) {
  let r, n;
  return {
    c() {
      r = qe("div"), n = fa(
        /*countdown*/
        a[3]
      ), m(r, "class", "hud-countdown svelte-1so1rgj");
    },
    m(o, c) {
      ie(o, r, c), Z(r, n);
    },
    p(o, c) {
      c & /*countdown*/
      8 && ja(
        n,
        /*countdown*/
        o[3]
      );
    },
    d(o) {
      o && re(r);
    }
  };
}
function w5(a) {
  let r;
  return {
    c() {
      r = qe("span"), m(r, "class", "stock-dot svelte-1so1rgj"), xr(
        r,
        "stock-dot--on",
        /*i*/
        a[20] < /*stocks*/
        a[7](
          /*p*/
          a[18].post
        )
      );
    },
    m(n, o) {
      ie(n, r, o);
    },
    p(n, o) {
      o & /*stocks, players*/
      160 && xr(
        r,
        "stock-dot--on",
        /*i*/
        n[20] < /*stocks*/
        n[7](
          /*p*/
          n[18].post
        )
      );
    },
    d(n) {
      n && re(r);
    }
  };
}
function d5(a) {
  let r, n;
  return {
    c() {
      r = qe("img"), m(r, "class", "stock-icon svelte-1so1rgj"), xu(r.src, n = ol(`/image/characters/${/*p*/
      a[18].characterId}/0/stock.png`)) || m(r, "src", n), m(r, "alt", ""), xr(
        r,
        "stock-icon--lost",
        /*i*/
        a[20] >= /*stocks*/
        a[7](
          /*p*/
          a[18].post
        )
      );
    },
    m(o, c) {
      ie(o, r, c);
    },
    p(o, c) {
      c & /*players*/
      32 && !xu(r.src, n = ol(`/image/characters/${/*p*/
      o[18].characterId}/0/stock.png`)) && m(r, "src", n), c & /*stocks, players*/
      160 && xr(
        r,
        "stock-icon--lost",
        /*i*/
        o[20] >= /*stocks*/
        o[7](
          /*p*/
          o[18].post
        )
      );
    },
    d(o) {
      o && re(r);
    }
  };
}
function sh(a) {
  let r;
  function n(f, s) {
    return (
      /*p*/
      f[18].characterId != null ? d5 : w5
    );
  }
  let o = n(a), c = o(a);
  return {
    c() {
      c.c(), r = tt();
    },
    m(f, s) {
      c.m(f, s), ie(f, r, s);
    },
    p(f, s) {
      o === (o = n(f)) && c ? c.p(f, s) : (c.d(1), c = o(f), c && (c.c(), c.m(r.parentNode, r)));
    },
    d(f) {
      c.d(f), f && re(r);
    }
  };
}
function ph(a) {
  let r, n = (
    /*pct*/
    a[6](
      /*p*/
      a[18].post
    ) + ""
  ), o, c;
  return {
    c() {
      r = qe("span"), o = fa(n), c = qe("span"), c.textContent = "%", m(c, "class", "hud-pct-sign svelte-1so1rgj"), m(r, "class", "hud-percent svelte-1so1rgj");
    },
    m(f, s) {
      ie(f, r, s), Z(r, o), Z(r, c);
    },
    p(f, s) {
      s & /*players*/
      32 && n !== (n = /*pct*/
      f[6](
        /*p*/
        f[18].post
      ) + "") && ja(o, n);
    },
    d(f) {
      f && re(r);
    }
  };
}
function Sh(a) {
  let r, n = (
    /*p*/
    a[18].name + ""
  ), o;
  return {
    c() {
      r = qe("span"), o = fa(n), m(r, "class", "hud-name svelte-1so1rgj");
    },
    m(c, f) {
      ie(c, r, f), Z(r, o);
    },
    p(c, f) {
      f & /*players*/
      32 && n !== (n = /*p*/
      c[18].name + "") && ja(o, n);
    },
    d(c) {
      c && re(r);
    }
  };
}
function wh(a, r) {
  let n, o, c, f = (
    /*pct*/
    r[6](
      /*p*/
      r[18].post
    )
  ), s, S, w = Array(4), g = [];
  for (let y = 0; y < w.length; y += 1)
    g[y] = sh(ch(r, w, y));
  let L = ph(r), A = (
    /*showNames*/
    r[2] && Sh(r)
  );
  return {
    key: a,
    first: null,
    c() {
      n = qe("div"), o = qe("span");
      for (let y = 0; y < g.length; y += 1)
        g[y].c();
      c = Ft(), L.c(), s = Ft(), A && A.c(), S = Ft(), m(o, "class", "hud-stocks svelte-1so1rgj"), m(n, "class", "hud-player svelte-1so1rgj"), wi(n, "left", 50 + /*i*/
      (r[20] - /*players*/
      (r[5].length - 1) / 2) * 22 + "%"), wi(
        n,
        "--c",
        /*p*/
        r[18].color
      ), this.first = n;
    },
    m(y, k) {
      ie(y, n, k), Z(n, o);
      for (let v = 0; v < g.length; v += 1)
        g[v] && g[v].m(o, null);
      Z(n, c), L.m(n, null), Z(n, s), A && A.m(n, null), Z(n, S);
    },
    p(y, k) {
      if (r = y, k & /*viewerAsset, players, stocks*/
      160) {
        w = Array(4);
        let v;
        for (v = 0; v < w.length; v += 1) {
          const C = ch(r, w, v);
          g[v] ? g[v].p(C, k) : (g[v] = sh(C), g[v].c(), g[v].m(o, null));
        }
        for (; v < g.length; v += 1)
          g[v].d(1);
        g.length = w.length;
      }
      k & /*players*/
      32 && er(f, f = /*pct*/
      r[6](
        /*p*/
        r[18].post
      )) ? (L.d(1), L = ph(r), L.c(), L.m(n, s)) : L.p(r, k), /*showNames*/
      r[2] ? A ? A.p(r, k) : (A = Sh(r), A.c(), A.m(n, S)) : A && (A.d(1), A = null), k & /*players*/
      32 && wi(n, "left", 50 + /*i*/
      (r[20] - /*players*/
      (r[5].length - 1) / 2) * 22 + "%"), k & /*players*/
      32 && wi(
        n,
        "--c",
        /*p*/
        r[18].color
      );
    },
    d(y) {
      y && re(n), dn(g, y), L.d(y), A && A.d();
    }
  };
}
function g5(a) {
  let r, n, o, c, f, s, S, w, g = [], L = /* @__PURE__ */ new Map(), A = (
    /*showScore*/
    a[1] && uh(a)
  ), y = (
    /*countdown*/
    a[3] && fh(a)
  ), k = (
    /*players*/
    a[5]
  );
  const v = (C) => (
    /*p*/
    C[18].playerIndex
  );
  for (let C = 0; C < k.length; C += 1) {
    let H = lh(a, k, C), M = v(H);
    L.set(M, g[C] = wh(M, H));
  }
  return {
    c() {
      r = qe("div"), n = qe("div"), o = qe("div"), c = fa(
        /*clockText*/
        a[4]
      ), f = Ft(), A && A.c(), s = Ft(), y && y.c(), S = Ft(), w = qe("div");
      for (let C = 0; C < g.length; C += 1)
        g[C].c();
      m(o, "class", "hud-timer svelte-1so1rgj"), m(n, "class", "hud-top svelte-1so1rgj"), m(w, "class", "hud-bottom svelte-1so1rgj"), m(r, "class", "live-hud-container svelte-1so1rgj");
    },
    m(C, H) {
      ie(C, r, H), Z(r, n), Z(n, o), Z(o, c), Z(n, f), A && A.m(n, null), Z(r, s), y && y.m(r, null), Z(r, S), Z(r, w);
      for (let M = 0; M < g.length; M += 1)
        g[M] && g[M].m(w, null);
    },
    p(C, [H]) {
      H & /*clockText*/
      16 && ja(
        c,
        /*clockText*/
        C[4]
      ), /*showScore*/
      C[1] ? A ? A.p(C, H) : (A = uh(C), A.c(), A.m(n, null)) : A && (A.d(1), A = null), /*countdown*/
      C[3] ? y ? y.p(C, H) : (y = fh(C), y.c(), y.m(r, S)) : y && (y.d(1), y = null), H & /*players, showNames, pct, Array, viewerAsset, stocks*/
      228 && (k = /*players*/
      C[5], g = sn(g, H, v, 1, C, k, L, w, tl, wh, null, lh));
    },
    i: it,
    o: it,
    d(C) {
      C && re(r), A && A.d(), y && y.d();
      for (let H = 0; H < g.length; H += 1)
        g[H].d();
    }
  };
}
function A5(a, r) {
  return a ? !r || r <= 0 ? a : Math.max(0, a - r / 60) : 480;
}
function m5(a, r, n) {
  let o, c, f, s, { settings: S } = r, { frame: w } = r, { p1Name: g = "Player 1" } = r, { p2Name: L = "Player 2" } = r, { p1Index: A = 0 } = r, { p2Index: y = 1 } = r, { names: k = {} } = r, { score: v = [0, 0] } = r, { showScore: C = !0 } = r, { showNames: H = !0 } = r;
  const M = ["#ef4444", "#3b82f6", "#facc15", "#22c55e"], X = ["#ef4444", "#3b82f6", "#22c55e"], V = (O) => (O == null ? void 0 : O.percent) != null ? Math.floor(O.percent) : 0, Ae = (O) => Math.max(0, (O == null ? void 0 : O.stocksRemaining) ?? 0);
  return a.$$set = (O) => {
    "settings" in O && n(8, S = O.settings), "frame" in O && n(9, w = O.frame), "p1Name" in O && n(10, g = O.p1Name), "p2Name" in O && n(11, L = O.p2Name), "p1Index" in O && n(12, A = O.p1Index), "p2Index" in O && n(13, y = O.p2Index), "names" in O && n(14, k = O.names), "score" in O && n(0, v = O.score), "showScore" in O && n(1, C = O.showScore), "showNames" in O && n(2, H = O.showNames);
  }, a.$$.update = () => {
    a.$$.dirty & /*settings, names, p1Index, p1Name, p2Index, p2Name, frame*/
    32512 && n(5, o = ((S == null ? void 0 : S.players) ?? []).filter((O) => (O == null ? void 0 : O.playerIndex) != null).map((O) => {
      var $, j;
      return {
        ...O,
        port: O.playerIndex + 1,
        name: k[O.playerIndex] || (O.playerIndex === A ? g : O.playerIndex === y ? L : `P${O.playerIndex + 1}`),
        color: S != null && S.isTeams && O.teamId != null ? X[O.teamId] ?? "#fff" : M[O.playerIndex] ?? "#fff",
        post: (j = ($ = w == null ? void 0 : w.players) == null ? void 0 : $[O.playerIndex]) == null ? void 0 : j.post
      };
    }).sort((O, $) => O.playerIndex - $.playerIndex)), a.$$.dirty & /*settings, frame*/
    768 && n(15, c = A5(S == null ? void 0 : S.startingTimerSeconds, w == null ? void 0 : w.frame)), a.$$.dirty & /*clock*/
    32768 && n(4, f = `${Math.floor(c / 60)}:${String(Math.floor(c % 60)).padStart(2, "0")}`), a.$$.dirty & /*settings, clock*/
    33024 && n(3, s = S != null && S.startingTimerSeconds && c > 0 && c <= 5 ? Math.ceil(c) : null);
  }, [
    v,
    C,
    H,
    s,
    f,
    o,
    V,
    Ae,
    S,
    w,
    g,
    L,
    A,
    y,
    k,
    c
  ];
}
class L5 extends mn {
  constructor(r) {
    super(), An(
      this,
      r,
      m5,
      g5,
      er,
      {
        settings: 8,
        frame: 9,
        p1Name: 10,
        p2Name: 11,
        p1Index: 12,
        p2Index: 13,
        names: 14,
        score: 0,
        showScore: 1,
        showNames: 2
      },
      S5
    );
  }
}
function T5(a) {
  hl(a, "svelte-nt3crq", ".replay-demo.svelte-nt3crq{display:flex;flex-direction:column;gap:0.6rem;width:100%;height:100%}.replay-stage.svelte-nt3crq{position:relative;flex:1;min-height:0}.replay-loading.svelte-nt3crq{display:flex;align-items:center;justify-content:center;width:100%;height:100%;opacity:0.5;font-size:0.85rem}.replay-controls.svelte-nt3crq{display:flex;align-items:center;gap:0.75rem}.replay-scrub.svelte-nt3crq{flex:1}.replay-frame.svelte-nt3crq{font-size:0.75rem;opacity:0.5;min-width:3rem;text-align:right}");
}
function y5(a) {
  let r;
  return {
    c() {
      r = qe("div"), r.textContent = "Loading demo…", m(r, "class", "replay-loading svelte-nt3crq");
    },
    m(n, o) {
      ie(n, r, o);
    },
    p: it,
    i: it,
    o: it,
    d(n) {
      n && re(r);
    }
  };
}
function D5(a) {
  let r, n, o, c;
  r = new p5({
    props: {
      settings: (
        /*data*/
        a[3].settings
      ),
      frame: (
        /*current*/
        a[6]
      ),
      getStateOnFrame: (
        /*getStateOnFrame*/
        a[7]
      ),
      camera: (
        /*camera*/
        a[1]
      )
    }
  });
  let f = (
    /*hud*/
    a[2] && dh(a)
  );
  return {
    c() {
      zr(r.$$.fragment), n = Ft(), f && f.c(), o = tt();
    },
    m(s, S) {
      wr(r, s, S), ie(s, n, S), f && f.m(s, S), ie(s, o, S), c = !0;
    },
    p(s, S) {
      const w = {};
      S & /*data*/
      8 && (w.settings = /*data*/
      s[3].settings), S & /*current*/
      64 && (w.frame = /*current*/
      s[6]), S & /*camera*/
      2 && (w.camera = /*camera*/
      s[1]), r.$set(w), /*hud*/
      s[2] ? f ? (f.p(s, S), S & /*hud*/
      4 && Ee(f, 1)) : (f = dh(s), f.c(), Ee(f, 1), f.m(o.parentNode, o)) : f && ($a(), Qe(f, 1, 1, () => {
        f = null;
      }), Va());
    },
    i(s) {
      c || (Ee(r.$$.fragment, s), Ee(f), c = !0);
    },
    o(s) {
      Qe(r.$$.fragment, s), Qe(f), c = !1;
    },
    d(s) {
      dr(r, s), s && re(n), f && f.d(s), s && re(o);
    }
  };
}
function dh(a) {
  var o, c, f, s;
  let r, n;
  return r = new L5({
    props: {
      settings: (
        /*data*/
        a[3].settings
      ),
      frame: (
        /*current*/
        a[6]
      ),
      p1Index: (
        /*data*/
        ((c = (o = a[3].settings.players) == null ? void 0 : o[0]) == null ? void 0 : c.playerIndex) ?? 0
      ),
      p2Index: (
        /*data*/
        ((s = (f = a[3].settings.players) == null ? void 0 : f[1]) == null ? void 0 : s.playerIndex) ?? 1
      )
    }
  }), {
    c() {
      zr(r.$$.fragment);
    },
    m(S, w) {
      wr(r, S, w), n = !0;
    },
    p(S, w) {
      var L, A, y, k;
      const g = {};
      w & /*data*/
      8 && (g.settings = /*data*/
      S[3].settings), w & /*current*/
      64 && (g.frame = /*current*/
      S[6]), w & /*data*/
      8 && (g.p1Index = /*data*/
      ((A = (L = S[3].settings.players) == null ? void 0 : L[0]) == null ? void 0 : A.playerIndex) ?? 0), w & /*data*/
      8 && (g.p2Index = /*data*/
      ((k = (y = S[3].settings.players) == null ? void 0 : y[1]) == null ? void 0 : k.playerIndex) ?? 1), r.$set(g);
    },
    i(S) {
      n || (Ee(r.$$.fragment, S), n = !0);
    },
    o(S) {
      Qe(r.$$.fragment, S), n = !1;
    },
    d(S) {
      dr(r, S);
    }
  };
}
function gh(a) {
  var v;
  let r, n, o = (
    /*playing*/
    a[5] ? "Pause" : "Play"
  ), c, f, s, S, w, g, L = (
    /*current*/
    (((v = a[6]) == null ? void 0 : v.frame) ?? 0) + ""
  ), A, y, k;
  return {
    c() {
      r = qe("div"), n = qe("button"), c = fa(o), f = Ft(), s = qe("input"), w = Ft(), g = qe("span"), A = fa(L), m(n, "class", "btn text-sm h-8 px-4 border-secondary rounded"), m(s, "type", "range"), m(s, "min", "0"), m(s, "max", S = /*data*/
      a[3].frames.length - 1), m(s, "class", "replay-scrub svelte-nt3crq"), m(g, "class", "replay-frame svelte-nt3crq"), m(r, "class", "replay-controls svelte-nt3crq");
    },
    m(C, H) {
      ie(C, r, H), Z(r, n), Z(n, c), Z(r, f), Z(r, s), Yu(
        s,
        /*index*/
        a[4]
      ), Z(r, w), Z(r, g), Z(g, A), y || (k = [
        Si(
          n,
          "click",
          /*toggle*/
          a[9]
        ),
        Si(
          s,
          "change",
          /*input_change_input_handler*/
          a[13]
        ),
        Si(
          s,
          "input",
          /*input_change_input_handler*/
          a[13]
        ),
        Si(
          s,
          "input",
          /*stop*/
          a[8]
        )
      ], y = !0);
    },
    p(C, H) {
      var M;
      H & /*playing*/
      32 && o !== (o = /*playing*/
      C[5] ? "Pause" : "Play") && ja(c, o), H & /*data*/
      8 && S !== (S = /*data*/
      C[3].frames.length - 1) && m(s, "max", S), H & /*index*/
      16 && Yu(
        s,
        /*index*/
        C[4]
      ), H & /*current*/
      64 && L !== (L = /*current*/
      (((M = C[6]) == null ? void 0 : M.frame) ?? 0) + "") && ja(A, L);
    },
    d(C) {
      C && re(r), y = !1, Sr(k);
    }
  };
}
function _5(a) {
  let r, n, o, c, f, s;
  const S = [D5, y5], w = [];
  function g(A, y) {
    return (
      /*data*/
      A[3] && /*current*/
      A[6] ? 0 : 1
    );
  }
  o = g(a), c = w[o] = S[o](a);
  let L = (
    /*controls*/
    a[0] && /*data*/
    a[3] && gh(a)
  );
  return {
    c() {
      r = qe("div"), n = qe("div"), c.c(), f = Ft(), L && L.c(), m(n, "class", "replay-stage svelte-nt3crq"), m(r, "class", "replay-demo svelte-nt3crq");
    },
    m(A, y) {
      ie(A, r, y), Z(r, n), w[o].m(n, null), Z(r, f), L && L.m(r, null), s = !0;
    },
    p(A, [y]) {
      let k = o;
      o = g(A), o === k ? w[o].p(A, y) : ($a(), Qe(w[k], 1, 1, () => {
        w[k] = null;
      }), Va(), c = w[o], c ? c.p(A, y) : (c = w[o] = S[o](A), c.c()), Ee(c, 1), c.m(n, null)), /*controls*/
      A[0] && /*data*/
      A[3] ? L ? L.p(A, y) : (L = gh(A), L.c(), L.m(r, null)) : L && (L.d(1), L = null);
    },
    i(A) {
      s || (Ee(c), s = !0);
    },
    o(A) {
      Qe(c), s = !1;
    },
    d(A) {
      A && re(r), w[o].d(), L && L.d();
    }
  };
}
function k5(a, r, n) {
  let o, { src: c = "/demo/sample-game.json" } = r, { autoplay: f = !0 } = r, { loop: s = !0 } = r, { controls: S = !1 } = r, { camera: w = "static" } = r, { hud: g = !1 } = r, L = null, A = 0, y = !1, k = /* @__PURE__ */ new Map(), v = null, C = 0, H = 0;
  const M = 1e3 / 60, X = (Y, de) => {
    const R = k.get(de), N = R == null ? void 0 : R.players[Y];
    return N != null && N.post ? Oh(N.post, N.pre ?? void 0, de) : void 0;
  };
  function V(Y) {
    if (L) {
      for (C || (C = Y), H += Y - C, C = Y; H >= M; )
        if (H -= M, n(4, A++, A), A >= L.frames.length)
          if (s)
            n(4, A = 0);
          else {
            n(4, A = L.frames.length - 1), O();
            return;
          }
      v = requestAnimationFrame(V);
    }
  }
  function Ae() {
    y || !L || (n(5, y = !0), C = 0, H = 0, v = requestAnimationFrame(V));
  }
  function O() {
    n(5, y = !1), v != null && cancelAnimationFrame(v), v = null;
  }
  function $() {
    y ? O() : Ae();
  }
  Th(async () => {
    try {
      const de = await (await fetch(c)).json();
      k = new Map(de.frames.map((R) => [R.frame ?? 0, R])), n(3, L = de), Hh(de.settings.players.filter(Boolean).map((R) => ul(R.characterId ?? 0, R.characterId ?? 0))), f && Ae();
    } catch (Y) {
      console.warn("[ReplayDemo] failed to load", c, Y);
    }
  }), yh(O);
  function j() {
    A = gg(this.value), n(4, A);
  }
  return a.$$set = (Y) => {
    "src" in Y && n(10, c = Y.src), "autoplay" in Y && n(11, f = Y.autoplay), "loop" in Y && n(12, s = Y.loop), "controls" in Y && n(0, S = Y.controls), "camera" in Y && n(1, w = Y.camera), "hud" in Y && n(2, g = Y.hud);
  }, a.$$.update = () => {
    a.$$.dirty & /*data, index*/
    24 && n(6, o = L == null ? void 0 : L.frames[A]);
  }, [
    S,
    w,
    g,
    L,
    A,
    y,
    o,
    X,
    O,
    $,
    c,
    f,
    s,
    j
  ];
}
class F5 extends mn {
  constructor(r) {
    super(), An(
      this,
      r,
      k5,
      _5,
      er,
      {
        src: 10,
        autoplay: 11,
        loop: 12,
        controls: 0,
        camera: 1,
        hud: 2
      },
      T5
    );
  }
}
const Uh = import.meta.url.replace(/[^/]*$/, "");
Vg(Uh);
document.querySelectorAll("[data-froggi-viewer]").forEach((a) => {
  new F5({ target: a, props: { src: `${Uh}sample-game.json`, hud: !0, camera: "live", controls: !1 } });
});
