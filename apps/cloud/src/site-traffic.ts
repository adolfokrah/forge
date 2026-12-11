// A site's daily traffic, from Cloudflare's GraphQL analytics.

import { graphql } from './cf'
import type { Env } from './env'
import { workerName } from './names'

/** One day's row of a script's invocations. */
export type Daily = {
  dimensions: { date: string }
  sum: { requests: number; errors: number }
  quantiles: { cpuTimeP50: number }
}

/** Requests, errors and median server time per day for one script, between two times. */
export async function trafficRows(
  env: Env,
  name: string,
  from: Date,
  until: Date
): Promise<Daily[]> {
  const data = await graphql<{
    viewer?: { accounts?: { workersInvocationsAdaptive?: Daily[] }[] }
  }>(
    env,
    `
      query ($account: String!, $script: String!, $since: Time!, $until: Time!) {
        viewer {
          accounts(filter: { accountTag: $account }) {
            workersInvocationsAdaptive(
              limit: 1000
              orderBy: [date_ASC]
              filter: { scriptName: $script, datetime_geq: $since, datetime_leq: $until }
            ) {
              dimensions {
                date
              }
              sum {
                requests
                errors
              }
              quantiles {
                cpuTimeP50
              }
            }
          }
        }
      }
    `,
    {
      account: env.ACCOUNT_ID,
      script: workerName(name),
      since: from.toISOString(),
      until: until.toISOString()
    }
  )
  const rows = data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive ?? []
  return rows
}
