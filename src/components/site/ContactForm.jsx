"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import almacen from "../../../public/fotos/almacen.webp"
import tienda from "../../../public/fotos/tienda.webp"
import archivo from "../../../public/fotos/archivo.webp"
import servidores from "../../../public/fotos/servidores.webp"
import codigo from "../../../public/fotos/codigo.webp"
import pizarron from "../../../public/fotos/pizarron.webp"
import { wa } from "../../lib/site"

// Lo que se elige cambia la foto y la pregunta
const needs = [
  ["Sistema a la medida", almacen, "Ej. Llevamos el inventario de tres bodegas en Excel y nunca cuadra."],
  ["Punto de venta", tienda, "Ej. Tenemos dos sucursales y queremos ver las ventas juntas."],
  ["Automatización", archivo, "Ej. Cada lunes alguien pasa los pedidos a mano de un sistema a otro."],
  ["Servicio técnico", servidores, "Ej. Se cae la red y no tenemos quién le dé mantenimiento."],
  ["Sitio web / marketing", codigo, "Ej. Nuestro sitio es viejo y nadie nos escribe desde ahí."],
  ["Otro", pizarron, "Ej. No sabemos por dónde empezar y queremos orientación."],
]

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", need: needs[0][0], message: "" })
  const [status, setStatus] = useState("idle")
  const field = (name) => ({ name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })
  const summary = `Interés: ${form.need}\nEmpresa: ${form.company || "—"}\nTeléfono: ${form.phone || "—"}\n\n${form.message}`

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status === "sending") return
    setStatus("sending")
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, message: summary }),
      })
      if (!res.ok) throw new Error("Error al enviar")
      window.location.href = "/gracias"
    } catch (err) {
      console.error(err)
      setStatus("error")
    }
  }

  return (
    <form onSubmit={onSubmit} className="forma">
      <div className="elige" role="radiogroup" aria-labelledby="necesitas">
        {needs.map(([n, foto]) => <Image key={n} src={foto} alt="" fill sizes="(min-width: 900px) 54vw, 100vw" quality={72} data-activa={form.need === n || undefined} />)}
        <h2 id="necesitas">Cuéntanos qué necesitas.</h2>
        <div className="opciones">
          {needs.map(([n]) => (
            <label key={n}>
              <input type="radio" {...field("need")} value={n} checked={form.need === n} />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="datos">
        <label className="ancho">¿Qué quieres resolver?
          <textarea {...field("message")} required rows={3} placeholder={needs.find(([n]) => n === form.need)[2]} />
        </label>
        <label>Nombre<input {...field("name")} required autoComplete="name" /></label>
        <label>Empresa (opcional)<input {...field("company")} autoComplete="organization" /></label>
        <label>Correo<input {...field("email")} type="email" required autoComplete="email" /></label>
        <label>Teléfono (opcional)<input {...field("phone")} type="tel" autoComplete="tel" /></label>
        {status === "error" && (
          <p role="alert" className="ancho aviso">No pudimos enviar tu mensaje, pero aquí sigue escrito. Inténtalo de nuevo o mándalo por WhatsApp.</p>
        )}
        <div className="ancho acciones">
          <button type="submit" className="bt bt-g" aria-disabled={status === "sending"}>{status === "sending" ? "Enviando…" : "Pedir cotización"}</button>
          <a href={wa(`Hola Hyperion, soy ${form.name || "…"}.\n${summary}`)} target="_blank" rel="noopener noreferrer" className="bt bt-g bt-l">Mandar por WhatsApp</a>
        </div>
        <p className="ancho nota">Empezamos con un diagnóstico y después te damos un plan con tiempos y costos definidos. Usamos tus datos solo para responderte: <Link href="/privacidad">aviso de privacidad</Link>.</p>
      </div>
    </form>
  )
}
