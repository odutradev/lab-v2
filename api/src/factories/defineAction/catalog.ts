import type { ActionMetadata } from './types'

const catalog = new Map<string, ActionMetadata>()

const buildKey = (method: ActionMetadata['method'], path: string): string => `${method} ${path}`

export const registerActionMetadata = (metadata: ActionMetadata): void => {
  catalog.set(buildKey(metadata.method, metadata.path), metadata)
}

export const findActionMetadata = (method: ActionMetadata['method'], path: string): ActionMetadata | undefined => {
  return catalog.get(buildKey(method, path))
}
