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

export interface FormattedPrice {
  rub: number;
  eur: number;
  rubLabel: string;
  eurLabel: string;
  eurLabelEn: string;
}

export function calcEur(rub: number, eurRate: number): number {
  if (rub === 0) return 0;
  const raw = rub / eurRate;
  return raw < 1 ? Number(raw.toFixed(2)) : Math.round(raw);
}

export function formatRubValue(rub: number, freeLabel = 'Бесплатно'): string {
  if (rub === 0) return freeLabel;
  return `${rub.toLocaleString('ru-RU')} ₽`;
}

export function formatEurValue(eur: number, comma = true, freeLabel = 'Бесплатно'): string {
  if (eur === 0) return freeLabel;
  const str = Number.isInteger(eur) ? eur.toString() : eur.toFixed(2);
  return `${comma ? str.replace('.', ',') : str} €`;
}

export function buildFormattedPrice(rub: number, eurRate: number): FormattedPrice {
  const eur = calcEur(rub, eurRate);
  return {
    rub,
    eur,
    rubLabel: formatRubValue(rub),
    eurLabel: formatEurValue(eur, true),
    eurLabelEn: formatEurValue(eur, false, 'Free'),
  };
}

export async function getFormattedPrices() {
  const pricing = await getPricing();
  const { eurRate, tutor, translation } = pricing;
  const planById = new Map(tutor.map((plan) => [plan.id, plan]));

  const formattedTutor = tutor.map((plan) => {
    const price = buildFormattedPrice(plan.rub, eurRate);
    let packageMeta: {
      perLesson: FormattedPrice;
      savings: FormattedPrice;
    } | null = null;

    if (plan.lessonsCount && plan.basePlanId) {
      const basePlan = planById.get(plan.basePlanId);
      if (basePlan) {
        const perLessonRub = Math.round(plan.rub / plan.lessonsCount);
        const savingsRub = Math.max(0, basePlan.rub * plan.lessonsCount - plan.rub);
        packageMeta = {
          perLesson: buildFormattedPrice(perLessonRub, eurRate),
          savings: buildFormattedPrice(savingsRub, eurRate),
        };
      }
    }

    return {
      ...plan,
      price,
      packageMeta,
    };
  });

  const formattedTranslation = {
    standardDoc: buildFormattedPrice(translation.standardDoc, eurRate),
    notarization: buildFormattedPrice(translation.notarization, eurRate),
    writtenPerWord: buildFormattedPrice(translation.writtenPerWord, eurRate),
    writtenPerPage: buildFormattedPrice(translation.writtenPerPage, eurRate),
    interpretingPerHour: buildFormattedPrice(translation.interpretingPerHour, eurRate),
    phoneInterpreting: buildFormattedPrice(translation.phoneInterpreting, eurRate),
    simultaneousPerHour: buildFormattedPrice(translation.simultaneousPerHour, eurRate),
    apostille: buildFormattedPrice(translation.apostille, eurRate),
  };

  return {
    eurRate,
    tutor: formattedTutor,
    translation: formattedTranslation,
  };
}

export async function getPriceRange(): Promise<Record<SiteLang, string>> {
  const pricing = await getPricing();
  const { eurRate, tutor, translation } = pricing;

  const activePlans = tutor.filter((p) => p.active && p.rub > 0);
  const maxRub = activePlans.reduce(
    (max, item) => (item.rub > max ? item.rub : max),
    translation.standardDoc
  );
  const minRub = translation.standardDoc;

  const minPrice = buildFormattedPrice(minRub, eurRate);
  const maxPrice = buildFormattedPrice(maxRub, eurRate);

  return {
    ru: `${minPrice.rubLabel} — ${maxPrice.rubLabel}`,
    fi: `${minPrice.eurLabel} — ${maxPrice.eurLabel}`,
    en: `${minPrice.eurLabelEn} — ${maxPrice.eurLabelEn}`,
  };
}
