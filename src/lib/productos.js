import barbellaWeb from "../../public/productos/barbella-landing.jpg"
import barbellaMovil from "../../public/productos/barbella-movil.jpg"
import caresiaWeb from "../../public/productos/caresia-web.jpg"
import caresiaMovil from "../../public/productos/caresia-movil.jpg"
import tienditaWeb from "../../public/productos/mitiendita-landing.jpg"
import tienditaMovil from "../../public/productos/mitiendita-movil.jpg"
import camionWeb from "../../public/productos/camion-web.jpg"
import camionMovil from "../../public/productos/camion-movil.jpg"
import faroWeb from "../../public/productos/faro-web.jpg"
import faroMovil from "../../public/productos/faro-movil.jpg"
import gridsWeb from "../../public/productos/grids-web.jpg"
import gridsMovil from "../../public/productos/grids-movil.jpg"
import restauranteWeb from "../../public/productos/mirestaurante-landing.webp"
import internshipsWeb from "../../public/productos/internships-landing.jpg"
import behiveWeb from "../../public/productos/behive-landing.jpg"
import yemoWeb from "../../public/productos/yemo-web.jpg"
import yemoMovil from "../../public/productos/yemo-movil.jpg"
import vueltaWeb from "../../public/productos/valelavuelta-web.jpg"
import vueltaMovil from "../../public/productos/valelavuelta-movil.jpg"

// `web` siempre es la landing del producto; `phone`, el sistema por dentro en el celular.
// `vendido`: se hizo para alguien o se le vendió; los demás son propios. Con `live` se pueden abrir hoy.
export const productos = [
  { name: "Mitiendita", live: "https://mitiendita.software", text: "Punto de venta en la nube para abarrotes y comercios. Abre caja desde el celular, la tablet o la PC sin instalar nada.", web: [tienditaWeb, "Portada de Mitiendita: un tendero en su abarrotes con el letrero Abre hoy"], phone: [tienditaMovil, "Pantalla de venta de Mitiendita en el celular"] },
  { name: "Caresia", live: "https://caresia.mx", text: "Agenda, expedientes, recetas y cobros para clínicas dentales y consultorios. Funciona desde el navegador.", web: [caresiaWeb, "Página de Caresia: la misma mano grabada como la ven ortopedia, fisioterapia y dermatología"], phone: [caresiaMovil, "Panel de inicio de Caresia en el celular"] },
  { name: "Barbella", live: "https://barbella.mx", text: "Agenda por persona que no deja empalmar, anticipos y caja para barberías, salones de uñas, pestañas y spas.", web: [barbellaWeb, "Página de inicio de Barbella"], phone: [barbellaMovil, "Cobro en Barbella desde el celular"] },
  { name: "Camión TJ", vendido: true, live: "https://camion.15-235-62-27.sslip.io", text: "Rutas reales de Tijuana: camiones, taxis de ruta y calafias. Qué tomar, cuánto cuesta y cómo llegar a la parada.", web: [camionWeb, "Pantallas de búsqueda, opciones y detalle de Camión TJ"], phone: [camionMovil, "Camino a pie a la parada en Camión TJ"] },
  { name: "Faro", vendido: true, live: "https://faro.hyperionmkt.com", text: "Pegas la dirección de tu sitio y la IA investiga tu negocio, elige los temas y escribe y publica artículos con imagen.", web: [faroWeb, "Página de inicio de Faro"], phone: [faroMovil, "Panel de Faro en el celular con datos de ejemplo"] },
  { name: "Yemo", vendido: true, live: "/yemo", text: "Sitio web para una empresa de impermeabilización de Tijuana: servicios, tipos de techo y cotización por WhatsApp.", web: [yemoWeb, "Página de inicio de Yemo Impermeabilización: un trabajador sobre un techo bajo la lluvia"], phone: [yemoMovil, "Servicios de Yemo en el celular"] },
  { name: "Vale la vuelta", vendido: true, app: true, text: "Haces tu lista del mandado y te dice qué comprar en cada tienda y qué camino seguir, con la gasolina ya contada.", web: [vueltaWeb, "Portada de Vale la vuelta: mapa de Tijuana con la ruta entre tres tiendas y el precio de cada producto"], phone: [vueltaMovil, "Ruta del mandado en Vale la vuelta con datos de ejemplo"] },
  { name: "Grids", live: "https://miinfo.15-235-62-27.sslip.io", text: "Fotos, WhatsApp, redes, menú y agenda de un negocio en un solo enlace para compartir.", web: [gridsWeb, "Página de inicio de Grids: un álbum amarillo que se llena con fotos de un negocio"], phone: [gridsMovil, "Editor de Grids en el celular con la página de una florería"] },
  { name: "Mirestaurante", text: "Comandas del mesero a la cocina y de la cocina a la caja, con mapa de mesas en vivo.", web: [restauranteWeb, "Pase de cocina de Mirestaurante"] },
  { name: "BeHive", text: "Mesa de ayuda en español: tickets, SLA, centro de ayuda y reportes para empresas en México.", web: [behiveWeb, "Portada de BeHive: una oficina trabajando y la lista de pedidos en curso"] },
  { name: "internships.gg", text: "Bolsa de trabajo que conecta a estudiantes universitarios con empresas de México.", web: [internshipsWeb, "Portada de internships.gg: su mascota con birrete sobre el buscador de vacantes"] },
]
