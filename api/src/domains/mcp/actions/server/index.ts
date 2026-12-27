import { MaxBatchSize, RpcErrorCodes, buildError, isRpcMessage, readMessageId } from '@domains/mcp/utils/protocol'
import mcpKeyAuthMiddlewareWithDocs from '@domains/mcp/middlewares/mcpKeyAuth'
import { mcpRequestBodySchema, mcpResponseSchema } from './schemas'
import handleRpcMessage from '@domains/mcp/utils/rpcHandler'
import defineAction from '@factories/defineAction'
import { hashKey } from '@domains/mcp/utils/keys'

import type { McpKeyRecord } from '@domains/mcp/repositories/mcpKey/types'
import type { RpcResponse } from '@domains/mcp/utils/protocol'
import type { Request, Response } from 'express'

const RateLimitWindowMs = 15 * 60 * 1000

const MaxRequestsPerWindow = 900

const buildApiUrl = (req: Request): string => {
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim()
  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim()
  return `${forwardedProto || req.protocol}://${forwardedHost || req.get('host')}`
}

const respondNotAllowed = (res: Response): void => {
  res.setHeader('Allow', 'POST')
  res.status(405).end()
}

const answerMessage = async (message: unknown, key: McpKeyRecord, apiUrl: string): Promise<RpcResponse | null> => {
  if (!isRpcMessage(message)) return buildError(readMessageId(message), RpcErrorCodes.invalidRequest, 'invalid request')
  if (message.id === undefined) return null
  return handleRpcMessage(message, { key, apiUrl })
}

export const handleMcpRequestAction = defineAction(
  {
    method: 'post',
    path: '/mcp',
    summary: 'Servidor MCP do Lab Stack (JSON-RPC 2.0 por HTTP, sem sessão) para clientes de IA',
    tags: ['MCP'],
    authenticate: true,
    rateLimit: {
      windowMs: RateLimitWindowMs,
      max: MaxRequestsPerWindow,
      keyGenerator: (req: Request) => `mcp:${hashKey(req.get('authorization') || req.ip || '')}`
    },
    requestBody: { content: { 'application/json': { schema: mcpRequestBodySchema } } },
    responses: {
      200: { description: 'Resposta JSON-RPC (objeto ou lote)', schema: mcpResponseSchema },
      202: { description: 'Só notificações: nada a responder' }
    },
    middlewares: [mcpKeyAuthMiddlewareWithDocs]
  },
  async ({ data, defaultExpress }) => {
    const { req, res } = defaultExpress
    const key = res.locals.mcpKey as McpKeyRecord
    const apiUrl = buildApiUrl(req)
    const isBatch = Array.isArray(data)
    const messages: unknown[] = isBatch ? data : [data]

    if (isBatch && (messages.length === 0 || messages.length > MaxBatchSize)) {
      res.status(400).json(buildError(null, RpcErrorCodes.invalidRequest, 'invalid batch size'))
      return
    }

    const answers = await Promise.all(messages.map((message) => answerMessage(message, key, apiUrl)))
    const responses = answers.filter((answer): answer is RpcResponse => answer !== null)

    if (responses.length === 0) {
      res.status(202).end()
      return
    }

    res.status(200).json(isBatch ? responses : responses[0])
  }
)

export const rejectMcpStreamAction = defineAction(
  {
    method: 'get',
    path: '/mcp',
    summary: 'O servidor MCP não abre stream SSE; use POST',
    tags: ['MCP'],
    responses: {
      405: { description: 'Método não permitido' }
    }
  },
  ({ defaultExpress }) => respondNotAllowed(defaultExpress.res)
)

export const rejectMcpSessionEndAction = defineAction(
  {
    method: 'delete',
    path: '/mcp',
    summary: 'O servidor MCP não guarda sessão; não há o que encerrar',
    tags: ['MCP'],
    responses: {
      405: { description: 'Método não permitido' }
    }
  },
  ({ defaultExpress }) => respondNotAllowed(defaultExpress.res)
)
