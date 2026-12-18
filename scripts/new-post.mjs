#!/usr/bin/env node
// @ts-nocheck
/**
 * Scaffold a new blog post with SEO fields already filled in.
 *
 * Usage:
 *   npm run new:post -- --title "文章标题" --slug "my-post" --tags "Security,Windows" --category "Security"
 * Optional: --description "摘要" --keywords "关键词1,关键词2"
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  const key = argv[i];
  if (key.startsWith('--')) {
    const value = argv[i + 1] && !argv[i + 1].startsWith('--') ? (i += 1, argv[i]) : '';
    args[key.slice(2)] = value;
  }
}

const title = (args.title || '').trim();
if (!title) {
  console.error('缺少 --title');
  process.exit(1);
}

const slugSource = (args.slug || title).toLowerCase().trim();
const slug = slugSource
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');
if (!slug) {
  console.error('slug 为空：中文标题请显式提供 --slug，例如 --slug "my-post"');
  process.exit(1);
}

const root = process.cwd();
const outFile = join(root, 'src', 'content', 'blog', `${slug}.md`);
if (existsSync(outFile)) {
  console.error(`已存在：src/content/blog/${slug}.md`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const tags = (args.tags || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean);
const keywords = (args.keywords || tags.join(','))
  .split(/[,，]/)
  .map((s) => s.trim())
  .filter(Boolean);
const category = (args.category || '').trim();
const description = (args.description || '').trim();

const lines = ['---'];
lines.push(`title: ${JSON.stringify(title)}`);
lines.push(`description: ${JSON.stringify(description)}`);
lines.push(`date: "${today}"`);
lines.push('language: zh-CN');
if (tags.length) {
  lines.push('tags:');
  for (const tag of tags) lines.push(`  - ${JSON.stringify(tag)}`);
}
if (keywords.length) {
  lines.push('keywords:');
  for (const keyword of keywords) lines.push(`  - ${JSON.stringify(keyword)}`);
}
if (category) lines.push(`category: ${JSON.stringify(category)}`);
lines.push(`cover: /images/blog/${slug}/cover.webp`);
lines.push(`seoTitle: ${JSON.stringify(title)}`);
lines.push('seoDescription: ""');
lines.push('featured: false');
lines.push('draft: true');
lines.push('---');
lines.push('');
lines.push(`# ${title}`);
lines.push('');
lines.push('（用 2-3 句话写开场，把核心关键词自然放进第一段。写完删除这句。）');
lines.push('');
lines.push('## 一、背景与问题');
lines.push('');
lines.push('## 二、过程与分析');
lines.push('');
lines.push('## 三、结论');
lines.push('');

writeFileSync(outFile, lines.join('\n'), 'utf8');
mkdirSync(join(root, 'static', 'images', 'blog', slug), { recursive: true });

console.log(`已创建 src/content/blog/${slug}.md（draft: true，写完改 false 再发布）`);
console.log(`封面目录已建好：static/images/blog/${slug}/（放一张 16:9 的 cover.webp）`);
console.log('下一步：补 description/seoDescription/keywords，然后跑 npm run seo:check');
