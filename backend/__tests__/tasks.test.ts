import request from 'supertest'
import app from '../src/server'
import prisma from '../src/config/database'

const auth = (t: string) => ({ Authorization: `Bearer ${t}` })

let token: string
let otherToken: string
const ids: Record<string, string> = {}

beforeAll(async () => {
  await prisma.task.deleteMany()
  await prisma.user.deleteMany()

  const a = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Tester', email: 'tasks@test.com', password: 'secret1' })
  token = a.body.token
  const b = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Other', email: 'other@test.com', password: 'secret1' })
  otherToken = b.body.token
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('Task routes', () => {
  it('rejeita acesso sem token', async () => {
    await request(app).get('/api/tasks').expect(401)
  })

  it('cria tarefa só com título', async () => {
    const res = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'Só título' }).expect(201)
    expect(res.body).toHaveProperty('title', 'Só título')
    expect(res.body).toHaveProperty('status', 'TODO')
    ids.plain = res.body.id
  })

  it('cria tarefa com data no formato do <input type="date"> (YYYY-MM-DD)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set(auth(token))
      .send({ title: 'Com data', dueDate: '2026-12-01' })
      .expect(201)
    expect(res.body.dueDate).toMatch(/^2026-12-01/)
    ids.dated = res.body.id
  })

  it('cria tarefa com dueDate vazio (é o que o formulário envia sem data)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set(auth(token))
      .send({ title: 'Sem data', description: '', priority: 'MEDIUM', dueDate: '' })
      .expect(201)
    expect(res.body.dueDate).toBeNull()
    ids.nodate = res.body.id
  })

  it('aceita status na criação', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set(auth(token))
      .send({ title: 'Já feita', status: 'DONE' })
      .expect(201)
    expect(res.body).toHaveProperty('status', 'DONE')
    ids.done = res.body.id
  })

  it('rejeita data inválida e título vazio', async () => {
    await request(app).post('/api/tasks').set(auth(token)).send({ title: 'x', dueDate: 'abc' }).expect(400)
    await request(app).post('/api/tasks').set(auth(token)).send({ title: '   ' }).expect(400)
  })

  it('lista com paginação', async () => {
    const res = await request(app).get('/api/tasks?page=1&limit=2').set(auth(token)).expect(200)
    expect(res.body.data).toHaveLength(2)
    expect(res.body.meta).toMatchObject({ total: 4, page: 1, limit: 2, pages: 2 })
  })

  it('filtra por status e busca por texto', async () => {
    const done = await request(app).get('/api/tasks?status=DONE').set(auth(token)).expect(200)
    expect(done.body.data).toHaveLength(1)
    const busca = await request(app).get('/api/tasks?search=com%20DATA').set(auth(token)).expect(200)
    expect(busca.body.data).toHaveLength(1)
  })

  it('atualiza status', async () => {
    const res = await request(app)
      .put(`/api/tasks/${ids.plain}`)
      .set(auth(token))
      .send({ status: 'IN_PROGRESS' })
      .expect(200)
    expect(res.body).toHaveProperty('status', 'IN_PROGRESS')
  })

  it('limpa a data de vencimento enviando null', async () => {
    const res = await request(app)
      .put(`/api/tasks/${ids.dated}`)
      .set(auth(token))
      .send({ dueDate: null })
      .expect(200)
    expect(res.body.dueDate).toBeNull()
  })

  it('outro usuário não consegue alterar nem apagar a tarefa', async () => {
    await request(app).put(`/api/tasks/${ids.plain}`).set(auth(otherToken)).send({ title: 'hack' }).expect(404)
    await request(app).delete(`/api/tasks/${ids.plain}`).set(auth(otherToken)).expect(404)
  })

  it('exclui tarefa', async () => {
    await request(app).delete(`/api/tasks/${ids.nodate}`).set(auth(token)).expect(204)
  })

  it('devolve estatísticas por status', async () => {
    const res = await request(app).get('/api/tasks/stats').set(auth(token)).expect(200)
    expect(res.body.stats).toEqual({ TODO: 1, IN_PROGRESS: 1, DONE: 1 })
  })
})
