import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { pt } from '@payloadcms/translations/languages/pt'
import sharp from 'sharp'
import { Registrations } from './cms/collections/Registrations'
import { EnrollmentIntake } from './cms/globals/EnrollmentIntake'
import { Users } from './cms/collections/Users'
import { Media } from './cms/collections/Media'
import { Services } from './cms/collections/Services'
import { Courses } from './cms/collections/Courses'
import { CourseEditions } from './cms/collections/CourseEditions'
import { Pages } from './cms/collections/Pages'
import { CommercialRequests } from './cms/collections/CommercialRequests'
import { CommercialIntake } from './cms/globals/CommercialIntake'
import { NotificationOutbox } from './cms/collections/NotificationOutbox'
import { Institution } from './cms/globals/Institution'
import { getServerEnvironment } from './config/environment'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const env = getServerEnvironment()

export default buildConfig({
  secret: env.secret,
  serverURL: env.serverURL,
  admin: {
    user: Users.slug,
    theme: 'light',
    importMap: { baseDir: dirname },
    meta: { titleSuffix: ' | Ges-Saúde' },
    components: {
      graphics: {
        Logo: '/components/admin-brand#AdminLogo',
        Icon: '/components/admin-brand#AdminIcon',
      },
    },
  },
  collections: [Users, Media, Pages, Services, Courses, CourseEditions, CommercialRequests, Registrations, NotificationOutbox],
  globals: [Institution, CommercialIntake, EnrollmentIntake],
  db: postgresAdapter({
    pool: {
      connectionString: env.databaseURL,
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 30000,
    },
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  i18n: { fallbackLanguage: 'pt', supportedLanguages: { pt } },
  csrf: [env.serverURL],
  cors: [env.serverURL],
  sharp,
  upload: { limits: { fileSize: 10 * 1024 * 1024 } },
  // Sem fornecedor aprovado: falha explícita e nunca imprime mensagens/tokens no console.
  email: () => ({
    name: 'disabled-until-configured',
    defaultFromAddress: 'disabled@example.invalid',
    defaultFromName: 'Ges-Saúde',
    sendEmail: async () => {
      throw new Error('Envio de e-mail não configurado. Contactar o administrador técnico.')
    },
  }),
  graphQL: { disable: true },
  telemetry: false,
})
