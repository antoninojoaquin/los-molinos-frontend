import { textoOrigen } from "./origen";

// Formato internacional de celular argentino: 54 + 9 + código de área sin 0 + número
export const WHATSAPP_NUMBER = "5492245502977";

// Si la visita llegó con un ?ref= conocido (el QR de la vidriera), el mensaje lo dice al final
export const getWhatsAppUrl = (message) => {
  const origen = textoOrigen();
  const texto = origen ? `${message}\n\n(${origen})` : message;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
};
