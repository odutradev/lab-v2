export const AccountTypes = ['checking', 'wallet', 'savings', 'investment'] as const

export const CategoryTypes = ['income', 'expense'] as const

export const TransactionTypes = ['income', 'expense', 'transfer', 'invoicePayment'] as const

export const MaxInstallments = 72

export const DefaultCategories = [
  { name: 'Alimentação', type: 'expense', color: 'orange', icon: 'food' },
  { name: 'Mercado', type: 'expense', color: 'lime', icon: 'cart' },
  { name: 'Moradia', type: 'expense', color: 'blue', icon: 'home' },
  { name: 'Transporte', type: 'expense', color: 'cyan', icon: 'car' },
  { name: 'Saúde', type: 'expense', color: 'red', icon: 'health' },
  { name: 'Academia', type: 'expense', color: 'grape', icon: 'gym' },
  { name: 'Cuidados pessoais', type: 'expense', color: 'pink', icon: 'beauty' },
  { name: 'Lazer', type: 'expense', color: 'yellow', icon: 'fun' },
  { name: 'Educação', type: 'expense', color: 'indigo', icon: 'education' },
  { name: 'Assinaturas', type: 'expense', color: 'violet', icon: 'subscription' },
  { name: 'Compras', type: 'expense', color: 'teal', icon: 'shopping' },
  { name: 'Contas e serviços', type: 'expense', color: 'gray', icon: 'bills' },
  { name: 'Viagem', type: 'expense', color: 'blue', icon: 'travel' },
  { name: 'Presentes', type: 'expense', color: 'pink', icon: 'gift' },
  { name: 'Impostos e taxas', type: 'expense', color: 'dark', icon: 'tax' },
  { name: 'Outros', type: 'expense', color: 'gray', icon: 'other' },
  { name: 'Salário', type: 'income', color: 'green', icon: 'salary' },
  { name: 'Freelance', type: 'income', color: 'teal', icon: 'work' },
  { name: 'Investimentos', type: 'income', color: 'indigo', icon: 'investment' },
  { name: 'Reembolso', type: 'income', color: 'cyan', icon: 'refund' },
  { name: 'Outras receitas', type: 'income', color: 'gray', icon: 'other' }
] as const
