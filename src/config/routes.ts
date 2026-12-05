// Apenas rotas/âncoras efectivamente implementadas aparecem na navegação.
export const navigation = [
  { label: 'Sobre nós', href: '/sobre' },
  { label: 'Serviços', href: '/servicos' },
  { label: 'Formação', href: '/#formacao' },
  { label: 'Política da Qualidade', href: '/politica-da-qualidade' },
] as const

// Reservas de arquitectura; não são links nem páginas publicadas.
export const futureRoutes = [
  '/formacao',
  '/giis-360',
  '/projectos-impacto',
  '/eventos',
  '/noticias',
  '/contactos',
  '/privacidade',
  '/termos',
  '/cookies',
] as const
