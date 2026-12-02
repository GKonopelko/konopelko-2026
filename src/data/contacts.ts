export const CONTACTS = {
  inn: '781310750485',
  phone: {
    display: '+7 911 777 02 97',
    href: 'tel:+79117770297',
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
    ru: '194017, Санкт-Петербург, Выборгский район, ул. Рашетова, д. 7 (м. Удельная)',
    fi: '194017, Pietari, Rashetova 7 (Udelnaja-metroasema)',
    en: '7 Rashetova, Saint Petersburg, 194017 (Udelnaya metro)',
    schema: {
      streetAddress: 'ул. Рашетова, д. 7',
      addressLocality: 'Санкт-Петербург',
      addressRegion: 'Санкт-Петербург',
      postalCode: '194017',
      addressCountry: 'RU',
    },
    geo: {
      latitude: 60.0177,
      longitude: 30.3156,
    },
  },
  email: {
    display: 'grigori.konopelko@mail.ru',
    href: 'mailto:grigori.konopelko@mail.ru',
    note: {
      ru: 'Отвечаю в течение 24 часов',
      fi: 'Kätevä tiedostojen lähettämiseen hinta-arviota varten',
      en: 'Convenient for sending files for a quote',
    },
  },
  messengers: [
    {
      name: 'WhatsApp',
      icon: 'whatsapp',
      href: 'https://wa.me/79117770297',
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
