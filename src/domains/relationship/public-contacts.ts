import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { formatPhone, safeExternalURL, scheduleLines } from './contacts'
export const getPublicContacts = cache(async () => {
  const payload = await getPayload({ config })
  // Global privado. Elevação restrita a esta fronteira; nenhum documento bruto é devolvido.
  const d = await payload.findGlobal({ slug: 'institution', draft: false, depth: 0, overrideAccess: true, select: { _status: true, contactApproval: true, phone: true, secondaryPhone: true, whatsapp: true, email: true, departmentEmails: true, socialLinks: true, hours: true, timezone: true, address: true, locationURL: true } })
  if (d._status !== 'published' || d.contactApproval !== 'approved')
    return null
  const validPhone = (v?: string | null) => formatPhone(v)
  return {
    phone: validPhone(d.phone), secondaryPhone: validPhone(d.secondaryPhone), whatsapp: validPhone(d.whatsapp),
    email: d.email || null,
    departmentEmails: (d.departmentEmails || []).map(e => ({ label: e.label, email: e.email })),
    socials: (d.socialLinks || []).filter(r => safeExternalURL(r.url)).map(r => ({ label: r.label, url: r.url })),
    schedule: scheduleLines(d.hours || []), timezone: d.timezone,
    address: d.address || null, locationURL: safeExternalURL(d.locationURL),
  }
})
export type PublicContacts = NonNullable<Awaited<ReturnType<typeof getPublicContacts>>>
