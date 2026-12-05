import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const sourceDir = 'referencias/identidade-visual/GES-SAÚDE'
const primary = path.join(sourceDir, 'GES - SAUDE primeira opção transparente.png')
const target = 'public/brand'
await fs.mkdir(target, { recursive: true })
const original = await fs.readFile(primary)
const { data, info } = await sharp(original)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
// Isola o símbolo pela faixa transparente entre símbolo e lettering, sem vectorização.
let lastOccupied = 0
let blankRun = 0
let symbolRight = 0
for (let x = 0; x < info.width; x++) {
  let occupied = false
  for (let y = 0; y < info.height; y++)
    if (data[(y * info.width + x) * 4 + 3] > 0) {
      occupied = true
      break
    }
  if (occupied) {
    lastOccupied = x
    blankRun = 0
  } else blankRun++
  if (blankRun >= 12 && x > info.width * 0.15) {
    symbolRight = lastOccupied + 1
    break
  }
}
if (!symbolRight || symbolRight > info.width * 0.35)
  throw new Error('Separação do símbolo não reconhecida. Rever a fonte oficial.')
const cropped = await sharp(original)
  .extract({ left: 0, top: 0, width: symbolRight, height: info.height })
  .toBuffer()
const symbol = await sharp(cropped).trim().toBuffer()
for (const [name, width] of [
  ['logo-header', 720],
  ['logo-mobile', 480],
  ['logo-footer', 640],
])
  await sharp(original)
    .resize({ width, withoutEnlargement: true })
    .webp({ lossless: true })
    .toFile(`${target}/${name}.webp`)
await sharp(symbol).resize({ height: 600 }).webp({ lossless: true }).toFile(`${target}/symbol.webp`)
for (const size of [32, 180, 192, 512]) {
  const inset = Math.round(size * 0.1)
  await sharp(symbol)
    .resize(size - inset * 2, size - inset * 2, { fit: 'contain', background: '#ffffff00' })
    .extend({ top: inset, bottom: inset, left: inset, right: inset, background: '#ffffff00' })
    .png()
    .toFile(`${target}/icon-${size}.png`)
}
await fs.copyFile(`${target}/icon-512.png`, 'src/app/icon.png')
await fs.copyFile(`${target}/icon-180.png`, 'src/app/apple-icon.png')
const socialLogo = await sharp(original).resize({ width: 900 }).toBuffer()
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#FFFFFF' } })
  .composite([{ input: socialLogo, gravity: 'centre' }])
  .png()
  .toFile(`${target}/open-graph.png`)
const icon = await fs.readFile(`${target}/icon-32.png`)
const header = Buffer.alloc(22)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
header[6] = 32
header[7] = 32
header.writeUInt16LE(1, 10)
header.writeUInt16LE(32, 12)
header.writeUInt32LE(icon.length, 14)
header.writeUInt32LE(22, 18)
await fs.writeFile('public/favicon.ico', Buffer.concat([header, icon]))
const originals = []
for (const file of await fs.readdir(sourceDir)) {
  const buffer = await fs.readFile(path.join(sourceDir, file))
  originals.push({
    file,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  })
}
const outputs = []
for (const file of await fs.readdir(target)) {
  const filePath = path.join(target, file)
  const m = await sharp(filePath).metadata()
  outputs.push({ file, bytes: (await fs.stat(filePath)).size, width: m.width, height: m.height })
}
await fs.mkdir('auditoria/2026-12-02', { recursive: true })
const zip = 'referencias/GES-SAÚDE-Logo (1).zip'
const archive = await fs.readFile(zip)
await fs.writeFile(
  'auditoria/2026-12-02/marca.json',
  JSON.stringify(
    {
      source: primary,
      archive: {
        file: zip,
        bytes: archive.length,
        sha256: createHash('sha256').update(archive).digest('hex'),
      },
      processing:
        'Redimensionamento proporcional lossless; símbolo recortado em faixa transparente; originais intactos; sem vectorização raster. Curvas SVG extraídas separadamente do PDF oficial.',
      symbolBox: { left: 0, top: 0, width: symbolRight, height: info.height },
      originals,
      outputs,
    },
    null,
    2,
  ),
)
console.log(
  'Derivados oficiais preparados; inventário e hashes em auditoria/2026-12-02/marca.json.',
)
