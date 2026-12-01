/* 執行方式：node --test tests/ */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const DATA = require('../js/data.js');
const S = require('../js/scoring.js');

const scale = DATA.scale;

/* 依目標分數產生一組完整作答：正向題給 hi/lo，反向題相反，讓兩個向度分別得到指定的值 */
function answersFor(anxScore, avoScore) {
  const a = {};
  DATA.items.forEach((it) => {
    const target = it.dim === 'anx' ? anxScore : avoScore;
    a[it.id] = it.reverse ? S.reverseScore(target, scale) : target;
  });
  return a;
}

test('題庫結構：24 題，兩個向度各 12 題，各有 4 題反向，id 不重複', () => {
  assert.equal(DATA.items.length, 24);
  const ids = new Set(DATA.items.map((i) => i.id));
  assert.equal(ids.size, 24);
  ['anx', 'avo'].forEach((dim) => {
    const list = DATA.items.filter((i) => i.dim === dim);
    assert.equal(list.length, 12);
    assert.equal(list.filter((i) => i.reverse).length, 4);
  });
});

test('反向題：7 點量表用 8 減原分數', () => {
  assert.equal(S.reverseScore(1, scale), 7);
  assert.equal(S.reverseScore(7, scale), 1);
  assert.equal(S.reverseScore(4, scale), 4);
  assert.equal(S.reverseScore(2, scale), 6);
});

test('全部答 4：兩個向度都是 4', () => {
  const r = S.scoreAnswers(DATA.items, answersFor(4, 4), scale);
  assert.equal(r.anx, 4);
  assert.equal(r.avo, 4);
  assert.deepEqual(r.counts, { anx: 12, avo: 12 });
});

test('極端作答對應四個象限', () => {
  const cases = [
    { anx: 1, avo: 1, type: 'secure' },
    { anx: 7, avo: 1, type: 'preoccupied' },
    { anx: 1, avo: 7, type: 'dismissing' },
    { anx: 7, avo: 7, type: 'fearful' }
  ];
  cases.forEach((c) => {
    const r = S.scoreAnswers(DATA.items, answersFor(c.anx, c.avo), scale);
    assert.equal(r.anx, c.anx);
    assert.equal(r.avo, c.avo);
    const k = S.classify(r.anx, r.avo, DATA.cut, DATA.band);
    assert.equal(k.type, c.type);
    assert.equal(k.borderline, false);
  });
});

test('反向題確實被反向：只改反向題的答案，分數會變', () => {
  const base = answersFor(4, 4);
  const changed = Object.assign({}, base, { A9: 7 }); // A9 是反向題，7 → 1
  const r = S.scoreAnswers(DATA.items, changed, scale);
  assert.ok(Math.abs(r.anx - (4 * 11 + 1) / 12) < 1e-9);
});

test('分數剛好等於切分點算「高」', () => {
  const k = S.classify(DATA.cut.anx, DATA.cut.avo, DATA.cut, DATA.band);
  assert.equal(k.highAnx, true);
  assert.equal(k.highAvo, true);
  assert.equal(k.type, 'fearful');
});

test('邊界區：只靠近焦慮切分點時，列出焦慮方向的相鄰類型', () => {
  const k = S.classify(DATA.cut.anx + 0.2, 1.0, DATA.cut, DATA.band);
  assert.equal(k.type, 'preoccupied');
  assert.equal(k.borderline, true);
  assert.equal(k.nearAnx, true);
  assert.equal(k.nearAvo, false);
  assert.deepEqual(k.alternates, ['secure']);
});

test('邊界區：只靠近逃避切分點時，列出逃避方向的相鄰類型', () => {
  const k = S.classify(1.0, DATA.cut.avo - 0.2, DATA.cut, DATA.band);
  assert.equal(k.type, 'secure');
  assert.deepEqual(k.alternates, ['dismissing']);
});

test('邊界區：兩個向度都靠近時，列出兩個相鄰類型', () => {
  const k = S.classify(DATA.cut.anx - 0.1, DATA.cut.avo - 0.1, DATA.cut, DATA.band);
  assert.equal(k.type, 'secure');
  assert.equal(k.borderline, true);
  assert.deepEqual(k.alternates.sort(), ['dismissing', 'preoccupied']);
});

test('邊界區：剛好距離 band 時，不算邊界區', () => {
  const k = S.classify(DATA.cut.anx + DATA.band, 1.0, DATA.cut, DATA.band);
  assert.equal(k.nearAnx, false);
});

test('缺答、超出範圍、非整數都會丟錯', () => {
  const full = answersFor(4, 4);

  const missing = Object.assign({}, full);
  delete missing.V3;
  assert.throws(() => S.scoreAnswers(DATA.items, missing, scale), /V3/);

  assert.throws(() => S.scoreAnswers(DATA.items, Object.assign({}, full, { A1: 8 }), scale), /A1/);
  assert.throws(() => S.scoreAnswers(DATA.items, Object.assign({}, full, { A1: 0 }), scale), /A1/);
  assert.throws(() => S.scoreAnswers(DATA.items, Object.assign({}, full, { A1: 3.5 }), scale), /A1/);
  assert.throws(() => S.scoreAnswers(DATA.items, Object.assign({}, full, { A1: '5' }), scale), /A1/);
});

test('toPercent：1 → 0，4 → 50，7 → 100', () => {
  assert.equal(S.toPercent(1, scale), 0);
  assert.equal(S.toPercent(4, scale), 50);
  assert.equal(S.toPercent(7, scale), 100);
});

test('類型說明資料完整：四型都有必要欄位', () => {
  ['secure', 'preoccupied', 'dismissing', 'fearful'].forEach((k) => {
    const t = DATA.types[k];
    assert.ok(t, k);
    ['name', 'tagline', 'belief', 'regulation', 'strengths', 'challenges'].forEach((f) => {
      assert.ok(typeof t[f] === 'string' && t[f].length > 0, k + '.' + f);
    });
    assert.ok(t.relationships.length >= 2, k + '.relationships');
    assert.ok(t.tips.length >= 2, k + '.tips');
  });
});
