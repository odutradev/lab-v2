import jwt from 'jsonwebtoken'
import axios from 'axios'

import { InternalRequestHeader, InternalRequestSecret } from '@config/internalRequest'

import type { McpTool, ToolRequest } from '@domains/mcp/utils/tools'

const RequestTimeoutMs = 30000

export type DispatchResult = {
  statusCode: number
  body: string
}

const buildInternalBaseUrl = (): string => `http://127.0.0.1:${process.env.PORT ?? 3000}`

const dispatchTool = async (tool: McpTool, request: ToolRequest, userId: string): Promise<DispatchResult> => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET as string, { expiresIn: '1m' })

  const response = await axios.request<string>({
    method: tool.method,
    url: `${buildInternalBaseUrl()}${request.path}`,
    params: request.query,
    data: request.body,
    headers: { Authorization: `Bearer ${token}`, [InternalRequestHeader]: InternalRequestSecret },
    timeout: RequestTimeoutMs,
    responseType: 'text',
    transformResponse: [(data: string) => data],
    validateStatus: () => true
  })

  return { statusCode: response.status, body: response.data }
}

export default dispatchTool
