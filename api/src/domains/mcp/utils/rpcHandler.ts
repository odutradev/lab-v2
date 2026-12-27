import { Instructions, RpcErrorCodes, ServerInfo, buildError, buildResult, buildTextResult, negotiateProtocol } from '@domains/mcp/utils/protocol'
import { buildToolRequest, getAllTools } from '@domains/mcp/utils/tools'
import mcpCallRepository from '@domains/mcp/repositories/mcpCall'
import { GuideSlugs, buildGuide } from '@domains/mcp/utils/guide'
import mcpKeyRepository from '@domains/mcp/repositories/mcpKey'
import dispatchTool from '@domains/mcp/utils/dispatch'
import { scopeAllows } from '@domains/mcp/utils/keys'
import createLocalLogger from '@utils/localLogger'

import type { RpcMessage, RpcResponse, TextResult } from '@domains/mcp/utils/protocol'
import type { McpKeyRecord } from '@domains/mcp/repositories/mcpKey/types'
import type { McpTool } from '@domains/mcp/utils/tools'

export type RpcContext = {
  key: McpKeyRecord
  apiUrl: string
}

type CallOutcome = {
  result: TextResult
  statusCode: number
}

const DocsToolName = 'docs'

const SuccessfulReply = 'ok'

const logger = createLocalLogger('mcp')

const DocsTool = {
  name: DocsToolName,
  title: 'Guia do Lab Stack',
  description: 'Returns the complete Lab Stack guide for AI agents, in Portuguese: data conventions (dates, money in cents, ids, pagination), how habits, challenges, workouts, diet, finance, calendar and profile work, error codes and step-by-step recipes for these tools. Read it before your first write. Pass section to get only one part.',
  inputSchema: {
    type: 'object',
    properties: {
      section: { type: 'string', enum: GuideSlugs, description: 'One section of the guide; leave it out to get the whole guide' }
    },
    required: [],
    additionalProperties: false
  },
  annotations: { title: 'Guia do Lab Stack', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}

const listAllowedTools = (key: McpKeyRecord): McpTool[] => getAllTools()
  .filter((tool) => key.modules.includes(tool.module) && scopeAllows(key.scope, tool.scope))

const describeTool = (tool: McpTool) => ({
  name: tool.name,
  title: tool.title,
  description: tool.description,
  inputSchema: tool.inputSchema,
  annotations: {
    title: tool.title,
    readOnlyHint: tool.scope === 'read',
    destructiveHint: tool.scope === 'full',
    idempotentHint: tool.method === 'get' || tool.method === 'patch',
    openWorldHint: false
  }
})

const readArguments = (value: unknown): Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {}
)

const runDocs = (args: Record<string, unknown>, apiUrl: string): CallOutcome => {
  const section = typeof args.section === 'string' ? args.section : undefined
  const guide = buildGuide(apiUrl, section)
  if (!guide) return { result: buildTextResult(`seção desconhecida; seções: ${GuideSlugs.join(', ')}`, true), statusCode: 400 }
  return { result: buildTextResult(guide, false), statusCode: 200 }
}

const runTool = async (tool: McpTool, args: Record<string, unknown>, key: McpKeyRecord): Promise<CallOutcome> => {
  const request = buildToolRequest(tool, args)
  if (typeof request === 'string') return { result: buildTextResult(`argumentos inválidos: ${request}`, true), statusCode: 400 }

  const { statusCode, body } = await dispatchTool(tool, request, key.userId)
  const text = body.trim() || SuccessfulReply
  const isError = statusCode >= 400

  return { result: buildTextResult(isError ? `HTTP ${statusCode}: ${text}` : text, isError), statusCode }
}

const registerCall = async (key: McpKeyRecord, toolName: string, outcome: CallOutcome, startedAt: number): Promise<void> => {
  await Promise.all([
    mcpKeyRepository.registerUsage(key.id),
    mcpCallRepository.create({
      userId: key.userId,
      keyId: key.id,
      keyName: key.name,
      toolName,
      statusCode: outcome.statusCode,
      isError: outcome.result.isError,
      durationMs: Date.now() - startedAt
    })
  ]).catch((error: unknown) => logger.error('[registerCall] Falha ao registrar a chamada de MCP', error))
}

const callTool = async (message: RpcMessage, context: RpcContext): Promise<RpcResponse> => {
  const id = message.id ?? null
  const toolName = typeof message.params?.name === 'string' ? message.params.name : ''
  if (!toolName) return buildError(id, RpcErrorCodes.invalidParams, 'invalid tools/call params')

  const args = readArguments(message.params?.arguments)
  const tool = listAllowedTools(context.key).find((allowedTool) => allowedTool.name === toolName)
  if (toolName !== DocsToolName && !tool) return buildError(id, RpcErrorCodes.invalidParams, `unknown tool: ${toolName}`)

  const startedAt = Date.now()
  const outcome = tool ? await runTool(tool, args, context.key) : runDocs(args, context.apiUrl)
  void registerCall(context.key, toolName, outcome, startedAt)

  return buildResult(id, outcome.result)
}

const initialize = (message: RpcMessage): RpcResponse => buildResult(message.id ?? null, {
  protocolVersion: negotiateProtocol(message.params?.protocolVersion),
  capabilities: { tools: { listChanged: false } },
  serverInfo: ServerInfo,
  instructions: Instructions
})

const listTools = (message: RpcMessage, context: RpcContext): RpcResponse => buildResult(message.id ?? null, {
  tools: [DocsTool, ...listAllowedTools(context.key).map(describeTool)]
})

const MethodHandlers: Record<string, (message: RpcMessage, context: RpcContext) => RpcResponse | Promise<RpcResponse>> = {
  'initialize': initialize,
  'ping': (message) => buildResult(message.id ?? null, {}),
  'tools/list': listTools,
  'tools/call': callTool
}

const handleRpcMessage = async (message: RpcMessage, context: RpcContext): Promise<RpcResponse> => {
  const handler = MethodHandlers[message.method]
  if (!handler) return buildError(message.id ?? null, RpcErrorCodes.methodNotFound, `method not found: ${message.method}`)

  try {
    return await handler(message, context)
  } catch (error) {
    logger.error(`[handleRpcMessage] Falha em ${message.method}`, error)
    return buildError(message.id ?? null, RpcErrorCodes.internalError, 'internal error')
  }
}

export default handleRpcMessage
