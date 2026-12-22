import { CONTACTS } from './contacts';
import { AUTHOR_INFO, SITE_META } from './author';
import { PRICE_RANGE, getEurNumber } from './prices';

export type SiteLang = 'ru' | 'fi' | 'en';

const PERSON_ID = `${SITE_META.url}/#person`;
const BUSINESS_ID = `${SITE_META.url}/#business`;

function buildPageUrl(path: string): string {
  return new URL(path, SITE_META.url).href;
}

// 1. Базовые сущности сайта: Специалист (#person) + Практика (#business)
function getCoreGraph(lang: SiteLang) {
  const personNode = {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: AUTHOR_INFO.fullName[lang],
    jobTitle: AUTHOR_INFO.jobTitle[lang],
    url: buildPageUrl(AUTHOR_INFO.aboutPath),
    image: SITE_META.ogImage,
    telephone: CONTACTS.phone.display,
    email: CONTACTS.email.display,
    sameAs: CONTACTS.messengers.map((m) => m.href),
    knowsLanguage: ['ru', 'fi', 'en'],
    alumniOf: AUTHOR_INFO.alumniOf[lang].map((university) => ({
      '@type': 'CollegeOrUniversity',
      name: university,
    })),
  };

  const businessNode = {
    '@type': ['ProfessionalService', 'EducationalOrganization'],
    '@id': BUSINESS_ID,
    name: SITE_META.businessName[lang],
    url: SITE_META.url,
    image: SITE_META.ogImage,
    telephone: CONTACTS.phone.display,
    email: CONTACTS.email.display,
    priceRange: PRICE_RANGE[lang],
    address: {
      '@type': 'PostalAddress',
      ...CONTACTS.address.schema[lang],
    },
    geo: {
      '@type': 'GeoCoordinates',
      ...CONTACTS.address.geo,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        ...CONTACTS.phone.schema,
      },
    ],
    areaServed: SITE_META.areaServed[lang],
    founder: { '@id': PERSON_ID },
  };

  return [personNode, businessNode];
}

// 2. Главный сборщик JSON-LD для BaseLayout.astro
export function buildPageSchema(params: {
  lang?: SiteLang;
  path: string;
  title: string;
  description: string;
  extraNodes?: Record<string, unknown>[];
  faqData?: Array<{ question: string; answer: string }>;
}) {
  const lang = params.lang || 'ru';
  const pageUrl = buildPageUrl(params.path);

  const webPageNode = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: params.title,
    description: params.description,
    inLanguage: lang,
    isPartOf: { '@id': BUSINESS_ID },
    about: { '@id': PERSON_ID },
  };

  const graph: Record<string, unknown>[] = [...getCoreGraph(lang), webPageNode];

  if (params.extraNodes && params.extraNodes.length > 0) {
    graph.push(...params.extraNodes);
  }

  if (params.faqData && params.faqData.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: params.faqData.map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: q.answer.replace(/<[^>]*>/g, '').trim(),
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

// 3. Конструктор узла услуги (переводы, поручения, уроки)
export function createServiceNode(params: {
  name: string;
  description: string;
  path: string;
  serviceType?: string;
  priceRub?: number;
  idSuffix?: string;
  lang?: SiteLang;
}) {
  const pageUrl = buildPageUrl(params.path);
  const lang = params.lang || 'ru';
  const suffix = params.idSuffix || 'service';

  return {
    '@type': 'Service',
    '@id': `${pageUrl}#${suffix}`,
    name: params.name,
    description: params.description,
    url: pageUrl,
    ...(params.serviceType && { serviceType: params.serviceType }),
    provider: { '@id': BUSINESS_ID },
    ...(params.priceRub && {
      offers: {
        '@type': 'Offer',
        price: lang === 'ru' ? String(params.priceRub) : String(getEurNumber(params.priceRub)),
        priceCurrency: lang === 'ru' ? 'RUB' : 'EUR',
      },
    }),
  };
}

// 4. Конструктор узла статьи блога
export function createArticleNode(params: {
  title: string;
  description: string;
  slug: string;
  pubDate?: Date;
  updatedDate?: Date;
}) {
  const articleUrl = buildPageUrl(`/articles/${params.slug}/`);

  return {
    '@type': 'Article',
    '@id': `${articleUrl}#article`,
    headline: params.title,
    description: params.description,
    mainEntityOfPage: { '@id': `${articleUrl}#webpage` },
    image: SITE_META.ogImage,
    ...(params.pubDate && { datePublished: params.pubDate.toISOString() }),
    ...(params.updatedDate && { dateModified: params.updatedDate.toISOString() }),
    author: { '@id': PERSON_ID },
    publisher: { '@id': BUSINESS_ID },
  };
}
