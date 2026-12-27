import { Request, Response, NextFunction } from 'express'

import mcpKeyRepository from '@domains/mcp/repositories/mcpKey'
import { errorResponseSchema } from '@factories/errors/schemas'
import { KeyPrefix, hashKey } from '@domains/mcp/utils/keys'
import sendError from '@factories/errors'

const Challenge = 'Bearer realm="lab"'

const isUsable = (isActive: boolean, expiresAt?: Date): boolean => isActive && (!expiresAt || expiresAt.getTime() > Date.now())

const rejectKey = (res: Response): void => {
  res.setHeader('WWW-Authenticate', Challenge)
  sendError({ code: 'invalid_mcp_key', res, local: 'mcpKeyAuthMiddleware' })
}

const mcpKeyAuthMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const rawKey = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7).trim() : ''

  if (!rawKey.startsWith(KeyPrefix)) return rejectKey(res)

  try {
    const key = await mcpKeyRepository.findByHash(hashKey(rawKey))

    if (!key || !isUsable(key.isActive, key.expiresAt)) return rejectKey(res)

    res.locals.userId = key.userId
    res.locals.mcpKey = key
    next()
  } catch (error) {
    sendError({ code: 'internal_error', res, local: 'mcpKeyAuthMiddleware', error })
  }
}

const mcpKeyAuthMiddlewareWithDocs = Object.assign(mcpKeyAuthMiddleware, {
  authenticate: true,
  responses: {
    401: {
      description: 'Chave de MCP ausente, inválida, pausada ou expirada',
      schema: errorResponseSchema
    }
  }
})

export default mcpKeyAuthMiddlewareWithDocs
