

type GuideSection = {
  slug: string
  title: string
  lines: string[]
}

const GuideSections: GuideSection[] = [
  {
    slug: 'visao-geral',
    title: 'Visão geral',
    lines: [
      'O Lab Stack é o sistema pessoal do usuário para organizar a vida: hábitos e agenda, desafios de constância, treinos, dieta, finanças, Google Calendar e perfil de saúde.',
      'Cada tool deste servidor espelha uma ação do painel e age em nome do dono da chave. Tudo o que você cria ou muda aparece no painel na hora e fica no log de auditoria.',
      'A chave tem uma permissão e uma lista de módulos escolhidos pelo usuário: leitura vê dados, escrita cria e edita, total também remove. Só aparecem as tools que a chave pode usar.',
      'O usuário vê cada chamada em Integração com IA no painel e pode pausar ou revogar a chave a qualquer momento.'
    ]
  },
  {
    slug: 'convencoes',
    title: 'Convenções',
    lines: [
      'Datas são texto no formato YYYY-MM-DD, no fuso do usuário (America/Sao_Paulo). Meses são YYYY-MM.',
      'Horários são HH:mm.',
      'Dinheiro é sempre inteiro em centavos: R$ 12,50 é amountCents 1250. Nunca envie valores com vírgula ou ponto.',
      'Ids, como os de path e de referências (accountId, categoryId), são os campos id que as tools de listagem devolvem. Liste antes de criar ou editar algo que dependa de outro registro.',
      'As listas são paginadas com page e limit (máximo 100) e respondem { meta: { total, totalPages, limit, page }, data: [] }.',
      'Os campos da requisição vão dentro do argumento body. Ids de caminho (id) e filtros de consulta (month, date, page) ficam no nível de cima.',
      'Antes de remover algo, confirme com o usuário: a remoção não tem como ser desfeita.'
    ]
  },
  {
    slug: 'habitos',
    title: 'Hábitos e agenda',
    lines: [
      'Um hábito é uma meta, tarefa, evento ou compromisso com frequência (none, daily, weekly, monthly, yearly ou custom) e data de início.',
      'habits_day_summary mostra a checklist de uma data com o que já foi feito. habits_range_summary faz o mesmo para um intervalo. habits_metrics_monthly calcula a constância do mês.',
      'habits_checkins_toggle marca ou desmarca a conclusão de um hábito numa data. Chamar de novo desfaz.',
      'habits_schedule_day inclui um hábito na checklist de uma data específica.',
      'Em hábitos recorrentes, update e remove aceitam escopo de recorrência: só esta ocorrência, esta e as seguintes, ou todas.'
    ]
  },
  {
    slug: 'desafios',
    title: 'Desafios de constância',
    lines: [
      'Um desafio é do tipo streak (dias seguidos) ou accumulative (soma de dias), com status active, completed ou paused.',
      'challenges_checkin alterna o check-in de hoje, challenges_slip registra um deslize e challenges_freeze congela ou descongela um dia sem quebrar a sequência.'
    ]
  },
  {
    slug: 'treinos',
    title: 'Treinos',
    lines: [
      'workouts_catalog_details traz as modalidades, a biblioteca de exercícios e os modelos prontos (ABC, PPL e outros). Consulte antes de montar uma rotina.',
      'Uma rotina é o treino de um dia da semana. workouts_routines_apply_template cria as rotinas de um modelo de uma vez.',
      'workouts_sessions_register faz o check-in de um treino com status done (feito) ou missed (faltou). workouts_summary_details mostra frequência, aderência e gasto calórico.'
    ]
  },
  {
    slug: 'dieta',
    title: 'Dieta',
    lines: [
      'nutrition_profile_details traz a fase (cutting, bulking, manutenção), as metas de kcal e de macros. nutrition_profile_update muda a fase ou a atividade.',
      'nutrition_diary_details mostra o diário de uma data com totais, metas e gasto dos treinos.',
      'Para registrar o que o usuário comeu, busque o alimento em nutrition_foods_list (base TACO e alimentos próprios) e use nutrition_diary_entries_create com a quantidade em gramas, ou registre calorias rápidas.',
      'nutrition_diary_log_plan_meal registra uma refeição do plano alimentar exatamente como planejada.',
      'Alimentos próprios usam valores por 100 g. nutrition_review_details faz a revisão semanal com tendência de peso e sugestão de ajuste.'
    ]
  },
  {
    slug: 'financas',
    title: 'Finanças',
    lines: [
      'finance_dashboard_details é o ponto de partida: saldos, receitas e despesas do mês, cartões, contas a pagar e orçamentos por categoria. Ele também gera os lançamentos das contas fixas do mês.',
      'Contas (corrente, carteira, poupança, investimento) guardam saldo. Cartões de crédito têm limite, dia de fechamento e dia de vencimento.',
      'finance_transactions_create cria receita (income, exige accountId), despesa (expense, exige accountId ou creditCardId, nunca os dois) ou transferência (transfer, exige accountId e destinationAccountId diferentes).',
      'Despesas no cartão podem ser parceladas com installmentTotal. isRecurring true transforma o lançamento em conta fixa mensal (não vale para parcelas nem transferências).',
      'A fatura de um cartão pertence ao mês em que ela fecha. Pague com finance_credit_cards_pay_invoice, informando a conta de origem.',
      'Contas fixas ficam em finance_recurrences_list. Editar uma conta fixa refaz os lançamentos pendentes do mês atual em diante. Remover para de repetir e mantém o histórico.',
      'Categorias de despesa podem ter orçamento mensal (monthlyBudgetCents). Contas e cartões com lançamentos são arquivados em vez de apagados.'
    ]
  },
  {
    slug: 'agenda',
    title: 'Google Calendar',
    lines: [
      'google_calendar_status mostra se o Google Calendar está conectado e qual agenda o Lab usa. google_calendar_list lista as agendas da conta Google.',
      'Hábitos com horário são sincronizados com a agenda do Lab quando a integração está ativa. Conectar ou desconectar o Google só é possível no painel.'
    ]
  },
  {
    slug: 'perfil',
    title: 'Perfil e saúde',
    lines: [
      'users_profile_details traz os dados do usuário, incluindo altura, idade e histórico de peso.',
      'users_profile_health grava os dados de saúde (altura, idade, weightHistory, waterDailyMap, garrafa e meta de água) e substitui o que for enviado. Leia users_profile_details antes e envie o objeto health inteiro com a mudança aplicada, para não apagar o histórico.',
      'audit_profile_logs lista o log de auditoria do próprio usuário: útil para ver o que mudou e quando.'
    ]
  },
  {
    slug: 'erros',
    title: 'Erros',
    lines: [
      'Uma tool que falha devolve isError true com o status HTTP e o corpo da API, por exemplo: HTTP 422: {"code":"validation_error","details":[...]}.',
      '401 invalid_mcp_key: a chave foi pausada, revogada ou expirou. Peça ao usuário para conferir em Integração com IA.',
      '404 not_found: o id não existe ou não é do usuário. 422 validation_error: algum campo está fora do formato; leia details e corrija.',
      '429 too_many_requests: espere alguns minutos antes de tentar de novo.'
    ]
  },
  {
    slug: 'receitas',
    title: 'Receitas',
    lines: [
      'Registrar um gasto: finance_accounts_list ou finance_credit_cards_list para achar a origem, finance_categories_list para a categoria, depois finance_transactions_create com type expense e amountCents em centavos.',
      'Resumo do dia: habits_day_summary, nutrition_diary_details e workouts_sessions_list na mesma data.',
      'Planejar a semana de treino: workouts_catalog_details, depois workouts_routines_apply_template ou workouts_routines_create para cada dia.',
      'Registrar uma refeição: nutrition_foods_list com a busca pelo nome e nutrition_diary_entries_create com foodId, grams e mealName.'
    ]
  }
]

export const GuideSlugs = GuideSections.map((section) => section.slug)

const renderSection = (section: GuideSection): string => [`## ${section.title}`, ...section.lines.map((line) => `- ${line}`)].join('\n')

export const buildGuide = (apiUrl: string, slug?: string): string | null => {
  const sections = slug ? GuideSections.filter((section) => section.slug === slug) : GuideSections
  if (sections.length === 0) return null
  const header = `# Lab Stack: guia para agentes de IA\n\nServidor MCP: ${apiUrl}/mcp`
  return [header, ...sections.map(renderSection)].join('\n\n')
}
