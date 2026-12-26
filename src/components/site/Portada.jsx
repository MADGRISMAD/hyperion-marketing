"use client"
import { useRef } from "react"

// La portada va en rosa; el cursor recorta una ventana con el color real (sin cursor, la ventana se pasea sola: CSS).
export default function Portada({ children, ...props }) {
  const ref = useRef(null)
  const move = (e) => {
    if (e.pointerType !== "mouse") return
    const el = ref.current, r = el.getBoundingClientRect()
    el.dataset.cursor = ""
    el.style.setProperty("--x", `${(e.clientX - r.left).toFixed(0)}px`)
    el.style.setProperty("--y", `${(e.clientY - r.top).toFixed(0)}px`)
  }
  return <section ref={ref} onPointerMove={move} {...props}>{children}</section>
}
