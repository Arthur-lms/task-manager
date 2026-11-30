import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt'

interface AuthRequest extends Request {
  userId?: string
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido' })
  }

  try {
    req.userId = verifyToken(authHeader.substring(7)).userId
    next()
  } catch {
    return res.status(401).json({ error: 'Token inválido' })
  }
}

export type { AuthRequest }
