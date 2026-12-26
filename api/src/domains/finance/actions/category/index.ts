import { listFinanceCategoriesQuerySchema, listFinanceCategoriesResponseSchema, createFinanceCategoryBodySchema, updateFinanceCategoryBodySchema, financeCategoryResponseSchema, financeCategoryParamsSchema } from './schemas'
import financeCategoryRepository from '@domains/finance/repositories/financeCategory'
import ensureDefaultCategories from '@domains/finance/utils/ensureDefaultCategories'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import createAuditLog from '@domains/system/utils/createAuditLog'
import { paginateList } from '@factories/pagination'
import defineAction from '@factories/defineAction'
import { isValidObjectId } from '@database/utils'

import type { ListFinanceCategoriesQuery, CreateFinanceCategoryBody, UpdateFinanceCategoryBody, FinanceCategoryParams } from './types'

export const listFinanceCategoriesAction = defineAction(
  {
    method: 'get',
    path: '/finance/categories/list',
    summary: 'Lista as categorias financeiras, criando as padrão no primeiro acesso',
    tags: ['Finance'],
    authenticate: true,
    schema: { query: listFinanceCategoriesQuerySchema },
    responses: {
      200: { description: 'Lista de categorias', schema: listFinanceCategoriesResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { page, limit } = (query || {}) as ListFinanceCategoriesQuery
    const categories = await ensureDefaultCategories(ids.userId)

    return paginateList(categories, { page, limit })
  }
)

export const createFinanceCategoryAction = defineAction(
  {
    method: 'post',
    path: '/finance/categories/create',
    summary: 'Cria uma categoria financeira',
    tags: ['Finance'],
    authenticate: true,
    schema: { body: createFinanceCategoryBodySchema },
    responses: {
      200: { description: 'Categoria criada', schema: financeCategoryResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const payload = data as CreateFinanceCategoryBody
    const [created] = await financeCategoryRepository.createMany([{ userId: ids.userId, ...payload }])

    await createAuditLog({
      actorId: ids.userId,
      action: 'create_finance_category',
      entity: 'FinanceCategory',
      entityId: created.id,
      summary: 'Categoria financeira criada pelo usuário.',
      details: payload
    })

    return created
  }
)

export const updateFinanceCategoryAction = defineAction(
  {
    method: 'patch',
    path: '/finance/categories/:id/update',
    summary: 'Atualiza ou arquiva uma categoria financeira',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeCategoryParamsSchema, body: updateFinanceCategoryBodySchema },
    responses: {
      200: { description: 'Categoria atualizada', schema: financeCategoryResponseSchema },
      404: { description: 'Categoria não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceCategoryParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const payload = data as UpdateFinanceCategoryBody
    const updated = await financeCategoryRepository.update(id, ids.userId, payload)
    if (!updated) return manageError({ code: 'not_found' })

    await createAuditLog({
      actorId: ids.userId,
      action: 'update_finance_category',
      entity: 'FinanceCategory',
      entityId: id,
      summary: 'Categoria financeira atualizada pelo usuário.',
      details: payload
    })

    return updated
  }
)
