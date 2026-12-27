import { createHash, randomBytes } from 'crypto'

import type { McpScope } from '@domains/mcp/repositories/mcpKey/types'

export const KeyPrefix = 'lab_'

export const MaxKeysPerUser = 20

const VisiblePrefixLength = 12

const ScopeLevels: Record<McpScope, number> = {
  read: 1,
  write: 2,
  full: 3
}

export const hashKey = (rawKey: string): string => createHash('sha256').update(rawKey).digest('hex')

export const generateKey = (): { rawKey: string, hash: string, prefix: string } => {
  const rawKey = `${KeyPrefix}${randomBytes(32).toString('hex')}`
  return { rawKey, hash: hashKey(rawKey), prefix: `${rawKey.slice(0, VisiblePrefixLength)}...` }
}

export const scopeAllows = (scope: McpScope, required: McpScope): boolean => ScopeLevels[scope] >= ScopeLevels[required]

export const buildExpiration = (expiresInDays?: number): Date | undefined => {
  if (!expiresInDays) return undefined
  return new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
}
