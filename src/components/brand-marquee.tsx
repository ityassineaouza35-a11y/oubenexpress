'use client';

import {useState} from 'react';

const manufacturers = [
  ['Dell', 'dell'], ['HP', 'hp'], ['Lenovo', 'lenovo'], ['Apple', 'apple'],
  ['Cisco', 'cisco'], ['Intel', 'intel'], ['Microsoft', 'microsoft'],
  ['Acer', 'acer'], ['Asus', 'asus'], ['Samsung', 'samsung'],
] as const;

type BrandMarqueeProps = {
  eyebrow: string;
  heading: string;
  pause: string;
  play: string;
  keyboardHint: string;
};

export function BrandMarquee({eyebrow, heading, pause, play, keyboardHint}: BrandMarqueeProps) {
  const [paused, setPaused] = useState(false);

  return (
    <section id="brands" className="brand-marquee" aria-labelledby="brand-marquee-heading" aria-describedby="brand-marquee-keyboard brand-marquee-action" aria-keyshortcuts="Space" tabIndex={0} data-paused={paused}
      onKeyDown={event => {
        if (event.target === event.currentTarget && event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) setPaused(value => !value);
        }
      }}>
      <span id="brand-marquee-keyboard" className="brand-marquee-sr-only">{keyboardHint}</span>
      <span id="brand-marquee-action" className="brand-marquee-sr-only" role="status">{paused ? play : pause}</span>
      <div className="shell brand-marquee-heading">
        <div><p className="brand-marquee-eyebrow">{eyebrow}</p><h2 id="brand-marquee-heading">{heading}</h2></div>
      </div>
      <div className="brand-marquee-window">
        <div className="brand-marquee-track" id="brand-marquee-track">
          {[false, true].map(duplicate => (
            <ul className="brand-marquee-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {manufacturers.map(([name, slug]) => (
                <li className={`brand-marquee-item brand-marquee-${slug}`} key={slug}>
                  <img src={`/images/brands/${slug}.svg`} alt={duplicate ? '' : name} width="144" height="48" decoding="async" draggable={false}/>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
