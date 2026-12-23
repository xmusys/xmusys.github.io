# 中英文网站接入与维护

**继续补图：**共同作者公开的 ChameleonEC artifact-evaluation PDF 实际包含完整 HPCA 2025 论文及附录，本轮从第 5 页截取 C34 Figure 7，匹配题名、5 位作者和原图注。另从 SC26 官方 Chisa 演示稿第 20 页提取其明确标为 paper Fig. 12 的原嵌入图；没有运行或复制仓库的实验复现图。真实图从 51 增至 **53/72**（会议 32、期刊 21），旧的 51 张不变，保留图号、作者署名和来源页。目标是补齐所有非 2027 年论文，目前尚有 17 篇缺图；其余未配图为 C42 和保持非公开的 Proteus。临时搜索、PDF 和 PPTX 不上传。以下 51/72 为上一轮记录。

**附件配图核对：**临时附件、解压文件与本地审阅记录位于 `site-refresh/temp_r/`，该目录已加入 Git 忽略规则，不得强制添加到仓库。实验室已明确确认 C22 Figure 4、C40 Figure 7、J19 Figure 4 三张指定主图可在官网公开；已按原 ID、准确题名和会议/期刊版本接入，保留图号、图源、IEEE 版权署名或作者及预出版稿说明。仅复制三张无损 WebP 图，完整 PDF、原压缩包、备选图和私有清单不提交。实际统计为 51/72；原有 48 张真实图及 Proteus 不变。待补清单见 [FIGURE_GAPS.md](FIGURE_GAPS.md)。中英文分别使用 `imageCaption`、`imageCaptionEn`，英文图注不得丢失版权署名。

**期刊年份已补齐：**旧数据中 J20–J29 共 10 篇缺年份，部分仍记为 Accepted。本轮逐篇按 DOI 核对出版社登记在 Crossref 的题名、作者及出版记录，补上年份、卷期和页码，并同步原 `journal_papers.json` 与展示年份。归档以正式卷期年份为准，首次网络发表日期单独保存在 `assets/content/publication-years.json` 中；不从 DOI 或作者稿文件名猜年份。例如 ERS 的 DOI 含 2023，但正式卷期为 2024。现有 72 篇均有展示年份，Proteus 按此前指定仍归 2027，保留录用及非公开状态。维护时同步完整发表信息与表单“发表年份”，已核对的来源记录应在出版信息进一步更新时一并更新。

网站名称为 **iSys 实验室 / iSys Laboratory**，机构名称见 `assets/content/settings.json` 和 `assets/content/english.json`；简介及原站元数据也已同步。没有为 iSys 编造英文全称。

新版继续用原 Gatsby 项目构建和发布。没有更换框架、删除英文资料、重设 Pages 或直接覆盖发布分支。

**当前界面：**中英文首页、栏目、新闻详情和每位成员主页共用新版模板、样式及交互。English/中文位于页眉右侧，切换到当前页面对应版本，保留论文锚点和关键词/年份/类型筛选；不再进入旧界面。原中文与英文地址均继续有效。导航使用中文/英文双行，英文页对调两行顺序。

**论文目录：**论文页先列“会议论文 / Conference Papers”，再列“期刊论文 / Journal Papers”，各栏目内部按年份降序。顶部显示来自源数据的两类数量和栏目跳转，关键词、年份及类型筛选覆盖两类，筛选后空栏目和空年份自动隐藏。MAC 的实际论文页为 <https://mac.xmu.edu.cn/papers.htm>；参考其年份层级、左图右文、作者—题名—出处—资源链接的学术目录呈现。MAC 实际缩略图约 73×73px，本网站采用更大的图片列并完整显示原图，手机端改为上下排列。会议/期刊独立大栏目及会议优先是按本实验室要求新增的设计。原期刊与会议 JSON 及每篇论文锚点不变，个人页和旧新闻里的链接继续有效。没有另建一份论文清单。

目前 42 篇会议论文、30 篇期刊论文中，共有 53 篇配有已核对来源的论文内代表图/表（会议 32 篇、期刊 21 篇）。非 2027 年尚有 17 篇需要可读取的论文 PDF；2027 年 C42 暂不补图，Proteus 继续不公开正文和配图。来源清单见 `assets/content/paper-figures.json`，展示字段见 `assets/content/display.json`。使用原文表格需标记 `imageKind: "table"` 并注明表号；使用官方报告嵌入论文图应注明 `imageSourceType: "official-presentation-paper-figure"` 和报告页码，不伪装成完整 PDF 下载。会议/期刊版本分别匹配，完整 PDF、PPTX 和私有材料不随网站上传。

字体参考 MAC 实测：正文约 14px、栏目标题 26px、字体声明 Open Sans。本项目以本地 Open Sans + Noto Sans SC 排版，正文和简介 15px，论文/新闻标题 16–17px，栏目 22–24px，主标题 25–28px；手机保留 15px 正文。全部栏目及个人主页共用 `assets/css/typography.css`，不依赖境外字体加载。

上线核查发现原统计插件将脚本地址指向本站不存在的 `/gtag/js`。当前已停用这段失效统计，原配置作为注释保留，不自动改成第三方访客数据收集；日后需要统计时再由实验室确认。

## 查看网站

使用 Node.js 20（与原 GitHub Actions 一致）：

```text
npm ci
npm run build
npm run serve
```

默认预览地址由 Gatsby 打印。根地址 `/` 直接显示英文首页，中文首页为 `/home-zh/`；原英文入口 `/en/` 保留为同内容别名，规范地址为 `/`。中英按钮切换到当前栏目或个人页的对应版本，各语言导航与标识返回同语言首页；不根据浏览器语言或旧缓存强制跳转。`/team-zh/`、`/research-zh/`、`/publications-zh/`、`/news-zh/`、`/join-us-zh/` 和原来的成员中英文地址继续有效。英文校友、生活等新增栏目位于 `/en/alumni/`、`/en/life/` 等对应地址。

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

表单保留英文原文，不自动翻译。编辑的中文内容与英文有出入时，应再更新对应英文原文。英文科研资料读取同一组 JSON 中的 `en` 字段及原 `*_en.mdx`；英文方向图说明、新闻短标题等展示文字见 `assets/content/english.json`，界面用语见 `scripts/i18n.mjs`。新增成员未提供英文履历时会回退到已有资料，不编造履历。

Proteus（`J30`）仅公开题名、截图确认的完整署名及 ACM TOS 录用信息，保留 `Zhirong Shen*` 的原标记。按实验室要求归入 2027 年，不单开“已录用”分组，书目仍保留 Accepted 状态。`news-proteus-tos` 日期 `2026-12` 为官网公告月份。应实验室要求不上传全文、摘要、论文截图或配图，也不添加猜测的 DOI／arXiv 链接。

展示字段 `publicationStatus: "accepted"` 用于无出版年份的录用条目；`fullTextStatus: "not-public"` 显示中英文未公开提示，并关闭默认的 arXiv 题名检索入口。以后允许公开时，再更新状态与真实链接。`homepageOrder` 越小越靠前，首页选登仍保持 6 篇；新闻 `relatedPaperIds` 可精确指定相关论文，避免仅按作者匹配而关联到其他工作。原 `paper_id`、成员 `publications.group` 及 Gatsby 数据结构继续保留。

按实验室确认的维护规则，个人主页展示该成员参与的全部实验室论文，不限第一作者。新版通过书目中的完整作者名单自动匹配，各成员的原 `publications.group` 继续保留供旧架构使用。Proteus（`J30`）已解除此前临时的个人主页排除设置，并补入周书悦、陈德芳、卢佳豪、吴镕龙、沈志荣五人的原论文关联；不会为没有成员资料的站外合作者编造个人主页。题名、作者及录用信息可公开，全文、摘要及论文配图仍暂不公开。

已有 `paper_id`、`slug`、`site_id` 是关联与地址标识，不要随意重命名。新增论文和成员在表单中会自动获得标识。直接新增新闻时建议添加不重复的 `site_id`（如 `news-2027-01-visit`）；省略时使用日期和原文的哈希，后续改正文可能改变详情地址。

没有维护两份成员、论文或新闻清单；`display.json` 只补充按原 ID 关联的显示字段。原 JSON 发生新增、修改或删除时，下次构建会读取变化。已迁入的论文图及补充 DOI 保留来源记录；同名会议和期刊论文分开关联。

## 接入方式

1. `gatsby-node.js` 保留原 GraphQL schema，并接入 `site-refresh/gatsby.cjs`。
2. 构建前读取原 JSON/MDX，生成中文页面上下文和本地资源。
3. Gatsby 使用 `src/components/academic/page.jsx` 同时生成中英文正式 HTML、页面数据和站点地图。原英文组件源码保留供历史参考，原英文路由已由同一新版模板接管。
4. 原 `Gatsby Publish` 工作流仍在 main 更新和每天定时时执行，将 `public/` 发布到 master。PR 的新增检查只构建和验证，不部署。

`site-refresh/.work/gatsby/`、`static/academic/` 和本地编辑工具的草稿、备份、生成页均为派生文件，不提交。表单、内容 JSON 和维护文档不作为公开页面复制进 `public/academic/`。

运行 `npm run check:refresh` 检查数据适配、中文表单往返及英文保留；构建后运行 `npm run check:refresh -- --built` 再检查输出路由、链接、图片和字体资源。

可选的论文分类浏览器检查：`python site-refresh/scripts/check-publication-categories.py --base http://127.0.0.1:9000 --output navigation-check/categories`，也可用 `--chrome` 指向本机 Chrome。检查两类论文数量、原 ID、嵌套年份的空状态、中英筛选保留、原图查看、重置和无脚本阅读，默认保存 1440px/390px 的截图与报告。

交互脚本通过 React 页面生命周期调用 `window.iSysWebsite.mount(root, language)`，显式使用页面语言，卸载时移除事件监听和图片弹窗。不要在换页时重新插入异步脚本，也不要依赖尚未更新的 `html.lang` 判断语言。语言切换的固定目标在 `data-language-target` 中，筛选与锚点只影响最终链接。

可选浏览器回归检查：安装 Python 的 `playwright` 并安装 Chromium 后，启动构建预览，再执行 `python site-refresh/scripts/check-navigation.py --base http://127.0.0.1:9000 --output navigation-check`。`--chrome` 可指定本机 Chrome。测试在同一浏览器文档中连续切换全部中英文路由，覆盖 1440px/390px、计数语言、弹窗清理、真实语言按钮、筛选、前进后退和手机导航；仅逐页刷新无法发现此次生命周期问题。输出目录包含截图和 JSON 结果，不需要作为网站依赖安装 Python。

回退改版时撤销源分支的改版提交，再走原构建流程。不要手工覆盖 master；原工作流每天会重新生成它。
