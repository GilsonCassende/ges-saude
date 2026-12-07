import { getPublicContacts } from '@/domains/relationship/public-contacts'
import { contactMessages, whatsappLink, type ContactPurpose } from '@/domains/relationship/contacts'
export async function WhatsAppContact({ purpose = 'general', message, children, className = 'text-link' }: {
  purpose?: ContactPurpose
  message?: string
  children: React.ReactNode
  className?: string
}) {
  const contacts = await getPublicContacts()
  const href = whatsappLink(contacts?.whatsapp, message || contactMessages[purpose])
  return href ? <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}<span className="sr-only"> — abrir WhatsApp</span>
  </a> : null
}
export function SocialIcon({ name }: {
  name: string
}) {
  const paths: Record<string, string> = { LinkedIn: 'M4 8h4v12H4z M6 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M11 8h4v2c2-4 7-2 7 3v7h-4v-7c0-3-3-3-3 0v7h-4z', Facebook: 'M14 22v-9h3l1-4h-4V7c0-1 .5-2 2-2h2V1h-3c-4 0-6 3-6 6v2H6v4h3v9z', Instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5 M7 4a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M18 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2' }
  return paths[name] ? <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" fillRule="evenodd" d={paths[name]} />
  </svg> : null
}
