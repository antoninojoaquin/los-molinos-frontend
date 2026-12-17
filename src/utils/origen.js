import { readStorage, writeStorage } from "./storage";

// De dónde llegó la visita, según el ?ref= del enlace. Lo usa el community manager para saber
// qué pedidos vienen de Instagram (el link de la bio lleva ?ref=ig) y cuáles del cartel de la
// vidriera (el QR lleva ?ref=vidriera). Se agrega al final de los mensajes de WhatsApp.
const ORIGENES = {
  ig: "Vengo de Instagram",
  vidriera: "Vengo del cartel del local",
};

const CLAVE = "origen";
// Cuánto dura la marca: si vuelve a la web en esos días, el pedido sigue contando para ese origen
const DURACION_MS = 30 * 24 * 60 * 60 * 1000;

// Llamarla una vez al cargar la página. Si el enlace trae un ref conocido, lo guarda (el último
// origen reemplaza al anterior) y lo saca de la barra de direcciones, para que si la persona
// comparte el link no le cuente a otro como venido de Instagram.
export const guardarOrigen = () => {
  try {
    const url = new URL(window.location.href);
    const ref = url.searchParams.get("ref")?.toLowerCase();
    if (!ref) return;
    if (ORIGENES[ref]) writeStorage(CLAVE, { ref, fecha: Date.now() });
    url.searchParams.delete("ref");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  } catch {
    // Sin localStorage (modo privado estricto) la web anda igual, solo sin el origen
  }
};

// Texto para el mensaje de WhatsApp, o null si no hay origen vigente
export const textoOrigen = () => {
  const origen = readStorage(CLAVE, null);
  if (!origen || !ORIGENES[origen.ref] || Date.now() - origen.fecha > DURACION_MS) return null;
  return ORIGENES[origen.ref];
};
