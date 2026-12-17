# 中文网站接入与维护

新版继续用原 Gatsby 项目构建和发布。没有更换框架、删除英文资料、重设 Pages 或直接覆盖发布分支。

上线核查发现原统计插件将脚本地址指向本站不存在的 `/gtag/js`。当前已停用这段失效统计，原配置作为注释保留，不自动改成第三方访客数据收集；日后需要统计时再由实验室确认。

## 查看网站

使用 Node.js 20（与原 GitHub Actions 一致）：

```text
npm ci
npm run build
npm run serve
```

默认预览地址由 Gatsby 打印。中文首页为 `/`，英文首页为 `/en/`；`/home-zh/`、`/team-zh/`、`/research-zh/`、`/publications-zh/`、`/news-zh/`、`/join-us-zh/` 和原来的成员中英文地址继续有效。

## 用表单编辑

```text
npm run edit:content
```

打开 <http://127.0.0.1:4181/editor/>。本地预览中文页面为 <http://127.0.0.1:4181/c/>。保存前可以看草稿；保存时保留本地备份，并同步原仓库的数据文件。保存不会自动提交、推送或上线。

原 JSON/MDX 仍是内容来源：

| 内容 | 位置 |
| --- | --- |
| 论文书目、作者、发表信息、资源链接 | `src/assets/data/publications/*.json` |
| 成员、邮箱、履历、英文资料 | `src/assets/data/team/team.json` |
| 新闻日期、中英文正文、稳定详情 ID | `src/assets/data/news/news.json` |
| 校友 | `src/assets/data/team/alumni.json` |
| 中文实验室简介 | `src/assets/data/home/home_zh.mdx` |
| 中文研究方向、招生介绍 | `src/assets/data/research/research_zh.mdx`、`join_us/join_us_zh.mdx` |
| 首页选登、论文图、补充链接、新闻短标题 | `site-refresh/assets/content/display.json` |
| 机构信息、方向图、简介加粗等 | `site-refresh/assets/content/settings.json` |

表单保留英文原文，不自动翻译。编辑的中文内容与英文有出入时，应再更新对应英文原文。新增成员未提供英文履历时，英文组件按原机制显示已填写内容。

已有 `paper_id`、`slug`、`site_id` 是关联与地址标识，不要随意重命名。新增论文和成员在表单中会自动获得标识。直接新增新闻时建议添加不重复的 `site_id`（如 `news-2027-01-visit`）；省略时使用日期和原文的哈希，后续改正文可能改变详情地址。

没有维护两份成员、论文或新闻清单；`display.json` 只补充按原 ID 关联的显示字段。原 JSON 发生新增、修改或删除时，下次构建会读取变化。已迁入的论文图及补充 DOI 保留来源记录；同名会议和期刊论文分开关联。

## 接入方式

1. `gatsby-node.js` 保留原 GraphQL schema，并接入 `site-refresh/gatsby.cjs`。
2. 构建前读取原 JSON/MDX，生成中文页面上下文和本地资源。
3. Gatsby 使用 `src/components/academic/page.jsx` 生成正式 HTML、页面数据及站点地图；原英文组件继续使用。
4. 原 `Gatsby Publish` 工作流仍在 main 更新和每天定时时执行，将 `public/` 发布到 master。PR 的新增检查只构建和验证，不部署。

`site-refresh/.work/gatsby/`、`static/academic/` 和本地编辑工具的草稿、备份、生成页均为派生文件，不提交。表单、内容 JSON 和维护文档不作为公开页面复制进 `public/academic/`。

运行 `npm run check:refresh` 检查数据适配、中文表单往返及英文保留；构建后运行 `npm run check:refresh -- --built` 再检查输出路由、链接、图片和字体资源。

回退改版时撤销源分支的改版提交，再走原构建流程。不要手工覆盖 master；原工作流每天会重新生成它。
