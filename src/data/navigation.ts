// ============================================================================
// 1. ТИПЫ
// ============================================================================

export interface NavLink {
  href: string;
  label: string;
  isHome?: boolean;
}

export type TranslationLang = 'ru' | 'fi' | 'en';

export interface TranslationRoute {
  slug: string; // '' для главной раздела, 'interpreting/', 'assignments/' и т.д.
  langs: TranslationLang[];
  navLabels?: Partial<Record<TranslationLang, string>>; // Если задано — попадает в верхнее меню
  footerLabels?: Partial<Record<TranslationLang, string>>; // Если задано — попадает в футер
}

// ============================================================================
// 2. ЕДИНЫЙ ИСТОЧНИК ИСТИНЫ (ДАННЫЕ МАРШРУТОВ И МЕНЮ)
// ============================================================================

export const translationRoutes: TranslationRoute[] = [
  {
    slug: '',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Перевод', fi: 'Etusivu', en: 'Home' },
    footerLabels: { ru: 'Услуги перевода', fi: 'Käännöspalvelut', en: 'Translation Services' },
  },
  {
    slug: 'interpreting/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Устный', fi: 'Tulkkaus', en: 'Interpreting' },
    footerLabels: { ru: 'Устный перевод', fi: 'Tulkkaus', en: 'Interpreting' },
  },
  {
    slug: 'written/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Письменный', fi: 'Käännökset', en: 'Translation' },
    footerLabels: {
      ru: 'Письменный перевод',
      fi: 'Kirjalliset käännökset',
      en: 'Written Translation',
    },
  },
  {
    slug: 'certification/',
    langs: ['ru'],
    footerLabels: { ru: 'Заверение перевода' },
  },
  {
    slug: 'apostille/',
    langs: ['ru'],
    footerLabels: { ru: 'Проставление апостиля' },
  },
  {
    slug: 'assignments/',
    langs: ['ru', 'fi'],
    footerLabels: { ru: 'Поручения и документы в СПб', fi: 'Toimeksiannot' },
  },
  {
    slug: 'price/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Цена', fi: 'Hinnasto', en: 'Pricing' },
    footerLabels: { ru: 'Стоимость перевода', fi: 'Hinnasto', en: 'Pricing' },
  },
  {
    slug: 'faq/',
    langs: ['ru', 'fi'],
    navLabels: { ru: 'Вопросы', fi: 'Kysymykset' },
    footerLabels: { ru: 'Вопросы о переводе', fi: 'Usein kysytyt kysymykset' },
  },
  {
    slug: 'contact/',
    langs: ['ru', 'fi', 'en'],
    navLabels: { ru: 'Контакты', fi: 'Yhteys', en: 'Contact' },
    footerLabels: { ru: 'Заказать перевод', fi: 'Ota yhteyttä', en: 'Contact' },
  },
];

export const tutorLinks: NavLink[] = [
  { href: '/', label: 'Обучение', isHome: true },
  { href: '/about/', label: 'Обо мне' },
  { href: '/articles/?cat=learning', label: 'Материалы' },
  { href: '/faq/', label: 'Вопросы' },
  { href: '/contact/', label: 'Контакты' },
];

export const footerTutorLinks: NavLink[] = [
  { href: '/', label: 'Индивидуальные уроки' },
  { href: '/metodika/', label: 'Методика преподавания' },
  { href: '/about/', label: 'Обо мне и квалификация' },
  { href: '/articles/?cat=learning', label: 'Полезные материалы' },
  { href: '/faq/', label: 'Вопросы об обучении' },
  { href: '/contact/', label: 'Запись на занятия' },
];

// ============================================================================
// 3. ВНУТРЕННИЕ ХЕЛПЕРЫ И ГЕНЕРАТОРЫ
// ============================================================================

function normalizePath(path: string): string {
  return path.split('?')[0].replace(/\/+$/, '') || '/';
}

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

function getTranslationFooterLinks(lang: TranslationLang): NavLink[] {
  const links = translationRoutes
    .filter((route) => route.langs.includes(lang) && route.footerLabels?.[lang])
    .map((route) => ({
      href: buildTranslationHref(lang, route.slug),
      label: route.footerLabels![lang]!,
    }));

  // В русскую колонку футера перед «Вопросами» добавляем ссылку на заметки о языке
  if (lang === 'ru') {
    const faqIndex = links.findIndex((l) => l.href === '/translation/faq/');
    const articlesLink: NavLink = {
      href: '/articles/?cat=translation',
      label: 'Заметки о финском языке',
    };
    if (faqIndex !== -1) {
      links.splice(faqIndex, 0, articlesLink);
    } else {
      links.push(articlesLink);
    }
  }

  return links;
}

export const translationLinks: NavLink[] = getTranslationMenuLinks('ru');
export const translationLinksFi: NavLink[] = getTranslationMenuLinks('fi');
export const translationLinksEn: NavLink[] = getTranslationMenuLinks('en');

export const footerTranslationLinks: Record<TranslationLang, NavLink[]> = {
  ru: getTranslationFooterLinks('ru'),
  fi: getTranslationFooterLinks('fi'),
  en: getTranslationFooterLinks('en'),
};

// Автоматический список всех главных страниц (для скрытия хлебных крошек)
const HOME_PATHS = new Set<string>([
  '/',
  ...(['ru', 'fi', 'en'] as TranslationLang[]).map((l) =>
    normalizePath(buildTranslationHref(l, ''))
  ),
]);

// ============================================================================
// 4. ПУБЛИЧНЫЕ ФУНКЦИИ ДЛЯ КОМПОНЕНТОВ
// ============================================================================

export function getNavigationState(pathname: string) {
  const isFi = pathname.startsWith('/translation/fi');
  const isEn = pathname.startsWith('/translation/en');
  const isTranslation = pathname.startsWith('/translation');

  const lang: TranslationLang = isFi ? 'fi' : isEn ? 'en' : 'ru';

  const links = isFi
    ? translationLinksFi
    : isEn
      ? translationLinksEn
      : isTranslation
        ? translationLinks
        : tutorLinks;

  const switchText = {
    ru: isTranslation ? '← Преподавание финского языка' : 'Услуги перевода →',
    fi: '← Kielen opetus (RU)',
    en: '← Language Tutoring (RU)',
  }[lang];

  const homeLink = links.find((link) => link.isHome) || { href: '/', label: 'Обучение' };

  return {
    lang,
    isTranslation,
    links,
    homeHref: homeLink.href,
    breadcrumbHome: {
      href: homeLink.href,
      label: homeLink.label,
    },
    switchHref: isTranslation ? '/' : '/translation/',
    switchText,
  };
}

export function getHreflangLinks(pathname: string, site: URL | undefined) {
  if (!site || !pathname.startsWith('/translation')) return [];

  const cleanSlug = pathname.replace(/^\/translation(\/(fi|en))?\/?/, '');
  const normalizedSlug = cleanSlug ? `${cleanSlug.replace(/\/+$/, '')}/` : '';

  const matchedRoute = translationRoutes.find((r) => r.slug === normalizedSlug);
  if (!matchedRoute || matchedRoute.langs.length < 2) return [];

  const links: Array<{ hreflang: string; href: string }> = matchedRoute.langs.map((l) => ({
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

export function resolveBreadcrumbs(
  pathname: string,
  pageHeading: string,
  manualBreadcrumbs?: Array<{ label: string; href?: string }>
) {
  if (manualBreadcrumbs && manualBreadcrumbs.length > 0) {
    return manualBreadcrumbs;
  }

  const cleanCurrent = normalizePath(pathname);
  if (HOME_PATHS.has(cleanCurrent)) {
    return [];
  }

  const { links } = getNavigationState(pathname);

  // 1. Если страница есть в верхнем меню — берём её точное название оттуда
  const matchedNav = links.find(
    (link) => !link.isHome && normalizePath(link.href) === cleanCurrent
  );
  if (matchedNav) {
    return [{ label: matchedNav.label }];
  }

  // Очищаем заголовок от SEO-хвоста после «—» или «|»
  const cleanLabel = pageHeading.split(/\s+[—|]\s+/)[0].trim();

  // 2. Родительский раздел по вложенности URL
  const parentNav = links.find((link) => {
    const cleanLink = normalizePath(link.href);
    return !link.isHome && cleanLink !== '/' && cleanCurrent.startsWith(`${cleanLink}/`);
  });

  if (parentNav) {
    return [{ label: parentNav.label, href: parentNav.href }, { label: cleanLabel }];
  }

  return [{ label: cleanLabel }];
}
