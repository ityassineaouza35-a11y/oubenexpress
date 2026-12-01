'use client';

import {useEffect, useRef, useState, type KeyboardEvent} from 'react';
import {useTranslations} from 'next-intl';
import {ChevronDown, Mail, Menu, X} from 'lucide-react';
import {navigationCopy, navigationPaths, type NavigationPage} from '@/i18n/navigation';

type DropdownName = 'products' | 'services';

export function Navigation({locale, page = 'home'}: {locale: string; page?: NavigationPage}) {
  const language = locale === 'en' ? 'en' : 'fr';
  const n = navigationCopy[language];
  const t = useTranslations('ui');
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<DropdownName | null>(null);
  const header = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const hoverOpened = useRef<DropdownName | null>(null);
  const home = `/${language}/`;
  const close = () => {setOpen(false); setExpanded(null); hoverOpened.current = null;};
  const productsPage = `${home}${navigationPaths.products}`;
  const servicesPage = `${home}${navigationPaths.services}`;
  const products = [
    [n.productsOverview, productsPage],
    [n.laptops, `${productsPage}#business-laptops`],
    [n.workstations, `${productsPage}#workstations`],
    [n.desktops, `${home}${navigationPaths.desktops}`],
    [n.refurbished, `${productsPage}#condition`],
    [n.brands, `${productsPage}#brands`],
  ];
  const services = [
    [n.servicesOverview, servicesPage],
    [n.purchasing, `${servicesPage}#bulk-purchasing`],
    [n.sales, `${servicesPage}#wholesale-sales`],
    [n.export, `${servicesPage}#international-export`],
    [n.distribution, `${servicesPage}#distribution`],
    [n.relationships, `${servicesPage}#supplier-relationships`],
  ];
  const sectionActive = (name: DropdownName) => name === 'products' ? page === 'products' || page === 'desktops' : page === 'services';

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) {setOpen(false); setExpanded(null);}
    };
    const breakpoint = window.matchMedia('(max-width: 1100px)');
    const resize = () => {setOpen(false); setExpanded(null);};
    document.addEventListener('pointerdown', outside);
    breakpoint.addEventListener('change', resize);
    return () => {document.removeEventListener('pointerdown', outside); breakpoint.removeEventListener('change', resize);};
  }, []);

  const dropdown = (name: DropdownName, mobile = false) => {
    const items = name === 'products' ? products : services;
    const active = expanded === name;
    const id = `nav-${mobile ? 'mobile' : 'desktop'}-${name}`;
    const focusItem = (last = false) => requestAnimationFrame(() => {
      const links = header.current?.querySelectorAll<HTMLAnchorElement>(`#${id} a`);
      if (links?.length) links[last ? links.length - 1 : 0].focus();
    });
    const triggerKeys = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault(); setExpanded(name); focusItem(event.key === 'ArrowUp');
      }
    };
    const itemKeys = (event: KeyboardEvent<HTMLUListElement>) => {
      const links = Array.from(event.currentTarget.querySelectorAll('a'));
      const index = links.indexOf(document.activeElement as HTMLAnchorElement);
      let next = -1;
      if (event.key === 'ArrowDown') next = (index + 1) % links.length;
      if (event.key === 'ArrowUp') next = (index - 1 + links.length) % links.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = links.length - 1;
      if (next >= 0) {event.preventDefault(); links[next].focus();}
    };
    return (
      <li className={`nav-dropdown${active ? ' is-expanded' : ''}`} key={name}
        onMouseEnter={mobile ? undefined : () => {if (window.matchMedia('(hover: hover)').matches) {hoverOpened.current = name; setExpanded(name);}}}
        onMouseLeave={mobile ? undefined : event => {hoverOpened.current = null; if (!event.currentTarget.contains(document.activeElement)) setExpanded(null);}}
        onBlur={event => {if (!event.currentTarget.contains(event.relatedTarget as Node)) setExpanded(null);}}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault(); event.stopPropagation(); setExpanded(null);
            event.currentTarget.querySelector('button')?.focus();
          }
        }}>
        <button className={`nav-dropdown-trigger${sectionActive(name) ? ' is-current' : ''}`} type="button" aria-expanded={active} aria-controls={id}
          onClick={event => {
            if (!mobile && event.detail > 0 && hoverOpened.current === name) {hoverOpened.current = null; setExpanded(name);}
            else setExpanded(active ? null : name);
          }} onKeyDown={triggerKeys}>
          {n[name]}<ChevronDown size={13} strokeWidth={1.7} aria-hidden="true"/>
        </button>
        <ul className="nav-submenu" id={id} hidden={!active} onKeyDown={itemKeys}>
          {items.map(([label, href]) => <li key={href}><a href={href} onClick={close}>{label}</a></li>)}
        </ul>
      </li>
    );
  };

  const links = (mobile = false) => <>
    <li><a className="nav-direct" href={home} onClick={close} aria-current={page === 'home' ? 'page' : undefined}>{n.home}</a></li>
    <li><a className="nav-direct" href={`${home}${navigationPaths.about}`} onClick={close} aria-current={page === 'about' ? 'page' : undefined}>{n.about}</a></li>
    {dropdown('products', mobile)}
    {dropdown('services', mobile)}
    <li><a className="nav-direct" href={`${home}${navigationPaths.inventory}`} onClick={close} aria-current={page === 'inventory' ? 'page' : undefined}>{n.inventory}</a></li>
    <li><a className="nav-direct" href={`${home}${navigationPaths.faq}`} onClick={close} aria-current={page === 'faq' ? 'page' : undefined}>{n.faq}</a></li>
  </>;

  return (
    <header className="header" ref={header} onKeyDown={event => {
      if (event.key === 'Escape') {event.preventDefault(); close(); menuToggle.current?.focus();}
    }}>
      <div className="shell nav">
        <a className="logo" href={home} aria-label="Ouben Express Inc."><span className="logo-mark"><i/><i/><i/></span><span>OUBEN<span className="logo-sub">EXPRESS INC.</span></span></a>
        <nav className="desktop-nav" aria-label={n.main}><ul className="primary-nav-list">{links()}</ul></nav>
        <div className="nav-actions">
          <div className="languages" aria-label={n.language}>
            <a href={`/fr/${navigationPaths[page]}`} lang="fr" hrefLang="fr-CA" aria-current={language === 'fr' ? 'page' : undefined}>FR</a><span>/</span>
            <a href={`/en/${navigationPaths[page]}`} lang="en" hrefLang="en-CA" aria-current={language === 'en' ? 'page' : undefined}>EN</a>
          </div>
          <a className="button small nav-contact" href={`${home}#contact`} aria-label={n.contact}><span>{n.contact}</span><Mail size={18} aria-hidden="true"/></a>
          <button className="menu-toggle" ref={menuToggle} type="button" onClick={() => {setOpen(!open); setExpanded(null);}} aria-label={t(open ? 'close' : 'menu')} aria-expanded={open} aria-controls="mobile-nav">{open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav" aria-label={n.main} hidden={!open}><ul>{links(true)}</ul></nav>
    </header>
  );
}
export function Reveal(){useEffect(()=>{const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:0.08});document.querySelectorAll('[data-reveal]').forEach(el=>{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && el.getBoundingClientRect().top>window.innerHeight)el.classList.add('reveal-pending');observer.observe(el);});return()=>observer.disconnect();},[]);return null;}

