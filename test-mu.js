// node test-mu.js
const assert = require("assert");
const T = require("./terrazzo-pattern-mu.js");

// パレットが6種ある
assert.strictEqual(T.PALETTES.length, 6);
T.PALETTES.forEach(p => {
  assert.ok(p.bg.startsWith("#"), p.id + " bg");
  assert.strictEqual(p.shards.length, 5, p.id + " shards");
});

// 同じ種・同じ設定なら同じ柄（決定的）
const a = T.generate({ seed: 42, paletteId: "umi", count: 90, size: 26 });
const b = T.generate({ seed: 42, paletteId: "umi", count: 90, size: 26 });
assert.strictEqual(a.svg, b.svg, "deterministic");

// 種が違えば柄も違う
const c = T.generate({ seed: 43, paletteId: "umi", count: 90, size: 26 });
assert.notStrictEqual(a.svg, c.svg, "seed changes pattern");

// 欠片の数が指定どおり
assert.strictEqual((a.svg.match(/<polygon/g) || []).length, 90);
const zero = T.generate({ seed: 1, count: 0 });
assert.strictEqual((zero.svg.match(/<polygon/g) || []).length, 0);
assert.ok(zero.svg.includes("<rect"), "bg rect remains");

// 上限・下限で丸められる
assert.strictEqual(T.generate({ seed: 1, count: 99999 }).count, 600);
assert.strictEqual(T.generate({ seed: 1, count: -5 }).count, 0);

// サイズとviewBox
const s = T.generate({ seed: 7, width: 800, height: 800, count: 10 });
assert.ok(s.svg.includes('viewBox="0 0 800 800"'));
assert.ok(s.svg.startsWith("<svg") && s.svg.endsWith("</svg>"));

// 知らないパレットIDは先頭に落ちる（落ちない）
assert.ok(T.generate({ seed: 1, paletteId: "nope", count: 5 }).svg.includes(T.PALETTES[0].bg));

// 色に変な文字が入っても属性を壊さない
const evil = T.generate({ seed: 1, count: 3, bg: '"><script>', shards: ['red" onload="x'] });
assert.ok(!evil.svg.includes("<script>"), "escaped");
assert.ok(!evil.svg.includes('onload="x"'), "escaped attr");

// CSSデータURI
const css = T.cssDataUri(a.svg);
assert.ok(css.startsWith('background-image: url("data:image/svg+xml,'));
assert.ok(!css.includes("<svg"), "encoded");

console.log("all tests passed");
