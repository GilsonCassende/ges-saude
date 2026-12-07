import { getPayload } from 'payload'
import config from '@payload-config'
import { enrollmentSession, handleEnrollmentHTTP } from '@/domains/enrollment/http'
export const dynamic = 'force-dynamic'
export const GET = (request: Request) => enrollmentSession(request)
export const POST = async (request: Request) => handleEnrollmentHTTP(request, await getPayload({ config }))
