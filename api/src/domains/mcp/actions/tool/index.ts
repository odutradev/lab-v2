import { listMcpToolsQuerySchema, listMcpToolsResponseSchema } from './schemas'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import { getAllTools } from '@domains/mcp/utils/tools'
import { paginateList } from '@factories/pagination'
import defineAction from '@factories/defineAction'

import type { ListMcpToolsQuery } from './types'

export const listMcpToolsAction = defineAction(
  {
    method: 'get',
    path: '/mcp/tools/list',
    summary: 'Lista as tools do servidor MCP com o módulo e a permissão mínima de cada uma',
    tags: ['MCP'],
    authenticate: true,
    schema: { query: listMcpToolsQuerySchema },
    responses: {
      200: { description: 'Catálogo de tools', schema: listMcpToolsResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { page, limit } = (query || {}) as ListMcpToolsQuery
    const tools = getAllTools().map(({ name, title, module, scope }) => ({ name, title, module, scope }))

    return paginateList(tools, { page, limit })
  }
)
