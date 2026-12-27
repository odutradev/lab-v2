import { listMcpKeysQuerySchema, listMcpKeysResponseSchema, createMcpKeyBodySchema, createMcpKeyResponseSchema, updateMcpKeyBodySchema, mcpKeyResponseSchema, mcpKeyParamsSchema, removeMcpKeyResponseSchema } from './schemas'
import { MaxKeysPerUser, buildExpiration, generateKey } from '@domains/mcp/utils/keys'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import createAuditLog from '@domains/system/utils/createAuditLog'
import mcpKeyRepository from '@domains/mcp/repositories/mcpKey'
import { paginateList } from '@factories/pagination'
import defineAction from '@factories/defineAction'
import { isValidObjectId } from '@database/utils'

import type { ListMcpKeysQuery, CreateMcpKeyBody, UpdateMcpKeyBody, McpKeyParams } from './types'

export const listMcpKeysAction = defineAction(
  {
    method: 'get',
    path: '/mcp/keys/list',
    summary: 'Lista as chaves de MCP do usuário com uso e status',
    tags: ['MCP'],
    authenticate: true,
    schema: { query: listMcpKeysQuerySchema },
    responses: {
      200: { description: 'Lista de chaves', schema: listMcpKeysResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { page, limit } = (query || {}) as ListMcpKeysQuery
    const keys = await mcpKeyRepository.findAllByUser(ids.userId)

    return paginateList(keys, { page, limit })
  }
)

export const createMcpKeyAction = defineAction(
  {
    method: 'post',
    path: '/mcp/keys/create',
    summary: 'Gera uma chave de MCP com permissão e módulos; a chave completa só aparece nesta resposta',
    tags: ['MCP'],
    authenticate: true,
    schema: { body: createMcpKeyBodySchema },
    responses: {
      200: { description: 'Chave criada', schema: createMcpKeyResponseSchema },
      409: { description: 'Limite de chaves atingido' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const payload = data as CreateMcpKeyBody
    const total = await mcpKeyRepository.countByUser(ids.userId)
    if (total >= MaxKeysPerUser) return manageError({ code: 'mcp_key_limit_reached' })

    const { rawKey, hash, prefix } = generateKey()
    const created = await mcpKeyRepository.create({
      userId: ids.userId,
      name: payload.name,
      scope: payload.scope,
      modules: [...new Set(payload.modules)],
      prefix,
      hash,
      expiresAt: buildExpiration(payload.expiresInDays)
    })

    await createAuditLog({
      actorId: ids.userId,
      action: 'create_mcp_key',
      entity: 'McpKey',
      entityId: created.id,
      summary: 'Chave de MCP criada pelo usuário.',
      details: { name: created.name, scope: created.scope, modules: created.modules, expiresAt: created.expiresAt }
    })

    return { ...created, rawKey }
  }
)

export const updateMcpKeyAction = defineAction(
  {
    method: 'patch',
    path: '/mcp/keys/:id/update',
    summary: 'Renomeia, pausa, reativa ou muda a permissão e os módulos de uma chave de MCP',
    tags: ['MCP'],
    authenticate: true,
    schema: { params: mcpKeyParamsSchema, body: updateMcpKeyBodySchema },
    responses: {
      200: { description: 'Chave atualizada', schema: mcpKeyResponseSchema },
      404: { description: 'Chave não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as McpKeyParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const payload = data as UpdateMcpKeyBody
    const normalizedPayload = payload.modules ? { ...payload, modules: [...new Set(payload.modules)] } : payload
    const updated = await mcpKeyRepository.update(id, ids.userId, normalizedPayload)
    if (!updated) return manageError({ code: 'not_found' })

    await createAuditLog({
      actorId: ids.userId,
      action: 'update_mcp_key',
      entity: 'McpKey',
      entityId: id,
      summary: 'Chave de MCP atualizada pelo usuário.',
      details: normalizedPayload
    })

    return updated
  }
)

export const removeMcpKeyAction = defineAction(
  {
    method: 'delete',
    path: '/mcp/keys/:id/remove',
    summary: 'Revoga uma chave de MCP; a IA que usa a chave perde o acesso na hora',
    tags: ['MCP'],
    authenticate: true,
    schema: { params: mcpKeyParamsSchema },
    responses: {
      200: { description: 'Chave revogada', schema: removeMcpKeyResponseSchema },
      404: { description: 'Chave não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as McpKeyParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const removed = await mcpKeyRepository.delete(id, ids.userId)
    if (!removed) return manageError({ code: 'not_found' })

    await createAuditLog({
      actorId: ids.userId,
      action: 'remove_mcp_key',
      entity: 'McpKey',
      entityId: id,
      summary: 'Chave de MCP revogada pelo usuário.'
    })

    return { id }
  }
)
