import type {Metadata} from 'next';
import {Check} from 'lucide-react';
import {SiteShell} from '@/components/site-shell';
import {ContactSection, PageHero, SectionIntro, breadcrumbJsonLd, type Crumb} from '@/components/sections';
import {navigationCopy} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {pageMetadata} from '@/lib/site';
import {localeStaticParams, metadataLocale, pageLocale, type LocaleParams} from '@/lib/route';

export const generateStaticParams = localeStaticParams;
export const dynamicParams = false;

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const l = await metadataLocale(props);
  const p = pagesCopy[l].pages.inventory;
  return pageMetadata(l, 'inventory', p.metaTitle, p.description);
}

export default async function InventoryPage(props: LocaleParams) {
  const l = await pageLocale(props);
  const t = pagesCopy[l];
  const p = t.pages.inventory;
  const crumbs: Crumb[] = [{name: t.common.home, page: 'home'}, {name: navigationCopy[l].inventory, page: 'inventory'}];
  return <SiteShell locale={l} page="inventory" jsonLd={breadcrumbJsonLd(l, crumbs)}>
    <PageHero locale={l} crumbs={crumbs} eyebrow={p.eyebrow} title={p.title} lead={p.lead} image="wholesale-lot-computers.jpg" imageAlt={p.photoAlt} caption={t.common.illustrative}/>

    <section className="section shell inventory-how" aria-labelledby="inventory-how-heading">
      <div>
        <SectionIntro eyebrow={p.how.eyebrow} title={p.how.title} body={p.how.body} id="inventory-how-heading" align="stack"/>
        <ol className="inventory-steps">
          {p.how.steps.map(([title, body], i) => <li key={title} data-reveal style={{transitionDelay: `${i * 90}ms`}}><span>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}
        </ol>
      </div>
      <aside className="inventory-checklist" data-reveal aria-labelledby="inventory-checklist-heading">
        <h3 id="inventory-checklist-heading">{p.specify.title}</h3>
        <ul>{p.specify.items.map(item => <li key={item}><Check size={16} strokeWidth={1.8} aria-hidden="true"/>{item}</li>)}</ul>
      </aside>
    </section>

    <ContactSection locale={l} page="inventory" id="inventory-request" formId="inventory-form" eyebrow={p.form.eyebrow} title={p.form.title} body={p.form.body} defaultType="purchasing"/>
  </SiteShell>;
}
