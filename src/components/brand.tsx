import Image from 'next/image'

export function Brand({ footer = false }: { footer?: boolean }) {
  const asset = footer ? 'logo-footer.webp' : 'logo-header.webp'
  return (
    <picture>
      <source media="(max-width: 639px)" srcSet="/brand/logo-mobile.webp" />
      <Image
        src={`/brand/${asset}`}
        alt="Ges-Saúde — Gestão da Qualidade em Saúde"
        width={720}
        height={227}
        sizes="(max-width: 639px) 190px, 230px"
        className="brand-image"
        priority={!footer}
      />
    </picture>
  )
}
