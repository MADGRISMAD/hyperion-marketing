"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function Logo({ variant = "color" }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/brand/hyperion-horizontal-${variant}.svg`} alt="Hyperion Software" width={504} height={180} className="logo" />
}

const links = [
  ["/#productos", "Proyectos"],
  ["/#servicios", "Servicios"],
  ["/#proceso", "Cómo trabajamos"],
  ["/blog", "Blog"],
]

export default function Nav() {
  const menu = useRef(null)
  const [open, setOpen] = useState(false)
  const path = usePathname()
  const close = () => menu.current?.close()
  useEffect(() => close, [path])
  const items = links.map(([href, label]) => (
    <Link key={href} href={href} onClick={close} aria-current={path.startsWith(href) ? "page" : undefined}>{label}</Link>
  ))
  return (
    <header className="nav">
      <a href="#contenido" className="skip">Saltar al contenido</a>
      <Link href="/" aria-label="Hyperion Software, inicio"><Logo /></Link>
      <nav aria-label="Principal">{items}</nav>
      <Link href="/#contacto" className="bt">Pedir cotización</Link>
      <button type="button" className="nav-menu" aria-expanded={open} onClick={() => { menu.current.showModal(); setOpen(true) }}>Menú</button>
      <dialog ref={menu} className="menu" aria-label="Menú" onClose={() => setOpen(false)}>
        <div><Logo variant="reverse" /><button type="button" onClick={close}>Cerrar</button></div>
        <nav aria-label="Menú">{items}<Link href="/#contacto" onClick={close}>Pedir cotización</Link></nav>
      </dialog>
    </header>
  )
}
