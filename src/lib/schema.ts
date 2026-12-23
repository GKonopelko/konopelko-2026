import { getAuthor, getContacts, getPriceRange, type SiteLang } from './globals';

export type { SiteLang };

export async function buildPageSchema(params: {
  lang?: SiteLang;
  path: string;
  title: string;
  description: string;
  extraNodes?: Record<string, unknown>[];
  faqData?: Array<{ question: string; answer: string }>;
}) {
  const lang = params.lang ?? 'ru';
  const [author, contacts, priceRange] = await Promise.all([
    getAuthor(),
    getContacts(),
    getPriceRange(),
  ]);

  const siteUrl = author.site.url;
  const personId = `${siteUrl}/#person`;
  const businessId = `${siteUrl}/#business`;
  const websiteId = `${siteUrl}/#website`;
  const pageUrl = new URL(params.path, siteUrl).href;

  const personNode = {
    '@type': 'Person',
    '@id': personId,
    name: author.person.fullName[lang],
    jobTitle: author.person.jobTitle[lang],
    url: new URL(author.site.aboutPath, siteUrl).href,
    image: author.site.ogImage,
    telephone: contacts.phone.display,
    email: contacts.email.display,
    sameAs: contacts.messengers.map((m) => m.url),
    knowsLanguage: author.person.knowsLanguage,
    alumniOf: (author.person.alumniOf[lang] ?? []).map((university) => ({
      '@type': 'CollegeOrUniversity',
      name: university,
    })),
  };

  const businessNode = {
    '@type': ['ProfessionalService', 'EducationalOrganization'],
    '@id': businessId,
    name: author.site.businessName[lang],
    url: siteUrl,
    image: author.site.ogImage,
    telephone: contacts.phone.display,
    email: contacts.email.display,
    priceRange: priceRange[lang],
    address: {
      '@type': 'PostalAddress',
      ...contacts.address.schema[lang],
    },
    geo: {
      '@type': 'GeoCoordinates',
      ...contacts.address.geo,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        ...contacts.phone.schema,
      },
    ],
    areaServed: author.site.areaServed[lang],
    founder: { '@id': personId },
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: siteUrl,
    name: author.site.businessName[lang],
    inLanguage: ['ru', 'fi', 'en'],
    publisher: { '@id': businessId },
  };

  const webPageNode = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: params.title,
    description: params.description,
    inLanguage: lang,
    isPartOf: { '@id': websiteId },
    about: { '@id': personId },
  };

  const graph: Record<string, unknown>[] = [personNode, businessNode, websiteNode, webPageNode];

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

export async function createServiceNode(params: {
  name: string;
  description: string;
  path: string;
  serviceType?: string;
  price?: { rub: number; eur: number };
  idSuffix?: string;
  lang?: SiteLang;
}) {
  const author = await getAuthor();
  const siteUrl = author.site.url;
  const pageUrl = new URL(params.path, siteUrl).href;
  const lang = params.lang ?? 'ru';
  const suffix = params.idSuffix ?? 'service';

  return {
    '@type': 'Service',
    '@id': `${pageUrl}#${suffix}`,
    name: params.name,
    description: params.description,
    url: pageUrl,
    ...(params.serviceType && { serviceType: params.serviceType }),
    provider: { '@id': `${siteUrl}/#business` },
    ...(params.price && {
      offers: {
        '@type': 'Offer',
        price: lang === 'ru' ? String(params.price.rub) : String(params.price.eur),
        priceCurrency: lang === 'ru' ? 'RUB' : 'EUR',
      },
    }),
  };
}

export async function createArticleNode(params: {
  title: string;
  description: string;
  slug: string;
  pubDate?: Date;
  updatedDate?: Date;
}) {
  const author = await getAuthor();
  const siteUrl = author.site.url;
  const articleUrl = new URL(`/articles/${params.slug}/`, siteUrl).href;

  return {
    '@type': 'Article',
    '@id': `${articleUrl}#article`,
    headline: params.title,
    description: params.description,
    mainEntityOfPage: { '@id': `${articleUrl}#webpage` },
    image: author.site.ogImage,
    ...(params.pubDate && { datePublished: params.pubDate.toISOString() }),
    ...(params.updatedDate && { dateModified: params.updatedDate.toISOString() }),
    author: { '@id': `${siteUrl}/#person` },
    publisher: { '@id': `${siteUrl}/#business` },
  };
}
