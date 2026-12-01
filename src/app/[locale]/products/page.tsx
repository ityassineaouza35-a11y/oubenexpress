import type {Metadata} from 'next';
import {ArrowRight} from 'lucide-react';
import {SiteShell} from '@/components/site-shell';
import {ContactSection, PageHero, Photo, SectionIntro, breadcrumbJsonLd, type Crumb} from '@/components/sections';
import {navigationCopy, navigationPaths} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {pageMetadata} from '@/lib/site';
import {localeStaticParams, metadataLocale, pageLocale, type LocaleParams} from '@/lib/route';

export const generateStaticParams = localeStaticParams;
export const dynamicParams = false;

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const l = await metadataLocale(props);
  const p = pagesCopy[l].pages.products;
  return pageMetadata(l, 'products', p.metaTitle, p.description);
}

const familyImages = ['products/elitebook.png', 'products/zbook.png', 'products/latitude.png', 'products/thinkpad.png'];
const manufacturers = [['HP', 'hp'], ['Dell', 'dell'], ['Lenovo', 'lenovo'], ['Apple', 'apple'], ['Cisco', 'cisco'], ['Intel', 'intel'], ['Microsoft', 'microsoft'], ['Acer', 'acer'], ['ASUS', 'asus'], ['Samsung', 'samsung']] as const;

export default async function ProductsPage(props: LocaleParams) {
  const l = await pageLocale(props);
  const t = pagesCopy[l];
  const p = t.pages.products;
  const n = navigationCopy[l];
  const crumbs: Crumb[] = [{name: t.common.home, page: 'home'}, {name: n.products, page: 'products'}];
  const quote = (product: string) => `/${l}/${navigationPaths.products}?type=purchasing&product=${encodeURIComponent(product)}#quote`;
  const categoryHref = (anchor: string) => anchor === 'desktops' ? `/${l}/${navigationPaths.desktops}` : `#${anchor}`;
  return <SiteShell locale={l} page="products" jsonLd={breadcrumbJsonLd(l, crumbs)}>
    <PageHero locale={l} crumbs={crumbs} eyebrow={p.eyebrow} title={p.title} lead={p.lead} image="laptop.jpg" imageAlt={p.photoAlt} variant="light"/>

    <section className="section shell" aria-labelledby="categories-heading">
      <h2 id="categories-heading" className="visually-hidden">{p.categoriesTitle}</h2>
      <ul className="category-grid">
        {p.categories.map(([anchor, title, body], i) => <li key={title} data-reveal style={{transitionDelay: `${i * 70}ms`}}>
          <a href={categoryHref(anchor)}><span className="category-index">0{i + 1}</span><h3>{title}</h3><p>{body}</p><ArrowRight size={17} strokeWidth={1.6} aria-hidden="true"/></a>
        </li>)}
      </ul>
    </section>

    <section className="family-section section" id="business-laptops" aria-labelledby="families-heading">
      <div className="shell">
        <SectionIntro eyebrow={p.familiesEyebrow} title={p.familiesTitle} body={p.familiesBody} id="families-heading"/>
        <ul className="family-grid">
          {p.families.map(([name, type], i) => <li key={name} id={i === 1 ? 'workstations' : undefined} data-reveal>
            <div className="family-image"><Photo name={familyImages[i]} alt={`${name} — ${p.familyPhotoAlt}`}/></div>
            <p className="family-type">{type}</p>
            <h3>{name}</h3>
            <a className="family-link" href={quote(name)} aria-label={`${t.common.requestQuote} — ${name}`}>{t.common.requestQuote}<ArrowRight size={15} aria-hidden="true"/></a>
          </li>)}
        </ul>
      </div>
    </section>

    <section className="section shell desktops-teaser" id="desktops" aria-labelledby="desktops-heading" data-reveal>
      <div><p className="eyebrow">{p.desktops.eyebrow}</p><h2 id="desktops-heading">{p.desktops.title}</h2></div>
      <div><p>{p.desktops.body}</p><a className="text-link" href={`/${l}/${navigationPaths.desktops}`}>{p.desktops.cta}</a></div>
    </section>

    <section className="condition-section section" id="condition" aria-labelledby="condition-heading">
      <div className="shell">
        <SectionIntro eyebrow={p.condition.eyebrow} title={p.condition.title} body={p.condition.body} id="condition-heading"/>
        <ul className="condition-grid">
          {p.condition.items.map(([title, body], i) => <li key={title} data-reveal style={{transitionDelay: `${i * 90}ms`}}><h3>{title}</h3><p>{body}</p></li>)}
        </ul>
      </div>
    </section>

    <section className="section shell brand-grid-section" id="brands" aria-labelledby="brands-heading">
      <SectionIntro eyebrow={p.brands.eyebrow} title={p.brands.title} id="brands-heading"/>
      <ul className="brand-grid" data-reveal>
        {manufacturers.map(([name, slug]) => <li key={slug} className={`brand-grid-${slug}`}><img src={`/images/brands/${slug}.svg`} alt={name} width="132" height="40" loading="lazy" decoding="async"/></li>)}
      </ul>
      <p className="brand-grid-note">{p.brands.disclaimer}</p>
    </section>

    <ContactSection locale={l} page="products" id="quote" formId="quote-form" eyebrow={p.quote.eyebrow} title={p.quote.title} body={p.quote.body} defaultType="purchasing"/>
  </SiteShell>;
}
