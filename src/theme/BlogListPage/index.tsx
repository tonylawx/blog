import React, {useMemo, useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import {useDateTimeFormat} from '@docusaurus/theme-common/internal';
import BlogLayout from '@theme/BlogLayout';
import SearchMetadata from '@theme/SearchMetadata';
import type {Props} from '@theme/BlogListPage';

type CategoryKey =
  | 'all'
  | 'usMarketDaily'
  | 'financeWeekly'
  | 'techWeekly'
  | 'aiPractice'
  | 'investing'
  | 'essays';

const CATEGORY_META: Array<{
  key: CategoryKey;
  en: string;
  zh: string;
}> = [
  {key: 'all', en: 'All Posts', zh: '全部文章'},
  {key: 'usMarketDaily', en: 'US Market Daily', zh: '美股每日分析'},
  {key: 'financeWeekly', en: 'Finance Weekly', zh: '财经周报'},
  {key: 'techWeekly', en: 'Tech Weekly', zh: '科技周报'},
  {key: 'aiPractice', en: 'AI Practice', zh: 'AI 实战经验'},
  {key: 'investing', en: 'Investing', zh: '投资经验'},
  {key: 'essays', en: 'Essays', zh: '个人随笔'},
];

const INITIAL_PAGE_SIZE = 24;
const PAGE_INCREMENT = 24;

function resolveCategory(
  rawCategory: unknown,
  title: string,
): Exclude<CategoryKey, 'all'> {
  const normalized = typeof rawCategory === 'string' ? rawCategory.trim() : '';
  if (normalized === 'US Market Daily' || normalized === 'AI 美股分析师') {
    return 'usMarketDaily';
  }
  if (normalized === 'Finance Weekly' || normalized === '财经周报') {
    return 'financeWeekly';
  }
  if (normalized === 'Tech Weekly' || normalized === '科技周报') {
    return 'techWeekly';
  }
  if (normalized === 'AI Practice' || normalized === 'AI 实战经验') {
    return 'aiPractice';
  }
  if (normalized === 'Investing' || normalized === '投资经验') {
    return 'investing';
  }
  if (
    normalized === 'Essays' ||
    normalized === 'Personal Essays' ||
    normalized === '随笔' ||
    normalized === '个人随笔'
  ) {
    return 'essays';
  }

  if (title.includes('财经周报') || title.toLowerCase().includes('finance weekly')) {
    return 'financeWeekly';
  }
  if (title.includes('科技周报') || title.toLowerCase().includes('tech weekly')) {
    return 'techWeekly';
  }
  if (title.includes('每日美股') || title.includes('美股市场')) {
    return 'usMarketDaily';
  }
  return 'essays';
}

function getCategoryLabel(key: Exclude<CategoryKey, 'all'>, isZh: boolean): string {
  const found = CATEGORY_META.find((entry) => entry.key === key);
  if (!found) {
    return isZh ? '个人随笔' : 'Essays';
  }
  return isZh ? found.zh : found.en;
}

export default function BlogListPage(props: Props): ReactNode {
  const {metadata, items, sidebar} = props;
  const {
    i18n: {currentLocale},
  } = useDocusaurusContext();
  const isZh = currentLocale.startsWith('zh');

  const dateTimeFormat = useDateTimeFormat({
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('all');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_PAGE_SIZE);

  const listedEntries = useMemo(() => {
    return items
      .filter(({content}) => !content.metadata.unlisted)
      .map(({content}) => {
        const postMeta = content.metadata;
        const category = resolveCategory(
          postMeta.frontMatter?.category,
          postMeta.title,
        );
        return {
          permalink: postMeta.permalink,
          title: postMeta.title,
          description: postMeta.description,
          date: postMeta.date,
          readingTime: postMeta.readingTime,
          category,
        };
      });
  }, [items]);

  const countsByCategory = useMemo(() => {
    const counts: Record<CategoryKey, number> = {
      all: listedEntries.length,
      usMarketDaily: 0,
      financeWeekly: 0,
      techWeekly: 0,
      aiPractice: 0,
      investing: 0,
      essays: 0,
    };
    for (const entry of listedEntries) {
      counts[entry.category] += 1;
    }
    return counts;
  }, [listedEntries]);

  const filteredEntries = useMemo(() => {
    if (selectedCategory === 'all') {
      return listedEntries;
    }
    return listedEntries.filter((entry) => entry.category === selectedCategory);
  }, [listedEntries, selectedCategory]);

  const visibleEntries = filteredEntries.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredEntries.length - visibleEntries.length);

  const pageTitle = isZh ? '博客文章' : metadata.blogTitle || 'Blog';
  const pageDescription = isZh
    ? '美股每日市场复盘、财经与科技周报、AI 全栈工程实践、投资笔记与个人随笔。'
    : metadata.blogDescription ||
      'Daily US market commentary, finance & tech weeklies, AI full-stack engineering notes, investing reflections, and essays.';

  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page.blogListPage,
      )}>
      <PageMetadata title={pageTitle} description={pageDescription} />
      <SearchMetadata tag="blog_posts_list" />
      <BlogLayout sidebar={sidebar}>
        <header style={{marginBottom: '1.75rem'}}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}>
            <h1 style={{marginBottom: '0.5rem'}}>{pageTitle}</h1>
            <Link to="/blog/archive" style={{fontSize: '0.95rem', fontWeight: 500}}>
              {isZh ? '查看时间归档 →' : 'Browse full archive →'}
            </Link>
          </div>
          <p style={{opacity: 0.8, marginBottom: '1.25rem', maxWidth: '46rem'}}>
            {pageDescription}
          </p>
          <div
            role="tablist"
            aria-label={isZh ? '文章分类筛选' : 'Filter posts by category'}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}>
            {CATEGORY_META.filter(
              (cat) => cat.key === 'all' || countsByCategory[cat.key] > 0,
            ).map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(cat.key);
                    setVisibleCount(INITIAL_PAGE_SIZE);
                  }}
                  className={clsx(
                    'button button--sm',
                    active ? 'button--primary' : 'button--secondary',
                  )}
                  style={{fontWeight: active ? 600 : 500}}>
                  {isZh ? cat.zh : cat.en} ({countsByCategory[cat.key]})
                </button>
              );
            })}
          </div>
        </header>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            marginBottom: '2rem',
          }}>
          {visibleEntries.map((post) => {
            const formattedDate = dateTimeFormat.format(new Date(post.date));
            const readMinutes =
              typeof post.readingTime === 'number'
                ? Math.max(1, Math.round(post.readingTime))
                : null;
            return (
              <article
                key={post.permalink}
                className="card-interactive card padding--lg">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.5rem 0.85rem',
                    fontSize: '0.85rem',
                    opacity: 0.75,
                    marginBottom: '0.4rem',
                  }}>
                  <time dateTime={post.date}>{formattedDate}</time>
                  <span>·</span>
                  <span>{getCategoryLabel(post.category, isZh)}</span>
                  {readMinutes !== null && (
                    <>
                      <span>·</span>
                      <span>
                        {isZh ? `约 ${readMinutes} 分钟阅读` : `${readMinutes} min read`}
                      </span>
                    </>
                  )}
                </div>
                <h2 style={{fontSize: '1.25rem', marginBottom: '0.45rem'}}>
                  <Link
                    to={post.permalink}
                    style={{textDecoration: 'none', color: 'inherit'}}>
                    {post.title}
                  </Link>
                </h2>
                {post.description && (
                  <p style={{marginBottom: '0.75rem', opacity: 0.84, lineHeight: 1.6}}>
                    {post.description}
                  </p>
                )}
                <div>
                  <Link to={post.permalink} style={{fontSize: '0.9rem', fontWeight: 500}}>
                    {isZh ? '阅读全文 →' : 'Read article →'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {remainingCount > 0 && (
          <div style={{textAlign: 'center', marginBottom: '2rem'}}>
            <button
              type="button"
              className="button button--outline button--primary"
              onClick={() => setVisibleCount((prev) => prev + PAGE_INCREMENT)}>
              {isZh
                ? `加载更多文章（还有 ${remainingCount} 篇）`
                : `Load more articles (${remainingCount} remaining)`}
            </button>
          </div>
        )}
      </BlogLayout>
    </HtmlClassNameProvider>
  );
}
