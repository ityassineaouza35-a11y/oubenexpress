import type {Metadata} from 'next';
import {SiteShell} from '@/components/site-shell';
import {CtaBand, PageHero, Partnerships, Photo, SectionIntro, breadcrumbJsonLd, type Crumb} from '@/components/sections';
import {navigationCopy} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {pageMetadata} from '@/lib/site';
import {localeStaticParams, metadataLocale, pageLocale, type LocaleParams} from '@/lib/route';

export const generateStaticParams = localeStaticParams;
export const dynamicParams = false;

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const l = await metadataLocale(props);
  const p = pagesCopy[l].pages.about;
  return pageMetadata(l, 'about', p.metaTitle, p.description);
}

export default async function AboutPage(props: LocaleParams) {
  const l = await pageLocale(props);
  const t = pagesCopy[l];
  const p = t.pages.about;
  const n = navigationCopy[l];
  const crumbs: Crumb[] = [{name: t.common.home, page: 'home'}, {name: n.about, page: 'about'}];
  return <SiteShell locale={l} page="about" jsonLd={breadcrumbJsonLd(l, crumbs)}>
    <PageHero locale={l} crumbs={crumbs} eyebrow={p.eyebrow} title={p.title} lead={p.lead} image="about-montreal.jpg" imageAlt={p.photoAlt}/>

    <section className="section shell about-overview" aria-labelledby="about-overview-heading">
      <div className="about-overview-copy" data-reveal>
        <p className="eyebrow">{p.overview.eyebrow}</p>
        <h2 id="about-overview-heading">{p.overview.title}</h2>
        {p.overview.body.map(text => <p key={text}>{text}</p>)}
      </div>
      <dl className="fact-list" data-reveal>
        {p.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>

    <section className="about-identity section" aria-labelledby="about-identity-heading">
      <div className="shell about-identity-inner" data-reveal>
        <p className="eyebrow">{p.identity.eyebrow}</p>
        <h2 id="about-identity-heading">{p.identity.title}</h2>
        <p>{p.identity.body}</p>
      </div>
    </section>

    <section className="section shell editorial-split" aria-labelledby="about-trading-heading">
      <figure className="editorial-photo" data-reveal>
        <Photo name="expertise-computers.jpg" alt={p.trading.photoAlt}/>
      </figure>
      <div className="editorial-copy" data-reveal>
        <p className="eyebrow">{p.trading.eyebrow}</p>
        <h2 id="about-trading-heading">{p.trading.title}</h2>
        <p>{p.trading.body}</p>
        <ol className="numbered-list">
          {p.trading.items.map(([title, body], i) => <li key={title}><span>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}
        </ol>
      </div>
    </section>

    <section className="about-markets section" aria-labelledby="about-markets-heading">
      <div className="shell">
        <SectionIntro eyebrow={p.markets.eyebrow} title={p.markets.title} body={p.markets.body} id="about-markets-heading"/>
        <ul className="region-list">
          {p.markets.regions.map(([name, body], i) => <li key={name} data-reveal style={{transitionDelay: `${i * 90}ms`}}><h3>{name}</h3><p>{body}</p></li>)}
        </ul>
      </div>
    </section>

    <section className="section shell editorial-split editorial-split-reverse" aria-labelledby="about-relationships-heading">
      <figure className="editorial-photo" data-reveal>
        <Photo name="work.jpg" alt={p.relationships.photoAlt}/>
      </figure>
      <div className="editorial-copy" data-reveal>
        <p className="eyebrow">{p.relationships.eyebrow}</p>
        <h2 id="about-relationships-heading">{p.relationships.title}</h2>
        <p>{p.relationships.body}</p>
      </div>
    </section>

    <Partnerships locale={l} formHref={type => `/${l}/?type=${type}#contact`}/>
    <CtaBand title={t.contact.title} href={`/${l}/#contact`} label={t.common.contactUs}/>
  </SiteShell>;
}
