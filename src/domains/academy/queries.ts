import 'server-only'
import { cache } from 'react'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { Course, CourseEdition } from '@/payload-types'
import { areas, modalities } from './rules'
export type AcademyFilters = {
  q?: string
  area?: string
  modality?: string
  availability?: string
  page?: string
}
export function cleanFilters(input: AcademyFilters) {
  return {
    q: typeof input.q === 'string' ? input.q.trim().slice(0, 120) : '',
    area: areas.some((o) => o.value === input.area) ? input.area! : '',
    modality: modalities.some((o) => o.value === input.modality) ? input.modality! : '',
    availability: ['upcoming', 'past', 'cancelled'].includes(input.availability || '')
      ? input.availability!
      : '',
    page: Math.min(10000, Math.max(1, Number.parseInt(input.page || '1', 10) || 1)),
  }
}
const publishedCourse = {
  name: true,
  slug: true,
  area: true,
  summary: true,
  modalities: true,
  hours: true,
} as const
const editionSelect = {
  name: true,
  course: true,
  startsAt: true,
  endsAt: true,
  schedule: true,
  modality: true,
  location: true,
  trainers: true,
  registrationOpensAt: true,
  registrationDeadline: true,
  capacity: true,
  confirmedSeats: true,
  registrationConfirmedSeats: true,
  investment: true,
  registrationFee: true,
  currency: true,
  paymentTerms: true,
  participationTerms: true,
  cancellationPolicy: true,
  operationalState: true,
  availability: true,
} as const
function periodWhere(availability: string, now: string): Where {
  if (availability === 'cancelled') return { operationalState: { equals: 'cancelled' } }
  if (availability === 'past')
    return {
      or: [
        { operationalState: { equals: 'completed' } },
        {
          and: [
            { endsAt: { less_than_equal: now } },
            { operationalState: { not_equals: 'cancelled' } },
          ],
        },
      ],
    }
  return {
    and: [
      { endsAt: { greater_than: now } },
      { operationalState: { not_in: ['cancelled', 'completed'] } },
    ],
  }
}
export const academyCount = cache(
  async () =>
    (await (await getPayload({ config })).count({ collection: 'courses', overrideAccess: false }))
      .totalDocs,
)
export async function getCatalogue(input: AcademyFilters) {
  const f = cleanFilters(input)
  const payload = await getPayload({ config })
  const where: Where[] = []
  if (f.q)
    where.push({
      or: [{ name: { like: f.q } }, { summary: { like: f.q } }, { description: { like: f.q } }],
    })
  if (f.area) where.push({ area: { equals: f.area } })
  if (f.modality) where.push({ modalities: { contains: f.modality } })
  if (f.availability) {
    // Só IDs da relação, paginados. Sem carregar programas ou fichas comerciais para filtrar.
    const ids = new Set<number>()
    let page = 1
    let hasNext = true
    while (hasNext) {
      const result = await payload.find({
        collection: 'course-editions',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 100,
        page,
        where: periodWhere(f.availability, new Date().toISOString()),
        select: { course: true },
      })
      result.docs.forEach((e) => ids.add(typeof e.course === 'number' ? e.course : e.course.id))
      hasNext = result.hasNextPage
      page++
    }
    where.push({ id: { in: [...ids] } })
  }
  const result = await payload.find({
    collection: 'courses',
    overrideAccess: false,
    draft: false,
    depth: 0,
    limit: 12,
    page: f.page,
    sort: 'name',
    where: { and: where },
    select: publishedCourse,
  })
  return { ...result, filters: f }
}
export const getCourse = cache(async (slug: string) => {
  const result = await (
    await getPayload({ config })
  ).find({
    collection: 'courses',
    overrideAccess: false,
    draft: false,
    depth: 1,
    limit: 1,
    where: { slug: { equals: slug } },
    select: {
      ...publishedCourse,
      description: true,
      objectives: true,
      competencies: true,
      audience: true,
      prerequisites: true,
      modules: true,
      methodology: true,
      certification: true,
      trainingEntity: true,
      faqs: true,
      seo: true,
      images: true,
    },
  })
  return result.docs[0] || null
})
export const calendarCount = cache(
  async () =>
    (
      await (
        await getPayload({ config })
      ).count({ collection: 'course-editions', overrideAccess: false })
    ).totalDocs,
)
export async function getCalendar(input: AcademyFilters, course?: number) {
  const f = cleanFilters(input)
  const where: Where[] = []
  if (course) where.push({ course: { equals: course } })
  if (f.q) where.push({ or: [{ name: { like: f.q } }, { 'course.name': { like: f.q } }] })
  if (f.modality) where.push({ modality: { equals: f.modality } })
  if (f.area) where.push({ 'course.area': { equals: f.area } })
  if (f.availability) where.push(periodWhere(f.availability, new Date().toISOString()))
  const result = await (
    await getPayload({ config })
  ).find({
    collection: 'course-editions',
    overrideAccess: false,
    draft: false,
    depth: 1,
    limit: 12,
    page: f.page,
    sort: 'startsAt',
    where: { and: where },
    select: editionSelect,
    populate: { courses: publishedCourse },
  })
  return { ...result, filters: f }
}
export type PublicCourse = Course
export type PublicEdition = Pick<CourseEdition, keyof typeof editionSelect | 'id'>
