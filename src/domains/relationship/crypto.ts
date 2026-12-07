import { createHmac } from 'node:crypto'
// Domínio privado; os valores originais nunca são incluídos no hash público ou nos logs.
export const digest = (value: string) => createHmac('sha256', process.env.PAYLOAD_SECRET!).update(value).digest('hex')
