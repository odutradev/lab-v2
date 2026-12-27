import * as serverActions from '@domains/mcp/actions/server'
import * as toolActions from '@domains/mcp/actions/tool'
import * as callActions from '@domains/mcp/actions/call'
import * as keyActions from '@domains/mcp/actions/key'

import type { DomainModule } from '@projectTypes/domain'

const mcpDomain: DomainModule = {
  name: 'mcp',
  actions: [
    keyActions,
    callActions,
    toolActions,
    serverActions
  ],
  rateLimit: { max: 900 },
  envVariables: ['JWT_SECRET']
}

export default mcpDomain
