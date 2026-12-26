"use client"
import { useEffect, useRef } from "react"

// Escenas a pantalla completa que se cubren una a otra (sticky, en CSS). Aquí solo: marcar la actual en el índice
// y, con teclado, llevar a la vista la escena del enlace enfocado.
export default function Escenas({ index, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const scenes = [...el.querySelectorAll(".escena")]
    const links = [...el.querySelectorAll(".indice a")]
    let raf = 0
    const update = () => {
      raf = 0
      let at = 0
      scenes.forEach((s, i) => {
        const top = s.getBoundingClientRect().top
        if (top < innerHeight / 2) at = i
        s.style.setProperty("--p", Math.min(1, Math.max(0, 1 - top / innerHeight)).toFixed(3))
      })
      links.forEach((a, i) => (i === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")))
    }
    const queue = () => { raf ||= requestAnimationFrame(update) }
    const focus = (e) => e.target.matches(":focus-visible") && e.target.closest(".escena")?.scrollIntoView({ behavior: "instant" })
    update()
    addEventListener("scroll", queue, { passive: true })
    addEventListener("resize", queue)
    el.addEventListener("focusin", focus)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("scroll", queue)
      removeEventListener("resize", queue)
      el.removeEventListener("focusin", focus)
    }
  }, [])
  return (
    <div ref={ref} className="escenas">
      {children}
      <nav className="indice" aria-label="Sistemas por tipo de negocio">
        {index.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
    </div>
  )
}
