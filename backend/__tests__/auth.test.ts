import request from 'supertest'
import jwt from 'jsonwebtoken'
import app from '../src/server'
import prisma from '../src/config/database'

describe('Auth routes', () => {
  let token: string

  beforeAll(async () => {
    await prisma.task.deleteMany()
    await prisma.user.deleteMany()
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('registra usuário, devolve token e normaliza o e-mail para minúsculas', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'Test@Example.com', password: 'password123' })
      .expect(201)

    expect(res.body).toHaveProperty('token')
    expect(res.body.user).toHaveProperty('email', 'test@example.com')
    expect(res.body.user).not.toHaveProperty('password')
  })

  it('não registra e-mail duplicado (mesmo com maiúsculas diferentes)', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test2', email: 'TEST@example.com', password: 'password123' })
      .expect(409)
  })

  it('rejeita dados inválidos no cadastro', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'nao-e-email', password: '123' })
      .expect(400)
  })

  it('faz login com credenciais válidas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'TEST@example.com', password: 'password123' })
      .expect(200)

    expect(res.body).toHaveProperty('token')
    token = res.body.token
  })

  it('não faz login com senha errada ou e-mail inexistente', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'wrong' })
      .expect(401)
    await request(app)
      .post('/api/auth/login')
      .send({ email: 'ninguem@example.com', password: 'password123' })
      .expect(401)
  })

  it('o token do login funciona em rota protegida (garante assinar e verificar com o mesmo segredo)', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    expect(res.body).toHaveProperty('email', 'test@example.com')
  })

  it('rejeita rota protegida sem token e com token assinado por outro segredo', async () => {
    await request(app).get('/api/auth/profile').expect(401)
    const fake = jwt.sign({ userId: 'x' }, 'outro_segredo_qualquer')
    await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${fake}`)
      .expect(401)
  })
})
