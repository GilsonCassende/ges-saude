import { getPayload } from 'payload'
import config from '@payload-config'
import { handleIntakeHTTP } from '@/domains/relationship/intake'
export const runtime = 'nodejs'
export async function POST(request: Request) {
  try {
    return await handleIntakeHTTP(request, await getPayload({ config }))
  }
  catch {
    return Response.json({ received: false, message: 'Recepção temporariamente indisponível.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
