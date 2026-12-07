// Sem dependências de servidor: os destinos dependem exclusivamente dos contactos publicados.
export function normalizePhone(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\+?[\d ()-]+$/.test(value))
    return null
  const digits = value.replace(/\D/g, '')
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null
}
export function formatPhone(value: unknown) {
  const digits = normalizePhone(value)
  if (!digits)
    return null
  return /^244\d{9}$/.test(digits) ? `+244 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}` : `+${digits}`
}
export function telephoneLink(value: unknown) {
  const phone = normalizePhone(value)
  return phone ? `tel:+${phone}` : null
}
export function safeExternalURL(value: unknown): string | null {
  if (typeof value !== 'string')
    return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? value : null
  }
  catch {
    return null
  }
}
export const contactMessages = {
  consulting: 'Olá, Ges-Saúde! Gostaria de obter mais informações sobre os vossos serviços de consultoria e solicitar uma proposta.',
  diagnosis: 'Olá, Ges-Saúde! Gostaria de obter informações sobre o vosso serviço de diagnóstico institucional.',
  training: 'Olá, Ges-Saúde! Gostaria de obter informações sobre as formações disponíveis e as condições de inscrição.',
  tailored: 'Olá, Ges-Saúde! Gostaria de obter informações sobre a possibilidade de desenvolver uma formação à medida para a nossa instituição.',
  partnership: 'Olá, Ges-Saúde! Gostaria de apresentar uma proposta de parceria institucional.',
  general: 'Olá, Ges-Saúde! Gostaria de obter mais informações sobre os vossos serviços.',
} as const
export type ContactPurpose = keyof typeof contactMessages
export function whatsappLink(number: unknown, message = contactMessages.general as string) {
  const phone = normalizePhone(number)
  if (!phone || !message.trim() || message.length > 1500)
    return null
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}
// Só chamar com designações obtidas através das consultas públicas de serviços/Academia.
export const serviceMessage = (name: string) => `Olá, Ges-Saúde! Gostaria de obter mais informações sobre o serviço «${name}».`
export const courseMessage = (name: string, edition?: string) => `Olá, Ges-Saúde! Gostaria de obter informações sobre o curso «${name}»${edition ? `, edição «${edition}»` : ''}. Este contacto é um pedido de informação.`
export const weekdays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']
export function scheduleLines(rows: {
  day: string
  regular?: boolean | null
  opens?: string | null
  closes?: string | null
}[]) {
  const regular = [...rows].sort((a, b) => Number(a.day) - Number(b.day)).filter(r => r.regular && r.opens && r.closes)
  if (regular.length === 6 && regular.every((r, i) => r.day === String(i + 1) && r.opens === regular[0].opens && r.closes === regular[0].closes))
    return [`Segunda-feira a sábado — ${regular[0].opens!.replace(':', 'h')} às ${regular[0].closes!.replace(':', 'h')}.`]
  return regular.map(r => `${weekdays[Number(r.day) - 1]} — ${r.opens!.replace(':', 'h')} às ${r.closes!.replace(':', 'h')}.`)
}
