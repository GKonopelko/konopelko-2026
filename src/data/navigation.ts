export interface NavLink {
  href: string;
  label: string;
  isHome?: boolean;
}

export type TranslationLang = 'ru' | 'fi' | 'en';

export interface TranslationRoute {
  slug: string; // '' для главной раздела, 'interpreting/', 'assignments/' и т.д.
  langs: TranslationLang[];
  navLabels?: Partial<Record<TranslationLang, string>>; // Если указано — пункт попадает в верхнее меню
}

// ЕДИНСТВЕННЫЙ ИСТОЧНИК ИСТИНЫ для раздела переводов (меню + hreflang)
export const translationRoutes: TranslationRoute[] = [
  {
    slug: '',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Перевод', fi: 'Etusivu', en: 'Home' },
  },
  {
    slug: 'interpreting/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Устный', fi: 'Tulkkaus', en: 'Interpreting' },
  },
  {
    slug: 'written/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Письменный', fi: 'Käännökset', en: 'Translation' },
  },
  {
    slug: 'price/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Цена', fi: 'Hinnasto', en: 'Pricing' },
  },
  {
    slug: 'faq/',
    langs: ['ru', 'fi'],
    navLabels: { ru: 'Вопросы', fi: 'Kysymykset' },
  },
  {
    slug: 'contact/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Контакты', fi: 'Yhteys', en: 'Contact' },
  },
  // Внутренние страницы без вывода в верхнее меню (с автоматическими hreflang):
  {
    slug: 'assignments/',
    langs: ['ru', 'fi'],
  },
  {
    slug: 'certification/',
    langs: ['ru'],
  },
  {
    slug: 'apostille/',
    langs: ['ru'],
  },
];

function buildTranslationHref(lang: TranslationLang, slug: string): string {
  const prefix = lang === 'ru' ? '/translation/' : `/translation/${lang}/`;
  return `${prefix}${slug}`;
}

function getTranslationMenuLinks(lang: TranslationLang): NavLink[] {
  return translationRoutes
    .filter((route) => route.langs.includes(lang) && route.navLabels?.[lang])
    .map((route) => ({
      href: buildTranslationHref(lang, route.slug),
      label: route.navLabels![lang]!,
      isHome: route.slug === '',
    }));
}

export const tutorLinks: NavLink[] = [
  { href: '/', label: 'Обучение', isHome: true },
  { href: '/about/', label: 'Обо мне' },
  { href: '/articles/?cat=learning', label: 'Материалы' },
  { href: '/faq/', label: 'Вопросы' },
  { href: '/contact/', label: 'Контакты' },
];

export const translationLinks: NavLink[] = getTranslationMenuLinks('ru');
export const translationLinksFi: NavLink[] = getTranslationMenuLinks('fi');
export const translationLinksEn: NavLink[] = getTranslationMenuLinks('en');

export function getHreflangLinks(pathname: string, site: URL | undefined) {
  if (!site || !pathname.startsWith('/translation')) return [];

  const cleanSlug = pathname.replace(/^\/translation(\/(fi|en))?\/?/, '');
  const normalizedSlug = cleanSlug ? `${cleanSlug.replace(/\/+$/, '')}/` : '';

  const matchedRoute = translationRoutes.find((r) => r.slug === normalizedSlug);
  if (!matchedRoute || matchedRoute.langs.length < 2) return [];

  const links = matchedRoute.langs.map((l) => ({
    hreflang: l,
    href: new URL(buildTranslationHref(l, matchedRoute.slug), site).href,
  }));

  if (matchedRoute.langs.includes('ru')) {
    links.push({
      hreflang: 'x-default',
      href: new URL(buildTranslationHref('ru', matchedRoute.slug), site).href,
    });
  }

  return links;
}

export function getNavigationState(pathname: string) {
  const isFi = pathname.startsWith('/translation/fi');
  const isEn = pathname.startsWith('/translation/en');
  const isTranslation = pathname.startsWith('/translation');

  const lang: 'ru' | 'fi' | 'en' = isFi ? 'fi' : isEn ? 'en' : 'ru';

  let links = tutorLinks;
  if (isFi) links = translationLinksFi;
  else if (isEn) links = translationLinksEn;
  else if (isTranslation) links = translationLinks;

  const switchText = {
    ru: isTranslation ? '← Преподавание финского языка' : 'Услуги перевода →',
    fi: '← Kielen opetus (RU)',
    en: '← Language Tutoring (RU)',
  }[lang];

  const homeLink = links.find((link) => link.isHome) || { href: '/', label: 'Обучение' };

  const breadcrumbHome = {
    href: homeLink.href,
    label: homeLink.label,
  };

  return {
    lang,
    isTranslation,
    links,
    homeHref: homeLink.href,
    breadcrumbHome,
    switchHref: isTranslation ? '/' : '/translation/',
    switchText,
  };
}

export function getAutoBreadcrumbs(pathname: string, pageHeading: string) {
  const { links } = getNavigationState(pathname);
  const cleanCurrent = pathname.replace(/\/+$/, '') || '/';

  // 1. Если страница есть в верхнем меню — берём её точное название оттуда
  const matchedNav = links.find((link) => {
    const cleanLink = link.href.split('?')[0].replace(/\/+$/, '') || '/';
    return cleanLink === cleanCurrent && !link.isHome;
  });

  if (matchedNav) {
    return [{ label: matchedNav.label }];
  }

  // Очищаем заголовок страницы от SEO-хвоста после «—» или «|», если передан SEO-title
  const cleanLabel = pageHeading.split(/\s+[—|]\s+/)[0].trim();

  // 2. Автоматически определяем родительский раздел по вложенности URL
  // Например, для /translation/written/passport/ родителем станет пункт меню /translation/written/
  const parentNav = links.find((link) => {
    const cleanLink = link.href.split('?')[0].replace(/\/+$/, '') || '/';
    return !link.isHome && cleanLink !== '/' && cleanCurrent.startsWith(`${cleanLink}/`);
  });

  if (parentNav) {
    return [{ label: parentNav.label, href: parentNav.href }, { label: cleanLabel }];
  }

  // 3. Для всех остальных страниц (например, /translation/apostille/)
  return [{ label: cleanLabel }];
}
