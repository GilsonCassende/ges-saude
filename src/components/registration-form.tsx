'use client'
import { useRef, useState, type FormEvent } from 'react'
import { FormField } from './form-field'
export type RegistrationOffer = { edition: number; editionName: string; privacyNotice: string; privacyVersion: string; participationRules: string; confirmationRules: string; commercialConditions: string; conditionsVersion: string }
export function RegistrationForm({ offer }: { offer: RegistrationOffer }) {
  const key = useRef('')
  const feedbackRef = useRef<HTMLParagraphElement>(null)
  const [state, setState] = useState<'idle' | 'processing' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'processing' || state === 'success') return
    const form = event.currentTarget
    if (!form.reportValidity()) return
    key.current ||= crypto.randomUUID()
    const fields = Object.fromEntries(new FormData(form))
    setErrors({}); setState('processing'); setFeedback('A receber a inscrição…')
    try {
      if (!(await fetch('/api/enrollment-intake', { cache: 'no-store' })).ok) throw new Error('Não foi possível preparar a submissão. Tente novamente.')
      const response = await fetch('/api/enrollment-intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...fields, edition: offer.edition, privacyVersion: offer.privacyVersion, conditionsVersion: offer.conditionsVersion, idempotencyKey: key.current, acknowledged: fields.acknowledged === 'on', conditionsAcknowledged: fields.conditionsAcknowledged === 'on' }) })
      const result = await response.json()
      if (!response.ok || !result.received) {
        if (result.field) setErrors({ [result.field]: 'Verifique este campo e as instruções.' })
        throw new Error(result.message || 'Não foi possível receber a inscrição. Tente novamente.')
      }
      setState('success')
      setFeedback(`Inscrição recebida. Referência ${result.reference}. A vaga depende de validação e confirmação administrativa. Esta recepção não confirma pagamento, participação ou direito a certificação.`)
      form.reset()
      requestAnimationFrame(() => feedbackRef.current?.focus())
    } catch (error) { setState('error'); setFeedback(error instanceof Error ? error.message : 'Não foi possível receber a inscrição.') }
  }
  const id = `registration-${offer.edition}`
  return <form id={id} className="commercial-form registration-form" action="/api/enrollment-intake" method="post" onSubmit={submit} onChange={() => { key.current = '' }} aria-labelledby={`${id}-title`} aria-busy={state === 'processing'}>
    <p className="eyebrow">Inscrição na edição</p><h4 id={`${id}-title`}>{offer.editionName}</h4>
    <p>Uma inscrição recebida ainda não reserva uma vaga. Os campos assinalados são obrigatórios.</p>
    <noscript>Active JavaScript para submeter ou utilize os canais de informação.</noscript>
    <fieldset disabled={state === 'processing' || state === 'success'}>
      <legend className="sr-only">Dados da inscrição</legend>
      <div className="commercial-fields">
        <FormField id={`${id}-name`} name="name" label="Nome completo" required minLength={2} maxLength={120} autoComplete="name" error={errors.name} />
        <FormField id={`${id}-phone`} name="phone" label="Telefone" type="tel" required maxLength={40} autoComplete="tel" hint="Número angolano de nove dígitos ou número internacional com indicativo." error={errors.phone} />
        <FormField id={`${id}-email`} name="email" label="E-mail (opcional)" type="email" maxLength={254} autoComplete="email" error={errors.email} />
        <FormField id={`${id}-profession`} name="profession" label="Profissão (opcional)" maxLength={120} autoComplete="organization-title" error={errors.profession} />
        <FormField id={`${id}-institution`} name="institution" label="Instituição (opcional)" maxLength={180} autoComplete="organization" error={errors.institution} />
      </div>
      <div className="intake-honeypot" aria-hidden="true"><label htmlFor={`${id}-website`}>Deixe este campo vazio</label><input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="commercial-privacy">
        <h5>Condições e confirmação</h5><p>{offer.participationRules}</p><p>{offer.commercialConditions}</p><p>{offer.confirmationRules}</p>
        <label><input name="conditionsAcknowledged" type="checkbox" required /> Consultei as condições desta edição e as regras de participação e confirmação. (obrigatório)</label>
        <h5>Privacidade</h5><p>{offer.privacyNotice}</p><p>Versão do aviso: {offer.privacyVersion}</p>
        <label><input name="acknowledged" type="checkbox" required /> Li o aviso de privacidade apresentado. (obrigatório)</label>
      </div>
      <button type="submit" className="button button-primary">{state === 'processing' ? 'A receber…' : 'Submeter inscrição'}</button>
    </fieldset>
    <p ref={feedbackRef} tabIndex={-1} role={state === 'error' ? 'alert' : 'status'} className={`form-feedback ${state}`}>{feedback}</p>
  </form>
}
