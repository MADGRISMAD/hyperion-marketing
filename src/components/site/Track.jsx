"use client"
import { useEffect, useRef } from "react"

// Publica el avance del scroll en --p (0 a 1); todo el movimiento se resuelve en CSS (globals.css).
// pin: avance dentro de una sección fijada · sin pin: avance de la sección al cruzar la pantalla.
export default function Track({ as: Tag = "section", pin = false, children, ...props }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const stage = el.firstElementChild
      const p = pin ? (parseFloat(getComputedStyle(stage).top) - r.top) / Math.max(1, r.height - stage.offsetHeight) : (innerHeight - r.top) / (innerHeight + r.height)
      el.style.setProperty("--p", Math.min(1, Math.max(0, p || 0)).toFixed(4))
    }
    const queue = () => { raf ||= requestAnimationFrame(update) }
    // Con teclado: si el enlace enfocado de la fila está fuera de la pantalla, se avanza el scroll hasta él
    const focus = (e) => {
      const item = e.target.closest("[data-strip] li")
      const strip = item?.closest("[data-strip]")
      const span = el.offsetHeight - el.firstElementChild.offsetHeight
      if (!item || span < 10 || !e.target.matches(":focus-visible")) return
      const at = Math.min(1, Math.max(0, (item.offsetLeft - 64) / Math.max(1, strip.scrollWidth - innerWidth)))
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 72 + at * span, behavior: "instant" })
    }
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
  }, [pin])
  return <Tag ref={ref} {...props}>{children}</Tag>
}
