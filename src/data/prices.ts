// ============================================================================
// 1. НАСТРОЙКИ КУРСА, КОМИССИЙ И ДЛИТЕЛЬНОСТИ (МЕНЯЕМ ТОЛЬКО ЦИФРЫ)
// ============================================================================
export const PRICING = {
  cbrEurRate: 89, // Курс евро ЦБ РФ (₽)
  bankSpreadPercent: 5, // Наценка банка-эквайера за конвертацию (%)
  euMarkupPercent: 12, // Надбавка за международный шлюз (%)

  trialMinutes: 30, // Длительность вводного урока (мин)
  lessonMinutes: 50, // Длительность одного урока (мин)
  packageLessons: 8, // Количество уроков в абонементе
} as const;

// ============================================================================
// 2. БАЗОВЫЕ СТАВКИ В РУБЛЯХ (ЧИСТЫЕ ЧИСЛА ДЛЯ РАСЧЕТОВ И SCHEMA.ORG)
// ============================================================================
export const RATES = {
  tutor: {
    trial: 0, // Вводный урок-диагностика (0 — бесплатно)
    single: 2100, // Одинарный урок
    double: 4000, // Сдвоенный урок
    subSingle: 15200, // Базовый абонемент (8 одинарных)
    subDouble: 29600, // Интенсив абонемент (8 сдвоенных)
  },
  translation: {
    writtenPerWord: 5, // Письменный перевод / слово
    writtenPerPage: 1200, // Письменный перевод / страница (1800 знаков)
    interpretingPerHour: 2000, // Устный перевод / час
    phoneInterpreting: 1000, // Перевод по телефону / 30 мин
    simultaneousPerHour: 3500, // Синхронный перевод / час
    notaryCertification: 1000, // Нотариальное заверение / документ
    standardDoc: 1000, // Стандартный документ / документ
    apostille: 5000, // Апостиль
  },
} as const;

// ============================================================================
// 3. ФОРМАТЕРЫ (МАТЕМАТИКА И ВАЛЮТА)
// ============================================================================
const calcEur = (rub: number): number => {
  const effectiveRate = PRICING.cbrEurRate * (1 + PRICING.bankSpreadPercent / 100);
  return (rub * (1 + PRICING.euMarkupPercent / 100)) / effectiveRate;
};

// Число в евро для разметки Schema.org на EN и FI страницах
export const getEurNumber = (rub: number, decimals = 0): number => {
  const eur = calcEur(rub);
  return decimals > 0 ? Number(eur.toFixed(decimals)) : Math.round(eur);
};

// Для RU: "1 000 ₽ / 12 €"
export const formatPrice = (rub: number, eurDecimals = 0): string => {
  const eur = calcEur(rub);
  const eurStr =
    eurDecimals > 0 ? eur.toFixed(eurDecimals).replace('.', ',') : Math.round(eur).toString();

  return `${rub.toLocaleString('ru-RU')} ₽ / ${eurStr} €`;
};

// Для EN / FI: "12 €" или "0,06 €"
export const formatEur = (rub: number, decimals = 0, comma = false): string => {
  const eur = calcEur(rub);
  const val = decimals > 0 ? eur.toFixed(decimals) : Math.round(eur).toString();

  return `${comma ? val.replace('.', ',') : val} €`;
};

export const formatDuration = (multiplier = 1): string => {
  return `${PRICING.lessonMinutes * multiplier} мин`;
};

// ============================================================================
// 4. ГОТОВЫЕ ЦЕНЫ ДЛЯ ВСЕХ ЯЗЫКОВ (ТОЛЬКО СУММА И ВАЛЮТА, БЕЗ ЛИШНИХ СЛОВ)
// ============================================================================
export const PRICES = {
  ru: {
    tutor: {
      trial: RATES.tutor.trial === 0 ? 'Бесплатно' : formatPrice(RATES.tutor.trial),
      single: formatPrice(RATES.tutor.single),
      double: formatPrice(RATES.tutor.double),
      subSingle: formatPrice(RATES.tutor.subSingle),
      subDouble: formatPrice(RATES.tutor.subDouble),
    },
    translation: {
      standardDoc: formatPrice(RATES.translation.standardDoc),
      notaryCertification: formatPrice(RATES.translation.notaryCertification),
      writtenPerWord: formatPrice(RATES.translation.writtenPerWord, 2),
      writtenPerPage: formatPrice(RATES.translation.writtenPerPage),
      interpretingPerHour: formatPrice(RATES.translation.interpretingPerHour),
      phoneInterpreting: formatPrice(RATES.translation.phoneInterpreting),
      simultaneousPerHour: formatPrice(RATES.translation.simultaneousPerHour),
      apostille: formatPrice(RATES.translation.apostille),
    },
  },
  en: {
    translation: {
      standardDoc: formatEur(RATES.translation.standardDoc),
      notaryCertification: formatEur(RATES.translation.notaryCertification),
      writtenPerWord: formatEur(RATES.translation.writtenPerWord, 2),
      writtenPerPage: formatEur(RATES.translation.writtenPerPage),
      interpretingPerHour: formatEur(RATES.translation.interpretingPerHour),
      phoneInterpreting: formatEur(RATES.translation.phoneInterpreting),
      simultaneousPerHour: formatEur(RATES.translation.simultaneousPerHour),
      apostille: formatEur(RATES.translation.apostille),
    },
  },
  fi: {
    translation: {
      standardDoc: formatEur(RATES.translation.standardDoc),
      notaryCertification: formatEur(RATES.translation.notaryCertification),
      writtenPerWord: formatEur(RATES.translation.writtenPerWord, 2, true),
      writtenPerPage: formatEur(RATES.translation.writtenPerPage),
      interpretingPerHour: formatEur(RATES.translation.interpretingPerHour),
      phoneInterpreting: formatEur(RATES.translation.phoneInterpreting),
      simultaneousPerHour: formatEur(RATES.translation.simultaneousPerHour),
      apostille: formatEur(RATES.translation.apostille),
    },
  },
} as const;

// ============================================================================
// 5. ГИБКИЕ ТАРИФЫ НА ОБУЧЕНИЕ (УПРАВЛЯЮТСЯ ОТСЮДА НА ВСЕХ СТРАНИЦАХ)
// ============================================================================
export interface TutorPlan {
  id: string;
  group: 'single' | 'package';
  title: string;
  priceLabel: string;
  description: string;
  isActive: boolean;
}

export const TUTOR_PLANS: TutorPlan[] = [
  {
    id: 'trial',
    group: 'single',
    title: `Вводный урок-диагностика (${PRICING.trialMinutes} мин)`,
    priceLabel: PRICES.ru.tutor.trial,
    description:
      'Знакомство, определение текущего уровня и составление индивидуального плана обучения.',
    isActive: true,
  },
  {
    id: 'single',
    group: 'single',
    title: `Одинарный (${formatDuration(1)})`,
    priceLabel: PRICES.ru.tutor.single,
    description: 'Для поддержания языковой практики и работы над текущими задачами.',
    isActive: true,
  },
  {
    id: 'double',
    group: 'single',
    title: `Сдвоенный (${formatDuration(2)})`,
    priceLabel: PRICES.ru.tutor.double,
    description:
      'Погружение в язык без спешки: успеваем разобрать сложную грамматику и потренировать её использование на практике.',
    isActive: true,
  },
  {
    id: 'subSingle',
    group: 'package',
    title: `Базовый: ${PRICING.packageLessons} уроков по ${formatDuration(1)}`,
    priceLabel: PRICES.ru.tutor.subSingle,
    description:
      'Гибкий график без привязки к календарному месяцу — уроки не сгорают при переносе.',
    isActive: true,
  },
  {
    id: 'subDouble',
    group: 'package',
    title: `Интенсив: ${PRICING.packageLessons} уроков по ${formatDuration(2)}`,
    priceLabel: PRICES.ru.tutor.subDouble,
    description: 'Максимальный результат в комфортном темпе без жёстких сроков сгорания пакета.',
    isActive: true,
  },
];

export const PRICE_RANGE = {
  ru: `${formatPrice(RATES.translation.standardDoc)} — ${formatPrice(RATES.tutor.subDouble)}`,
  fi: `${formatEur(RATES.translation.standardDoc)} — ${formatEur(RATES.tutor.subDouble)}`,
  en: `${formatEur(RATES.translation.standardDoc)} — ${formatEur(RATES.tutor.subDouble)}`,
} as const;
