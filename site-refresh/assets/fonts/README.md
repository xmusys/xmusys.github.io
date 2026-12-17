# 本地字体

当前中英文共同使用本地 Open Sans（拉丁字母）搭配 Noto Sans SC（中文）。MAC 页面测得的拉丁字体为 Open Sans；本项目将字体保存在本站，不在页面加载时请求 Google Fonts 或其他字体服务。Open Sans 许可见 [OpenSans-OFL.txt](OpenSans-OFL.txt)，文件 `open-sans-latin.woff2` 为可变字重拉丁子集，来源为 Fontsource 的 Open Sans variable latin 分发。中文字体及其许可保持如下。

`noto-sans-sc-academic.woff2` 来自 Noto Sans SC（思源黑体同源字体），随站点自托管，不向第三方字体服务发送请求。许可见 [OFL.txt](OFL.txt)。

- 上游：[Google Fonts / Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc)。
- 当前文件保留 400–600 的可变字重、GB2312 一级常用汉字、当前内容中的姓名与生僻字，以及常见拉丁字母、希腊字母和标点。
- 不在子集中的字符会使用系统的苹方、微软雅黑等字体补全；日常编辑无需重建字体。
- 仅在需要重新制作字体资源时，使用上游可变 TTF 和 `python scripts/subset_font.py --source <字体文件>`；这个可选开发步骤需要 fonttools 和 Brotli，网站运行与本地编辑工具没有这些依赖。
- CSS 字体别名为 `ERAS Sans`，采用 `font-display: swap`，字体加载期间仍可阅读。
