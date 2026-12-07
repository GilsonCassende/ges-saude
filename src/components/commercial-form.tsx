'use client'
import { useRef, useState, type FormEvent } from 'react'
import type { RequestKind } from '@/domains/relationship/rules'
export function CommercialForm({ kind, title, privacyNotice, privacyVersion }: {
  kind: RequestKind
  title: string
  privacyNotice: string
  privacyVersion: string
}) {
  const key = useRef<string>('')
  const [state, setState] = useState<'idle' | 'processing' | 'error' | 'success'>('idle')
  const [feedback, setFeedback] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'processing' || state === 'success')
      return
    const form = event.currentTarget
    if (!form.reportValidity())
      return
    setErrors({})
    const data = Object.fromEntries(new FormData(form))
    if (!data.email && !data.phone) {
      setState('error')
      setFeedback('Indique um e-mail ou um telefone para resposta.')
      setErrors({ email: 'Indique um e-mail ou utilize o campo de telefone.', phone: 'Indique um telefone com indicativo ou utilize o campo de e-mail.' })
      return
    }
    key.current ||= crypto.randomUUID()
    setState('processing')
    setFeedback('A receber o pedido…')
    try {
      const response = await fetch('/api/commercial-intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, kind, privacyVersion, origin: '/contactos', acknowledged: data.acknowledged === 'on', participants: data.participants ? Number(data.participants) : undefined, idempotencyKey: key.current }) })
      const result = await response.json()
      if (!response.ok || !result.received) {
        if (typeof result.field === 'string')
          setErrors({ [result.field]: 'Verifique este campo e as instruções de preenchimento.' })
        throw new Error(result.message || 'Não foi possível receber o pedido. Tente novamente ou utilize os contactos directos.')
      }
      setState('success')
      setFeedback(`Pedido recebido. Referência ${result.reference}. Esta recepção não confirma um serviço, inscrição ou vaga.`)
      form.reset()
    }
    catch (error) {
      setState('error')
      setFeedback(error instanceof Error ? error.message : 'Não foi possível receber o pedido. Utilize os contactos directos.')
    }
  }
  const input = (name: string, label: string, required = false, type = 'text', maxLength = 180) => <div>
    <label htmlFor={`${kind}-${name}`}>{label}{required ? ' *' : ''}</label>
    <input id={`${kind}-${name}`} name={name} type={type} required={required} minLength={name === 'name' ? 2 : undefined} pattern={name === 'phone' ? '[+]?[0-9 ]{8,40}' : undefined} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${kind}-${name}-error` : undefined} maxLength={maxLength} autoComplete={name === 'name' ? 'name' : name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'off'} />
    {errors[name] && <p id={`${kind}-${name}-error`} className="field-error">{errors[name]}</p>}
  </div>
  return <form method="post" action="/api/commercial-intake" className="commercial-form" onChange={() => { key.current = '' }} onSubmit={submit} aria-labelledby={`${kind}-title`} aria-busy={state === 'processing'}>
    <h2 id={`${kind}-title`}>{title}</h2>
    <noscript>Para utilizar o formulário, active JavaScript ou escolha os contactos directos desta página.</noscript>
    <p>Os campos com * são obrigatórios. Indique pelo menos um canal de resposta.</p>
    <fieldset disabled={state === 'processing' || state === 'success'}>
      <legend className="sr-only">Dados do pedido</legend>
      <div className="commercial-fields">
        {input('name', 'Nome', true, 'text', 120)}{kind !== 'general' && input('institution', 'Instituição / entidade', true)}
        {input('email', 'E-mail', false, 'email', 254)}{input('phone', 'Telefone (com indicativo)', false, 'tel', 40)}
        {kind === 'consulting' && <>{input('role', 'Função', false, 'text', 100)}{input('province', 'Província', false, 'text', 80)}{input('area', 'Serviço ou área pretendida', true)}</>}
        {kind === 'tailored' && <>{input('area', 'Área de formação pretendida', true)}<div>
          <label htmlFor={`${kind}-participants`}>Número estimado de participantes</label>
          <input id={`${kind}-participants`} name="participants" type="number" min="1" max="100000" step="1" />
        </div>{input('modality', 'Modalidade preferida', false, 'text', 80)}</>}
        {kind === 'partnership' && input('partnershipType', 'Tipo de parceria', true)}{kind === 'general' && input('subject', 'Assunto', true)}
      </div>
      <div className="commercial-message">
        <label htmlFor={`${kind}-message`}>{kind === 'tailored' ? 'Necessidade ou objectivo' : 'Mensagem'} *</label>
        <p id={`${kind}-warning`}>Não inclua dados clínicos, dados de pacientes ou informação confidencial.</p>
        <textarea id={`${kind}-message`} name="message" required minLength={10} maxLength={3000} rows={6} aria-invalid={Boolean(errors.message)} aria-describedby={`${kind}-warning ${errors.message ? `${kind}-message-error` : ''}`} />
        {errors.message && <p id={`${kind}-message-error`} className="field-error">{errors.message}</p>}
      </div>
      <div className="intake-honeypot" aria-hidden="true">
        <label htmlFor={`${kind}-website`}>Deixe este campo vazio</label>
        <input id={`${kind}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="commercial-privacy">
        <p>{privacyNotice}</p>
        <p>Versão do aviso: {privacyVersion}</p>
        <label>
          <input name="acknowledged" type="checkbox" required /> Li o aviso de privacidade aplicável. *</label>
      </div>
      <button type="submit" className="button button-primary">{state === 'processing' ? 'A receber…' : 'Enviar pedido'}</button>
    </fieldset>
    <p role={state === 'error' ? 'alert' : 'status'} aria-live="polite" className={`form-feedback ${state}`}>{feedback}</p>
  </form>
}
