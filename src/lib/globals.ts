import { getEntry, type CollectionEntry } from 'astro:content';

export type SiteLang = 'ru' | 'fi' | 'en';
type GlobalData = CollectionEntry<'globals'>['data'];

async function requireGlobal<K extends GlobalData['kind']>(
  id: string,
  kind: K
): Promise<Extract<GlobalData, { kind: K }>> {
  const entry = await getEntry('globals', id);
  if (!entry || entry.data.kind !== kind) {
    throw new Error(`Global entry "${id}" with kind "${kind}" not found in src/content/globals/`);
  }
  return entry.data as Extract<GlobalData, { kind: K }>;
}

export const getContacts = () => requireGlobal('contacts', 'contacts');
export const getPricing = () => requireGlobal('pricing', 'pricing');
export const getAuthor = () => requireGlobal('author', 'author');
export const getCta = () => requireGlobal('cta', 'cta');
export const getNavigation = () => requireGlobal('navigation', 'navigation');

export interface PricePair {
  rub: number;
  eur: number;
}

function formatEurValue(eur: number, comma = false): string {
  const isInteger = Number.isInteger(eur);
  const str = isInteger ? eur.toString() : eur.toFixed(2);
  return `${comma ? str.replace('.', ',') : str} €`;
}

// Для RU: "1 000 ₽ / 12 €" или "Бесплатно" при rub === 0
export function formatPricePair(pair: PricePair, freeLabel = 'Бесплатно'): string {
  if (pair.rub === 0 && pair.eur === 0) {
    return freeLabel;
  }
  return `${pair.rub.toLocaleString('ru-RU')} ₽ / ${formatEurValue(pair.eur, true)}`;
}

// Для EN / FI: "12 €" или "0,06 €"
export function formatEurPair(pair: PricePair, lang: 'en' | 'fi' = 'en'): string {
  return formatEurValue(pair.eur, lang === 'fi');
}

export async function getFormattedPrices() {
  const pricing = await getPricing();
  const t = pricing.translation;

  return {
    raw: pricing,
    ru: {
      tutor: pricing.tutor.map((plan) => ({
        ...plan,
        priceLabel: formatPricePair({ rub: plan.rub, eur: plan.eur }),
      })),
      translation: {
        standardDoc: formatPricePair(t.standardDoc),
        notarization: formatPricePair(t.notarization),
        writtenPerWord: formatPricePair(t.writtenPerWord),
        writtenPerPage: formatPricePair(t.writtenPerPage),
        interpretingPerHour: formatPricePair(t.interpretingPerHour),
        phoneInterpreting: formatPricePair(t.phoneInterpreting),
        simultaneousPerHour: formatPricePair(t.simultaneousPerHour),
        apostille: formatPricePair(t.apostille),
      },
    },
    en: {
      translation: {
        standardDoc: formatEurPair(t.standardDoc, 'en'),
        notarization: formatEurPair(t.notarization, 'en'),
        writtenPerWord: formatEurPair(t.writtenPerWord, 'en'),
        writtenPerPage: formatEurPair(t.writtenPerPage, 'en'),
        interpretingPerHour: formatEurPair(t.interpretingPerHour, 'en'),
        phoneInterpreting: formatEurPair(t.phoneInterpreting, 'en'),
        simultaneousPerHour: formatEurPair(t.simultaneousPerHour, 'en'),
        apostille: formatEurPair(t.apostille, 'en'),
      },
    },
    fi: {
      translation: {
        standardDoc: formatEurPair(t.standardDoc, 'fi'),
        notarization: formatEurPair(t.notarization, 'fi'),
        writtenPerWord: formatEurPair(t.writtenPerWord, 'fi'),
        writtenPerPage: formatEurPair(t.writtenPerPage, 'fi'),
        interpretingPerHour: formatEurPair(t.interpretingPerHour, 'fi'),
        phoneInterpreting: formatEurPair(t.phoneInterpreting, 'fi'),
        simultaneousPerHour: formatEurPair(t.simultaneousPerHour, 'fi'),
        apostille: formatEurPair(t.apostille, 'fi'),
      },
    },
  };
}

export async function getPriceRange(): Promise<Record<SiteLang, string>> {
  const pricing = await getPricing();
  const activePlans = pricing.tutor.filter((p) => p.active && p.rub > 0);
  const maxTutorPlan = activePlans.reduce(
    (max, item) => (item.rub > max.rub ? item : max),
    pricing.translation.standardDoc
  );
  const minPair = pricing.translation.standardDoc;

  return {
    ru: `${formatPricePair(minPair)} — ${formatPricePair(maxTutorPlan)}`,
    fi: `${formatEurPair(minPair, 'fi')} — ${formatEurPair(maxTutorPlan, 'fi')}`,
    en: `${formatEurPair(minPair, 'en')} — ${formatEurPair(maxTutorPlan, 'en')}`,
  };
}
