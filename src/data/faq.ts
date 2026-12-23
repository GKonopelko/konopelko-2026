import { PRICING, PRICES, formatDuration } from './prices';
import type { SiteLang } from './schema';

export interface FaqEntry {
  id: string;
  category: string;
  section: 'learning' | 'translation';
  showOn?: string[];
  ru?: { question: string; answer: string };
  fi?: { question: string; answer: string };
  en?: { question: string; answer: string };
}

export const FAQ_LIST: FaqEntry[] = [
  {
    id: 'learn-duration',
    category: 'general',
    section: 'learning',
    showOn: ['tutor-home'],
    ru: {
      question: 'Сколько времени нужно, чтобы выучить финский?',
      answer:
        'Для разговорного уровня А2 обычно достаточно 3–6 месяцев регулярных уроков, а для подготовки к YKI на уровень B1 — около года при занятиях дважды в неделю и домашних заданиях.',
    },
  },
  {
    id: 'learn-from-scratch',
    category: 'general',
    section: 'learning',
    showOn: ['tutor-home'],
    ru: {
      question: 'Возможно ли обучение с нуля?',
      answer:
        'Да, многие ученики стартуют с алфавита и правил чтения. С первых встреч мы подключаем диалоги, чтобы вы сразу тренировали живую речь без страха ошибиться.',
    },
  },
  {
    id: 'learn-prices',
    category: 'pricing',
    section: 'learning',
    showOn: ['tutor-home'],
    ru: {
      question: 'Сколько стоят занятия?',
      answer: `Одинарный онлайн-урок (${formatDuration(1)}) стоит ${PRICES.ru.tutor.single}, сдвоенный (${formatDuration(2)}) — ${PRICES.ru.tutor.double}. Месячный абонемент на ${PRICING.packageLessons} встреч: ${PRICES.ru.tutor.subSingle} за стандартные или ${PRICES.ru.tutor.subDouble} за сдвоенные уроки.`,
    },
  },
];

export function getPageFaq(pageKey: string, lang: SiteLang = 'ru') {
  return FAQ_LIST.filter((item) => item.showOn?.includes(pageKey) && item[lang]).map((item) => ({
    question: item[lang]!.question,
    answer: item[lang]!.answer,
  }));
}
