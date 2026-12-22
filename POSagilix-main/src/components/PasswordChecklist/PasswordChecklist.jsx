import { Check, X } from 'lucide-react';
import { PASSWORD_RULES, checkPasswordPolicy } from '../../lib/validators';
import './PasswordChecklist.css';

/** Checklist live kebijakan password (✓/✗ per aturan). variant: 'light' | 'dark' */
export default function PasswordChecklist({ password, variant = 'light' }) {
  const result = checkPasswordPolicy(password);
  return (
    <ul className={`password-checklist password-checklist--${variant}`} aria-live="polite">
      {PASSWORD_RULES.map(({ key, label }) => {
        const ok = result[key];
        return (
          <li key={key} className={ok ? 'is-ok' : 'is-fail'}>
            {ok ? <Check size={13} aria-hidden="true" /> : <X size={13} aria-hidden="true" />}
            <span>{label}</span>
            <span className="sr-only">{ok ? ' (terpenuhi)' : ' (belum terpenuhi)'}</span>
          </li>
        );
      })}
    </ul>
  );
}
