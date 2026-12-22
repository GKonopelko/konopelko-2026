const PHONE_RAW = '79117770297';
const PHONE_DISPLAY = '+7 911 777 02 97';
const EMAIL_ADDRESS = 'grigori.konopelko@mail.ru';
const POSTAL_CODE = '194017';

export const CONTACTS = {
  inn: '781310750485',
  phone: {
    display: PHONE_DISPLAY,
    href: `tel:+${PHONE_RAW}`,
    hours: {
      ru: 'Пн–Пт: 9:00 – 21:00 (МСК), Сб–Вс: вых.',
      fi: 'Ma–Pe klo 9.00–21.00 (MSK), La–Su: suljettu',
      en: 'Mon–Fri, 09:00–21:00 (MSK), Sat–Sun: closed',
    },
    schema: {
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '21:00',
    },
  },
  address: {
    ru: `${POSTAL_CODE}, Санкт-Петербург, Выборгский район, ул. Рашетова, д. 7 (м. Удельная)`,
    fi: `${POSTAL_CODE}, Pietari, Rashetova 7 (Udelnaja-metroasema)`,
    en: `7 Rashetova, Saint Petersburg, ${POSTAL_CODE} (Udelnaya metro)`,
    schema: {
      ru: {
        streetAddress: 'ул. Рашетова, д. 7',
        addressLocality: 'Санкт-Петербург',
        addressRegion: 'Санкт-Петербург',
        postalCode: POSTAL_CODE,
        addressCountry: 'RU',
      },
      fi: {
        streetAddress: 'Rashetova 7',
        addressLocality: 'Pietari',
        addressRegion: 'Pietari',
        postalCode: POSTAL_CODE,
        addressCountry: 'RU',
      },
      en: {
        streetAddress: '7 Rashetova',
        addressLocality: 'Saint Petersburg',
        addressRegion: 'Saint Petersburg',
        postalCode: POSTAL_CODE,
        addressCountry: 'RU',
      },
    },
    geo: {
      latitude: 60.0177,
      longitude: 30.3156,
    },
  },
  email: {
    display: EMAIL_ADDRESS,
    href: `mailto:${EMAIL_ADDRESS}`,
  },
  messengers: [
    {
      name: 'WhatsApp',
      icon: 'whatsapp',
      href: `https://wa.me{PHONE_RAW}`,
    },
    {
      name: 'Telegram',
      icon: 'telegram',
      href: 'https://t.me/GrigoriKonopelko',
    },
    {
      name: 'Max',
      icon: 'max',
      href: 'https://max.ru/u/f9LHodD0cOIlZL05Afu8TsfFS8mVlkt1nFSApyy1oWrkJg3Yx8xqxlGuTgM',
    },
  ],
} as const;
