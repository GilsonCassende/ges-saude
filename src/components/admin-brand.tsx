import Image from 'next/image'
export function AdminLogo() {
  return (
    <Image
      src="/brand/logo-header.webp"
      alt="Ges-Saúde — administração"
      width={300}
      height={94}
      priority
    />
  )
}
export function AdminIcon() {
  return <Image src="/brand/icon-192.png" alt="Ges-Saúde" width={36} height={36} />
}
