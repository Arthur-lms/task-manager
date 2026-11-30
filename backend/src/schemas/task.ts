import { z } from 'zod'

const statusEnum = z.enum(['TODO', 'IN_PROGRESS', 'DONE'])
const priorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH'])

// Aceita: undefined (não mexe), '' ou null (sem data / limpar data),
// 'YYYY-MM-DD' (o que o <input type="date"> envia) ou data ISO completa.
// 'YYYY-MM-DD' é gravado ao MEIO-DIA UTC para a data não "voltar um dia" em
// fusos como o do Brasil (meia-noite UTC = 21h do dia anterior em Brasília).
const dueDateField = z.preprocess(
  (v) => {
    if (v === '' || v === null) return null
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return `${v}T12:00:00.000Z`
    return v
  },
  z.coerce.date().nullable().optional()
)

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Título é obrigatório').max(200),
  description: z.string().max(2000).optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  dueDate: dueDateField
})

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  dueDate: dueDateField
})

export const getTasksQuerySchema = z.object({
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['createdAt_desc', 'createdAt_asc', 'dueDate_desc', 'dueDate_asc']).optional()
})
