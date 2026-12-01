'use client';

import {useEffect, useRef, useState, type FormEvent} from 'react';
import {ArrowRight, Loader2} from 'lucide-react';
import type {PagesCopy} from '@/i18n/pages';

export type InquiryType = keyof PagesCopy['form']['types'];
type Field = 'name' | 'company' | 'email' | 'phone' | 'country' | 'type' | 'requirements' | 'quantity' | 'message';
type Values = Record<Field, string>;
type Status = {kind: 'idle' | 'sending' | 'success' | 'error' | 'email'; message?: string};

const order: Field[] = ['name', 'company', 'email', 'phone', 'country', 'type', 'requirements', 'quantity', 'message'];
const required: Field[] = ['name', 'company', 'email', 'country', 'type', 'requirements', 'message'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^\+?[0-9\s().-]{7,20}$/;
const typeKeys: InquiryType[] = ['purchasing', 'selling', 'distribution', 'supplier', 'general'];

type Props = {
  copy: PagesCopy['form'];
  privacyHref: string;
  email: string;
  endpoint: string;
  id?: string;
  defaultType?: InquiryType;
  defaultRequirements?: string;
};

export function InquiryForm({copy, privacyHref, email, endpoint, id = 'inquiry', defaultType, defaultRequirements = ''}: Props) {
  const empty: Values = {name: '', company: '', email: '', phone: '', country: '', type: defaultType ?? '', requirements: defaultRequirements, quantity: '', message: ''};
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>({kind: 'idle'});
  const [honeypot, setHoneypot] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Product links can pre-fill the form: ?type=purchasing&product=HP%20EliteBook
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const product = params.get('product')?.slice(0, 120);
    const type = params.get('type') as InquiryType | null;
    if (!product && !type) return;
    setValues(v => ({
      ...v,
      requirements: product && !v.requirements ? product : v.requirements,
      type: type && typeKeys.includes(type) ? type : v.type,
    }));
  }, []);

  const validate = (field: Field, value: string): string | undefined => {
    const trimmed = value.trim();
    if (required.includes(field) && !trimmed) return copy.errors.required;
    if (field === 'email' && trimmed && !emailPattern.test(trimmed)) return copy.errors.email;
    if (field === 'phone' && trimmed && !phonePattern.test(trimmed)) return copy.errors.phone;
    return undefined;
  };

  const update = (field: Field, value: string) => {
    setValues(v => ({...v, [field]: value}));
    if (errors[field]) setErrors(e => ({...e, [field]: validate(field, value)}));
  };

  const summary = (v: Values) => {
    const l = copy.labels;
    const typeLabel = v.type ? copy.types[v.type as InquiryType] : '';
    return [
      [l.name, v.name], [l.company, v.company], [l.email, v.email], [l.phone, v.phone], [l.country, v.country],
      [l.type, typeLabel], [l.requirements, v.requirements], [l.quantity, v.quantity], [l.message, v.message],
    ].map(([label, value]) => `${label}: ${value.trim() || '—'}`).join('\n\n');
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === 'sending') return;
    const found: Partial<Record<Field, string>> = {};
    order.forEach(field => {const error = validate(field, values[field]); if (error) found[field] = error;});
    setErrors(found);
    const firstInvalid = order.find(field => found[field]);
    if (firstInvalid) {
      setStatus({kind: 'error', message: copy.errors.summary});
      form.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    if (honeypot) return; // Automated submission: silently ignore.
    const typeLabel = copy.types[values.type as InquiryType];
    const subject = `${copy.subject} — ${typeLabel}`;

    if (!endpoint) {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary(values))}`;
      setStatus({kind: 'email', message: copy.emailOpened});
      requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }

    setStatus({kind: 'sending'});
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify({
          _subject: subject,
          name: values.name.trim(), company: values.company.trim(), email: values.email.trim(), phone: values.phone.trim(),
          country: values.country.trim(), inquiryType: typeLabel, requirements: values.requirements.trim(),
          quantity: values.quantity.trim(), message: values.message.trim(), language: document.documentElement.lang,
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setValues({...empty, requirements: '', type: defaultType ?? ''});
      setStatus({kind: 'success', message: copy.success});
    } catch {
      setStatus({kind: 'error', message: copy.failure});
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const describedBy = (field: Field, extra?: string) => [extra, errors[field] ? `${id}-${field}-error` : ''].filter(Boolean).join(' ') || undefined;
  const label = (field: Field) => <label htmlFor={`${id}-${field}`}>{copy.labels[field]}{required.includes(field) ? <span className="inquiry-required" aria-hidden="true"> *</span> : <span className="inquiry-optional"> ({copy.optional})</span>}</label>;
  const error = (field: Field) => errors[field] ? <p className="inquiry-error" id={`${id}-${field}-error`}>{errors[field]}</p> : null;
  const common = (field: Field) => ({
    id: `${id}-${field}`, name: field, value: values[field],
    'aria-invalid': errors[field] ? true : undefined,
    'aria-required': required.includes(field) || undefined,
    onBlur: () => setErrors(e => ({...e, [field]: values[field] || e[field] ? validate(field, values[field]) : undefined})),
  });
  const input = (field: Field, type: string, autoComplete: string) => <div className={`inquiry-field inquiry-field-${field}`}>
    {label(field)}
    <input {...common(field)} type={type} autoComplete={autoComplete} aria-describedby={describedBy(field)} onChange={e => update(field, e.target.value)}/>
    {error(field)}
  </div>;

  return <form ref={form} className="inquiry-form" id={id} onSubmit={submit} noValidate aria-label={copy.title}>
    <div className="inquiry-grid">
      {input('name', 'text', 'name')}
      {input('company', 'text', 'organization')}
      {input('email', 'email', 'email')}
      {input('phone', 'tel', 'tel')}
      {input('country', 'text', 'country-name')}
      <div className="inquiry-field inquiry-field-type">
        {label('type')}
        <select {...common('type')} aria-describedby={describedBy('type')} onChange={e => update('type', e.target.value)}>
          <option value="" disabled>{copy.select}</option>
          {typeKeys.map(key => <option key={key} value={key}>{copy.types[key]}</option>)}
        </select>
        {error('type')}
      </div>
      <div className="inquiry-field inquiry-field-requirements">
        {label('requirements')}
        <textarea {...common('requirements')} rows={3} placeholder={copy.placeholders.requirements} aria-describedby={describedBy('requirements')} onChange={e => update('requirements', e.target.value)}/>
        {error('requirements')}
      </div>
      <div className="inquiry-field inquiry-field-quantity">
        {label('quantity')}
        <input {...common('quantity')} type="text" inputMode="text" placeholder={copy.placeholders.quantity} aria-describedby={describedBy('quantity')} onChange={e => update('quantity', e.target.value)}/>
        {error('quantity')}
      </div>
      <div className="inquiry-field inquiry-field-message">
        {label('message')}
        <textarea {...common('message')} rows={4} placeholder={copy.placeholders.message} aria-describedby={describedBy('message')} onChange={e => update('message', e.target.value)}/>
        {error('message')}
      </div>
      <div className="inquiry-honeypot" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)}/>
      </div>
    </div>
    <div className="inquiry-actions">
      <button className="button inquiry-submit" type="submit" disabled={status.kind === 'sending'} aria-disabled={status.kind === 'sending' || undefined}>
        {status.kind === 'sending' ? <><Loader2 className="inquiry-spinner" size={17} aria-hidden="true"/>{copy.sending}</> : <>{endpoint ? copy.submitDirect : copy.submitEmail}<ArrowRight size={17} aria-hidden="true"/></>}
      </button>
      <p className="inquiry-note">{endpoint ? copy.noteDirect : copy.noteEmail} <a href={privacyHref}>{copy.privacyLink}</a></p>
    </div>
    <div ref={statusRef} tabIndex={-1} className={`inquiry-status inquiry-status-${status.kind}`} role={status.kind === 'error' ? 'alert' : 'status'} aria-live="polite">
      {status.message}
    </div>
  </form>;
}
