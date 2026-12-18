#!/usr/bin/env node
// @ts-nocheck
/**
 * Content SEO check: run before publishing a new article or project.
 *
 * Errors block publishing (invalid slug, missing title, missing cover file,
 * broken frontmatter). Warnings are suggestions the writer should fix.
 *
 * Usage: npm run seo:check
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import matter from 'gray-matter';

const root = process.cwd();
const contentDir = join(root, 'src', 'content');
const staticDir = join(root, 'static');

const errors = [];
const warnings = [];
const checked = [];

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return name.endsWith('.md') ? [full] : [];
  });
}

const chars = (value) => [...String(value ?? '')].length;

function checkFile(kind, file) {
  const rel = relative(root, file);
  const slug = basename(file, '.md');
  const raw = readFileSync(file, 'utf8');
  let parsed;
  try {
    parsed = matter(raw);
  } catch (error) {
    errors.push(`${rel}: frontmatter 解析失败 (${error.message})`);
    return;
  }
  const fm = parsed.data || {};
  const body = parsed.content || '';
  checked.push(rel);

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push(`${rel}: 文件名必须是英文小写/数字/连字符的 slug（当前 "${slug}"）`);
  }
  if (!String(fm.title ?? '').trim()) {
    errors.push(`${rel}: 缺少 title`);
  } else if (chars(fm.title) > 60) {
    warnings.push(`${rel}: title 偏长（${chars(fm.title)} 字），建议 60 字以内`);
  }

  const desc = fm.seoDescription || fm.description;
  if (!String(desc ?? '').trim()) {
    warnings.push(`${rel}: 没有 description/seoDescription（构建时会自动从正文提取，但建议手写 60-120 字）`);
  } else {
    const n = chars(desc);
    if (n < 20) warnings.push(`${rel}: description 偏短（${n} 字），建议 60-120 字`);
    if (n > 160) warnings.push(`${rel}: description 偏长（${n} 字），搜索引擎会截断，建议 160 字以内`);
  }

  const tags = Array.isArray(fm.tags) ? fm.tags : Array.isArray(fm.tech) ? fm.tech : [];
  if (!tags.length) warnings.push(`${rel}: 没有 tags/tech，关键词与相关推荐会偏弱`);

  if (kind === 'blog') {
    if (!fm.cover) {
      warnings.push(`${rel}: 没有 cover，列表与社交卡片会退回默认图`);
    } else {
      const coverPath = join(staticDir, String(fm.cover).replace(/^\//, ''));
      if (!existsSync(coverPath)) errors.push(`${rel}: cover 文件不存在 → ${fm.cover}`);
    }
    if (!/^#\s+\S/m.test(body)) warnings.push(`${rel}: 正文缺少一级标题 (# )`);
    const h2 = (body.match(/^##\s+/gm) || []).length;
    if (h2 < 2) warnings.push(`${rel}: 二级标题不足 2 个，至少用 2 个 ## 分节`);
    if (fm.draft === true) warnings.push(`${rel}: draft 为 true，发布前记得改成 false`);
    if (!fm.updated) warnings.push(`${rel}: 没有 updated（更新文章时补上，sitemap/JSON-LD 会用到）`);
  }
}

for (const kind of ['blog', 'lab', 'projects']) {
  for (const file of walk(join(contentDir, kind))) checkFile(kind, file);
}

console.log(`SEO 检查：共 ${checked.length} 个内容文件`);
if (warnings.length) {
  console.log(`\n警告 ${warnings.length} 条：`);
  for (const item of warnings) console.log('  - ' + item);
}
if (errors.length) {
  console.log(`\n错误 ${errors.length} 条：`);
  for (const item of errors) console.log('  - ' + item);
  process.exit(1);
}
if (!warnings.length) console.log('全部通过，无错误无警告。');
