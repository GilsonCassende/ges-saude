import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'
import { activationErrors, canHandle, requestTypes } from './rules'
export async function getPublicFormSettings() {
  const p = await getPayload({ config })
  const d = await p.findGlobal({ slug: 'commercial-intake', depth: 0, overrideAccess: true })
  const ownerIDs = requestTypes.flatMap(t => { const s = d[t.value]; return activationErrors(s).length ? [] : [typeof s?.operationalOwner === 'object' ? s.operationalOwner?.id : s?.operationalOwner] }).filter((v): v is number => typeof v === 'number')
  const owners = ownerIDs.length ? await p.find({ collection: 'users', overrideAccess: true, depth: 0, limit: 100, where: { id: { in: ownerIDs } }, select: { role: true, canHandleRequests: true } }) : { docs: [] }
  const eligible = new Set(owners.docs.filter(u => canHandle({ ...u, collection: 'users' })).map(u => u.id))
  return requestTypes.flatMap(t => { const s = d[t.value]; const owner = typeof s?.operationalOwner === 'object' ? s.operationalOwner?.id : s?.operationalOwner; return activationErrors(s).length || !eligible.has(owner as number) ? [] : [{ kind: t.value, title: t.label, privacyNotice: d[t.value]!.privacyNotice!, privacyVersion: d[t.value]!.privacyVersion! }] })
}
