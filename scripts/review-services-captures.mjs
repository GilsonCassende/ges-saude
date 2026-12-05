import fs from 'node:fs/promises'
import sharp from 'sharp'
const root = 'auditoria/2026-12-04-servicos/capturas'
const source = JSON.parse(await fs.readFile('scripts/services-source.json', 'utf8'))
await fs.mkdir(`${root}/revisao`, { recursive: true })
for (const width of [1440, 768, 390]) {
  const names = ['servicos', ...source.map((s) => `servicos-${s.slug}`)]
  const cells = []
  for (let i = 0; i < names.length; i++) {
    const file = `${root}/${names[i]}-${width}.png`
    const thumb = await sharp(file).resize({ width: 400 }).toBuffer()
    const meta = await sharp(thumb).metadata()
    cells.push({ input: thumb, left: (i % 4) * 420, top: Math.floor(i / 4) * 2700 })
    const original = await sharp(file).metadata()
    await sharp(file)
      .extract({ left: 0, top: 0, width: original.width, height: Math.min(original.height, 1100) })
      .resize({ width: Math.min(width, 1000) })
      .toFile(`${root}/revisao/${names[i]}-${width}-abertura.png`)
    if (meta.height > 2650) throw new Error(`Rever manualmente captura muito alta: ${names[i]}`)
  }
  await sharp({ create: { width: 1680, height: 5400, channels: 3, background: '#e5e8ed' } })
    .composite(cells)
    .png()
    .toFile(`${root}/revisao/servicos-conjunto-${width}.png`)
}
console.log('Prévias para inspecção criadas; originais intactos.')
