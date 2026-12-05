import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'

const work = await fs.mkdtemp(path.join(os.tmpdir(), 'ges-brand-vector-'))
const file = path.join(work, 'page.svg')
execFileSync('pdftocairo', [
  '-f',
  '1',
  '-l',
  '1',
  '-svg',
  'referencias/identidade-visual/GES-SAÚDE/GES - SAUDE .pdf',
  file,
])
const source = await fs.readFile(file, 'utf8')
const drawing = source.split('</defs>')[1]
const paths = [...drawing.matchAll(/<path\b[^>]*\/>/g)]
  .map((match) => match[0])
  .filter((element) => !element.includes('rgb(100%, 100%, 100%)'))
const symbol = paths.filter((element) => element.includes('rgb(3.921509%, 77.255249%, 65.882874%)'))
if (paths.length < 20 || symbol.length !== 1)
  throw new Error('Estrutura vectorial inesperada; revisão manual necessária.')
for (const [name, elements] of [
  ['logo-from-pdf', paths],
  ['symbol-from-pdf', symbol],
]) {
  const full = `<svg xmlns="http://www.w3.org/2000/svg" width="841.8898" height="595.2756" viewBox="0 0 841.8898 595.2756">${elements.join('')}</svg>`
  const { info } = await sharp(Buffer.from(full)).trim().png().toBuffer({ resolveWithObject: true })
  const x = Math.max(0, -info.trimOffsetLeft - 2),
    y = Math.max(0, -info.trimOffsetTop - 2)
  const width = info.width + 4,
    height = info.height + 4
  await fs.writeFile(
    `public/brand/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}">${elements.join('')}</svg>\n`,
  )
}
console.log(
  'Curvas oficiais extraídas do PDF, sem vectorização raster. A variante PDF tem assinatura preta; PNG aprovado continua como marca principal.',
)
