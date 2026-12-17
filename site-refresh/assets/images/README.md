# 图片维护说明

当前原创方向图采用白底、实色与深色轮廓的技术插图风格，不再使用淡色卡片。蓝色表示数据或器件、青色表示处理或传输、橙色表示校验或变化部分；图形是概念说明，不代表定量实验。`draw_research_figures.py` 可重建全部 4 张图；真实论文图保持不变。

2026-12-15 更新：`research-overview.svg` 与 `research/` 下 3 张方向图已重画，属于原创技术概念图，可用 `python scripts/draw_research_figures.py` 重建。它们说明器件、数据保护和系统主题，不包含实验数据。`papers/` 下 38 张 WebP 来自对应论文原文，来源和图号见 `assets/content/paper-figures.json`；没有使用方向图冒充论文图。论文图用无损 WebP 保留原图颜色、文字和线条，全部约 2.3 MB。

日常维护优先使用本地编辑工具上传图片并填写图注/来源；不要改自动生成的 JS。仅需按已有坐标重新提取时，开发者在准备对应 PDF 后运行 `python scripts/extract_paper_figures.py --help`；此步骤需要 PyMuPDF 和 Pillow，网页运行和日常上传均不需要它们。来源清单描述本次 38 张提取图，表单后续替换图片不会自动改写历史提取记录。

2026-12-13 更新：`old-site/` 新增 18 张旧站头像与 2 张校园照片，详见该目录说明及 `CONTENT_MIGRATION.md`。A/B 首屏当前使用这两张本地校园照片，人物卡片也使用旧站头像。下列 SVG 保留为自制示意素材；方向图和毕业场景仍明确标注示意，不当作真实成果或合影。

早期占位 SVG 由本项目自行绘制，通过 `python scripts/create_placeholders.py` 可重新生成。它们不是厦门大学实景、校徽、实验室真实人员或研究成果；没有使用 ASC、MAC 的图片或品牌素材。新的方向概念图由独立脚本生成，不使用早期占位图替代。

- `hero-campus.svg`：A 方案横幅，建议替换为实验室自有横幅或合影。
- `hero-research.svg`：B 方案首屏，建议替换为自有科研场景图。
- `research-*.svg`：方向与论文配图占位，建议使用可公开的示意图。
- `research-overview.svg`：首页实验室简介配图。自行绘制的器件、数据保护和系统示意，用于解释研究主题，不是实验结果、硬件实拍或其他实验室图片。
- `member-placeholder.svg`：非真实人物头像占位。
- `life-*.svg`：交流、校园、毕业场景占位。
- `favicon.svg`：通用字母图标，不是校徽或正式实验室标识。

日常更换使用本地编辑表单；内容主文件为 `assets/content/site-data.json`，不要手改自动输出的 `site-data.js`。A/B 两张首屏图的位置在 `assets/js/site.js` 的 `hero()` 中；C 版布局由 `scripts/build_c.mjs` 生成。学校标识使用实验室确认的正式版本，不能把当前字母图标当作正式校徽。

建议方向图完整保留，照片优先使用 WebP/JPEG；不使用在线图片占位服务。图片中重要信息同时保留为正文。避免上传未确认可公开的照片、姓名或毕业去向。
