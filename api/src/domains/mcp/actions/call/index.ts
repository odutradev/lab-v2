import { buildPaginatedResponse, getPaginationOptions } from '@factories/pagination'
import { listMcpCallsQuerySchema, listMcpCallsResponseSchema } from './schemas'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import mcpCallRepository from '@domains/mcp/repositories/mcpCall'
import defineAction from '@factories/defineAction'
import { isValidObjectId } from '@database/utils'

import type { ListMcpCallsQuery } from './types'

export const listMcpCallsAction = defineAction(
  {
    method: 'get',
    path: '/mcp/calls/list',
    summary: 'Lista as chamadas de tools feitas pela IA nos últimos 30 dias',
    tags: ['MCP'],
    authenticate: true,
    schema: { query: listMcpCallsQuerySchema },
    responses: {
      200: { description: 'Histórico de chamadas', schema: listMcpCallsResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { keyId, ...pagination } = (query || {}) as ListMcpCallsQuery
    if (keyId && !isValidObjectId(keyId)) return manageError({ code: 'bad_request' })

    const { limit, offset, page } = getPaginationOptions(pagination)
    const calls = await mcpCallRepository.findByUser(ids.userId, { keyId, offset, limit })

    return buildPaginatedResponse(calls, page, limit)
  }
)
