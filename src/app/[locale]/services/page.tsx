import type {Metadata} from 'next';
import {ArrowRight, Check} from 'lucide-react';
import {SiteShell} from '@/components/site-shell';
import {CtaBand, PageHero, Photo, breadcrumbJsonLd, type Crumb} from '@/components/sections';
import {navigationCopy} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {pageMetadata} from '@/lib/site';
import {localeStaticParams, metadataLocale, pageLocale, type LocaleParams} from '@/lib/route';

export const generateStaticParams = localeStaticParams;
export const dynamicParams = false;

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const l = await metadataLocale(props);
  const p = pagesCopy[l].pages.services;
  return pageMetadata(l, 'services', p.metaTitle, p.description);
}

export default async function ServicesPage(props: LocaleParams) {
  const l = await pageLocale(props);
  const t = pagesCopy[l];
  const p = t.pages.services;
  const n = navigationCopy[l];
  const crumbs: Crumb[] = [{name: t.common.home, page: 'home'}, {name: n.services, page: 'services'}];
  const formTypes = ['selling', 'purchasing', 'purchasing', 'distribution', 'supplier'];
  return <SiteShell locale={l} page="services" jsonLd={breadcrumbJsonLd(l, crumbs)}>
    <PageHero locale={l} crumbs={crumbs} eyebrow={p.eyebrow} title={p.title} lead={p.lead} image="logistics.jpg" imageAlt={p.photoAlt} caption={t.common.illustrative}/>

    <nav className="service-index shell" aria-label={n.services}>
      <ol>{p.items.map((item, i) => <li key={item.id}><a href={`#${item.id}`}><span>0{i + 1}</span>{item.title}</a></li>)}</ol>
    </nav>

    <div className="service-list">
      {p.items.map((item, i) => <section key={item.id} id={item.id} className={`service-row shell${i % 2 ? ' service-row-reverse' : ''}`} aria-labelledby={`${item.id}-heading`}>
        <figure className="service-photo" data-reveal><Photo name={item.image} alt={item.alt}/></figure>
        <div className="service-copy" data-reveal>
          <p className="service-number">0{i + 1} / 0{p.items.length}</p>
          <h2 id={`${item.id}-heading`}>{item.title}</h2>
          <p>{item.body}</p>
          <ul>{item.points.map(point => <li key={point}><Check size={16} strokeWidth={1.8} aria-hidden="true"/>{point}</li>)}</ul>
          <a className="text-link" href={`/${l}/?type=${formTypes[i]}#contact`}>{t.common.sendInquiry}<ArrowRight size={15} aria-hidden="true"/></a>
        </div>
      </section>)}
    </div>

    <section className="scope-section section" aria-labelledby="scope-heading">
      <div className="shell scope-inner" data-reveal>
        <p className="eyebrow">{p.scope.eyebrow}</p>
        <h2 id="scope-heading">{p.scope.title}</h2>
        <p>{p.scope.body}</p>
      </div>
    </section>

    <CtaBand title={t.contact.title} href={`/${l}/#contact`} label={t.common.contactUs}/>
  </SiteShell>;
}
