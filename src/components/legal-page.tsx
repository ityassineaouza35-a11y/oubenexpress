import {SiteShell} from '@/components/site-shell';
import {PageHero, breadcrumbJsonLd, type Crumb} from '@/components/sections';
import type {Locale} from '@/i18n/content';
import {pagesCopy} from '@/i18n/pages';

export function LegalPage({locale, page}: {locale: Locale; page: 'privacy' | 'terms'}) {
  const t = pagesCopy[locale];
  const p = t.pages[page];
  const crumbs: Crumb[] = [{name: t.common.home, page: 'home'}, {name: p.title, page}];
  return <SiteShell locale={locale} page={page} jsonLd={breadcrumbJsonLd(locale, crumbs)}>
    <PageHero locale={locale} crumbs={crumbs} eyebrow={p.eyebrow} title={p.title} lead={p.description} variant="light"/>
    <article className="section shell legal-content">
      <p className="legal-updated">{p.updated}</p>
      {p.sections.map(([title, body], i) => <section key={title} aria-labelledby={`legal-${i}`}>
        <h2 id={`legal-${i}`}><span>{String(i + 1).padStart(2, '0')}</span>{title}</h2>
        <p>{body}</p>
      </section>)}
    </article>
  </SiteShell>;
}
