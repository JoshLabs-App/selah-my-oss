# Contributing / 贡献指南

Thanks for helping Selah grow. The project is AGPL-3.0; by contributing
you agree your contribution is licensed under AGPL-3.0.

## Ground rules

1. **Code only — no content data.** Bible translations, course material,
   lyrics, song/entry datasets, illustrations and other content are not
   part of this repository and must not be committed here. Content is
   served by the official API / resource packs; see README.
2. **Never commit secrets or real user data.** No API keys, tokens,
   keystores, `.env` files, or production identifiers. Test fixtures must
   use invented sample data.
3. **Checks must pass.** CI runs on every push and pull request:
   `npm ci` (apps/selah-mobile), JS/MJS syntax check, JSON validation
   (full Expo export needs media/content not in this snapshot).
4. UI strings are bilingual (zh-CN source, English dictionary). Add both
   where the codebase keeps them side by side.

## Workflow

Fork → branch → PR against `main` with a clear description (what, why,
test evidence). Small focused PRs merge fastest. CI uses no secrets, so
fork PRs run the same checks as maintainer pushes.

---

感谢参与。项目采用 AGPL-3.0，贡献即同意以 AGPL-3.0 授权。

1. **只交代码，不交内容数据。** 圣经译本、课程资料、歌词、词条数据集、
   插图等内容不属于本仓，不得提交；内容由官方 API / 资源包下发，见 README。
2. **永不提交密钥或真实用户数据**：API key、token、keystore、`.env`、
   生产标识一律不进仓；测试夹具用虚构样本。
3. **检查须全绿**：每次 push 与 PR 都会跑 CI（见上）。
4. 界面文案中英双语，代码库并排维护处两边都加。

流程：Fork → 分支 → 向 `main` 提 PR，写清改了什么、为什么、测试证据。
CI 不使用任何密钥，fork 的 PR 与维护者 push 跑同一套检查。
