# 測試

第一次執行瀏覽器測試前，安裝 Playwright 的 Chromium：

```sh
bun run playwright install chromium
```

使用 `bun run dev` 時，請開啟 [Nuxt 內建的 Storybook](http://localhost:3000/_storybook/)。這個路徑不含網站的 `/CFE-scoreboard/` 前綴。也可以用 `bun run sb` 獨立啟動 [Storybook](http://127.0.0.1:6006/)。Storybook 11 預設不會自動開啟瀏覽器。

使用 `bun run test:storybook` 在 Chromium 中執行 stories 的互動測試，或用 `bun run build-storybook` 產生靜態 Storybook。

Storybook 包含各個元件及完整記分板，可透過工具列的 Viewport 選擇手機、平板或桌面尺寸。每個 story 都會重設記分板狀態，操作與復原紀錄只保留在記憶體中，不會讀寫網站儲存的對局。

規則、狀態管理與端對端測試保留在 Vitest。執行完整測試前，先在另一個終端機啟動 `bun run dev`，再執行 `bun run vt`；完整測試包含 Storybook stories，端對端測試需要 `http://localhost:3000/CFE-scoreboard/`。

使用 `bun run lint` 執行 ESLint。GitHub Actions 會在 push 和 pull request 時執行 ESLint 與完整測試。

Nuxt 開發伺服器與建置會執行型別檢查；Vitest 不會額外啟動另一個型別檢查程序。
