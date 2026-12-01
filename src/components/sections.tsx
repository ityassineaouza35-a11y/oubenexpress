import {ArrowRight, Check, Mail, MapPin, Phone} from 'lucide-react';
import {InquiryForm, type InquiryType} from '@/components/inquiry-form';
import type {Locale} from '@/i18n/content';
import {navigationCopy, navigationPaths, type NavigationPage} from '@/i18n/navigation';
import {pagesCopy} from '@/i18n/pages';
import {absoluteUrl, company, inquiryEndpoint, pagePath, siteUrl} from '@/lib/site';

export type Crumb = {name: string; page: NavigationPage};

export function breadcrumbJsonLd(locale: Locale, crumbs: Crumb[]) {
  if (!siteUrl) return [];
  return [{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({'@type': 'ListItem', position: i + 1, name: crumb.name, item: absoluteUrl(pagePath(locale, crumb.page))})),
  }];
}

export function Photo({name, alt, className = '', priority = false}: {name: string; alt: string; className?: string; priority?: boolean}) {
  return <img className={className} src={`/images/${name}`} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async"/>;
}

export function PageHero({locale, crumbs, eyebrow, title, lead, image, imageAlt, caption, variant = 'dark'}: {
  locale: Locale; crumbs: Crumb[]; eyebrow: string; title: string; lead: string; image?: string; imageAlt?: string; caption?: string; variant?: 'dark' | 'light';
}) {
  const c = pagesCopy[locale].common;
  return <section className={`page-hero page-hero-${variant}${image ? ' has-image' : ''}`}>
    <div className="shell page-hero-inner">
      <div className="page-hero-copy">
        <nav aria-label={c.breadcrumb} className="breadcrumbs">
          <ol>{crumbs.map((crumb, i) => <li key={crumb.page}>{i < crumbs.length - 1 ? <a href={pagePath(locale, crumb.page)}>{crumb.name}</a> : <span aria-current="page">{crumb.name}</span>}</li>)}</ol>
        </nav>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-hero-lead">{lead}</p>
      </div>
      {image && <figure className="page-hero-photo">
        <Photo name={image} alt={imageAlt ?? ''} priority/>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>}
    </div>
  </section>;
}

export function SectionIntro({eyebrow, title, body, id, align = 'split'}: {eyebrow: string; title: string; body?: string; id?: string; align?: 'split' | 'stack'}) {
  return <div className={`section-intro section-intro-${align}`} data-reveal>
    <div><p className="eyebrow">{eyebrow}</p><h2 id={id}>{title}</h2></div>
    {body && <p>{body}</p>}
  </div>;
}

export function Partnerships({locale, formHref}: {locale: Locale; formHref: (type: InquiryType) => string}) {
  const p = pagesCopy[locale].partnerships;
  const card = (side: 'suppliers' | 'buyers', type: InquiryType, index: string) => {
    const s = p[side];
    return <article className={`partnership-card partnership-card-${side}`} data-reveal>
      <div className="partnership-card-top"><span className="partnership-index">{index}</span><p className="partnership-label">{s.label}</p></div>
      <h3>{s.title}</h3>
      <ul>{s.items.map(item => <li key={item}><Check size={16} strokeWidth={1.8} aria-hidden="true"/>{item}</li>)}</ul>
      <a className="partnership-link" href={formHref(type)}>{s.cta}<ArrowRight size={16} aria-hidden="true"/></a>
    </article>;
  };
  return <section className="partnerships section" id="partnerships" aria-labelledby="partnerships-heading">
    <div className="shell">
      <SectionIntro eyebrow={p.eyebrow} title={p.title} body={p.body} id="partnerships-heading"/>
      <div className="partnership-cards">
        {card('suppliers', 'selling', '01')}
        {card('buyers', 'purchasing', '02')}
      </div>
    </div>
  </section>;
}

export function ContactSection({locale, page, id = 'contact', eyebrow, title, body, defaultType, formId = 'inquiry'}: {
  locale: Locale; page: NavigationPage; id?: string; eyebrow?: string; title?: string; body?: string; defaultType?: InquiryType; formId?: string;
}) {
  const t = pagesCopy[locale];
  const c = t.contact;
  const n = navigationCopy[locale];
  return <section className="contact-section section" id={id} aria-labelledby={`${id}-heading`} data-page={page}>
    <div className="shell contact-section-grid">
      <div className="contact-section-copy" data-reveal>
        <p className="eyebrow">{eyebrow ?? c.eyebrow}</p>
        <h2 id={`${id}-heading`}>{title ?? c.title}</h2>
        <p>{body ?? c.body}</p>
        <ul className="contact-section-details">
          <li><Mail size={19} strokeWidth={1.5} aria-hidden="true"/><span><small>{c.email}</small><a href={`mailto:${company.email}`}>{company.email}</a></span></li>
          <li><Phone size={19} strokeWidth={1.5} aria-hidden="true"/><span><small>{c.phone}</small><a href={company.phoneHref}>{company.phone}</a></span></li>
          <li><MapPin size={19} strokeWidth={1.5} aria-hidden="true"/><span><small>{c.location}</small>{n.location}</span></li>
        </ul>
        <p className="contact-section-note">{c.hours}</p>
      </div>
      <div className="contact-section-form" data-reveal>
        <h3 className="contact-section-form-title">{t.form.title}</h3>
        <InquiryForm copy={t.form} privacyHref={`/${locale}/${navigationPaths.privacy}`} email={company.email} endpoint={inquiryEndpoint} id={formId} defaultType={defaultType}/>
      </div>
    </div>
  </section>;
}

export function CtaBand({title, body, href, label}: {title: string; body?: string; href: string; label: string}) {
  return <section className="cta-band" aria-label={title}>
    <div className="shell cta-band-inner" data-reveal>
      <div><p className="cta-band-title">{title}</p>{body && <p>{body}</p>}</div>
      <a className="button light" href={href}>{label}<ArrowRight size={17} aria-hidden="true"/></a>
    </div>
  </section>;
}
