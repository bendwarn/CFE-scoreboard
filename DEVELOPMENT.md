# 日常開發

| 工作                   | 指令                                           |
| ---------------------- | ---------------------------------------------- |
| 啟動記分板             | `bun -b nuxt dev`                              |
| 預覽 Musea 元件        | `bun -b musea`                                 |
| 快速跑單元與 Nuxt 測試 | `bun -b vp test --project unit --project nuxt` |
| 只跑記分板 E2E         | `bun -b vp test --project e2e`                 |
| 持續跑記分板 E2E       | `bun -b vp test --watch --project e2e`         |
| 只跑 Musea 互動測試    | `bun -b vp test --project musea`               |
| 跑全部 Vitest 測試     | `bun -b vp test`                               |
| 型別檢查               | `vp run typecheck`                             |
| 持續檢查型別           | `vp run watch`                                 |
| 建置記分板             | `bun -b nuxt build`                            |
| 建置 Musea 靜態網站    | `bun -b build-musea`                           |

單次執行 E2E 會自動建置記分板，所有瀏覽器共用這次建置的檔案。持續測試時會啟動 Nuxt 開發伺服器，重跑時可直接看到修改。

Musea 使用 Nuxt 的 `musea` 環境，共用元件和函式的自動匯入。預覽位於 `/__musea__/`，不會註冊 service worker 或存取對局存檔。靜態圖庫輸出到 `musea-static/`，與正式站的 `.output/public/` 分開。

**Lint 用 `vp run lint:all`，完整驗證用 `vp run verify`。** 兩者都要用 Node 執行 Vize。Vize 載入設定時會呼叫 `node:module` 的 `registerHooks`，Bun 1.5.0 尚未提供這個函式。

首次執行瀏覽器測試前，用 `pnpm exec playwright install chromium` 安裝 Chromium。若缺少 `calcu/pkg` 或改過計算機的 Rust 程式碼，在 `calcu/` 下執行 `wasm-pack build --target web --out-dir pkg`。
