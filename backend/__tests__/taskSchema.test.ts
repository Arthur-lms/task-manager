import { createTaskSchema, updateTaskSchema, getTasksQuerySchema } from '../src/schemas/task'

describe('schemas de tarefa', () => {
  it('aceita o que o formulário do frontend envia', () => {
    expect(createTaskSchema.safeParse({ title: 'A', description: '', priority: 'MEDIUM', dueDate: '' }).success).toBe(true)
    expect(createTaskSchema.safeParse({ title: 'A', dueDate: '2026-12-01' }).success).toBe(true)
  })

  it('grava YYYY-MM-DD ao meio-dia UTC (não volta um dia no Brasil)', () => {
    const r = createTaskSchema.parse({ title: 'A', dueDate: '2026-12-01' })
    expect((r.dueDate as Date).toISOString()).toBe('2026-12-01T12:00:00.000Z')
  })

  it('"" e null viram null; ausente fica undefined', () => {
    expect(createTaskSchema.parse({ title: 'A', dueDate: '' }).dueDate).toBeNull()
    expect(updateTaskSchema.parse({ dueDate: null }).dueDate).toBeNull()
    expect(updateTaskSchema.parse({ title: 'B' }).dueDate).toBeUndefined()
  })

  it('rejeita data inválida', () => {
    expect(createTaskSchema.safeParse({ title: 'A', dueDate: 'abc' }).success).toBe(false)
    expect(createTaskSchema.safeParse({ title: 'A', dueDate: '2026-13-45' }).success).toBe(false)
  })

  it('query: aplica padrões e valida limites', () => {
    expect(getTasksQuerySchema.parse({})).toMatchObject({ page: 1, limit: 20 })
    expect(getTasksQuerySchema.safeParse({ page: '0' }).success).toBe(false)
    expect(getTasksQuerySchema.safeParse({ limit: '1000' }).success).toBe(false)
    expect(getTasksQuerySchema.safeParse({ page: 'abc' }).success).toBe(false)
  })
})
