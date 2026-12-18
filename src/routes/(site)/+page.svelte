<script lang="ts">
  import Seo from '#lib/components/common/Seo.svelte';
  import { personJsonLd, websiteJsonLd } from '#lib/seo/meta';
  import SectionHeader from '#lib/components/common/SectionHeader.svelte';
  import PostItem from '#lib/features/blog/PostItem.svelte';
  import LabItem from '#lib/features/lab/LabItem.svelte';
  import { labProjects } from '#lib/features/lab/projects';
  import { useI18n } from '#lib/i18n';
  import SearchBox from '#lib/components/common/SearchBox.svelte';
  import { friendLinks } from '#lib/friends/links';
  import ContributionGraph from '#lib/features/github/ContributionGraph.svelte';

  let { data } = $props();
  const i18n = useI18n();
  const locale = i18n.locale;

  // A friend icon that fails to load simply reveals the placeholder behind it.
  function hideBrokenIcon(event: Event) {
    (event.currentTarget as HTMLImageElement).style.display = 'none';
  }
</script>

<Seo
  title={`${i18n.t('hero.title')} — Xiaozhe`}
  description={i18n.t('page.homeDescription')}
  path="/"
  keywords={['Xiaozhe', 'Xiaozhe Nice', '个人门户', 'Web', 'AI', 'Systems', 'Minecraft', 'SvelteKit']}
  language="zh-CN"
  jsonLd={[websiteJsonLd(i18n.t('page.homeDescription')), personJsonLd()]}
/>

<div data-locale={$locale}>
<section class="hero-grid">
  <div class="hero-copy">
    <div class="eyebrow">{i18n.t('hero.eyebrow')}</div>
    <h1 class:hero-title-zh={$locale === 'zh-CN'} class="hero-title">{i18n.t('hero.title')}</h1>
    <p class="hero-subtitle">{i18n.t('hero.subtitle')}</p>
    <div class="hero-tags">
      {#each ['Web', 'AI', 'Systems', 'Minecraft'] as tag}<a class="tag" href="/search">{tag}</a>{/each}
    </div>
    <div class="hero-actions">
      <a class="button-primary" href="/lab">{i18n.t('hero.ctaLab')} <i class="ri-arrow-right-up-line" aria-hidden="true"></i></a>
      <a class="button-secondary" href="/blog">{i18n.t('hero.ctaWriting')} <i class="ri-arrow-right-line" aria-hidden="true"></i></a>
    </div>
  </div>
  <ContributionGraph />
</section>

<div class="now-line"><strong>Now</strong>{i18n.t('home.now')}</div>

<SearchBox className="home-search" />

<nav class="quick-grid" aria-label={i18n.t('home.quick')}>
  <a class="quick-link" href="/blog"><span class="quick-link-label"><i class="ri-article-line" aria-hidden="true"></i>{i18n.t('home.quickWriting')}</span><span>↗</span></a>
  <a class="quick-link" href="/lab"><span class="quick-link-label"><i class="ri-flask-line" aria-hidden="true"></i>{i18n.t('home.quickLab')}</span><span>↗</span></a>
  <a class="quick-link" href="/status"><span class="quick-link-label"><i class="ri-pulse-line" aria-hidden="true"></i>{i18n.t('home.quickStatus')}</span><span>↗</span></a>
  <a class="quick-link" href="#friends"><span class="quick-link-label"><i class="ri-links-line" aria-hidden="true"></i>{i18n.t('home.quickFriends')}</span><span>↗</span></a>
</nav>

<section class="content-section">
  <SectionHeader title={i18n.t('section.writing')} icon="ri-article-line" href="/blog" action={i18n.t('section.viewAll')} />
  <div>{#each data.posts as post, index}<PostItem {post} index={index} />{/each}</div>
</section>

<section class="content-section">
  <SectionHeader title={i18n.t('section.lab')} icon="ri-flask-line" href="/lab" action={i18n.t('section.viewAll')} />
  <div class="lab-project-grid lab-project-grid-home">
    {#each labProjects.slice(0, 3) as project (project.url)}
      <LabItem {project} />
    {/each}
  </div>
</section>

<section class="content-section" id="friends">
  <SectionHeader title={i18n.t('friends.title')} icon="ri-links-line" />
  <p class="friends-description">{i18n.t('friends.description')}</p>
  <div class="friends-grid">
    {#each friendLinks as link}
      <a class="friend-card" href={link.url} target="_blank" rel="noreferrer">
        <span class="friend-icon">
          <i class="ri-global-line" aria-hidden="true"></i>
          {#if link.icon}
            <img src={link.icon} alt="" width="34" height="34" loading="lazy" decoding="async" onerror={hideBrokenIcon} />
          {/if}
        </span>
        <span class="friend-copy">
          <span class="friend-name">{link.name}<i class="ri-arrow-right-up-line" aria-hidden="true"></i></span>
          <span class="friend-desc">{link.description}</span>
        </span>
      </a>
    {/each}
  </div>
</section>
</div>
