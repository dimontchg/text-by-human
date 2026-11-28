import { z } from 'zod';

export const MAX_TEXT_LENGTH = 50000;
export const MAX_PAGES = 20;
export const DAILY_LIMIT_MAX = 10;

export const simplificationLevelSchema = z.enum([
  'beginner',
  'student',
  'concise',
  'notes',
  'colloquial',
  'scientific',
]);
export const sourceTypeSchema = z.enum(['text', 'pdf', 'docx', 'image', 'url']);

export const registerSchema = z.object({
  email: z.string().trim().email('Введите корректный email'),
  password: z
    .string()
    .min(8, 'Пароль должен содержать минимум 8 символов')
    .max(100, 'Пароль слишком длинный'),
  name: z.string().trim().min(2, 'Имя должно быть не короче 2 символов').max(60).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Введите корректный email'),
  password: z.string().min(1, 'Введите пароль'),
});

export const recoverSchema = z.object({
  email: z.string().trim().email('Введите корректный email'),
});

export const textInputSchema = z.object({
  text: z
    .string()
    .trim()
    .min(10, 'Введите текст длиной не менее 10 символов')
    .max(
      MAX_TEXT_LENGTH,
      `Текст длиннее ${MAX_TEXT_LENGTH.toLocaleString('ru-RU')} символов. Сократите его перед отправкой`
    ),
});

export const simplifyRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(10, 'Текст слишком короткий для упрощения')
    .max(55000, 'Превышен максимальный объём текста'),
  level: simplificationLevelSchema.default('student'),
  skipLimit: z.boolean().optional(),
});

export const extractTermsRequestSchema = z.object({
  text: z.string().trim().min(10, 'Текст слишком короткий'),
});

export const checkFactsRequestSchema = z.object({
  originalText: z.string().trim().min(10),
  simplifiedText: z.string().trim().min(10),
});

export const contentFilterRequestSchema = z.object({
  text: z.string().trim().min(1, 'Текст не может быть пустым'),
});

export const explainRequestSchema = z.object({
  selection: z
    .string()
    .trim()
    .min(1, 'Выделите слово или фразу')
    .max(1000, 'Выделенный фрагмент слишком длинный'),
  context: z.string().trim().max(4000).optional(),
});

export const parseUrlSchema = z.object({
  url: z
    .string()
    .trim()
    .url('Введите корректную ссылку (например, https://example.com/article)')
    .refine(
      (val) => val.startsWith('http://') || val.startsWith('https://'),
      'Ссылка должна начинаться с http:// или https://'
    ),
});

export const createDocumentSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  originalText: z.string().min(1),
  sourceType: sourceTypeSchema,
  sourceFileUrl: z.string().nullable().optional(),
  sourceUrl: z.string().nullable().optional(),
  simplifiedText: z.string().min(1),
  glossary: z.array(
    z.object({
      term: z.string(),
      definition: z.string(),
      needsReview: z.boolean(),
    })
  ),
  factChecks: z.array(
    z.object({
      fact: z.string(),
      type: z.enum([
        'number',
        'date',
        'name',
        'organization',
        'drug',
        'law',
        'formula',
        'contract_reference',
        'other',
      ]),
      status: z.enum(['kept', 'lost', 'changed']),
      note: z.string(),
    })
  ),
  structure: z.array(
    z.object({
      heading: z.string(),
      level: z.number(),
    })
  ),
  simplificationLevel: simplificationLevelSchema,
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  fontSize: z.number().min(1.0).max(2.0).optional(),
  dyslexiaMode: z.boolean().optional(),
});

export const deleteAccountSchema = z.object({
  confirmation: z.literal('УДАЛИТЬ', {
    errorMap: () => ({ message: 'Введите слово УДАЛИТЬ для подтверждения' }),
  }),
});
