// Cloudflare Pages Function: devuelve el uso del plan gratuito de Cloudinary si quien lo pide es admin.
import { getUsage, handle } from "../../server/admin.js";

export const onRequestPost = async ({ request, env }) => {
  const { status, body } = await handle(() => getUsage(request.headers.get("authorization"), env));
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
};
