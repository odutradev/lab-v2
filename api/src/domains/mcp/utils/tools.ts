import { z } from 'zod'

import { findActionMetadata } from '@factories/defineAction/catalog'

import type { McpModule, McpScope } from '@domains/mcp/repositories/mcpKey/types'
import type { ActionMetadata } from '@factories/defineAction/types'
import type { ZodType } from 'zod'

type JsonSchema = Record<string, unknown>

type ToolEntry = {
  module: McpModule
  method: ActionMetadata['method']
  path: string
  scope?: McpScope
}

export type McpTool = {
  name: string
  title: string
  description: string
  module: McpModule
  scope: McpScope
  method: ActionMetadata['method']
  path: string
  pathParams: string[]
  queryKeys: string[]
  hasBody: boolean
  inputSchema: JsonSchema
}

export type ToolRequest = {
  path: string
  query: Record<string, string>
  body?: unknown
}

export const ModuleLabels: Record<McpModule, string> = {
  habits: 'Hábitos e agenda',
  challenges: 'Desafios',
  workouts: 'Treinos',
  nutrition: 'Dieta',
  finance: 'Finanças',
  calendar: 'Google Calendar',
  profile: 'Perfil e saúde'
}

export const McpModules = Object.keys(ModuleLabels) as McpModule[]

const ScopeLabels: Record<McpScope, string> = {
  read: 'leitura',
  write: 'escrita',
  full: 'total (pode remover)'
}

const ToolEntries: ToolEntry[] = [
  { module: 'habits', method: 'get', path: '/habits/list' },
  { module: 'habits', method: 'get', path: '/habits/day-summary' },
  { module: 'habits', method: 'get', path: '/habits/range-summary' },
  { module: 'habits', method: 'post', path: '/habits/metrics/monthly', scope: 'read' },
  { module: 'habits', method: 'post', path: '/habits/create' },
  { module: 'habits', method: 'patch', path: '/habits/:id/update' },
  { module: 'habits', method: 'post', path: '/habits/schedule-day' },
  { module: 'habits', method: 'post', path: '/habits/checkins/toggle' },
  { module: 'habits', method: 'delete', path: '/habits/:id/remove' },
  { module: 'challenges', method: 'get', path: '/challenges/list' },
  { module: 'challenges', method: 'post', path: '/challenges/create' },
  { module: 'challenges', method: 'patch', path: '/challenges/:id/update' },
  { module: 'challenges', method: 'post', path: '/challenges/:id/checkin' },
  { module: 'challenges', method: 'post', path: '/challenges/:id/slip' },
  { module: 'challenges', method: 'post', path: '/challenges/:id/freeze' },
  { module: 'challenges', method: 'delete', path: '/challenges/:id/remove' },
  { module: 'workouts', method: 'get', path: '/workouts/catalog/details' },
  { module: 'workouts', method: 'get', path: '/workouts/routines/list' },
  { module: 'workouts', method: 'get', path: '/workouts/sessions/list' },
  { module: 'workouts', method: 'get', path: '/workouts/summary/details' },
  { module: 'workouts', method: 'post', path: '/workouts/routines/create' },
  { module: 'workouts', method: 'post', path: '/workouts/routines/apply-template' },
  { module: 'workouts', method: 'patch', path: '/workouts/routines/:id/update' },
  { module: 'workouts', method: 'post', path: '/workouts/sessions/register' },
  { module: 'workouts', method: 'delete', path: '/workouts/routines/:id/remove' },
  { module: 'workouts', method: 'delete', path: '/workouts/sessions/:id/remove' },
  { module: 'nutrition', method: 'get', path: '/nutrition/profile/details' },
  { module: 'nutrition', method: 'get', path: '/nutrition/diary/details' },
  { module: 'nutrition', method: 'get', path: '/nutrition/review/details' },
  { module: 'nutrition', method: 'get', path: '/nutrition/foods/list' },
  { module: 'nutrition', method: 'get', path: '/nutrition/meal-plans/list' },
  { module: 'nutrition', method: 'patch', path: '/nutrition/profile/update' },
  { module: 'nutrition', method: 'post', path: '/nutrition/diary/entries/create' },
  { module: 'nutrition', method: 'post', path: '/nutrition/diary/log-plan-meal' },
  { module: 'nutrition', method: 'post', path: '/nutrition/foods/create' },
  { module: 'nutrition', method: 'post', path: '/nutrition/meal-plans/create' },
  { module: 'nutrition', method: 'patch', path: '/nutrition/meal-plans/:id/update' },
  { module: 'nutrition', method: 'delete', path: '/nutrition/diary/entries/:id/remove' },
  { module: 'nutrition', method: 'delete', path: '/nutrition/foods/:id/remove' },
  { module: 'nutrition', method: 'delete', path: '/nutrition/meal-plans/:id/remove' },
  { module: 'finance', method: 'get', path: '/finance/dashboard/details' },
  { module: 'finance', method: 'get', path: '/finance/accounts/list' },
  { module: 'finance', method: 'get', path: '/finance/categories/list' },
  { module: 'finance', method: 'get', path: '/finance/credit-cards/list' },
  { module: 'finance', method: 'get', path: '/finance/credit-cards/:id/invoice-details' },
  { module: 'finance', method: 'get', path: '/finance/transactions/list' },
  { module: 'finance', method: 'get', path: '/finance/recurrences/list' },
  { module: 'finance', method: 'post', path: '/finance/accounts/create' },
  { module: 'finance', method: 'patch', path: '/finance/accounts/:id/update' },
  { module: 'finance', method: 'post', path: '/finance/categories/create' },
  { module: 'finance', method: 'patch', path: '/finance/categories/:id/update' },
  { module: 'finance', method: 'post', path: '/finance/credit-cards/create' },
  { module: 'finance', method: 'patch', path: '/finance/credit-cards/:id/update' },
  { module: 'finance', method: 'post', path: '/finance/credit-cards/:id/pay-invoice' },
  { module: 'finance', method: 'post', path: '/finance/transactions/create' },
  { module: 'finance', method: 'patch', path: '/finance/transactions/:id/update' },
  { module: 'finance', method: 'patch', path: '/finance/transactions/:id/toggle-paid' },
  { module: 'finance', method: 'patch', path: '/finance/recurrences/:id/update' },
  { module: 'finance', method: 'delete', path: '/finance/accounts/:id/remove' },
  { module: 'finance', method: 'delete', path: '/finance/credit-cards/:id/remove' },
  { module: 'finance', method: 'delete', path: '/finance/transactions/:id/remove' },
  { module: 'finance', method: 'delete', path: '/finance/recurrences/:id/remove' },
  { module: 'calendar', method: 'get', path: '/google/calendar/status' },
  { module: 'calendar', method: 'get', path: '/google/calendar/list' },
  { module: 'profile', method: 'get', path: '/users/profile/details' },
  { module: 'profile', method: 'get', path: '/audit/profile/logs' },
  { module: 'profile', method: 'patch', path: '/users/profile/health' }
]

const toJsonSchema = (schema: ZodType): JsonSchema => {
  const { $schema, ...jsonSchema } = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }) as JsonSchema
  return jsonSchema
}

const readObjectSchema = (schema?: ZodType): { properties: Record<string, JsonSchema>, required: string[] } => {
  if (!schema) return { properties: {}, required: [] }
  const jsonSchema = toJsonSchema(schema) as { properties?: Record<string, JsonSchema>, required?: string[] }
  return { properties: jsonSchema.properties || {}, required: jsonSchema.required || [] }
}

const buildToolName = (path: string): string => path
  .split('/')
  .filter((segment) => segment && !segment.startsWith(':'))
  .join('_')
  .replace(/-/g, '_')

const resolveScope = (entry: ToolEntry): McpScope => {
  if (entry.scope) return entry.scope
  if (entry.method === 'get') return 'read'
  if (entry.method === 'delete') return 'full'
  return 'write'
}

const buildDescription = (summary: string, module: McpModule, scope: McpScope, hasBody: boolean): string => [
  `${summary}.`,
  `Módulo: ${ModuleLabels[module]}. Permissão mínima: ${ScopeLabels[scope]}.`,
  hasBody ? 'Os campos da requisição vão dentro de body; ids de caminho e filtros ficam no nível de cima.' : ''
].filter(Boolean).join(' ')

const buildTool = (entry: ToolEntry): McpTool | null => {
  const metadata = findActionMetadata(entry.method, entry.path)
  if (!metadata) return null

  const params = readObjectSchema(metadata.schema?.params)
  const query = readObjectSchema(metadata.schema?.query)
  const body = metadata.schema?.body ? toJsonSchema(metadata.schema.body) : undefined
  const isBodyRequired = Boolean(body && Array.isArray(body.required) && body.required.length > 0)
  const scope = resolveScope(entry)

  return {
    name: buildToolName(entry.path),
    title: metadata.summary,
    description: buildDescription(metadata.summary, entry.module, scope, Boolean(body)),
    module: entry.module,
    scope,
    method: entry.method,
    path: entry.path,
    pathParams: Object.keys(params.properties),
    queryKeys: Object.keys(query.properties),
    hasBody: Boolean(body),
    inputSchema: {
      type: 'object',
      properties: { ...params.properties, ...query.properties, ...(body && { body }) },
      required: [...params.required, ...query.required, ...(isBodyRequired ? ['body'] : [])],
      additionalProperties: false
    }
  }
}

const toolCache = new Map<string, McpTool[]>()

export const getAllTools = (): McpTool[] => {
  const cached = toolCache.get('all')
  if (cached) return cached
  const tools = ToolEntries.map(buildTool).filter((tool): tool is McpTool => tool !== null)
  toolCache.set('all', tools)
  return tools
}

const toQueryValue = (value: unknown): string => (typeof value === 'object' ? JSON.stringify(value) : String(value))

const isPresent = (value: unknown): boolean => value !== undefined && value !== null && value !== ''

export const buildToolRequest = (tool: McpTool, args: Record<string, unknown>): ToolRequest | string => {
  const missingParam = tool.pathParams.find((param) => !isPresent(args[param]))
  if (missingParam) return `faltou o argumento obrigatório "${missingParam}"`

  const path = tool.pathParams.reduce(
    (currentPath, param) => currentPath.replace(`:${param}`, encodeURIComponent(String(args[param]))),
    tool.path
  )
  const query = tool.queryKeys
    .filter((key) => isPresent(args[key]))
    .reduce<Record<string, string>>((result, key) => ({ ...result, [key]: toQueryValue(args[key]) }), {})
  const body = tool.hasBody ? (args.body ?? {}) : undefined

  return { path, query, body }
}
