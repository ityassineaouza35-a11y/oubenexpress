import {NextIntlClientProvider} from 'next-intl';
import {ChevronUp, Mail, MapPin, Phone} from 'lucide-react';
import {Navigation, Reveal} from '@/components/navigation';
import {copy, type Locale} from '@/i18n/content';
import credits from '@/i18n/credits.json';
import {navigationCopy, navigationPaths, type NavigationPage} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {company, organizationJsonLd} from '@/lib/site';

export function JsonLd({data}: {data: object}) {
  // JSON.stringify output is safe inside a script element once "<" is escaped.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}/>;
}

export function Logo({href}: {href: string}) {
  return <a className="logo" href={href} aria-label={company.name}><span className="logo-mark" aria-hidden="true"><i/><i/><i/></span><span aria-hidden="true">OUBEN<span className="logo-sub">EXPRESS INC.</span></span></a>;
}

function SiteFooter({locale, page}: {locale: Locale; page: NavigationPage}) {
  const f = pagesCopy[locale].footer;
  const n = navigationCopy[locale];
  const home = `/${locale}/`;
  const p = (target: NavigationPage, hash = '') => `${home}${navigationPaths[target]}${hash}`;
  const navigation: [string, string][] = [[n.home, home], [n.about, p('about')], [n.products, p('products')], [n.services, p('services')], [n.inventory, p('inventory')], [n.faq, p('faq')], [n.contact, `${home}#contact`]];
  const products: [string, string][] = [[n.laptops, p('products', '#business-laptops')], [n.workstations, p('products', '#workstations')], [n.desktops, p('desktops')], [n.refurbished, p('products', '#condition')], [n.brands, p('products', '#brands')]];
  const activities: [string, string][] = [[n.purchasing, p('services', '#bulk-purchasing')], [n.sales, p('services', '#wholesale-sales')], [n.export, p('services', '#international-export')], [n.distribution, p('services', '#distribution')], [n.relationships, p('services', '#supplier-relationships')]];
  const column = (title: string, links: [string, string][]) => <nav aria-label={title}><h2>{title}</h2><ul>{links.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul></nav>;
  return <footer className="site-footer">
    <div className="shell">
      <div className="site-footer-grid">
        <div className="site-footer-brand">
          <Logo href={home}/>
          <p>{f.description}</p>
          <div className="site-footer-languages" role="group" aria-label={f.language}>
            <a href={`/fr/${navigationPaths[page]}`} lang="fr" hrefLang="fr-CA" aria-current={locale === 'fr' ? 'page' : undefined}>Français</a>
            <a href={`/en/${navigationPaths[page]}`} lang="en" hrefLang="en-CA" aria-current={locale === 'en' ? 'page' : undefined}>English</a>
          </div>
        </div>
        {column(f.navigation, navigation)}
        {column(f.products, products)}
        {column(f.activities, activities)}
        <div className="site-footer-contact">
          <h2>{f.contact}</h2>
          <p>{company.name}<br/>{n.location}</p>
          <a href={`mailto:${company.email}`}><Mail size={15} aria-hidden="true"/>{company.email}</a>
          <a href={company.phoneHref}><Phone size={15} aria-hidden="true"/>{company.phone}</a>
        </div>
      </div>
      <p className="site-footer-disclaimer">{f.disclaimer}</p>
      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} {company.name} {f.rights}</span>
        <span className="site-footer-legal"><a href={p('privacy')}>{f.privacy}</a><a href={p('terms')}>{f.terms}</a><a href="#top" className="site-footer-top">{f.back}<ChevronUp size={15} aria-hidden="true"/></a></span>
      </div>
      <details className="site-footer-credits">
        <summary>{f.credits}</summary>
        <p>{f.photoNote}</p>
        <p>{f.stock} <a href="https://unsplash.com/license">Unsplash License</a> · <a href="https://www.pexels.com/license/">Pexels License</a></p>
        {credits.map(cr => <p key={cr.name}><a href={cr.url}>{cr.title}</a> — {cr.name === 'zbook' ? 'Tseng Hsin Hung (ありわかだ．．．)' : cr.author.replace(/<[^>]*>/g, '')} · <a href={cr.licenseUrl}>{cr.license}</a>. {f.resized}</p>)}
        <p><a href="/images/products/credits.html">{locale === 'fr' ? 'Crédits détaillés des photographies de produits' : 'Detailed product photography credits'}</a></p>
      </details>
    </div>
  </footer>;
}

export function SiteShell({locale, page, children, jsonLd = []}: {locale: Locale; page: NavigationPage; children: React.ReactNode; jsonLd?: object[]}) {
  const c = copy[locale];
  const n = navigationCopy[locale];
  return <NextIntlClientProvider locale={locale} messages={{ui: c.ui}}>
    <span id="top" className="page-top" aria-hidden="true"/>
    <a href="#main" className="skip-link">{c.ui.skip}</a>
    <div className="topbar"><div className="shell topbar-inner"><span><MapPin size={13} aria-hidden="true"/>{n.location}</span><span className="topbar-right"><a href={`mailto:${company.email}`}><Mail size={13} aria-hidden="true"/>{company.email}</a><a href={company.phoneHref}><Phone size={13} aria-hidden="true"/>{company.phone}</a></span></div></div>
    <Navigation locale={locale} page={page}/>
    <main id="main">{children}</main>
    <SiteFooter locale={locale} page={page}/>
    <JsonLd data={organizationJsonLd(locale)}/>
    {jsonLd.map((data, i) => <JsonLd key={i} data={data}/>)}
    <Reveal/>
  </NextIntlClientProvider>;
}
