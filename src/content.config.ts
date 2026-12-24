import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const langEnum = z.enum(['ru', 'fi', 'en']).default('ru');
const translationLangEnum = z.enum(['ru', 'fi', 'en']);

const langRecord = <T extends z.ZodTypeAny>(schema: T) =>
  z.object({
    ru: schema,
    fi: schema,
    en: schema,
  });

const articles = defineCollection({
  loader: glob({
    pattern: ['**/*.md', '!**/test-article.md'],
    base: './src/content/articles',
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date().optional(),
    order: z.number().default(100),
    category: z.enum(['learning', 'translation', 'both']).default('learning'),
    lang: langEnum,
    draft: z.boolean().default(false),
    toc: z.boolean().default(true),
  }),
});

const faq = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/faq',
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    order: z.number().default(100),
    featured: z.boolean().default(false),
    category: z.enum(['learning', 'translation']).default('learning'),
    lang: langEnum,
    placement: z.array(z.string()).default([]),
  }),
});

const students = defineCollection({
  loader: glob({
    pattern: '*.yaml',
    base: './src/content/students',
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    schedules: z.array(
      z.object({
        student: z.string().optional(),
        times: z.array(z.string()),
      })
    ),
    materials: z.array(
      z.object({
        title: z.string(),
        label: z.string(),
        url: z.string().url(),
      })
    ),
    showTeams: z.boolean().default(true),
    paymentStatusUrl: z.string().url().optional(),
    showPaymentStatus: z.boolean().default(true),
    showProdamus: z.boolean().default(false),
    showSbp: z.boolean().default(true),
    customPayments: z
      .array(
        z.object({
          title: z.string(),
          priceLabel: z.string(),
          url: z.string().url(),
        })
      )
      .optional(),
  }),
});

const addressSchemaItem = z.object({
  streetAddress: z.string(),
  addressLocality: z.string(),
  addressRegion: z.string(),
  postalCode: z.string(),
  addressCountry: z.string(),
});

const contactsSchema = z.object({
  kind: z.literal('contacts'),
  owner: z.object({
    fullName: z.string(),
    shortName: z.string(),
    status: z.string(),
    inn: z.string(),
  }),
  phone: z.object({
    display: z.string(),
    raw: z.string(),
    href: z.string(),
    hours: langRecord(z.string()),
    schema: z.object({
      dayOfWeek: z.array(z.string()),
      opens: z.string(),
      closes: z.string(),
    }),
  }),
  address: z.object({
    postalCode: z.string(),
    display: langRecord(z.string()),
    schema: langRecord(addressSchemaItem),
    geo: z.object({
      latitude: z.number(),
      longitude: z.number(),
    }),
  }),
  email: z.object({
    display: z.string().email(),
    href: z.string(),
  }),
  messengers: z.array(
    z.object({
      id: z.enum(['whatsapp', 'telegram', 'max']),
      label: z.string(),
      url: z.string().url(),
      appUrl: z.string().optional(),
      handle: z.string(),
      fallback: z.enum(['copy', 'web', 'none']).default('none'),
    })
  ),
  sbp: z.object({
    bank: z.string(),
    phoneDisplay: z.string(),
    recipient: z.string(),
  }),
  googleMapsUrl: z.string().url(),
});

const pricingSchema = z.object({
  kind: z.literal('pricing'),
  eurRate: z.number().positive(),
  tutor: z.array(
    z.object({
      id: z.string(),
      group: z.enum(['intro', 'single', 'package']),
      title: z.string(),
      description: z.string(),
      rub: z.number().nonnegative(),
      lessonsCount: z.number().int().positive().optional(),
      basePlanId: z.string().optional(),
      payUrl: z.string().url().optional(),
      active: z.boolean().default(true),
    })
  ),
  translation: z.object({
    standardDoc: z.number().nonnegative(),
    notarization: z.number().nonnegative(),
    writtenPerWord: z.number().nonnegative(),
    writtenPerPage: z.number().nonnegative(),
    interpretingPerHour: z.number().nonnegative(),
    phoneInterpreting: z.number().nonnegative(),
    simultaneousPerHour: z.number().nonnegative(),
    apostille: z.number().nonnegative(),
  }),
});

const authorSchema = z.object({
  kind: z.literal('author'),
  site: z.object({
    url: z.string().url(),
    avatarPath: z.string(),
    ogImage: z.string().url(),
    aboutPath: z.string(),
    businessName: langRecord(z.string()),
    areaServed: langRecord(z.array(z.string())),
  }),
  person: z.object({
    shortName: langRecord(z.string()),
    fullName: langRecord(z.string()),
    jobTitle: langRecord(z.string()),
    experienceYears: z.number(),
    knowsLanguage: z.array(z.string()),
    alumniOf: langRecord(z.array(z.string())),
    bioByCategory: z.object({
      learning: z.string(),
      translation: z.string(),
      both: z.string(),
    }),
  }),
});

const ctaPresetSchema = z.object({
  badge: z.string(),
  title: z.string(),
  subtitle: z.string(),
  buttonText: z.string(),
  buttonHref: z.string(),
  iconName: z.string(),
});

const ctaSchema = z.object({
  kind: z.literal('cta'),
  presets: z.object({
    learning: langRecord(ctaPresetSchema),
    translation: langRecord(ctaPresetSchema),
    both: langRecord(ctaPresetSchema),
  }),
});

const navLinkSchema = z.object({
  href: z.string(),
  label: z.string(),
  isHome: z.boolean().optional(),
});

const partialLangStrings = z.object({
  ru: z.string().optional(),
  fi: z.string().optional(),
  en: z.string().optional(),
});

const translationRouteSchema = z.object({
  slug: z.string(),
  langs: z.array(translationLangEnum),
  navLabels: partialLangStrings.optional(),
  footerLabels: partialLangStrings.optional(),
});

const navigationSchema = z.object({
  kind: z.literal('navigation'),
  tutorLinks: z.array(navLinkSchema),
  footerTutorLinks: z.array(navLinkSchema),
  translationRoutes: z.array(translationRouteSchema),
  extraTranslationFooterLinks: langRecord(
    z.array(
      z.object({
        href: z.string(),
        label: z.string(),
        insertBeforeHref: z.string().optional(),
      })
    )
  ),
  switchTexts: z.object({
    toTranslation: z.string(),
    toTutor: langRecord(z.string()),
  }),
});

const globals = defineCollection({
  loader: glob({
    pattern: '*.yaml',
    base: './src/content/globals',
  }),
  schema: z.discriminatedUnion('kind', [
    contactsSchema,
    pricingSchema,
    authorSchema,
    ctaSchema,
    navigationSchema,
  ]),
});

export const collections = {
  articles,
  faq,
  students,
  globals,
};
