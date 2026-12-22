import { useState } from 'react';
import './WebhookUrlInput.css';

// Domain & path webhook POS (Saji). Bisa diganti lewat env Vercel tanpa ubah kode.
const BASE_DOMAIN = import.meta.env.VITE_WEBHOOK_BASE_DOMAIN || 'agilix.id';
const WEBHOOK_PATH = '/api/v1/webhooks/console';
const SUFFIX = `.${BASE_DOMAIN}${WEBHOOK_PATH}`;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const URL_PATTERN = new RegExp(
  `^https://([a-z0-9-]+(?:\\.[a-z0-9-]+)*)\\.${escapeRegex(BASE_DOMAIN)}${escapeRegex(WEBHOOK_PATH)}/?$`,
  'i',
);
const SUBDOMAIN_PATTERN = '[a-zA-Z0-9]([a-zA-Z0-9\\-]*[a-zA-Z0-9])?(\\.[a-zA-Z0-9]([a-zA-Z0-9\\-]*[a-zA-Z0-9])?)*';

/** Ambil subdomain dari URL lengkap; null kalau formatnya bukan URL webhook standar. */
export function extractSubdomain(url) {
  const match = (url || '').trim().match(URL_PATTERN);
  return match ? match[1].toLowerCase() : null;
}

export function buildWebhookUrl(subdomain) {
  const sub = (subdomain || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\.$/, '');
  return sub ? `https://${sub}${SUFFIX}` : '';
}

/**
 * Input Webhook URL: admin cukup isi subdomain (mis. "api-saji-demo"),
 * "https://" dan ".agilix.id/api/v1/webhooks/console" sudah tampil tetap.
 * value/onChange tetap URL lengkap, jadi payload ke API tidak berubah.
 * URL lama yang tidak sesuai pola dibuka di mode "URL lengkap".
 */
export default function WebhookUrlInput({ value, onChange, required = false }) {
  const [customMode, setCustomMode] = useState(() => Boolean(value) && extractSubdomain(value) === null);
  const [subdomain, setSubdomain] = useState(() => extractSubdomain(value) || '');

  const handleSubdomainChange = (e) => {
    const next = e.target.value.replace(/\s/g, '');
    setSubdomain(next);
    onChange(buildWebhookUrl(next));
  };

  const switchToCustom = () => {
    setCustomMode(true);
  };

  const switchToSubdomain = () => {
    const sub = extractSubdomain(value) || '';
    setSubdomain(sub);
    setCustomMode(false);
    onChange(buildWebhookUrl(sub));
  };

  if (customMode) {
    return (
      <div className="webhook-url-input">
        <input
          type="url"
          className="form-control"
          placeholder={`https://api-nama-tenant${SUFFIX}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
        <button type="button" className="webhook-url-toggle" onClick={switchToSubdomain}>
          Isi subdomain saja
        </button>
      </div>
    );
  }

  return (
    <div className="webhook-url-input">
      <div className="webhook-url-group">
        <span className="webhook-url-addon">https://</span>
        <input
          type="text"
          className="form-control webhook-url-sub"
          placeholder="api-saji-demo"
          value={subdomain}
          onChange={handleSubdomainChange}
          pattern={SUBDOMAIN_PATTERN}
          title="Hanya huruf, angka, tanda minus (-) dan titik"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          required={required}
        />
        <span className="webhook-url-addon webhook-url-suffix" title={SUFFIX}>
          {SUFFIX}
        </span>
      </div>
      <button type="button" className="webhook-url-toggle" onClick={switchToCustom}>
        Pakai URL lengkap
      </button>
    </div>
  );
}
