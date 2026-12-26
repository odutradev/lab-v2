import financeCategoryRepository from '@domains/finance/repositories/financeCategory'
import financeAccountRepository from '@domains/finance/repositories/financeAccount'
import creditCardRepository from '@domains/finance/repositories/creditCard'
import { isValidObjectId } from '@database/utils'

import type { FinanceCategoryRecord } from '@domains/finance/repositories/financeCategory/types'
import type { FinanceAccountRecord } from '@domains/finance/repositories/financeAccount/types'
import type { CreditCardRecord } from '@domains/finance/repositories/creditCard/types'

export interface ReferenceIds {
  categoryId?: string | null
  accountId?: string | null
  destinationAccountId?: string | null
  creditCardId?: string | null
}

export interface ResolvedReferences {
  category: FinanceCategoryRecord | null
  account: FinanceAccountRecord | null
  destinationAccount: FinanceAccountRecord | null
  creditCard: CreditCardRecord | null
}

const findOptional = async <T>(id: string | null | undefined, finder: (validId: string) => Promise<T | null>): Promise<T | null | false> => {
  if (!id) return null
  if (!isValidObjectId(id)) return false
  const found = await finder(id)
  return found ?? false
}

const resolveReferences = async (userId: string, ids: ReferenceIds): Promise<ResolvedReferences | null> => {
  const [category, account, destinationAccount, creditCard] = await Promise.all([
    findOptional(ids.categoryId, (id) => financeCategoryRepository.findByIdAndUser(id, userId)),
    findOptional(ids.accountId, (id) => financeAccountRepository.findByIdAndUser(id, userId)),
    findOptional(ids.destinationAccountId, (id) => financeAccountRepository.findByIdAndUser(id, userId)),
    findOptional(ids.creditCardId, (id) => creditCardRepository.findByIdAndUser(id, userId))
  ])

  if (category === false || account === false || destinationAccount === false || creditCard === false) return null

  return { category, account, destinationAccount, creditCard }
}

export default resolveReferences
