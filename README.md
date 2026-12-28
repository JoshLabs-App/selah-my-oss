# Selah.my 

> **Main development repository / 开发主仓（2026-12-27 迁移定版）** — formerly `selah-my-oss`, now `JoshLabs-App/selah-my`. The private archive is `selah-my-old` (frozen backup, full history + content data). This repo is code + empty structure only: B-class content (lesson/scripture text, BGM/music tracks, art packs) is never committed here — the Gate workflow (gitleaks + content check) enforces it.
>
> 本仓为开发主仓（原 `selah-my-oss`）；私有仓 `selah-my-old` 为冻结备份。本仓只含代码与空结构，B 类内容（讲义/经文/BGM/美术）绝不入仓，Gate 门禁自动拦截。


Selah is a calm-style rest app: an Expo / React Native mobile app
(`apps/selah-mobile`) plus the shared TypeScript library it builds on
(`lib/` — reading, music, nature, prayer and shell logic).

This repository is a open-source main repository (**code only**),
published under AGPL-3.0. It contains no history from the private
archive repository.

## What is NOT in this repository

Content is served by the official API / resource packs and is **not**
included here:

- Music tracks (`assets/music/`), ambient scene audio (`assets/audio/`)
  and nature videos/posters (`assets/nature/`) — media licensing is not
  cleared for redistribution
- Bible translation texts, devotional/article bodies and other content
  data embedded upstream in `lib/` content modules
- Logo source files (brand assets, see `TRADEMARK.md`)
- Signing keys and store credentials (bring your own)

Music, lyrics and translation texts remain the copyright of their
respective rights holders; nothing in this repository grants rights to
any track, lyric or translation. To run the full product you need your
own licensed content sources and your own API endpoints.

## Run / develop

```bash
cd apps/selah-mobile
npm ci          # install dependencies
npm start       # Expo dev server
```

Replace the `<YOUR_...>` placeholders in `app.json` / `eas.json`
(Apple Team ID, EAS project, App Store Connect ids) with your own
before building or submitting. Media features expect resource packs
from your own API; the bundled `assets/bible` and `assets/content`
directories ship empty.

## License & trademark

Code: AGPL-3.0 (see `LICENSE`). The Selah name, logo and the official
Selah.my service are trademarks of JoshLabs (see `TRADEMARK.md`).

---

# Selah.my（开源快照）

Selah 是安静风格的休息应用：Expo / React Native 移动应用
（`apps/selah-mobile`）及其共享 TypeScript 库（`lib/`——阅读、音乐、
自然、祷告与外壳逻辑）。

本仓是**仅代码**的干净单提交快照，AGPL-3.0 发布，不含私有开发仓历史。

## 本仓不包含什么

内容由官方 API / 资源包下发，**不在本仓**：

- 音乐轨（`assets/music/`）、环境场景音（`assets/audio/`）、自然
  视频/海报（`assets/nature/`）——媒体再分发授权未清
- 圣经译本经文、灵修/文章正文及上游 `lib/` 内容模块里的数据
- Logo 源文件（品牌资产，见 `TRADEMARK.md`）
- 签名密钥与商店凭证（自备）

音乐、歌词与译本经文版权归各权利人所有；本仓不授予任何曲目、歌词或
译本的权利。运行完整产品需自备有授权的内容来源与自己的 API 端点。

## 运行 / 开发

```bash
cd apps/selah-mobile
npm ci          # 装依赖
npm start       # Expo 开发服务器
```

构建或提交前，把 `app.json` / `eas.json` 里的 `<YOUR_...>` 占位符
（Apple Team ID、EAS 项目、App Store Connect 标识）换成自己的。
媒体功能预期从自己的 API 拉资源包；随包的 `assets/bible` 与
`assets/content` 目录为空结构。

## 许可与商标

代码：AGPL-3.0（见 `LICENSE`）。Selah 名称、标志与 Selah.my
官方服务为 JoshLabs 商标（见 `TRADEMARK.md`）。
