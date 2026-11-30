import { Request, Response, NextFunction } from 'express'
import { env } from '../config/env'

interface ApiError extends Error {
  status?: number
}

export const notFound = (req: Request, res: Response) => {
  res.status(404).json({ error: 'Rota não encontrada' })
}

export const errorHandler = (err: ApiError, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack)
  const status = err.status || 500
  // em produção não vazamos detalhes internos em erros 5xx
  const message =
    status >= 500 && env.NODE_ENV === 'production'
      ? 'Erro interno do servidor'
      : err.message || 'Erro interno do servidor'
  res.status(status).json({ error: message })
}
