import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { config } from '@/lib/lguConfig';

/**
 * Warns that the service directory still holds the template's entries.
 * Shown on every services page until `services.verified` is true in
 * config/lgu.config.json.
 */
export function UnverifiedNotice() {
  const { t } = useTranslation('common');

  if (config.services.verified) return null;

  return (
    <div
      role='note'
      data-testid='services-unverified-notice'
      className='border-kapwa-border-warning bg-kapwa-bg-warning-weak/30 mb-6 flex items-start gap-3 rounded-2xl border p-4'
    >
      <AlertTriangle className='text-kapwa-text-warning mt-0.5 h-5 w-5 shrink-0' />
      <div>
        <p className='text-kapwa-text-strong mb-1 text-sm font-bold'>
          {t('services.unverifiedTitle')}
        </p>
        <p className='text-kapwa-text-support text-sm leading-relaxed'>
          {t('services.unverifiedBody')}
        </p>
      </div>
    </div>
  );
}
