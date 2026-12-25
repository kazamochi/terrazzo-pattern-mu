// terrazzo-pattern-mu: テラゾー柄（石の欠片が散った柄）背景素材の生成ロジック
// ブラウザとNodeの両方で使える。生成はすべて手元で完結する。
(function (root) {
  "use strict";

  var PALETTES = [
    { id: "shiro", name: "しろ", bg: "#f6f1e7", shards: ["#c96f4a", "#7a9b76", "#e0b458", "#4a5d6b", "#d9a7a0"] },
    { id: "sakura", name: "さくら", bg: "#fdf0f2", shards: ["#e88ca0", "#c95d7b", "#f2c6c2", "#8a9a7b", "#6b4a5d"] },
    { id: "umi", name: "うみ", bg: "#eef6f8", shards: ["#2e7d9b", "#57b8c4", "#f2c14e", "#1d4e5f", "#a8d8d0"] },
    { id: "mori", name: "もり", bg: "#f0f4e8", shards: ["#4a7c59", "#8a9a5b", "#c9a86a", "#2d4a35", "#d9c9a3"] },
    { id: "yoru", name: "よる", bg: "#232733", shards: ["#e0b458", "#7a8fb0", "#c96f4a", "#e8e4d8", "#5b7a8a"] },
    { id: "pop", name: "ぽっぷ", bg: "#fff8e6", shards: ["#ff6b6b", "#4ecdc4", "#ffd93d", "#6c5ce7", "#ff9f43"] }
  ];

  // 決定的な擬似乱数（同じ種なら同じ柄になる）
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  function clamp(n, lo, hi) {
    n = Number(n);
    if (!isFinite(n)) return lo;
    return Math.min(hi, Math.max(lo, n));
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // 欠片1つ分の多角形（中心 cx,cy、半径 r、角の数 4〜7、ゆがみ付き）
  function shardPoints(rand, cx, cy, r) {
    var n = 4 + Math.floor(rand() * 4); // 4〜7角
    var base = rand() * Math.PI * 2;
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = base + (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.7;
      var rr = r * (0.45 + rand() * 0.75);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return pts;
  }

  function fmt(n) { return Math.round(n * 10) / 10; }

  // opts: {seed, paletteId|bg+shards, count, size, width, height}
  function generate(opts) {
    opts = opts || {};
    var pal = null;
    for (var i = 0; i < PALETTES.length; i++) {
      if (PALETTES[i].id === opts.paletteId) pal = PALETTES[i];
    }
    if (!pal) pal = PALETTES[0];
    var bg = opts.bg || pal.bg;
    var colors = (opts.shards && opts.shards.length) ? opts.shards : pal.shards;
    var W = clamp(opts.width || 1200, 100, 4000);
    var H = clamp(opts.height || 630, 100, 4000);
    var count = Math.round(clamp(opts.count == null ? 90 : opts.count, 0, 600));
    var size = clamp(opts.size == null ? 26 : opts.size, 4, 120);
    var rand = rng(opts.seed == null ? 1 : opts.seed);

    var polys = [];
    for (var k = 0; k < count; k++) {
      // 大きめ・小さめを混ぜる（約2割は小さな粒）
      var r = (rand() < 0.2) ? size * (0.15 + rand() * 0.2)
                             : size * (0.5 + rand() * 0.9);
      var cx = rand() * W, cy = rand() * H;
      var color = colors[Math.floor(rand() * colors.length)];
      var pts = shardPoints(rand, cx, cy, r);
      var d = pts.map(function (p) { return fmt(p[0]) + "," + fmt(p[1]); }).join(" ");
      polys.push('<polygon points="' + d + '" fill="' + esc(color) + '"/>');
    }

    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + " " + H + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="' + esc(bg) + '"/>' +
      polys.join("") + "</svg>";
    return { svg: svg, count: count, width: W, height: H, bg: bg };
  }

  function cssDataUri(svg) {
    return 'background-image: url("data:image/svg+xml,' +
      encodeURIComponent(svg) + '");\nbackground-size: cover;';
  }

  var api = { PALETTES: PALETTES, generate: generate, cssDataUri: cssDataUri, rng: rng };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TerrazzoMu = api;
})(typeof window !== "undefined" ? window : globalThis);
