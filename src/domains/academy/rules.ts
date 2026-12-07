export const modalities = [
  { label: 'Presencial', value: 'presential' },
  { label: 'Online', value: 'online' },
  { label: 'Híbrida', value: 'hybrid' },
] as const
export const areas = [
  { label: 'Gestão em saúde', value: 'management' },
  { label: 'Qualidade e auditoria', value: 'quality' },
  { label: 'Segurança do paciente', value: 'safety' },
  { label: 'Desenvolvimento organizacional', value: 'organization' },
  { label: 'Enfermagem', value: 'nursing' },
] as const
export const operationStates = [
  { label: 'Planeada', value: 'planned' },
  { label: 'Período de inscrição aberto', value: 'open' },
  { label: 'Inscrições encerradas', value: 'closed' },
  { label: 'Em realização', value: 'running' },
  { label: 'Concluída', value: 'completed' },
  { label: 'Cancelada', value: 'cancelled' },
] as const
export type EditionRules = {
  startsAt?: string | null
  endsAt?: string | null
  registrationOpensAt?: string | null
  registrationDeadline?: string | null
  operationalState?: string | null
  investment?: number | null
  registrationFee?: number | null
  capacity?: number | null
  confirmedSeats?: number | null
  registrationConfirmedSeats?: number | null
  paymentTerms?: string | null
  participationTerms?: string | null
  cancellationPolicy?: string | null
  currency?: string | null
}
const time = (v?: string | null) => (v ? Date.parse(v) : NaN)
export function editionErrors(e: EditionRules): string[] {
  const errors: string[] = []
  for (const key of ['startsAt', 'endsAt', 'registrationOpensAt', 'registrationDeadline'] as const)
    if (e[key] && !Number.isFinite(time(e[key]))) errors.push('Data inválida.')
  if (e.startsAt && e.endsAt && time(e.endsAt) <= time(e.startsAt))
    errors.push('O término deve ser posterior ao início.')
  if (e.registrationDeadline && e.startsAt && time(e.registrationDeadline) > time(e.startsAt))
    errors.push('O prazo de inscrição não pode ultrapassar o início.')
  if (
    e.registrationOpensAt &&
    e.registrationDeadline &&
    time(e.registrationOpensAt) >= time(e.registrationDeadline)
  )
    errors.push('A abertura deve anteceder o prazo de inscrição.')
  for (const key of ['investment', 'registrationFee'] as const)
    if (
      e[key] != null &&
      (!Number.isFinite(e[key]) ||
        e[key]! < 0 ||
        e[key]! > 1e12 ||
        Math.abs(e[key]! * 100 - Math.round(e[key]! * 100)) > 0.001)
    )
      errors.push('Os valores monetários devem ser não negativos e ter até duas casas decimais.')
  if (e.capacity != null && (!Number.isSafeInteger(e.capacity) || e.capacity < 1))
    errors.push('A capacidade deve ser um inteiro positivo.')
  if (e.confirmedSeats != null && (!Number.isSafeInteger(e.confirmedSeats) || e.confirmedSeats < 0))
    errors.push('As vagas confirmadas devem ser um inteiro não negativo.')
  if (e.capacity != null && (e.confirmedSeats ?? 0) + (e.registrationConfirmedSeats ?? 0) > e.capacity)
    errors.push('As confirmações não podem ultrapassar a capacidade.')
  if (
    e.operationalState === 'open' &&
    (!e.registrationOpensAt ||
      !e.registrationDeadline ||
      e.investment == null ||
      e.registrationFee == null ||
      !e.currency ||
      !e.paymentTerms?.trim() ||
      !e.participationTerms?.trim() ||
      !e.cancellationPolicy?.trim())
  )
    errors.push(
      'A abertura requer janela de inscrição e condições comerciais completas; zero deve ser indicado explicitamente quando aplicável.',
    )
  return errors
}
export function effectiveAvailability(e: EditionRules, now = Date.now()) {
  if (e.operationalState === 'cancelled') return 'cancelled'
  if (
    e.operationalState === 'completed' ||
    (Number.isFinite(time(e.endsAt)) && now >= time(e.endsAt))
  )
    return 'completed'
  if (
    e.operationalState === 'running' ||
    (Number.isFinite(time(e.startsAt)) && now >= time(e.startsAt))
  )
    return 'running'
  if (e.operationalState === 'closed') return 'closed'
  if (e.capacity != null && (e.confirmedSeats ?? 0) + (e.registrationConfirmedSeats ?? 0) >= e.capacity) return 'full'
  if (e.registrationDeadline && now >= time(e.registrationDeadline)) return 'closed'
  if (
    e.operationalState !== 'open' ||
    !e.registrationOpensAt ||
    now < time(e.registrationOpensAt) ||
    editionErrors(e).length
  )
    return 'planned'
  return 'window'
}
export const availabilityLabels = {
  planned: 'Planeada',
  window: 'Período previsto de inscrição',
  closed: 'Inscrições encerradas',
  full: 'Capacidade esgotada',
  running: 'Em realização',
  completed: 'Concluída',
  cancelled: 'Cancelada',
} as const
export function label(options: readonly { label: string; value: string }[], value?: string | null) {
  return options.find((o) => o.value === value)?.label || ''
}
