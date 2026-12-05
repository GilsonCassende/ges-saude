import config from '@payload-config'
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes'

const post = REST_POST(config)
// Bootstrap é uma operação local explícita. A instalação nunca fica reclamável pela web.
export const POST: typeof post = async (request, context) => {
  const { slug } = await context.params
  // Recusa segmentos ambíguos para impedir que barras codificadas contornem o bootstrap.
  if (slug?.some((segment) => /[/\\%]/.test(segment)))
    return Response.json({ errors: [{ message: 'Caminho inválido.' }] }, { status: 400 })
  const [collection, operation] = (slug || []).map((segment) => segment.toLowerCase())
  if (collection === 'users' && operation === 'first-register')
    return Response.json(
      { errors: [{ message: 'Inicialização administrativa disponível exclusivamente pela CLI.' }] },
      { status: 403 },
    )
  if (collection === 'users' && operation === 'forgot-password')
    return Response.json(
      {
        errors: [
          {
            message:
              'Recuperação por e-mail indisponível enquanto o serviço institucional não estiver configurado.',
          },
        ],
      },
      { status: 503 },
    )
  return post(request, context)
}
export const GET = REST_GET(config)
export const DELETE = REST_DELETE(config)
export const PATCH = REST_PATCH(config)
export const PUT = REST_PUT(config)
export const OPTIONS = REST_OPTIONS(config)
