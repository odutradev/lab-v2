import packageJson from '../../../../package.json'

export type RpcId = string | number

export type RpcMessage = {
  jsonrpc: '2.0'
  id?: RpcId
  method: string
  params?: Record<string, unknown>
}

export type RpcResponse = {
  jsonrpc: '2.0'
  id: RpcId | null
  result?: unknown
  error?: { code: number, message: string }
}

export type TextResult = {
  content: Array<{ type: 'text', text: string }>
  isError: boolean
}

export const LatestProtocol = '2025-11-25'

const SupportedProtocols = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']

export const MaxBatchSize = 20

export const RpcErrorCodes = {
  parseError: -32700,
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
  internalError: -32603
} as const

export const ServerInfo = {
  name: 'lab',
  title: 'Lab Stack',
  version: packageJson.version
}

export const Instructions = 'Lab Stack is the user\'s personal life system: habits and schedule, consistency challenges, workouts, diet, finance, Google Calendar and health profile. Call the docs tool first: it returns the complete guide (in Portuguese) with the data conventions (dates YYYY-MM-DD, money in integer cents), how each module works and step-by-step recipes. Tools mirror the panel and act as the key owner; request fields go inside body, path ids and query filters stay at the top level. List before you create or edit something that references other records, and confirm with the user before removing anything.'

export const negotiateProtocol = (requested: unknown): string => (
  typeof requested === 'string' && SupportedProtocols.includes(requested) ? requested : LatestProtocol
)

export const isRpcMessage = (value: unknown): value is RpcMessage => {
  if (typeof value !== 'object' || value === null) return false
  const message = value as Record<string, unknown>
  const hasValidId = message.id === undefined || typeof message.id === 'string' || typeof message.id === 'number'
  return message.jsonrpc === '2.0' && typeof message.method === 'string' && message.method.length > 0 && hasValidId
}

export const readMessageId = (value: unknown): RpcId | null => {
  if (typeof value !== 'object' || value === null) return null
  const id = (value as Record<string, unknown>).id
  return typeof id === 'string' || typeof id === 'number' ? id : null
}

export const buildResult = (id: RpcId | null, result: unknown): RpcResponse => ({ jsonrpc: '2.0', id, result })

export const buildError = (id: RpcId | null, code: number, message: string): RpcResponse => ({ jsonrpc: '2.0', id, error: { code, message } })

export const buildTextResult = (text: string, isError: boolean): TextResult => ({ content: [{ type: 'text', text }], isError })
