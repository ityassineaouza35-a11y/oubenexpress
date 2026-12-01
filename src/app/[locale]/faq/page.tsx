import type {Metadata} from 'next';
import {Plus} from 'lucide-react';
import {SiteShell} from '@/components/site-shell';
import {CtaBand, PageHero, breadcrumbJsonLd, type Crumb} from '@/components/sections';
import {navigationCopy} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {pageMetadata} from '@/lib/site';
import {localeStaticParams, metadataLocale, pageLocale, type LocaleParams} from '@/lib/route';

export const generateStaticParams = localeStaticParams;
export const dynamicParams = false;

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const l = await metadataLocale(props);
  const p = pagesCopy[l].pages.faq;
  return pageMetadata(l, 'faq', p.metaTitle, p.description);
}

export default async function FaqPage(props: LocaleParams) {
  const l = await pageLocale(props);
  const t = pagesCopy[l];
  const p = t.pages.faq;
  const crumbs: Crumb[] = [{name: t.common.home, page: 'home'}, {name: navigationCopy[l].faq, page: 'faq'}];
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: l === 'en' ? 'en-CA' : 'fr-CA',
    mainEntity: p.groups.flatMap(group => group.items.map(([question, answer]) => ({'@type': 'Question', name: question, acceptedAnswer: {'@type': 'Answer', text: answer}}))),
  };
  const slug = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return <SiteShell locale={l} page="faq" jsonLd={[...breadcrumbJsonLd(l, crumbs), faqJsonLd]}>
    <PageHero locale={l} crumbs={crumbs} eyebrow={p.eyebrow} title={p.title} lead={p.lead} variant="light"/>
    <section className="section shell faq-layout">
      <nav className="faq-index" aria-label={p.title}>
        <ul>{p.groups.map(group => <li key={group.title}><a href={`#${slug(group.title)}`}>{group.title}</a></li>)}</ul>
      </nav>
      <div className="faq-groups">
        {p.groups.map(group => <section key={group.title} id={slug(group.title)} className="faq-group" aria-labelledby={`${slug(group.title)}-heading`}>
          <h2 id={`${slug(group.title)}-heading`}>{group.title}</h2>
          {group.items.map(([question, answer]) => <details key={question} className="faq-item">
            <summary><h3>{question}</h3><Plus size={18} strokeWidth={1.5} aria-hidden="true"/></summary>
            <p>{answer}</p>
          </details>)}
        </section>)}
      </div>
    </section>
    <CtaBand title={p.cta.title} body={p.cta.body} href={`/${l}/#contact`} label={t.common.contactUs}/>
  </SiteShell>;
}
