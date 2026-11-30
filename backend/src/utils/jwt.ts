import jwt from 'jsonwebtoken'
import { env } from '../config/env'

// O segredo vem do env validado: sem "default_secret" no código.
export const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '7d' })
}

export const verifyToken = (token: string): { userId: string } => {
  const decoded = jwt.verify(token, env.JWT_SECRET)
  if (typeof decoded === 'string' || typeof decoded.userId !== 'string') {
    throw new Error('Token inválido')
  }
  return { userId: decoded.userId }
}
