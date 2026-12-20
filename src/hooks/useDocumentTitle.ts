import {useEffect} from 'react';
import {BRAND_INFO} from '@/src/config/constants';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title
      ? `${title} — ${BRAND_INFO.name}`
      : `${BRAND_INFO.name} — GCEM Student Marketplace`;
  }, [title]);
}
