'use client';

import { useI18n } from '@/lib/i18n/I18nProvider';

export function SkipLink() {
  const { dict } = useI18n();

  return (
    <a href="#main-content" className="skip-link">
      {dict.a11y.skipToMain}
    </a>
  );
}
