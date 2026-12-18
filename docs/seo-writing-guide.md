# 写作与 SEO 指南

写给以后写文章/项目的人（和 Agent）。目标：新内容发布后能被搜索引擎通过关键词搜到，同时不破坏站点的内容真实性规则（见 `CONTENT_AUTHORSHIP_AUDIT.md`）。

## 一、自动做了什么

新文章不需要手动配置 SEO 标签，站点会自动生成：

1. `title`、`description`、canonical、Open Graph、Twitter Card、robots 由 `src/lib/components/common/Seo.svelte` 按页面输出。
2. 没写 `description` 时，加载器会用正文可见文字自动截取一段摘要（约 120 字）作为 meta description。
3. `keywords`/`tags` 会自动合并去重，写入 `<meta name="keywords">` 与 JSON-LD 的 `keywords`。
4. 文章页输出 `BlogPosting`（含 `headline`、`datePublished`、`dateModified`、`wordCount`、`timeRequired`、`articleSection`、`isPartOf`、`inLanguage`），并附带 `BreadcrumbList`。
5. 项目详情页输出 `SoftwareSourceCode`（含 `codeRepository`、`programmingLanguage`）；实验记录输出 `TechArticle`。
6. 博客列表/实验室列表输出 `CollectionPage` + `ItemList`；关于页输出 `ProfilePage`；首页输出 `WebSite`（含站内搜索 `SearchAction`）+ `Person`。
7. `sitemap.xml` 会自动包含全部博客文章与项目/实验详情页并带 `lastmod`；`feed.xml` 带分类与更新时间。

## 二、Frontmatter 字段

### 博客 `src/content/blog/*.md`

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| title | 是 | 文章标题，建议 30-60 字以内 |
| description | 建议 | 搜索摘要，60-120 字，写清楚这篇文章解决什么问题 |
| seoTitle | 可选 | 搜索引擎标题（和展示标题不同时才写） |
| seoDescription | 可选 | 优先于 description 用于 meta/OG |
| keywords | 可选 | 额外关键词数组，会和 tags 合并去重 |
| date | 是 | `YYYY-MM-DD` |
| updated | 更新时补 | 修改文章后填上，影响 sitemap/JSON-LD 的 dateModified |
| tags | 是 | 3-6 个，直接作为关键词 |
| category | 建议 | 分类，如 Security / Development |
| cover | 建议 | 16:9 图片，放在 `static/images/blog/<slug>/cover.webp` |
| language | 否 | 默认 zh-CN |
| draft | 是 | 写完改 false 才会发布 |
| slug | 否 | 默认取文件名 |

### 实验室/项目 `src/content/{lab,projects}/*.md`

同上，project 使用 `tech` 代替 `tags`，并支持 `github`、`demo`（会进入 JSON-LD 的 `codeRepository` / `url`）。项目详情页路由为 `/lab/{slug}`。

## 三、写一篇新文章的标准流程

1. 生成骨架（自动填好 frontmatter、关键词、日期、封面路径）：
   ```bash
   npm run new:post -- --title "文章标题" --slug "my-post" --tags "Security,Windows" --category "Security"
   ```
2. 补 `description`（60-120 字）、`keywords`、`seoDescription`（可选）、封面（16:9 WebP 放 `static/images/blog/<slug>/cover.webp`）。
3. 正文结构：一个 `# H1`，至少 2 个 `## H2` 分节，标题层级不要跳级。
4. 关键词自然出现在标题、第一段、至少一个小标题和结尾；不要堆砌。
5. 内链：正文里链接到站内相关文章（`/blog/xxx`）或项目（`/lab`、`/lab/xxx`），帮助搜索引擎理解关联。
6. 图片写有意义的 alt 文本（`![说明](/images/...)`）。
7. 检查：`npm run seo:check`（必须 0 error），然后 `npm run check`、`npm run build`、9 个测试套件。
8. 把 `draft` 改为 `false`，提交推送。

## 四、SEO 检查脚本会管什么

`npm run seo:check`（已接入 `npm run check`）会扫描 `src/content` 下全部文件：

- 错误：slug 非法、缺 title、cover 文件不存在、frontmatter 解析失败。
- 警告：title 过长、description 缺失或过短/过长、没有 tags、缺少 H1、H2 不足 2 个、draft 未关、缺 updated。

## 五、红线

- 不编造作者经历、项目成果、用户数量等（见 `CONTENT_AUTHORSHIP_AUDIT.md`）。
- 恶意域名一律去混淆（`hxxp` + `[.]`），不出现可点击的恶意链接。
- 有新内容后记得补 `updated` 并重新部署，sitemap 与 feed 才会刷新。
