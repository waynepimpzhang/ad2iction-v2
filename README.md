# Ad2iction V2

[繁體中文](https://waynepimpzhang.github.io/ad2iction-v2/) · [English](https://waynepimpzhang.github.io/ad2iction-v2/?lang=en)

艾迪英特的中英文互動網站。九個章節使用 Three.js 和 GSAP 呈現，裝置不支援 WebGL 2 時會切換到 Canvas 2D。

## 本機開發

使用 Node.js 22，在專案根目錄執行以下指令。

```sh
npm ci
npm run dev
```

開啟 [本機網站](http://127.0.0.1:5292/v2/)。按 M 開啟目錄，按 Esc 返回。上下方向鍵切換章節，左右方向鍵切換項目。

## 建置與測試

- `npm run build` 產生 `dist-story/`，可用 `npm run preview` 預覽。
- `npm test` 重新建置後，用 Playwright 和本機的 Google Chrome 驗證 WebGL 2 與 Canvas 2D。
- 開發伺服器運作時，可另開終端機執行 `node qa/review/interactions.mjs` 和 `node qa/review/layout.mjs` 檢查互動與版面。

## 發布

推送至 `main` 後，GitHub Actions 會用 Pages 提供的路徑設定 `SITE_BASE`，再將 `dist-story/` 部署到 GitHub Pages。手動建置預設使用網站根路徑。

## 維護

文案與連結在 `v2/content.js`，繪圖程式在 `v2/engine.js`，章節版面在 `v2/stage.js`。若新增中文字，請安裝 Python 套件 `fonttools` 和 `brotli`，準備 Noto Sans TC 可變字型原檔，再執行 `python v2/subset.py <NotoSansTC.ttf 的路徑>` 更新字集。
