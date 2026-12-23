import { getNavigation, type SiteLang } from './globals';

export interface NavLink {
  href: string;
  label: string;
  isHome?: boolean;
}

export type TranslationLang = SiteLang;

export function normalizePath(path: string): string {
  const withoutQuery = path.split('?')[0] ?? path;
  return withoutQuery.replace(/\/+$/, '') || '/';
}

export function buildTranslationHref(lang: TranslationLang, slug: string): string {
  const prefix = lang === 'ru' ? '/translation/' : `/translation/${lang}/`;
  return `${prefix}${slug}`;
}

export async function getTranslationMenuLinks(lang: TranslationLang): Promise<NavLink[]> {
  const nav = await getNavigation();
  return nav.translationRoutes
    .filter((route) => route.langs.includes(lang) && route.navLabels?.[lang])
    .map((route) => ({
      href: buildTranslationHref(lang, route.slug),
      label: route.navLabels![lang]!,
      isHome: route.slug === '',
    }));
}

export async function getTranslationFooterLinks(lang: TranslationLang): Promise<NavLink[]> {
  const nav = await getNavigation();
  const links: NavLink[] = nav.translationRoutes
    .filter((route) => route.langs.includes(lang) && route.footerLabels?.[lang])
    .map((route) => ({
      href: buildTranslationHref(lang, route.slug),
      label: route.footerLabels![lang]!,
    }));

  const extras = nav.extraTranslationFooterLinks[lang] ?? [];
  for (const extra of extras) {
    const newLink: NavLink = { href: extra.href, label: extra.label };
    if (extra.insertBeforeHref) {
      const idx = links.findIndex((l) => l.href === extra.insertBeforeHref);
      if (idx !== -1) {
        links.splice(idx, 0, newLink);
        continue;
      }
    }
    links.push(newLink);
  }

  return links;
}

export async function getNavigationState(pathname: string) {
  const nav = await getNavigation();
  const isFi = pathname.startsWith('/translation/fi');
  const isEn = pathname.startsWith('/translation/en');
  const isTranslation = pathname.startsWith('/translation');

  const lang: TranslationLang = isFi ? 'fi' : isEn ? 'en' : 'ru';
  const links = isTranslation ? await getTranslationMenuLinks(lang) : nav.tutorLinks;

  const switchText = isTranslation ? nav.switchTexts.toTutor[lang] : nav.switchTexts.toTranslation;
  const homeLink = links.find((link) => link.isHome) ?? { href: '/', label: 'Обучение' };

  return {
    lang,
    isTranslation,
    links,
    footerTutorLinks: nav.footerTutorLinks,
    footerTranslationLinks: await getTranslationFooterLinks(lang),
    homeHref: homeLink.href,
    breadcrumbHome: {
      href: homeLink.href,
      label: homeLink.label,
    },
    switchHref: isTranslation ? '/' : '/translation/',
    switchText,
  };
}

export async function getHreflangLinks(pathname: string, site: URL | undefined) {
  if (!site || !pathname.startsWith('/translation')) return [];

  const nav = await getNavigation();
  const cleanSlug = pathname.replace(/^\/translation(\/(fi|en))?\/?/, '');
  const normalizedSlug = cleanSlug ? `${cleanSlug.replace(/\/+$/, '')}/` : '';

  const matchedRoute = nav.translationRoutes.find((r) => r.slug === normalizedSlug);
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

export async function resolveBreadcrumbs(
  pathname: string,
  pageHeading: string,
  manualBreadcrumbs?: Array<{ label: string; href?: string }>
) {
  if (manualBreadcrumbs && manualBreadcrumbs.length > 0) {
    return manualBreadcrumbs;
  }

  const homePaths = new Set<string>([
    '/',
    ...(['ru', 'fi', 'en'] as TranslationLang[]).map((l) =>
      normalizePath(buildTranslationHref(l, ''))
    ),
  ]);

  const cleanCurrent = normalizePath(pathname);
  if (homePaths.has(cleanCurrent)) {
    return [];
  }

  const { links } = await getNavigationState(pathname);

  const matchedNav = links.find(
    (link) => !link.isHome && normalizePath(link.href) === cleanCurrent
  );
  if (matchedNav) {
    return [{ label: matchedNav.label }];
  }

  const firstSegment = pageHeading.split(/\s+[—|]\s+/)[0] ?? pageHeading;
  const cleanLabel = firstSegment.trim();

  const parentNav = links.find((link) => {
    const cleanLink = normalizePath(link.href);
    return !link.isHome && cleanLink !== '/' && cleanCurrent.startsWith(`${cleanLink}/`);
  });

  if (parentNav) {
    return [{ label: parentNav.label, href: parentNav.href }, { label: cleanLabel }];
  }

  return [{ label: cleanLabel }];
}
