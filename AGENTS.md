完整驗證用 `vp run verify`。

- E2E 埠號會變，用 [openScoreboard](tests/e2e/scoreboard.ts)（`no-restricted-imports`）。
- Stories 保留偏好，用 [resetScoreboard](stories/support/reset.ts)（`no-restricted-properties`）。
