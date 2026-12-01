# 親密關係依戀傾向小測驗

24 題、約 5 分鐘的靜態網頁測驗。依成人依戀理論的兩個向度（焦慮、逃避）計分，結果同時顯示兩個分數、2×2 座標圖上的位置，以及對應的四種傾向（安全、焦慮、疏遠、恐懼）。

不需要後端，也不需要建置步驟。答案只在瀏覽器裡計算，不會上傳，不使用任何第三方資源。

供課堂教學與自我探索使用，不是診斷工具。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 頁面骨架 |
| `css/style.css` | 版面與配色（支援深色模式、列印） |
| `js/data.js` | 題目、切分點、四型說明、支持資源。要改內容通常只動這個檔案 |
| `js/scoring.js` | 計分與分型（純函式，沒有 DOM） |
| `js/app.js` | 說明頁、作答頁、結果頁與座標圖 |
| `tests/scoring.test.js` | 計分測試 |

## 計分方式

1. 每題 1（非常不同意）到 7（非常同意）。反向題用 8 減原分數。
2. 焦慮、逃避各 12 題，各自取平均，範圍 1–7。
3. 分數大於或等於切分點算「高」。低焦慮低逃避是安全型，高焦慮低逃避是焦慮型，低焦慮高逃避是疏遠型，高焦慮高逃避是恐懼型。
4. 距離任一切分點小於 `band`（預設 0.5）時，標為「介於兩型之間」，結果頁會同時列出相鄰類型。

## 要改的設定（`js/data.js`）

- `cut`：切分點，目前暫用 ECR-R 公開線上樣本的平均（焦慮 3.56、逃避 2.92）。
- `band`：邊界區寬度。
- `school`：填入貴校輔導或諮商中心的名稱與聯絡方式，結果頁會顯示。留空時只顯示一般說明。
- `hotlines`：全國性專線，已與衛福部網頁核對（1925 為 24 小時免費）。使用前請再確認電話是否有異動。

## 切分點需要校正

本測驗的題目是依兩個向度的定義自編，不是 ECR-R 或其他已驗證量表的原題，所以 ECR-R 的常模和信度不能直接套用。上線給學生使用前，建議：

1. 找一群學生試測，每個向度算 Cronbach's α，一般以 .70 以上作為可接受的基本準則。
2. 用試測樣本各向度的中位數，取代 `cut` 的暫用值。
3. 請 5–10 位學生口述他們如何理解每一題，修掉有歧義的題目。

### 試測模式

網址加上 `?pilot=1`，結果頁底部會多出一段 CSV（原始作答、兩個分數與類型）。這只是方便你收集試測資料，頁面不會自動送出任何東西，需要由參與者自願複製給你。

若要正式收集資料，請先取得參與者同意並匿名處理。個資法規與學校規定請向學校或法務確認。

## 測試

```bash
node --test tests/scoring.test.js
```

## 限制

- 自陳測驗只反映你「現在如何描述自己」，不等同訪談或行為觀察的結果，也不能用來驗證童年經驗。
- 依戀傾向有中等程度的穩定性，也會隨關係經驗改變。結果頁刻意寫成「現在較接近」，不寫「你是哪一型」。
- 研究者普遍偏好以連續分數呈現依戀，而不是切成四類，所以結果頁同時顯示分數與位置。
- 對象假設為大學生。若要給 18 歲以下的學生使用，題目措辭需要調整。

## 主要參考

- Bartholomew & Horowitz (1991). Attachment styles among young adults: A test of a four-category model. https://pubmed.ncbi.nlm.nih.gov/1920064/
- Brennan, Clark & Shaver (1998). Self-report measurement of adult attachment: An integrative overview. https://labs.psychology.illinois.edu/~rcfraley/measures/brennan.html
- Fraley, Waller & Brennan (2000). An item response theory analysis of self-report measures of adult attachment（ECR-R）. https://labs.psychology.illinois.edu/~rcfraley/measures/ecrr.htm
