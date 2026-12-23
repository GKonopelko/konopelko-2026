// src/data/services.ts
import { PRICING, RATES, formatDuration } from './prices';
import { createServiceNode } from './schema';

export const TUTOR_SERVICE_NODES = [
  createServiceNode({
    name: `Индивидуальный онлайн-урок финского языка (${formatDuration(1)})`,
    description: 'Разовый индивидуальный урок финского языка с дипломированным филологом.',
    path: '/',
    serviceType: 'Репетиторство по финскому языку',
    priceRub: RATES.tutor.single,
    idSuffix: 'service-single',
  }),
  createServiceNode({
    name: `Сдвоенный онлайн-урок финского языка (${formatDuration(2)})`,
    description: 'Углублённое индивидуальное занятие по финскому языку длительностью 100 минут.',
    path: '/',
    serviceType: 'Репетиторство по финскому языку',
    priceRub: RATES.tutor.double,
    idSuffix: 'service-double',
  }),
  createServiceNode({
    name: `Абонемент на ${PRICING.packageLessons} уроков финского языка по ${formatDuration(1)}`,
    description: 'Базовый абонемент на 8 индивидуальных занятий.',
    path: '/',
    serviceType: 'Языковые курсы',
    priceRub: RATES.tutor.subSingle,
    idSuffix: 'service-package-single',
  }),
  createServiceNode({
    name: `Абонемент на ${PRICING.packageLessons} уроков финского языка по ${formatDuration(2)}`,
    description: 'Интенсивный абонемент на 8 сдвоенных занятий.',
    path: '/',
    serviceType: 'Языковые курсы',
    priceRub: RATES.tutor.subDouble,
    idSuffix: 'service-package-double',
  }),
];

// Сюда же на следующем шаге добавим TRANSLATION_SERVICE_NODES (ru / fi / en)
