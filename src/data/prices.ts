export const TRANSLATION_PRICES_I18N = {
  ru: {
    writtenPerWord: 'от 5 ₽ (0,07 €) / слово',
    writtenPerPage: 'от 1 200 ₽ (16 €) / страница (1800 знаков)',
    interpretingPerHour: 'от 2 000 ₽ (27 €) / час',
    phoneInterpreting: 'от 1 000 ₽ (14 €) / 30 мин',
    simultaneousPerHour: 'от 3 500 ₽ (47 €) / час',
    notaryCertification: 'от 1 000 ₽ (14 €) / документ',
    standardDoc: 'от 1 000 ₽ (14 €) / документ',
    apostille: 'от 5 000 ₽ (66 €)',
  },
  fi: {
    writtenPerWord: 'alk. 5 ₽ (0,07 €) / sana',
    writtenPerPage: 'alk. 1 200 ₽ (16 €) / sivu (1800 merkkiä)',
    interpretingPerHour: 'alk. 2 000 ₽ (27 €) / tunti',
    phoneInterpreting: 'alk. 1 000 ₽ (14 €) / 30 min',
    simultaneousPerHour: 'alk. 3 500 ₽ (47 €) / tunti',
    notaryCertification: 'alk. 1 000 ₽ (14 €) / asiakirja',
    standardDoc: 'alk. 1 000 ₽ (14 €) / asiakirja',
    apostille: 'alk. 5 000 ₽ (66 €)',
  },
  en: {
    writtenPerWord: 'from 5 ₽ (0,07 €) / word',
    writtenPerPage: 'from 1 200 ₽ (16 €) / page (1800 characters)',
    interpretingPerHour: 'from 2 000 ₽ (27 €) / hour',
    phoneInterpreting: 'from 1 000 ₽ (14 €) / 30 min',
    simultaneousPerHour: 'from 3 500 ₽ (47 €) / hour',
    notaryCertification: 'from 1 000 ₽ (14 €) / document',
    standardDoc: 'from 1 000 ₽ (14 €) / document',
    apostille: 'from 5 000 ₽ (66 €)',
  },
};

// Сохраняем обратную совместимость для всех русских страниц
export const TRANSLATION_PRICES = TRANSLATION_PRICES_I18N.ru;

export const LESSON_DURATION = {
  single: '50 мин',
  singleFull: '50 минут',
  double: '100 мин',
  doubleFull: '100 минут',
  packageCount: '4 урока',
} as const;

export const TUTOR_PRICES = {
  onlineLesson: `2 100 ₽ (28 €) / ${LESSON_DURATION.single}`,
  doubleLesson: `4 000 ₽ (53 €) / ${LESSON_DURATION.double}`,
  packageFour: `8 000 ₽ (108 €) / ${LESSON_DURATION.packageCount} по ${LESSON_DURATION.single}`,
};
