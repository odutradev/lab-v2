import financeCategoryRepository from '@domains/finance/repositories/financeCategory'
import { DefaultCategories } from '@domains/finance/utils/catalog'

import type { FinanceCategoryRecord } from '@domains/finance/repositories/financeCategory/types'

const ensureDefaultCategories = async (userId: string): Promise<FinanceCategoryRecord[]> => {
  const existingCount = await financeCategoryRepository.countByUser(userId)
  if (existingCount > 0) return financeCategoryRepository.findAllByUser(userId)

  return financeCategoryRepository.createMany(DefaultCategories.map((category) => ({ userId, ...category })))
}

export default ensureDefaultCategories
