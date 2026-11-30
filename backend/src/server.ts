import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import swaggerUi from 'swagger-ui-express'

import { env } from './config/env'
import authRoutes from './routes/auth'
import taskRoutes from './routes/tasks'
import { errorHandler, notFound } from './middleware/errorHandler'
import swaggerSpec from './docs/swagger'

const app = express()

// basic security headers
app.use(helmet())

// limite geral, folgado: o dashboard faz várias requisições por tela
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test'
  })
)

// limite rígido contra força bruta em login/cadastro
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas tentativas. Tente novamente em alguns minutos.' },
  skip: () => env.NODE_ENV === 'test'
})
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// CORS só para as origens configuradas (CORS_ORIGIN, separadas por vírgula)
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()) }))
app.use(express.json())

// API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// routes
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

// 404 e erros (devem vir depois das rotas)
app.use(notFound)
app.use(errorHandler)

if (require.main === module) {
  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT}`)
  })
}

export default app
