import type { ICONS } from './icons';
import type { SiteLang } from './schema';

export type IconName = keyof typeof ICONS;
export type CtaPresetKey = 'learning' | 'translation' | 'both';

export interface CtaPreset {
  badge: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonHref: string;
  iconName: IconName;
}

const SITE_URL = 'https://konopelko.com';
const AVATAR_PATH = '/images/grigori.webp';
const EXPERIENCE_YEARS = 20;

export const SITE_META = {
  url: SITE_URL,
  ogImage: `${SITE_URL}${AVATAR_PATH}`,
  businessName: {
    ru: 'Григорий Конопелько — преподаватель и переводчик финского языка',
    fi: 'Grigori Konopelko — venäjän kielen kääntäjä ja tulkki',
    en: 'Grigori Konopelko — Finnish-Russian-English Translator & Interpreter',
  },
  areaServed: {
    ru: ['Санкт-Петербург', 'Ленинградская область', 'Россия', 'Финляндия'],
    fi: ['Pietari', 'Leningradin alue', 'Venäjä', 'Suomi'],
    en: ['Saint Petersburg', 'Russia', 'Finland', 'Worldwide'],
  },
} as const;

export const AUTHOR_INFO = {
  shortName: {
    ru: 'Григорий Конопелько',
    fi: 'Grigori Konopelko',
    en: 'Grigori Konopelko',
  },
  fullName: {
    ru: 'Конопелько Григорий Викторович',
    fi: 'Grigori Konopelko',
    en: 'Grigori Konopelko',
  },
  jobTitle: {
    ru: 'Преподаватель и переводчик финского и английского языков',
    fi: 'Venäjän ja suomen kielen kääntäjä, tulkki ja opettaja',
    en: 'Finnish-Russian-English Translator, Interpreter & Language Tutor',
  },
  experienceYears: EXPERIENCE_YEARS,
  aboutPath: '/about/',
  avatar: AVATAR_PATH,
  alumniOf: {
    ru: ['Санкт-Петербургский государственный университет (СПбГУ)', 'Хельсинкский университет'],
    fi: ['Pietarin valtionyliopisto (SPbU)', 'Helsingin yliopisto'],
    en: ['Saint Petersburg State University', 'University of Helsinki'],
  },
  bioByCategory: {
    learning:
      'Преподаватель финского языка. Помогаю взрослым и школьникам понять логику языка и подготовиться к экзамену YKI.',
    translation:
      'Дипломированный переводчик финского и английского языков. Выполняю всевозможные письменные и устные переводы.',
    both: 'Преподаватель и переводчик финского языка. Помогаю выучить язык и делаю официальные переводы.',
  },
} as const;

export const CTA_PRESETS: Record<CtaPresetKey, Record<SiteLang, CtaPreset>> = {
  learning: {
    ru: {
      badge: `Опыт преподавания ${EXPERIENCE_YEARS}+ лет`,
      title: 'Готовы сделать первый шаг к свободному финскому?',
      subtitle: 'Разберём грамматику по понятным схемам и начнём говорить с первых уроков.',
      buttonText: 'Записаться на урок',
      buttonHref: '/contact/',
      iconName: 'calendar',
    },
    fi: {
      badge: `Yli ${EXPERIENCE_YEARS} vuoden kokemus`,
      title: 'Haluatko oppia puhumaan sujuvasti?',
      subtitle: 'Yksilölliset verkkotunnit selkeällä rakenteella ja käytännön harjoituksilla.',
      buttonText: 'Varaa oppitunti',
      buttonHref: '/contact/',
      iconName: 'calendar',
    },
    en: {
      badge: `${EXPERIENCE_YEARS}+ years of teaching experience`,
      title: 'Ready to speak Finnish with confidence?',
      subtitle: 'Clear visual grammar schemes and speaking practice from the very first lesson.',
      buttonText: 'Book a lesson',
      buttonHref: '/contact/',
      iconName: 'calendar',
    },
  },
  translation: {
    ru: {
      badge: 'Без посредников • СПб и онлайн',
      title: 'Нужен точный перевод документов или устное сопровождение?',
      subtitle: 'Пришлите скан или фото документа для расчёта точной стоимости и сроков.',
      buttonText: 'Заказать перевод',
      buttonHref: '/translation/contact/',
      iconName: 'fileCheck',
    },
    fi: {
      badge: 'Suoraan kääntäjältä • Pietari ja verkossa',
      title: 'Tarvitsetko asiakirjojen käännöstä tai tulkkausta?',
      subtitle: 'Lähetä asiakirja tai kuva tarkkaa hinta- ja aikatauluarviota varten.',
      buttonText: 'Pyydä tarjous',
      buttonHref: '/translation/fi/contact/',
      iconName: 'fileCheck',
    },
    en: {
      badge: 'Direct translator • St. Petersburg & online',
      title: 'Need an accurate document translation or interpreter?',
      subtitle: 'Send a scan or photo of your document for an exact quote and turnaround time.',
      buttonText: 'Request a quote',
      buttonHref: '/translation/en/contact/',
      iconName: 'fileCheck',
    },
  },
  both: {
    ru: {
      badge: `${EXPERIENCE_YEARS}+ лет практики`,
      title: 'Нужна помощь с финским языком или переводом документов?',
      subtitle: 'Подберу программу обучения или сделаю официальный перевод.',
      buttonText: 'Связаться со мной',
      buttonHref: '/contact/',
      iconName: 'chat',
    },
    fi: {
      badge: `Yli ${EXPERIENCE_YEARS} vuoden kokemus`,
      title: 'Tarvitsetko apua kielen oppimisessa tai käännöksissä?',
      subtitle: 'Ota yhteyttä ja katsotaan yhdessä sinulle sopivin ratkaisu.',
      buttonText: 'Ota yhteyttä',
      buttonHref: '/translation/fi/contact/',
      iconName: 'chat',
    },
    en: {
      badge: `${EXPERIENCE_YEARS}+ years of experience`,
      title: 'Need help with Finnish lessons or official translations?',
      subtitle: 'Get in touch to discuss your learning goals or translation project.',
      buttonText: 'Contact me',
      buttonHref: '/translation/en/contact/',
      iconName: 'chat',
    },
  },
} as const;
