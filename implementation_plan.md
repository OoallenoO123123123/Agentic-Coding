# 實作純 HTML 俄羅斯方塊計畫 (包含風格自訂功能)

這是一份關於開發純 HTML/JS/CSS 俄羅斯方塊遊戲的實作計畫。除了基本的遊戲功能，我們將加入**即時風格自訂介面**，讓您可以非常容易地更改遊戲顏色與外觀。

## 遊戲功能概覽
- **多種顏色方塊**：每個 Tetromino (I, J, L, O, S, T, Z) 擁有獨立的顏色。
- **預覽方塊**：顯示下一個即將出現的方塊。
- **控制方式**：支援方向鍵移動、Z/X旋轉、空白鍵直接下落。
- **音效處理**：採用 Web Audio API 產生復古 8-bit 音效。
- **[更新] 風格自訂面板 (Theme Switcher)**：
  - 根據您的需求，將以**深色背景**為基底，提供一鍵切換主題的功能，讓自訂更加「容易」且不會破壞美感。
  - 在畫面上提供一個「佈景主題 (Theme)」的下拉選單或按鈕列。
  - 預設提供三種精選主題：
    1. **Neon (預設)**：原有的經典深色霓虹。
    2. **Cyberpunk (賽博龐克)**：深紫背景搭配黃色與青色發光。
    3. **Gameboy (復古綠)**：深綠色背景與經典掌機綠階方塊。
  - 透過 JavaScript 即時切換 `body` 的 class 與遊戲內的方塊顏色。

## Proposed Changes

### 遊戲核心與介面

#### [MODIFY] index.html
- 在側邊欄或頂部新增一個主題切換區塊 (Select 或 Button Group)。

#### [MODIFY] style.css
- 定義 `.theme-cyberpunk` 與 `.theme-gameboy` 等 class，覆寫 `:root` 內的 `--bg-color`, `--neon-blue`, `--neon-pink` 等變數。

#### [MODIFY] script.js
- 定義不同主題的方塊顏色陣列 (Color Palettes)。
- 新增切換主題的函數，能改變全域的 `COLORS` 陣列，並呼叫重繪 (Redraw) 讓已在場上的方塊也變色。

## Verification Plan

### Manual Verification
1. 開啟 `index.html`。
2. 點選不同主題的按鈕。
3. 確認背景光暈顏色、字體顏色與發光效果是否改變。
4. 確認遊戲中的方塊與「預覽方塊」是否切換為該主題的專屬顏色。
