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

export const ARTICLE_CTA = {
  learning: {
    badge: `Опыт преподавания ${EXPERIENCE_YEARS}+ лет`,
    title: 'Сложно учить финский в одиночку?',
    subtitle: 'Разберём грамматику по понятным схемам и начнём говорить с первых уроков.',
    buttonText: 'Записаться на вводный урок',
    buttonHref: '/contact/',
  },
  translation: {
    badge: 'Без посредников • СПб и онлайн',
    title: 'Нужен точный перевод документов или устное сопровождение?',
    subtitle: 'Пришлите скан или фото документа для расчёта точной стоимости и сроков.',
    buttonText: 'Заказать перевод',
    buttonHref: '/translation/contact/',
  },
  both: {
    badge: `${EXPERIENCE_YEARS}+ лет практики`,
    title: 'Нужна помощь с финским языком или переводом документов?',
    subtitle: 'Подберу программу обучения или сделаю официальный перевод.',
    buttonText: 'Связаться со мной',
    buttonHref: '/contact/',
  },
} as const;
