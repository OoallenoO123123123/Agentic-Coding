# 俄羅斯方塊實作完成報告

已經順利為您開發出純 HTML、JavaScript 與 CSS 構成的俄羅斯方塊遊戲！且已**成功新增風格自訂（主題切換）功能**。

## 測試錄影示範

以下是我自動為您測試遊戲並切換主題的錄影畫面：

![Gameplay Demo](./tetris_demo.webp)

## 實作內容

我們在 `tetris` 資料夾中修改了相關檔案來實現主題切換：

1.  **[index.html](./index.html)**
    *   在側邊欄 (Side Panel) 新增了一個名為 **THEME** 的下拉選單。
    *   內建三個選項：`Neon (預設)`、`Cyberpunk (賽博龐克)`、`Gameboy (復古綠)`。

2.  **[style.css](./style.css)**
    *   使用 CSS Variables 定義了 `.theme-cyberpunk` 與 `.theme-gameboy` 兩個不同的色彩組合。
    *   **維持深色背景**：所有主題皆以深色（極深黑、深紫、深綠）為基底，滿足您對深色背景的要求，並且提供不同的霓虹與方塊配色。
    *   增加了主題切換選單專屬的下拉選單樣式。

3.  **[script.js](./script.js)**
    *   建立 `THEMES` 物件，儲存各主題對應的方塊顏色。
    *   新增事件監聽器：當選擇不同的主題時，會立刻更改 `<body>` 的 `className` 以及遊戲內的 `COLORS` 陣列。
    *   切換主題當下會呼叫重繪 (`draw()` 與 `drawNextPiece()`)，讓目前畫面上的方塊顏色即時跟著改變！

## 如何測試
1. 直接在瀏覽器中重新整理或開啟 `index.html`。
2. 可以在遊戲進行中或遊戲暫停時，直接點擊右側的 **THEME** 下拉選單。
3. 切換到 **Cyberpunk** 或 **Gameboy**，觀察背景發光、邊框顏色與方塊顏色的即時變化。
