/*
 * 計分邏輯（純函式，沒有 DOM，方便在 Node 裡測試）。
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AttachmentScoring = factory();
  }
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var EPS = 1e-9;

  /* 反向題：7 點量表就是 8 - 原分數（min + max - 原分數） */
  function reverseScore(value, scale) {
    return scale.min + scale.max - value;
  }

  function isValidAnswer(v, scale) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= scale.min && v <= scale.max;
  }

  /*
   * 兩個向度各自取平均。
   * items：題目陣列；answers：{ 題目id: 1~7 }；scale：{ min, max }
   * 有缺答或超出範圍的答案會直接丟錯，避免算出看似正常的假結果。
   */
  function scoreAnswers(items, answers, scale) {
    var sums = { anx: 0, avo: 0 };
    var counts = { anx: 0, avo: 0 };

    items.forEach(function (item) {
      if (item.dim !== 'anx' && item.dim !== 'avo') {
        throw new Error('Unknown dimension for item ' + item.id);
      }
      var v = answers[item.id];
      if (!isValidAnswer(v, scale)) {
        throw new Error('Invalid or missing answer for ' + item.id);
      }
      sums[item.dim] += item.reverse ? reverseScore(v, scale) : v;
      counts[item.dim] += 1;
    });

    if (counts.anx === 0 || counts.avo === 0) {
      throw new Error('Both dimensions need at least one item');
    }

    return {
      anx: sums.anx / counts.anx,
      avo: sums.avo / counts.avo,
      counts: counts
    };
  }

  function typeKey(highAnx, highAvo) {
    if (highAnx) return highAvo ? 'fearful' : 'preoccupied';
    return highAvo ? 'dismissing' : 'secure';
  }

  /*
   * 分型。分數「大於或等於」切分點算高。
   * 距離任一切分點小於 band 時，標示為邊界區，並列出相鄰的類型。
   */
  function classify(anx, avo, cut, band) {
    var highAnx = anx >= cut.anx - EPS;
    var highAvo = avo >= cut.avo - EPS;
    var nearAnx = Math.abs(anx - cut.anx) < band - EPS;
    var nearAvo = Math.abs(avo - cut.avo) < band - EPS;
    var type = typeKey(highAnx, highAvo);

    var alternates = [];
    if (nearAnx) alternates.push(typeKey(!highAnx, highAvo));
    if (nearAvo) alternates.push(typeKey(highAnx, !highAvo));

    return {
      type: type,
      highAnx: highAnx,
      highAvo: highAvo,
      nearAnx: nearAnx,
      nearAvo: nearAvo,
      borderline: nearAnx || nearAvo,
      alternates: alternates
    };
  }

  /* 把 1~7 的分數換成 0~100，用於畫長條 */
  function toPercent(score, scale) {
    return ((score - scale.min) / (scale.max - scale.min)) * 100;
  }

  return {
    reverseScore: reverseScore,
    isValidAnswer: isValidAnswer,
    scoreAnswers: scoreAnswers,
    classify: classify,
    typeKey: typeKey,
    toPercent: toPercent
  };
});
