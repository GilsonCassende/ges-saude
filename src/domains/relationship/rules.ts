export const requestTypes = [
  { label: 'Consultoria ou diagnóstico', value: 'consulting' },
  { label: 'Formação à medida', value: 'tailored' },
  { label: 'Parceria institucional', value: 'partnership' },
  { label: 'Contacto geral', value: 'general' },
] as const
export type RequestKind = typeof requestTypes[number]['value']
export const statuses = [
  { label: 'Recebido', value: 'received' }, { label: 'Em análise', value: 'reviewing' },
  { label: 'Em acompanhamento', value: 'following' }, { label: 'Resolvido', value: 'resolved' },
  { label: 'Encerrado', value: 'closed' }, { label: 'Spam ou inválido', value: 'spam' },
]
const transitions: Record<string, string[]> = { received: ['reviewing', 'spam', 'closed'], reviewing: ['following', 'resolved', 'spam', 'closed'], following: ['reviewing', 'resolved', 'closed', 'spam'], resolved: ['following', 'closed'], closed: [], spam: ['closed'] }
export const canTransition = (from: string, to: string) => from === to || Boolean(transitions[from]?.includes(to))
export const intakeContext = Symbol('private-commercial-intake')
export const outboxContext = Symbol('private-notification-worker')
export const canHandle = (user: {
  role?: string
  canHandleRequests?: boolean | null
  collection?: string
} | null | undefined) => user?.collection === 'users' && (user.role === 'admin' || user.canHandleRequests === true)
export function activationErrors(d: {
  enabled?: boolean | null
  purposeApproval?: string | null
  privacyNotice?: string | null
  privacyVersion?: string | null
  retentionPolicy?: string | null
  operationalOwner?: unknown
  approvedChannel?: string | null
  securityApproved?: boolean | null
  operationsApproved?: boolean | null
} | undefined | null) {
  if (!d?.enabled)
    return ['Recepção desactivada.']
  const errors: string[] = []
  for (const key of ['purposeApproval', 'privacyNotice', 'privacyVersion', 'retentionPolicy', 'approvedChannel'] as const)
    if (!d[key]?.trim())
      errors.push(key)
  if (!d.operationalOwner)
    errors.push('operationalOwner')
  if (!d.securityApproved)
    errors.push('securityApproved')
  if (!d.operationsApproved)
    errors.push('operationsApproved')
  return errors
}
export class IntakeError extends Error {
  constructor(public status: number, public code: string, public field?: string) { super(code) }
}
export function validateSubmission(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new IntakeError(400, 'invalid')
  const d = input as Record<string, unknown>
  const allowed = ['kind', 'name', 'institution', 'role', 'email', 'phone', 'province', 'service', 'area', 'participants', 'modality', 'partnershipType', 'subject', 'message', 'origin', 'idempotencyKey', 'website', 'acknowledged', 'privacyVersion']
  if (Object.keys(d).some(k => !allowed.includes(k)))
    throw new IntakeError(400, 'invalid')
  const clean: Record<string, string> = {}
  const limits: Record<string, number> = { kind: 30, name: 120, institution: 180, role: 100, email: 254, phone: 40, province: 80, service: 100, area: 180, modality: 80, partnershipType: 180, subject: 180, message: 3000, origin: 160, idempotencyKey: 80, website: 100, privacyVersion: 80 }
  for (const [key, max] of Object.entries(limits)) {
    if (d[key] !== undefined && typeof d[key] !== 'string')
      throw new IntakeError(400, 'invalid', key)
    const value = ((d[key] as string) || '').trim().normalize('NFC')
    if (value.length > max || Array.from(value).some(char => { const code = char.charCodeAt(0); return (code < 32 && ![9, 10, 13].includes(code)) || code === 127 }))
      throw new IntakeError(400, 'invalid', key)
    clean[key] = value
  }
  if (!requestTypes.some(t => t.value === clean.kind) || d.acknowledged !== true || clean.website)
    throw new IntakeError(400, 'invalid')
  if (!clean.privacyVersion)
    throw new IntakeError(400, 'invalid', 'privacyVersion')
  if (clean.name.length < 2)
    throw new IntakeError(400, 'invalid', 'name')
  if (clean.message.length < 10)
    throw new IntakeError(400, 'invalid', 'message')
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(clean.idempotencyKey))
    throw new IntakeError(400, 'invalid')
  if (!clean.email && !clean.phone)
    throw new IntakeError(400, 'invalid', 'email')
  clean.email = clean.email.toLowerCase()
  if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))
    throw new IntakeError(400, 'invalid', 'email')
  if (clean.phone) {
    if (!/^\+?[\d ()-]+$/.test(clean.phone))
      throw new IntakeError(400, 'invalid', 'phone')
    const digits = clean.phone.replace(/\D/g, '')
    if (!/^[1-9]\d{7,14}$/.test(digits))
      throw new IntakeError(400, 'invalid', 'phone')
    clean.phone = '+' + digits
  }
  if (clean.kind !== 'general' && !clean.institution)
    throw new IntakeError(400, 'invalid', 'institution')
  if (clean.kind === 'tailored' && !clean.area)
    throw new IntakeError(400, 'invalid', 'area')
  if (clean.kind === 'partnership' && !clean.partnershipType)
    throw new IntakeError(400, 'invalid', 'partnershipType')
  if (clean.kind === 'general' && !clean.subject)
    throw new IntakeError(400, 'invalid', 'subject')
  if (clean.origin && !/^\/[a-zA-Z0-9/_-]*$/.test(clean.origin))
    throw new IntakeError(400, 'invalid')
  if (clean.service && (!/^\d+$/.test(clean.service) || !Number.isSafeInteger(Number(clean.service)) || Number(clean.service) < 1 || Number(clean.service) > 2147483647))
    throw new IntakeError(400, 'invalid')
  if (d.participants !== undefined && d.participants !== '' && (!Number.isInteger(d.participants) || Number(d.participants) < 1 || Number(d.participants) > 100000))
    throw new IntakeError(400, 'invalid')
  return Object.assign(clean, { kind: clean.kind as RequestKind, participants: d.participants ? Number(d.participants) : undefined })
}
