import fs from 'node:fs/promises'
import sharp from 'sharp'
const folder = 'auditoria/2026-12-03-conteudos-institucionais/capturas'
await fs.mkdir(`${folder}/revisao`, { recursive: true })
for (const name of ['inicio', 'sobre', 'politica-da-qualidade']) {
  for (const width of [1440, 768, 390, 360]) {
    const input = `${folder}/${name}-${width}.png`
    const meta = await sharp(input).metadata()
    await sharp(input)
      .resize({ width: Math.min(width, 720) })
      .toFile(`${folder}/revisao/${name}-${width}-visao-geral.png`)
    await sharp(input)
      .extract({ left: 0, top: 0, width, height: Math.min(meta.height, width < 640 ? 844 : 1000) })
      .toFile(`${folder}/revisao/${name}-${width}-abertura.png`)
  }
}
console.log('Pré-visualizações e aberturas preparadas para inspecção visual.')

for (const name of ['inicio', 'sobre', 'politica-da-qualidade']) {
  for (const width of [390, 360]) {
    const input = `${folder}/${name}-${width}.png`
    const meta = await sharp(input).metadata()
    const tileHeight = 1000,
      count = Math.ceil(meta.height / tileHeight),
      columns = Math.min(4, count)
    const slices = []
    for (let i = 0; i < count; i++)
      slices.push({
        input: await sharp(input)
          .extract({
            left: 0,
            top: i * tileHeight,
            width,
            height: Math.min(tileHeight, meta.height - i * tileHeight),
          })
          .toBuffer(),
        left: (i % columns) * width,
        top: Math.floor(i / columns) * tileHeight,
      })
    await sharp({
      create: {
        width: columns * width,
        height: Math.ceil(count / columns) * tileHeight,
        channels: 3,
        background: '#ffffff',
      },
    })
      .composite(slices)
      .png()
      .toFile(`${folder}/revisao/${name}-${width}-paineis.png`)
  }
}
