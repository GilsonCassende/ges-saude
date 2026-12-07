import { APIError } from 'payload'
export class IntakeError extends APIError {
  constructor(status: number, public code: string, public field?: string) { super(code === 'disabled' ? 'A recolha de inscrições está desactivada ou incompleta.' : code === 'unavailable' ? 'Edição indisponível. Verifique publicação, prazo e vagas.' : 'Não foi possível concluir a operação de inscrição.', status) }
}
export const registrationContext = Symbol('validated-registration-service')
export const registrationNotificationContext = Symbol('registration-outbox-service')
export const canManageRegistrations = (u: { collection?: string; role?: string; canManageRegistrations?: boolean | null } | null | undefined) => u?.collection === 'users' && (u.role === 'admin' || u.canManageRegistrations === true)
export const registrationStatuses = [
  { label: 'Recebida', value: 'received' }, { label: 'Em análise', value: 'reviewing' },
  { label: 'Aceite — vaga por confirmar', value: 'accepted' }, { label: 'Vaga confirmada', value: 'confirmed' },
  { label: 'Lista de espera (exige autorização)', value: 'waitlisted' }, { label: 'Recusada', value: 'rejected' },
  { label: 'Cancelada', value: 'cancelled' }, { label: 'Spam ou inválida', value: 'spam' },
] as const
export type RegistrationStatus = typeof registrationStatuses[number]['value']
const transitions: Record<RegistrationStatus, RegistrationStatus[]> = {
  received: ['reviewing', 'cancelled', 'spam'], reviewing: ['accepted', 'waitlisted', 'rejected', 'cancelled', 'spam'],
  accepted: ['reviewing', 'confirmed', 'waitlisted', 'rejected', 'cancelled'],
  waitlisted: ['reviewing', 'accepted', 'rejected', 'cancelled'], confirmed: ['cancelled'], rejected: [], cancelled: [], spam: [],
}
export const registrationTransition = (from: RegistrationStatus, to: RegistrationStatus) => from === to || transitions[from]?.includes(to)
export type Activation = {
  enabled?: boolean | null; purposeApproval?: string | null; privacyNotice?: string | null; privacyVersion?: string | null;
  retentionPolicy?: string | null; operationalOwner?: unknown; participationRules?: string | null; confirmationRules?: string | null;
  commercialConditions?: string | null; securityApproved?: boolean | null; operationsApproved?: boolean | null;
  waitlistEnabled?: boolean | null; waitlistRules?: string | null; manualEnabled?: boolean | null; manualApproval?: string | null;
}
export function enrollmentActivationErrors(d?: Activation | null, manual = false) {
  const errors: string[] = []
  if (!d?.enabled) errors.push('Recolha desactivada.')
  for (const k of ['purposeApproval', 'privacyNotice', 'privacyVersion', 'retentionPolicy', 'participationRules', 'confirmationRules', 'commercialConditions'] as const)
    if (!d?.[k]?.trim()) errors.push(k)
  if (!d?.operationalOwner) errors.push('operationalOwner')
  if (!d?.securityApproved) errors.push('securityApproved')
  if (!d?.operationsApproved) errors.push('operationsApproved')
  if (manual && (!d?.manualEnabled || !d.manualApproval?.trim())) errors.push('manualApproval')
  return errors
}
export const relationID = (value: unknown): number => Number(value && typeof value === 'object' ? (value as { id: unknown }).id : value)
export function validateRegistration(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new IntakeError(400, 'invalid')
  const d = input as Record<string, unknown>
  const limits = { name: 120, phone: 40, email: 254, profession: 120, institution: 180, privacyVersion: 80, conditionsVersion: 80, idempotencyKey: 80, website: 100 }
  if (Object.keys(d).some(k => ![...Object.keys(limits), 'edition', 'acknowledged', 'conditionsAcknowledged'].includes(k))) throw new IntakeError(400, 'invalid')
  const c = {} as Record<keyof typeof limits, string>
  for (const [key, max] of Object.entries(limits)) {
    const v = d[key] ?? ''
    if (typeof v !== 'string' || v.length > max || Array.from(v).some(c => { const n = c.charCodeAt(0); return (n < 32 && ![9, 10, 13].includes(n)) || n === 127 })) throw new IntakeError(400, 'invalid', key)
    c[key as keyof typeof limits] = v.trim().normalize('NFC')
  }
  if (!Number.isSafeInteger(d.edition) || Number(d.edition) < 1 || Number(d.edition) > 2147483647) throw new IntakeError(400, 'invalid', 'edition')
  if (c.name.length < 2) throw new IntakeError(400, 'invalid', 'name')
  // Telefone é o canal operacional mínimo; profissão/instituição e e-mail são opcionais.
  if (!/^\+?[\d ()-]+$/.test(c.phone)) throw new IntakeError(400, 'invalid', 'phone')
  let digits = c.phone.replace(/\D/g, '')
  if (digits.length === 9) digits = '244' + digits
  if (!/^[1-9]\d{7,14}$/.test(digits)) throw new IntakeError(400, 'invalid', 'phone')
  c.phone = '+' + digits
  c.email = c.email.toLowerCase()
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) throw new IntakeError(400, 'invalid', 'email')
  if (!/^[\w-]{16,80}$/.test(c.idempotencyKey) || !c.privacyVersion || !c.conditionsVersion || c.website || d.acknowledged !== true || d.conditionsAcknowledged !== true) throw new IntakeError(400, 'invalid')
  return { ...c, edition: Number(d.edition) }
}
