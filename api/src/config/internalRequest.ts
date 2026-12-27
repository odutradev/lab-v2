import { randomBytes } from 'crypto'

import type { Request } from 'express'

export const InternalRequestHeader = 'x-lab-internal-request'

export const InternalRequestSecret = randomBytes(32).toString('hex')

export const isInternalRequest = (req: Request): boolean => req.get(InternalRequestHeader) === InternalRequestSecret
