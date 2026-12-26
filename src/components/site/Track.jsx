"use client"
import { useEffect, useRef } from "react"

// Publica en --p (0 a 1) el avance de la sección al cruzar la pantalla; el movimiento se resuelve en CSS (globals.css).
export default function Track({ children, ...props }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      el.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(4))
    }
    const queue = () => { raf ||= requestAnimationFrame(update) }
    update()
    addEventListener("scroll", queue, { passive: true })
    addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("scroll", queue)
      removeEventListener("resize", queue)
    }
  }, [])
  return <section ref={ref} {...props}>{children}</section>
}
