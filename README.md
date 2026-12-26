# 定投模拟器

网址：https://www.soniclab.cc/dca-simulator/

纯静态网站（Vite + React），由 Cloudflare 免费提供文件。没有后台、数据库、登录和密钥。

- 本地运行：`npm ci && npm run dev`
- 构建：`npm run build`，结果在 `dist/`
- 上线：合并到 `main` 后由 Cloudflare 自动构建和部署

## 行情数据

`public/data/prices.json` 保存 29 种资产最近 15 年的每日价格，来自 Yahoo Finance（股票和 ETF 按分红、拆股调整）。

GitHub Actions 的「每月更新行情」每月 2 日重新下载并提交。如果有资产下载不完整，任务会失败，网站继续用旧数据。也可以在 Actions 页面手动运行。

## 增减资产

改 `src/assets.json`、`types.ts` 里的 `AssetType` 和 `src/utils/translations.ts` 里的名称，然后运行一次「每月更新行情」。
