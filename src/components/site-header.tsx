'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { navigation } from '@/config/routes'

export function SiteHeader({ brand }: { brand: ReactNode }) {
  const pathname = usePathname()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const close = () => dialog.current?.close()
  useEffect(() => {
    if (pathname !== '/') return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`/#${entry.target.id}`)
        }
      },
      { rootMargin: '-15% 0px -65% 0px' },
    )
    document
      .querySelectorAll('main section[id], main .hero')
      .forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [pathname])
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" aria-label="Ges-Saúde — início" className="brand-link">
          {brand}
        </Link>
        <nav className="desktop-navigation" aria-label="Navegação principal">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={
                pathname === item.href ||
                ((item.href === '/servicos' || item.href === '/formacao') && pathname.startsWith(`${item.href}/`))
                  ? 'page'
                  : pathname === '/' && active === item.href
                    ? 'location'
                    : undefined
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/#contactos" className="header-contact">
          Contacto institucional
        </Link>
        <button
          className="menu-trigger"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-haspopup="dialog"
          onClick={() => {
            dialog.current?.showModal()
            setOpen(true)
          }}
        >
          <span>Menu</span>
          <span className="menu-lines" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>
      <dialog
        id="mobile-navigation"
        ref={dialog}
        className="mobile-menu"
        aria-label="Navegação principal"
        onClose={() => setOpen(false)}
      >
        <div className="mobile-menu-header">
          <Link href="/" aria-label="Ges-Saúde — início" className="brand-link" onClick={close}>
            {brand}
          </Link>
          <button type="button" className="close-menu" onClick={close} aria-label="Fechar menu">
            Fechar <span aria-hidden="true">×</span>
          </button>
        </div>
        <nav aria-label="Navegação móvel">
          <Link
            href="/"
            onClick={close}
            aria-current={pathname === '/' && (!active || active === '/#') ? 'page' : undefined}
          >
            Início
          </Link>
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              aria-current={
                pathname === item.href ||
                ((item.href === '/servicos' || item.href === '/formacao') && pathname.startsWith(`${item.href}/`))
                  ? 'page'
                  : pathname === '/' && active === item.href
                    ? 'location'
                    : undefined
              }
            >
              {item.label}
            </Link>
          ))}
          <Link href="/#contactos" onClick={close}>
            Contacto institucional
          </Link>
        </nav>
        <p className="mobile-menu-note">
          Gestão. Qualidade. Segurança.
          <br />
          Ao serviço das instituições de saúde em Angola.
        </p>
      </dialog>
    </header>
  )
}
