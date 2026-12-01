/*
 * 測驗資料：題目、切分點、類型說明、支持資源。
 * 要改題目、切分點或學校輔導室資訊，只需要改這個檔案。
 */
(function (root) {
  'use strict';

  var DATA = {
    version: '0.1.0',

    /* 7 點量表：1 = 非常不同意，7 = 非常同意 */
    scale: {
      min: 1,
      max: 7,
      labels: ['非常不同意', '不同意', '有點不同意', '中立', '有點同意', '同意', '非常同意']
    },

    /*
     * 切分點（暫用）。
     * 目前採用 ECR-R 公開線上樣本的平均：焦慮 3.56、逃避 2.92。
     * 本站題目是自編的，不是 ECR-R 原題，所以請在收集到足夠的學生試測資料後，
     * 改用該樣本的中位數。詳見 README.md。
     */
    cut: { anx: 3.56, avo: 2.92 },

    /* 邊界區的寬度：分數距離任一切分點小於這個值，就標示為「介於兩型之間」 */
    band: 0.5,

    /* 題目。dim：anx = 焦慮，avo = 逃避。reverse：true 代表反向題。 */
    items: [
      { id: 'A1',  dim: 'anx', reverse: false, text: '我常擔心自己在親近的人心中不夠重要。' },
      { id: 'A2',  dim: 'anx', reverse: false, text: '如果朋友或伴侶沒有及時回訊息，我會一直猜想是不是自己做錯了什麼。' },
      { id: 'A3',  dim: 'anx', reverse: false, text: '我需要親近的人經常讓我知道他們在乎我。' },
      { id: 'A4',  dim: 'anx', reverse: false, text: '我很害怕被我在乎的人丟下。' },
      { id: 'A5',  dim: 'anx', reverse: false, text: '親近的人只要稍微冷淡一點，我就會很不安。' },
      { id: 'A6',  dim: 'anx', reverse: false, text: '我常覺得自己對別人的在乎，比別人對我的在乎還多。' },
      { id: 'A7',  dim: 'anx', reverse: false, text: '我會擔心親近的人其實沒有那麼喜歡真正的我。' },
      { id: 'A8',  dim: 'anx', reverse: false, text: '吵架或意見不合之後，我會擔心這段關係是不是就此結束。' },
      { id: 'A9',  dim: 'anx', reverse: true,  text: '即使有一陣子沒跟親近的人聯絡，我也不會覺得不安。' },
      { id: 'A10', dim: 'anx', reverse: true,  text: '我相信親近的人不會輕易離開我。' },
      { id: 'A11', dim: 'anx', reverse: true,  text: '我不太會懷疑親近的人對我的感情。' },
      { id: 'A12', dim: 'anx', reverse: true,  text: '就算親近的人在忙，我也能安心等他們回應。' },

      { id: 'V1',  dim: 'avo', reverse: false, text: '當別人想和我更親近時，我會想往後退一點。' },
      { id: 'V2',  dim: 'avo', reverse: false, text: '我不太習慣把心裡真正的感受告訴別人。' },
      { id: 'V3',  dim: 'avo', reverse: false, text: '遇到困難時，我寧願自己解決，也不想麻煩別人。' },
      { id: 'V4',  dim: 'avo', reverse: false, text: '依賴別人讓我覺得不太自在。' },
      { id: 'V5',  dim: 'avo', reverse: false, text: '關係太親密會讓我覺得被束縛。' },
      { id: 'V6',  dim: 'avo', reverse: false, text: '我覺得就算不靠任何人，我也過得很好。' },
      { id: 'V7',  dim: 'avo', reverse: false, text: '我不喜歡別人太了解我的私事。' },
      { id: 'V8',  dim: 'avo', reverse: false, text: '我寧願和別人保持一點距離，也不想把關係變得太緊密。' },
      { id: 'V9',  dim: 'avo', reverse: true,  text: '我很自在地向親近的人傾訴煩惱。' },
      { id: 'V10', dim: 'avo', reverse: true,  text: '我覺得讓別人了解真正的我，是一件舒服的事。' },
      { id: 'V11', dim: 'avo', reverse: true,  text: '需要幫助時，我願意開口請別人幫忙。' },
      { id: 'V12', dim: 'avo', reverse: true,  text: '我覺得靠近別人、依靠別人是很自然的事。' }
    ],

    /* 四種類型的說明。語氣刻意用「傾向」「可能」，不貼標籤。 */
    types: {
      secure: {
        name: '安全型',
        en: 'Secure',
        tagline: '親近與獨立，你都能自在。',
        anxiety: '低',
        avoidance: '低',
        belief: '我值得被愛，別人通常也願意回應我。',
        regulation: '有壓力時，你可能既能開口求助，也能自己消化，兩種方式都不太讓你感到威脅。',
        relationships: [
          '通常能坦白說出自己的需要與感受。',
          '衝突之後比較容易修復，距離拉近或拉開時不太恐慌。'
        ],
        strengths: '在研究中，這種傾向通常與較高的關係滿意度和信任感相關。',
        challenges: '安全型不代表沒有負面情緒，也不代表關係永遠順利。比較準確的說法是：有情緒的時候，你仍然相信關係撐得住。',
        tips: [
          '留意自己是不是把「還好」說得太快。安全的人也會有需要被接住的時候。',
          '身邊有人比較不安或比較疏遠時，你的穩定本身就是一種支持。'
        ]
      },
      preoccupied: {
        name: '焦慮型',
        en: 'Preoccupied',
        tagline: '你重視關係，也容易擔心失去。',
        anxiety: '高',
        avoidance: '低',
        belief: '我可能不夠好，別人可能會離開；所以我需要對方的回應，來確認自己有價值。',
        regulation: '你對關係裡的細微訊號很敏感，例如訊息沒回、語氣不同，常會往最壞的方向想，並且想反覆確認。',
        relationships: [
          '渴望很高的親密感，容易擔心被拋下。',
          '起衝突時情緒強烈，有時會出現一方追、一方退的循環。'
        ],
        strengths: '你投入、敏銳，願意為關係付出，也很能感受到別人的情緒。',
        challenges: '當情緒主要靠對方的回應來調節，自我價值感就容易跟著起伏。',
        tips: [
          '想傳第二則訊息之前，先問自己：我現在需要的是「確認」，還是「解決一件事」？',
          '試著列出幾件不靠任何人回應，也能讓你覺得自己有價值的事。'
        ]
      },
      dismissing: {
        name: '疏遠型',
        en: 'Dismissing',
        tagline: '你重視獨立，習慣自己處理。',
        anxiety: '低',
        avoidance: '高',
        belief: '我靠自己就好，別人不太可靠，也不需要靠得太近。',
        regulation: '面對壓力時，你可能會淡化自己的感受與需求，用獨立、忙碌或理性分析來處理。',
        relationships: [
          '不太習慣談感受，也不常主動求助。',
          '關係越來越親密時，會傾向拉開一些距離。'
        ],
        strengths: '你獨立、自主，面對壓力時外顯的反應通常比較少。',
        challenges: '比較難接受別人的支持，身邊的人有時會覺得被推開。外表鎮定，不一定代表內心沒有感受。',
        tips: [
          '下次遇到小麻煩，試著只跟一個信任的人說一句「我有點卡住了」。',
          '練習在別人靠近時，先停留幾秒，再決定要不要退開。'
        ]
      },
      fearful: {
        name: '恐懼型',
        en: 'Fearful',
        tagline: '你想靠近，也怕受傷。',
        anxiety: '高',
        avoidance: '高',
        belief: '我可能不夠好，別人也可能會傷害我；我渴望親近，但同時害怕被拒絕。',
        regulation: '你的策略可能是矛盾的：想靠近又退縮，需要保證，卻又不太敢相信保證。',
        relationships: [
          '關係變親密時會不安，拉開距離又覺得孤單。',
          '行為和心情常不一致，身邊的人有時不容易看出你需要什麼。'
        ],
        strengths: '你很在意關係，也很清楚受傷的感覺。這份細膩，在你願意說出來的時候，會成為理解別人的能力。',
        challenges: '你同時承受焦慮與疏遠兩種困難，所以常有「兩頭落空」的感覺。這是兩個向度都偏高的結果，不是一種病。',
        tips: [
          '把「我想靠近」和「我有點怕」分開說出來，不必選邊站。',
          '如果這種拉扯讓你很累，找輔導老師或心理師聊聊，會比一個人撐著更有幫助。'
        ]
      }
    },

    /*
     * 支持資源。
     * 全國性專線已與衛福部網頁核對（安心專線 1925 為 24 小時免費）。
     * 請在 school 填入貴校的輔導或諮商中心；留空時，頁面只會顯示「你的學校的輔導或諮商中心」。
     */
    school: { name: '', contact: '' },
    hotlines: [
      { name: '衛福部安心專線', tel: '1925', note: '24 小時，免費' },
      { name: '生命線', tel: '1995', note: '24 小時' },
      { name: '張老師專線', tel: '1980', note: '服務時段請見官網' }
    ],

    /* 說明頁引用的主要文獻 */
    references: [
      { text: 'Bartholomew & Horowitz (1991). Attachment styles among young adults: A test of a four-category model.', url: 'https://pubmed.ncbi.nlm.nih.gov/1920064/' },
      { text: 'Brennan, Clark & Shaver (1998). Self-report measurement of adult attachment: An integrative overview.', url: 'https://labs.psychology.illinois.edu/~rcfraley/measures/brennan.html' },
      { text: 'Fraley, Waller & Brennan (2000). An item response theory analysis of self-report measures of adult attachment（ECR-R）.', url: 'https://labs.psychology.illinois.edu/~rcfraley/measures/ecrr.htm' }
    ]
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = DATA;
  } else {
    root.ATTACHMENT_DATA = DATA;
  }
})(typeof window !== 'undefined' ? window : this);
