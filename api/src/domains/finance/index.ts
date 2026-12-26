import * as transactionActions from '@domains/finance/actions/transaction'
import * as recurrenceActions from '@domains/finance/actions/recurrence'
import * as creditCardActions from '@domains/finance/actions/creditCard'
import * as dashboardActions from '@domains/finance/actions/dashboard'
import * as categoryActions from '@domains/finance/actions/category'
import * as accountActions from '@domains/finance/actions/account'

import type { DomainModule } from '@projectTypes/domain'

const financeDomain: DomainModule = {
  name: 'finance',
  actions: [
    accountActions,
    categoryActions,
    creditCardActions,
    transactionActions,
    recurrenceActions,
    dashboardActions
  ],
  envVariables: []
}

export default financeDomain
