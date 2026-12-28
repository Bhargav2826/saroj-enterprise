import { useEffect } from 'react';
import { COMPANY_CONFIG } from '../utils/companyConfig';

export const usePageMeta = (title, description) => {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${COMPANY_CONFIG.name}`
      : `${COMPANY_CONFIG.name} | ${COMPANY_CONFIG.tagline}`;
    document.title = fullTitle;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
};
