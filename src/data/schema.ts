import { CONTACTS } from './contacts';
import { AUTHOR_INFO } from './author';

const SITE_URL = 'https://konopelko.com';

const PROVIDER_BY_LANG = {
  ru: {
    name: 'Переводчик финского языка Григорий Конопелько',
    url: `${SITE_URL}/translation/`,
  },
  fi: {
    name: 'Venäjän kielen kääntäjä ja tulkki Grigori Konopelko',
    url: `${SITE_URL}/translation/fi/`,
  },
  en: {
    name: 'Finnish-Russian-English Translator & Interpreter Grigori Konopelko',
    url: `${SITE_URL}/translation/en/`,
  },
};

export function createServiceSchema(params: {
  name: string;
  description: string;
  path: string;
  lang?: 'ru' | 'fi' | 'en';
  areaServed?: string[];
}) {
  const lang = params.lang || 'ru';
  const provider = PROVIDER_BY_LANG[lang];

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.path}`,
    provider: {
      '@type': 'ProfessionalService',
      name: provider.name,
      url: provider.url,
      telephone: CONTACTS.phone.display,
      email: CONTACTS.email.display,
    },
    areaServed:
      params.areaServed ||
      (lang === 'fi'
        ? ['Pietari', 'Leningradin alue', 'Venäjä', 'Suomi']
        : ['Санкт-Петербург', 'Ленинградская область', 'Россия', 'Финляндия']),
  };
}

export function createArticleSchema(params: {
  title: string;
  description: string;
  slug: string;
  pubDate?: Date;
  updatedDate?: Date;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    mainEntityOfPage: `${SITE_URL}/articles/${params.slug}/`,
    ...(params.pubDate && { datePublished: params.pubDate.toISOString() }),
    ...(params.updatedDate && { dateModified: params.updatedDate.toISOString() }),
    author: {
      '@type': 'Person',
      name: AUTHOR_INFO.name,
      url: `${SITE_URL}${AUTHOR_INFO.aboutPath}`,
      jobTitle: AUTHOR_INFO.jobTitle,
    },
    publisher: {
      '@type': 'Person',
      name: AUTHOR_INFO.name,
      url: SITE_URL,
    },
  };
}
