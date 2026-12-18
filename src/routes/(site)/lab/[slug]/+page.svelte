<script lang="ts">
  import Seo from '#lib/components/common/Seo.svelte';
  import { breadcrumbJsonLd, projectJsonLd, techArticleJsonLd } from '#lib/seo/meta';
  import { collectKeywords, pickSeoDescription, pickSeoTitle, readingTimeIso } from '#lib/seo/content';
  import { useI18n } from '#lib/i18n';
  import MarkdownContent from '#lib/components/content/MarkdownContent.svelte';
  let { data } = $props();
  const i18n = useI18n();
  const statusKeys: Record<string, string> = {
    researching: 'lab.researching',
    done: 'lab.done'
  };

  const isProject = $derived(
    data.lab.data.kind === 'project' || Boolean(data.lab.data.github || data.lab.data.demo)
  );
  const keywords = $derived(
    collectKeywords({
      title: data.lab.data.title,
      description: data.lab.data.description,
      tags: data.lab.data.tags,
      keywords: data.lab.data.keywords
    })
  );
  const seoTitle = $derived(pickSeoTitle(data.lab.data));
  const seoDescription = $derived(pickSeoDescription(data.lab.data, data.lab.searchText ?? ''));
</script>

<Seo
  title={`${seoTitle} — ${i18n.t('page.lab')} — Xiaozhe`}
  description={seoDescription}
  path={`/lab/${data.lab.slug}`}
  type="article"
  published={data.lab.data.date}
  modified={data.lab.data.updated}
  tags={keywords}
  keywords={keywords}
  language="zh-CN"
  jsonLd={[
    isProject
      ? projectJsonLd({
          title: seoTitle,
          description: seoDescription,
          path: `/lab/${data.lab.slug}`,
          github: data.lab.data.github,
          demo: data.lab.data.demo,
          tech: data.lab.data.tags,
          published: data.lab.data.date,
          modified: data.lab.data.updated
        })
      : techArticleJsonLd({
          title: seoTitle,
          description: seoDescription,
          path: `/lab/${data.lab.slug}`,
          published: data.lab.data.date,
          modified: data.lab.data.updated,
          tags: keywords,
          wordCount: data.lab.wordCount,
          timeRequired: readingTimeIso(data.lab.readingTime),
          language: 'zh-CN'
        }),
    breadcrumbJsonLd([
      { name: 'Xiaozhe', path: '/' },
      { name: i18n.t('page.lab'), path: '/lab' },
      { name: data.lab.data.title, path: `/lab/${data.lab.slug}` }
    ])
  ]}
/>

<article class="lab-detail mx-auto pb-24 pt-5 lg:pt-7">
  <header class="lab-detail-header">
    <div class="page-kicker font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">{i18n.t('page.lab')} / {i18n.t('lab.record')}</div>
    <h1 class="mt-3 text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">{data.lab.data.title}</h1>
    <p class="mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">{data.lab.data.description}</p>
    <dl class="lab-detail-meta">
      <div><dt>{i18n.t('lab.statusLabel')}</dt><dd>{i18n.t(statusKeys[data.lab.data.status] ?? data.lab.data.status)}</dd></div>
      <div><dt>{i18n.t('lab.dateLabel')}</dt><dd>{data.lab.data.date || i18n.t('status.notAvailable')}</dd></div>
      <div><dt>{i18n.t('lab.formatLabel')}</dt><dd>{i18n.t(data.lab.data.status === 'done' ? 'lab.projectRecord' : 'lab.experimentNote')}</dd></div>
    </dl>
  </header>
  <MarkdownContent html={data.lab.html} className="prose lab-prose mt-12" />
</article>
