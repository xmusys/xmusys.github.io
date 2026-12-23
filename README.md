# iSys 实验室 · iSys Laboratory

厦门大学信息学院实验室网站。

**继续补图：**从共同作者公开完整稿直接裁取 C34 ChameleonEC Figure 7（PDF 第 5 页）；从 SC26 官方 Chisa 报告第 20 页提取作者明确标为 paper Fig. 12 的原嵌入图片。真实配图现在为 **53/72**（会议 32、期刊 21），旧图不覆盖、布局不变、Proteus 不公开。下方 51/72 为上一轮统计。非 2027 年尚有 17 篇缺图，见 [待补清单](site-refresh/FIGURE_GAPS.md)。

**期刊出版年份：**已按出版社登记的 DOI 元数据补全 J20–J29 十篇旧条目的年份、卷期和页码，移除已发表论文过时的 Accepted 记法。72 篇均有年份；Proteus 继续按实验室要求列入 2027。归档采用正式卷期年份，核对依据与 online/print 日期差异记录在 `site-refresh/assets/content/publication-years.json`。

**论文展示更新：**会议论文在前、期刊论文在后，各类内按年份倒序。参考 MAC 论文页采用左侧论文原图、右侧作者—题名—出处—资源链接的排版，并适配手机。72 篇中已有 53 篇配置可核验的论文内图/表（会议 32、期刊 21）。保留图号、出处与署名，原有真实图不覆盖。非 2027 年尚有 17 篇需要可读取原文；2027 年 C42 暂不补图，Proteus 继续不公开。完整题名与原因见 [待补图清单](site-refresh/FIGURE_GAPS.md)，图片出处保存在 `site-refresh/assets/content/paper-figures.json`。临时附件目录 `site-refresh/temp_r/` 已忽略，不提交。

## 中文新版与维护

**默认语言与个人论文：**根地址 `/` 直接显示英文首页，中文首页固定为 `/home-zh/`，旧英文入口 `/en/` 继续有效。各语言导航和标识返回同语言首页，切换按钮仍对应当前栏目、成员或新闻。个人主页列出该成员参与的全部实验室论文，不限第一作者；Proteus 已同步到五位实验室作者的中英文主页，全文和论文配图仍暂不公开。以下旧入口说明为历史记录，以本段和 `site-refresh/README.md` 为准。

名称统一为“iSys 实验室 / iSys Laboratory”。中英交互按当前 Gatsby 页面的语言初始化；离开页面时清理监听器和图片弹窗，避免连续换页后语言串用或弹窗累积。无需刷新才能切换。

**当前中英文界面更新：**中英文首页、全部栏目、新闻和个人主页已使用同一新版模板。页眉右侧的 English/中文切换到当前页面对应版本，并保留论文筛选和锚点；原中英文地址继续有效。导航按中文/英文双行排列。字体字号参考 MAC 实测后统一收紧，覆盖所有页面；拉丁字母使用本地 Open Sans，中文使用本地 Noto Sans SC。当前字号规则集中在 `site-refresh/assets/css/typography.css`。

新版沿用 Gatsby 5、原 JSON/MDX 数据、GitHub Actions 及 `master` 发布分支。默认[英文首页](https://xmusys.github.io/)与[中文首页](https://xmusys.github.io/home-zh/)均为真实静态页面；旧英文入口 [/en/](https://xmusys.github.io/en/)、原中文栏目及成员地址保持有效。工作流、依赖版本和原中英文数据结构保持原样，英文简介已按中文已核实内容同步。

- 运行环境：Node.js 20，与原工作流一致。先执行 `npm ci`，再执行 `npm run build` 和 `npm run serve`。
- 表单维护：执行 `npm run edit:content`，打开 `http://127.0.0.1:4181/editor/`。保存会同步原来的 JSON/MDX，保留英文内容、未知字段和成员路径；工具只在本机运行，不上传后台或账号。
- 直接维护：仍编辑原来的 `src/assets/data/`。论文来源为 `publications/*.json`，成员为 `team/team.json`，新闻为 `news/news.json`，简介为 `home/home_zh.mdx`。新增新闻保留稳定 `site_id`；未填写时构建器会给出固定哈希地址。
- 论文配图、公开全文链接和首页选登等展示字段位于 `site-refresh/assets/content/display.json`，按原论文 `paper_id`、成员 `slug`、新闻 `site_id` 关联。已有新闻的 `site_id` 不要改动。
- 新版样式和插图在 `site-refresh/assets/`。构建适配层通过 Gatsby 生命周期创建正式页面，原 GraphQL schema、原英文组件和图片处理链保留；生成资源放在 `static/academic/`，不提交构建输出。
- 回退时在源分支撤销本次改版提交，再由原工作流重新构建发布。不要直接改 `master`，每日定时发布会覆盖手工修改。

详细说明见 [接入与维护](site-refresh/README.md)。下面保留原维护文档，原文中的英文首页 `/` 与当前默认入口一致。

---

> 页面基于 [Gastsby](https://www.gatsbyjs.com/) 构建，部署于 [GitHub Pages](https://pages.github.com/) 
>
> - 编辑指南
>   - 加入仓库，直接在代码仓库中编辑
>   - 或克隆到本地后进行修改，然后推送到 main 分支
> - 部署时机
>   - 更新 main 分支时
>   - 每天零点固定部署一次
>
> - 下面是具体介绍，介绍分为 
>   - **目录结构**
>   - **网站信息**
>   - **介绍、新闻、论文、成员、图片** 五个部分
>   - **注意事项**

---

## 目录结构 

> **`src/assets/`** 这里是存放数据的目录
> 
> **`templates/`** 这里是存放模版的目录
> 
> 目录结构如下：

- 📄 `gatsby-config.js` - `网站配置`
- 📁 `src` - `源代码`
    - 📁 `assets` - `数据根目录`
        - 📁 `images` - `图片`
            - 📁 `home` - `首页轮播图`
            - 📁 `team` - `成员照片`
        - 📁 `data` - `数据`
            - 📁 `home` - `首页介绍`
                - 📄 `home_en.mdx` - `英文`
                - 📄 `home_zh.mdx` - `中文`
            - 📁 `join_us` - `加入我们`
                - 📄 `join_us_en.mdx` - `英文`
                - 📄 `join_us_zh.mdx` - `中文`
            - 📁 `research` - `研究领域`
                - 📄 `research_en.mdx` - `英文`
                - 📄 `research_zh.mdx` - `中文`
            - 📁 `news` - `新闻`
                - 📄 `news.json` - `新闻`
            - 📁 `publications` - `论文`
                - 📄 `conference_papers.json` - `会议论文`
                - 📄 `journal_papers.json` - `期刊论文`
            - 📁 `team` - `成员`
                - 📄`team.json` - `现团队成员`
                - 📄`alumni.json` - `已毕业校友`
- 📁 `templates` - `参考模版:jin`
    - 📄 `min-news.json` - `最小新闻模版`
    - 📄 `min-paper.json` - `最小论文模版`
    - 📄 `min-alumni.json` - `最小校友模版`
    - 📄 `min-team.json` - `最小团队成员模版`
    - 📄 `full-news.json` - `完整新闻模版`
    - 📄 `full-paper.json` - `完整论文模版`
    - 📄 `full-alumni.json` - `完整校友模版`
    - 📄 `full-team.json` - `完整团队成员模版`

---

## 网站信息

在 `gatsby-config.js` 文件中，可以配置网站的基本信息如下

- `title`：网站标题
- `description`：网站介绍
- `keywords`：网站关键词

```javascript
module.exports = {
  siteMetadata: {
    title: `ERAS Research Group`,
    siteUrl: `https://xmusys.github.io/`,
    description: `Efficient, Reliable, and Advanced System Research Group`,
    keywords: `System Research`,
  },
}
```

---

## 1、介绍：`📁Home`、`📁Join Us`、`📁Research`

后缀 `.mdx` 的都是使用 `Markdown` 编写，需要修改时可以直接替换文本



- **首页介绍：📄 `home_zh.mdx`  和 📄 `home_en.mdx`**

```markdown
# 欢迎来到 ERAS 研究小组！

*高效、可靠、先进的系统研究小组*

ERAS 研究小组由沈志荣副教授负责，聚焦于智能存储系统的研究，主要研究内容包括基于纠删码的高可靠存储和高效访问技术，新兴存储器件的容错和性能优化，以及KV存储系统。

在过去三年中，我们团队在国际会议和权威期刊上发表了十多篇论文，包括 USENIX ATC、HPCA、INFOCOM 和 IEEE TC。此外，我们还获得了国家自然科学基金等国家级资助，并与阿里巴巴、华为等知名公司建立了合作关系。

<HomeCarousel />
```

> 其中 `<HomeCarousel />` 是轮播图，可以调整排版，如：

```markdown
# 欢迎来到 ERAS 研究小组！

*高效、可靠、先进的系统研究小组*

ERAS 研究小组由沈志荣副教授负责，聚焦于智能存储系统的研究，主要研究内容包括基于纠删码的高可靠存储和高效访问技术，新兴存储器件的容错和性能优化，以及KV存储系统。

<HomeCarousel />

在过去三年中，我们团队在国际会议和权威期刊上发表了十多篇论文，包括 USENIX ATC、HPCA、INFOCOM 和 IEEE TC。此外，我们还获得了国家自然科学基金等国家级资助，并与阿里巴巴、华为等知名公司建立了合作关系。
```



- **加入我们的介绍：📄 `join_us_zh.mdx` 和 📄 `join_us_en.mdx`**

> 其中 `<EmailIcon />` 和 `<PositionIcon />` 分别是 邮箱图标 📧 和 位置图标📍
>
> 之后有需要的话，还可以添加 `<PhoneIcon />` 电话图标 📞

```markdown
# 加入我们

**我们团队的研究目标是为大型存储系统和数据中心设计和构建安全可靠的技术，如果您对我们的研究课题感兴趣，欢迎与沈志荣联系！**

- 对有志于攻读硕士或博士学位的同学，可以尽早与我们联系。
- 我们欢迎对系统和内存研究感兴趣的本科生。
- 我们团队有博士后名额，详情请联系沈志荣。

---

# 联系方式

<EmailIcon /> zhirong.shen2601@gmail.com, shenzr@xmu.edu.cn

<PositionIcon /> 厦门市翔安区厦门大学翔安校区西部片区3号楼101
```



- **研究领域的介绍：📄 `research_zh.mdx` 和 📄 `research_en.mdx`**

> 没有附加的东西，是 `Markdown` 格式的纯文本，可以直接修改

```markdown
# 研究领域

## 新兴存储芯片

- PM: LearnWD(HPCA'24), CacheKV (ICDE'23), ResEnc (IEEE TC)
- 3D-Flash: CC-Flash (SAC'23), ParaGC (ICCD'22), SpeedupGC (ICCD'23)

---

## 基于纠删码的容错技术

- 高效访问
- 高可靠存储

---
```

---

## 2、新闻：`📁News`

**📄 `news.json`**

- 完整模版

```json
{
    "date": "",
    "content": {
        "en": "",
        "zh": ""
    }
}
```

- 结构

```json
{
    "date": "日期，需要 yyyy-mm 的格式",
    "content": {
        "en": "英文，新闻内容，支持 Markdown",
        "zh": "中文，新闻内容，支持 Markdown"
    }
}
```

- 例子

> 例子的 `[Ronglong](/rong-long-wu)` 是 `Markdown` 的链接语法，指向个人主页的链接，在**第四点 `4、Team` **或者最后的**注意事项**会提到，这里用于在新闻中指向个人简历主页

```json
{
    "date": "2024-5",
    "content": {
        "en": "Two papers have been accepted to USENIX ATC'24. Congratulations to [Ronglong](/rong-long-wu), [Shuyue](/shu-yue-zhou), and [Yijie](/yi-jie-zhong).",
        "zh": "两篇论文被 USENIX ATC'24 接收。祝贺 [吴镕龙](/rong-long-wu-zh)、[周书悦](/shu-yue-zhou-zh) 和 [钟一捷](/yi-jie-zhong-zh)。"
    }
},
```

---

## 3、论文：`📁Publications`

**📄 `conference_papers.json` 和 📄 `journal_papers.json`**

- 完整模版

```json
{
    "paper_id": "",
    "title": "",
    "authors": "",
    "publication": "",
    "links": [
        {"type": "paper", "url": ""},
        {"type": "slides", "url": ""},
        {"type": "code", "url": ""}
    ]
}
```

- 结构

```json
{
    "paper_id": "论文的唯一标识符，用于个人主页的快捷引用，会议论文为 ：C<序号>，期刊论文为：J<序号>",
    "title": "论文标题",
    "authors": "论文作者，支持 Markdown",
    "publication": "会议/期刊信息，支持 Markdown",
    "links": [
        {"type": "链接类型，支持下面这些，每个类型可以有很多项","url": "链接地址"},
        {"type": "paper", "url": "论文地址"},
        {"type": "slides", "url": "PPT地址，用作资源地址其实也行"},
        {"type": "code", "url": "代码地址"}
    ]
}
```

- 例子

```json
{
    "paper_id": "C33",
    "title": "UniMem: Redesigning Disaggregated Memory within A Unified Local-Remote Memory Hierarchy.",
    "authors": "Yijie Zhong, Minqiang Zhou, **Zhirong Shen**, Jiwu Shu",
    "publication": "In Proceedings of 2024 USENIX Annual Technical Conference (**USENIX ATC'24**), July 10-12, 2024. (AR: 77/488=15.8%)",
    "links": [
        {"type": "paper", "url": "https://github.com/shenzr"},
        {"type": "code", "url": "https://github.com/shenzr"},
        {"type": "code", "url": "https://gitee.com/shenzr"}
    ]
},
```

---

## 4、成员：`📁Team`

> 分为 **校友** 和 **实验室成员**

**校友 📄 `alumni.json`**

- 完整模版

```json
{
    "name": {
      	"en": "",
      	"zh": ""
    },
    "degree": {
        "en": "",
        "zh": ""
    },
    "year": "",
    "first_job": {
      	"en": "",
      	"zh": ""
    }
}
```

- 结构

```json
{
    "name": {
      	"en": "姓名，英文",
      	"zh": "姓名，中文"
    },
    "degree": {
        "en": "学位，英文",
        "zh": "学位，中文"
    },
    "year": "毕业年份",
    "first_job": {
      	"en": "毕业第一份工作，英文",
      	"zh": "毕业第一份工作，中文"
    }
},
```

- 例子

```Json
{
    "name": {
      "en": "Jianqiang Chen",
      "zh": "陈建强"
    },
    "degree": {
      "en": "Master",
      "zh": "硕士"
    },
    "year": "2024",
    "first_job": {
      "en": "Alibaba",
      "zh": "阿里巴巴"
    }
},
```



**实验室成员 📄 `team.json`**

> 字段解读：
> 
> **`slug`**：这个是个人主页的路径，一般是姓名的拼音加横杠，或者自定义，只要不太奇葩都行，
> - 当两个人的姓名为同音字时，这个字段可以防止个人主页的路径有冲突
> - 或者不想用姓名，可以拿来自定义自己的个人主页路径
> 
> 如 张三 `-> slug: san-zhang`，那么张三的
>
> - 中文个人主页在  `https://xmusys.github.io/san-zhang-zh` 下
> - 英文个人主页在 `https://xmusys.github.io/san-zhang` 下
>
> **`publications 下的 personal`**：结构同上面的 `3、Publications`，属于个人的但不在团队中的论文，唯一不同的是没有 `paper_id` 字段

- 完整模版

```json
{
    "name": {
        "en": "",
        "zh": ""
    },
    "slug": "",
    "photo": "",
    "degree": "",
    "position": {
        "en": "",
        "zh": ""
    },
    "links": [
        { "type": "email", "url": "" },
        { "type": "google_scholar", "url": "" },
        { "type": "github", "url": "" },
        { "type": "homepage", "url": "" }
    ],
    "about_me": {
        "en": "",
        "zh": ""
    },
    "education": {
        "en": [],
        "zh": []
    },
    "publications": {
        "group": [],
        "personal": [
            {
                "title": "",
                "authors": "",
                "publication": "",
                "links": [
                    { "type": "paper", "url": "" },
                    { "type": "slides", "url": "" },
                    { "type": "code", "url": "" }
                ]
            }
        ]
    },
    "major_awards": {
        "en": [],
        "zh": []
    }
}
```

- 结构

```json
{
    "name": {
        "en": "姓名，英文",
        "zh": "姓名，中文"
    },
    "slug": "个人主页的路径, 看上面的介绍，或者最后的注意事项也有具体介绍",
    "photo": "个人照片的文件名（无扩展名），比如 xiao_hong，对应 src/assets/images/team/xiao_hong.jpg，下面的图片目录介绍有具体介绍",
    "degree": "当前学历，用于 team 页面中成员的分类，可选的值只能是 'Faculty | Postdoc | PhD Student | MS Student' 其中一个",
    "position": {
        "en": "身份，比如 Professor",
        "zh": "身份，比如 教授"
    },
    "links": [
        { "type": "个人链接类型，支持下面这些，每种类型可以多项", "url": "链接地址" },
        { "type": "email", "url": "邮箱链接" },
        { "type": "google_scholar", "url": "谷歌学术链接" },
        { "type": "github", "url": "Github链接" },
        { "type": "homepage", "url": "个人主页链接" }
    ],
    "about_me": {
        "en": "自我介绍，英文，支持 Markdown",
        "zh": "自我介绍，中文，支持 Markdown"
    },
    "education": {
        "en": [
            { "degree": "学历", "major": "主修科目、学校等", "period": "开始时间 - 结束时间" }
        ],
        "zh": [
            { "degree": "学历", "major": "主修科目、学校等", "period": "开始时间 - 结束时间" }
        ]
    },
    "publications": {
        "group": [
            "引用团队论文中的 paper_id，算是一个快捷方式"
        ],
        "personnal": [
            {
                "title": "论文标题，这里的格式都和前面的 3、Publications 里面定义的一样",
                "authors": "论文作者，支持 Markdown",
                "publication": "会议/期刊信息，支持 Markdown",
                "links": [
                    {"type": "链接类型，支持下面这些，每个类型可以有很多项","url": "链接地址"},
                    {"type": "paper", "url": "论文地址"},
                    {"type": "slides", "url": "PPT地址，用作资源地址其实也行"},
                    {"type": "code", "url": "代码地址"}
                ]
            }
        ]
    },
    "major_awards": {
        "en": [
            "主要奖项，英文"
        ],
        "zh": [
            "主要奖项，中文",
        ]
    }
}
```

- 例子

```Json
{
    "name": {
        "en": "Ronglong Wu",
        "zh": "吴镕龙"
    },
    "slug": "rong-long-wu",
    "photo": "rong_long_wu",
    "degree": "PhD Student",
    "position": {
        "en": "PhD student",
        "zh": "博士生"
    },
    "links": [
        { "type": "email", "url": "mailto:rlwoo@stu.xmu.edu.cn" }
    ],
    "about_me": {
        "en": "I am Ronglong Wu, a Ph.D. student at the School of Informatics, Xiamen University, advised by Prof. Zhirong Shen. I earned my B.S. degree from Xiamen University in 2021. My research focuses on building an efficient and reliable memory system.",
        "zh": "我是吴镕龙，厦门大学信息学院的博士生，导师是沈志荣教授。我于2021年获得厦门大学的学士学位。我的研究方向是构建高效可靠的内存系统。"
    },
    "education": {
        "en": [
            { "degree": "M.S - Ph.D.", "major": "School of Informatics, Xiamen University", "period": "2021 - Present" },
            { "degree": "B.S.", "major": "School of Informatics, Xiamen University", "period": "2017 - 2021" }
        ],
        "zh": [
            { "degree": "硕士 - 博士", "major": "厦门大学信息学院", "period": "2021 - 至今" },
            { "degree": "学士", "major": "厦门大学信息学院", "period": "2017 - 2021" }
        ]
    },
    "publications": {
        "group": [
            "C32", "C30",
            "J22"
        ],
        "personal": []
    },
    "major_awards": {
        "en": [
            "IEEE HPCA Travel Grant, 2024",
            "Outstanding Undergraduate Student, Xiamen University, 2021"
        ],
        "zh": [
            "IEEE HPCA 2024会议旅行资助",
            "厦门大学优秀本科生，2021年"
        ]
    }
}
```

---

## 5、图片：`📁Images`

- **📁 `home` - `首页轮播图`**
  - 这里存放首页的轮播图，没限制
- **📁 `team` - `成员照片`**
  - 这里存放成员的照片，然后在 `team.json` 中指定成员的照片文件名就行
  - 比如 `team.json` 的字段 `photo` 为 `xiao_hong`，那么 该文件夹下应有 `xiao_hong.[jpg/png/...]` 这图片文件

---

## 🔔注意事项

> 有出问题找我 248619945@qq.com 😗

### 最小模版

> 在添加 **新闻、论文、成员** 时
>
> 上面的介绍都有定义模版，叫做 **完整模版**，是因为它用到了**所有的功能**，但是和这里的不一样
> 
> 下面是最基本的模版，称作 **最小模版**，这里的这些字段 **只能增加或置空，但不能删除**，因为字段不足可能会发生错误
>
> 如果发生错误，请对比此次添加的数据是否删除了某些项
>
> 总之  **最小模版<= 数据字段 <= 完整模版**
>
> **最小模版文件 (min-?.json)** 和 **完整模版文件 (full-?.json)** 都放在顶级文件夹 `/templates` 下
>
> 所以一般来说，复制原来已经有的东西，然后在上面修改就行，如果需要添加新的东西再去看完整版本，如果报错说明可能删除了最小版本包含的东西
>


- 📄 `min-news.json`

```json
{
    "date": "",
    "content": {
        "en": "",
        "zh": ""
    }
}
```

- 📄 `min-paper.json`

```json
{
    "title": "",
    "authors": "",
    "publication": "",
    "links": []
}
```

- 📄 `min-alumni.json`

```json
{
    "name": {
      	"en": "",
      	"zh": ""
    },
    "degree": {
        "en": "",
        "zh": ""
    },
    "date": "",
    "first_job": {
      	"en": "",
      	"zh": ""
    }
}
```

- 📄 `min-team.json`

```json
{
    "name": {
        "en": "",
        "zh": ""
    },
    "slug": "",
    "photo": "",
    "degree": "",
    "position": {
        "en": "",
        "zh": ""
    },
    "links": [],
    "about_me": {
        "en": "",
        "zh": ""
    },
    "education": {
        "en": [],
        "zh": []
    },
    "publications": {
        "group": [],
        "personal": []
    },
    "major_awards": {
        "en": [],
        "zh": []
    }
}
```

### 个人主页

- 个人主页的路径是需要在自己的数据 (`team.json`) 中 `slug` 字段定义的（防止姓名冲突）
- 定义之后
    - 中文个人主页：`https://xmusys.github.io/{slug}-zh`
    - 英文个人主页：`https://xmusys.github.io/{slug}`
- 那么在 Markdown 中可以这样使用（别忘了前面的斜杠）
    - `[张三](/san-zhang-zh)` 导航到 `https://xmusys.github.io/san-zhang-zh`
    - `[San Zhang](/san-zhang)` 导航到 `https://xmusys.github.io/san-zhang`

### Markdown 支持

> 保留这个功能，是因为以下需求
> 
> - 无法自动化，需要手动的情况
>   - 个人主页的论文，会自动使用个人的姓名自动加粗论文中的作者，如果使用了不同的笔名，姓名和笔名不匹配，需要自己手动加粗
>   - 新闻列表中，想要添加个人主页的链接，因为重名、只写名而没写姓等情况，会导致姓名不匹配或者冲突，需要自己添加个人主页的链接：看上一点 **个人主页**，并且参考已有新闻内容
> - 想添加链接、粗体等额外样式
>   - 例如：给新闻中的东西，论文中的作者，个人介绍中的东西 添加链接什么的

- 支持的部分（只要有大段的文字都支持，或者看上面的介绍（`Ctrl+F 搜索 Markdown`））
    - **Home、 Join Us、Research**
    - 新闻的 **内容**
    - 论文的 **作者、会议/期刊信息**
  - 成员的 **自我介绍、论文(作者、会议/期刊信息)、主要奖项**
- 常用用法
  - 链接：`[San Zhang](/zhang-san)` / `[张三](/zhang-san-zh)`（链接到个人主页，记得在前面加斜杠）
  - 斜体：`*ERAS Research Group*` 
  - 粗体：`**Author: Zhang San**` （论文作者加粗）
  - 标题：`# Welcome to ERAS Research Group`
  - 列表：`- research item` （研究领域列表、加入我们页面的指南列表）
