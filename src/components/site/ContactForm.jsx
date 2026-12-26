"use client"
import { useState } from "react"
import Link from "next/link"
import { wa } from "../../lib/site"

const needs = ["Sistema a la medida", "Punto de venta", "Automatización", "Servicio técnico", "Sitio web / marketing", "Otro"]

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", need: needs[0], message: "" })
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
      <fieldset>
        <legend>¿Qué necesitas?</legend>
        <div className="opciones">
          {needs.map((n) => (
            <label key={n}>
              <input type="radio" {...field("need")} value={n} checked={form.need === n} />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="ancho">Cuéntanos qué quieres resolver
        <textarea {...field("message")} required rows={4} placeholder="Cómo lo hacen hoy y qué les cuesta trabajo" />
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
      <p className="ancho nota">Usamos tus datos solo para responderte. Consulta el <Link href="/privacidad">aviso de privacidad</Link>.</p>
    </form>
  )
}
