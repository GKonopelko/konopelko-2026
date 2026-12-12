export interface NavLink {
  href: string;
  label: string;
  isHome?: boolean;
}

export const tutorLinks: NavLink[] = [
  { href: '/', label: 'Обучение', isHome: true },
  { href: '/about/', label: 'Обо мне' },
  { href: '/articles/?cat=learning', label: 'Материалы' },
  { href: '/faq/', label: 'Вопросы' },
  { href: '/contact/', label: 'Контакты' },
];

export const translationLinks: NavLink[] = [
  { href: '/translation/', label: 'Перевод', isHome: true },
  { href: '/translation/interpreting/', label: 'Устный' },
  { href: '/translation/written/', label: 'Письменный' },
  { href: '/translation/price/', label: 'Цена' },
  { href: '/translation/faq/', label: 'Вопросы' },
  { href: '/translation/contact/', label: 'Контакты' },
];

export const translationLinksFi: NavLink[] = [
  { href: '/translation/fi/', label: 'Etusivu', isHome: true },
  { href: '/translation/fi/interpreting/', label: 'Tulkkaus' },
  { href: '/translation/fi/written/', label: 'Käännökset' },
  { href: '/translation/fi/price/', label: 'Hinnasto' },
  { href: '/translation/fi/faq/', label: 'Kysymykset' },
  { href: '/translation/fi/contact/', label: 'Yhteys' },
];

export const translationLinksEn: NavLink[] = [
  { href: '/translation/en/', label: 'Home', isHome: true },
  { href: '/translation/en/interpreting/', label: 'Interpreting' },
  { href: '/translation/en/written/', label: 'Translation' },
  { href: '/translation/en/price/', label: 'Pricing' },
  { href: '/translation/en/contact/', label: 'Contact' },
];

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
