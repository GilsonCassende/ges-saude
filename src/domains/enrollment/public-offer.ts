import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { canManageRegistrations, enrollmentActivationErrors, relationID } from './rules'
import { conditionsVersion, type ConditionEdition } from './service'
export const getPublicEnrollmentSettings = cache(async () => {
  const p = await getPayload({ config })
  const s = await p.findGlobal({ slug: 'enrollment-intake', depth: 0, overrideAccess: true })
  if (enrollmentActivationErrors(s).length) return null
  const owner = await p.findByID({ collection: 'users', id: relationID(s.operationalOwner), depth: 0, overrideAccess: true }).catch(() => null)
  return owner && canManageRegistrations({ ...owner, collection: 'users' }) ? s : null
})
// Apenas recebe a projecção obtida pela consulta pública de edições, nunca referências do cliente.
export async function getPublicEnrollmentOffer(e: ConditionEdition & { availability?: string | null }) {
  const s = await getPublicEnrollmentSettings()
  if (!s || e.availability !== 'window') return null
  return { edition: e.id, editionName: 'Edição seleccionada', privacyNotice: s.privacyNotice!, privacyVersion: s.privacyVersion!, participationRules: s.participationRules!, confirmationRules: s.confirmationRules!, commercialConditions: s.commercialConditions!, conditionsVersion: conditionsVersion(e, s) }
}
