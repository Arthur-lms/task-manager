import { PrismaClient } from '@prisma/client'
import { env } from './env'

// TEST_DATABASE_URL permite apontar os testes para um banco separado
const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
  datasources: {
    db: {
      url: env.TEST_DATABASE_URL || env.DATABASE_URL,
    },
  },
})

export default prisma
