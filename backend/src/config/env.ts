import dotenv from 'dotenv'
import { z } from 'zod'

// Carrega o .env ANTES de qualquer outro módulo ler process.env.
// Todos os outros arquivos devem importar `env` daqui, nunca usar process.env direto.
dotenv.config()

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória'),
  TEST_DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(8, 'JWT_SECRET é obrigatória (mínimo 8 caracteres)'),
  SALT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
  CORS_ORIGIN: z.string().default('http://localhost:3000')
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  const problemas = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n')
  throw new Error(`Variáveis de ambiente inválidas:\n${problemas}`)
}

export const env = parsed.data
