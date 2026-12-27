import express from 'express'

import institutionalHeaders from '@middlewares/institutionalHeaders'
import registerActions from '@factories/defineAction/register'
import createLocalLogger from '@utils/localLogger'
import challengesDomain from '@domains/challenges'
import nutritionDomain from '@domains/nutrition'
import workoutsDomain from '@domains/workouts'
import financeDomain from '@domains/finance'
import configureDocs from '@factories/docs'
import habitsDomain from '@domains/habits'
import systemDomain from '@domains/system'
import googleDomain from '@domains/google'
import configureCors from '@config/cors'
import usersDomain from '@domains/users'
import mcpDomain from '@domains/mcp'

import type { Application } from 'express'

const logger = createLocalLogger('app')

const domains = [systemDomain, usersDomain, habitsDomain, challengesDomain, googleDomain, workoutsDomain, nutritionDomain, financeDomain, mcpDomain]

const buildApp = (): Application => {
  const app = express()

  app.use(institutionalHeaders)
  app.use(configureCors())
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  configureDocs(app)

  domains.forEach((domain) => {
    domain.envVariables.forEach((envVar) => {
      if (!process.env[envVar]) {
        logger.error(`[buildApp] Missing environment variable: "${envVar}" used in ${domain.name} domain`)
        process.exit(1)
      }
    })
    const router = registerActions(domain.actions, domain.name, domain.rateLimit)
    app.use(router)
  })

  return app
}

export default buildApp