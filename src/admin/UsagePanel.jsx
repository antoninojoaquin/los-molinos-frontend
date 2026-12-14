import { useState } from "react";
import { FaChartBar, FaSyncAlt } from "react-icons/fa";
import { fetchUsage } from "./api";

const formatBytes = (bytes) =>
  bytes >= 1e9 ? `${(bytes / 1e9).toFixed(2)} GB` : `${Math.round(bytes / 1e6)} MB`;
const formatNumber = (n) => n.toLocaleString("es-AR");
const formatCredits = (n) => n.toLocaleString("es-AR", { maximumFractionDigits: 2 });

// Verde hasta la mitad, naranja hasta 80 %, rojo después: a simple vista se sabe si hay que preocuparse
function barColor(percent) {
  if (percent >= 80) return "bg-red-500";
  if (percent >= 50) return "bg-orange-500";
  return "bg-green-500";
}

function CloudinaryUsage({ data }) {
  const percent = data.credits.limit ? (data.credits.used / data.credits.limit) * 100 : 0;
  const parts = [
    ["Tráfico de fotos", formatBytes(data.parts.bandwidth.bytes), data.parts.bandwidth.credits],
    ["Espacio guardado", formatBytes(data.parts.storage.bytes), data.parts.storage.credits],
    ["Transformaciones", formatNumber(data.parts.transformations.count), data.parts.transformations.credits],
  ];

  return (
    <div className="bg-stone-800 rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-white text-lg">Fotos (Cloudinary)</h3>
        <span className="text-xs text-stone-400">
          Plan {data.plan}
          {data.updatedAt && ` · datos del ${new Date(`${data.updatedAt}T12:00:00`).toLocaleDateString("es-AR")}`}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-stone-300">Créditos usados</span>
          <span className="text-white font-semibold">
            {formatCredits(data.credits.used)} de {formatNumber(data.credits.limit)} ({Math.round(percent)} %)
          </span>
        </div>
        <div
          className="h-2.5 rounded-full bg-stone-950 overflow-hidden"
          role="progressbar"
          aria-label="Créditos de Cloudinary usados"
          aria-valuenow={Math.round(percent)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className={`h-full rounded-full ${barColor(percent)}`} style={{ width: `${Math.min(100, Math.max(percent, 1))}%` }} />
        </div>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        {parts.map(([label, amount, credits]) => (
          <div key={label} className="bg-stone-900 rounded-xl px-3 py-2">
            <dt className="text-stone-400">{label}</dt>
            <dd className="text-white">
              {amount} <span className="text-stone-500">· {formatCredits(credits)} créditos</span>
            </dd>
          </div>
        ))}
      </dl>

      <p className="text-xs text-stone-400 leading-relaxed">
        {formatNumber(data.photos)} archivos guardados. Los créditos son de los últimos 30 días. Si se llegara al
        límite, las fotos dejan de cargarse hasta que se liberen créditos; en el plan gratuito no se cobra nada.
      </p>
    </div>
  );
}

// Uso de los planes gratuitos. Se consulta solo al abrir la sección, para no gastar llamadas en cada visita.
export default function UsagePanel() {
  const [usage, setUsage] = useState(null);
  const [status, setStatus] = useState("idle");

  async function load() {
    setStatus("loading");
    try {
      setUsage(await fetchUsage());
      setStatus("ready");
    } catch (err) {
      setStatus(`No se pudo consultar el uso: ${err.message}`);
    }
  }

  return (
    <details
      className="group mt-10 border-t border-stone-800 pt-6"
      onToggle={(event) => event.currentTarget.open && status === "idle" && load()}
    >
      <summary className="flex items-center gap-2 text-stone-300 hover:text-orange-400 cursor-pointer select-none">
        <FaChartBar />
        <span className="text-lg">Uso del plan gratuito</span>
      </summary>

      <div className="mt-4 flex flex-col gap-4">
        {status === "loading" && <p className="text-stone-400 text-sm">Consultando…</p>}
        {status !== "idle" && status !== "loading" && status !== "ready" && (
          <p className="text-red-400 text-sm" role="alert">{status}</p>
        )}
        {usage && <CloudinaryUsage data={usage.cloudinary} />}

        <div className="bg-stone-800 rounded-2xl p-5 text-sm text-stone-400 leading-relaxed">
          <h3 className="text-white text-lg mb-2">Tienda y base de datos</h3>
          <p>
            <b className="text-stone-200">Cloudflare</b> (la tienda): las visitas son ilimitadas en el plan gratuito.
            Solo el panel usa funciones, con un límite de 100.000 por día.
          </p>
          <p className="mt-2">
            <b className="text-stone-200">Firebase</b> (productos): los visitantes no la leen, solo el panel y cada
            publicación, así que el uso es mínimo.
          </p>
        </div>

        {status !== "loading" && status !== "idle" && (
          <button
            onClick={load}
            className="self-start flex items-center gap-2 text-sm text-stone-300 hover:text-orange-400 cursor-pointer"
          >
            <FaSyncAlt />
            Actualizar
          </button>
        )}
      </div>
    </details>
  );
}
