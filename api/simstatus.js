import { useState } from "react";

const PROXY_BASE = "https://tatelecom-proxy.vercel.app/api/simstatus"; // <-- troque pela tua URL Vercel

export default function App() {
  const [serial, setSerial] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function consultar(e) {
    e?.preventDefault();
    const s = serial.trim();
    if (!s) return;

    setStatus("loading");
    setError("");
    setData(null);

    try {
      const url = `${PROXY_BASE}?serial=${encodeURIComponent(s)}`;
      const res = await fetch(url, { method: "GET" });

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} - ${txt || res.statusText}`);
      }

      const ct = res.headers.get("content-type") || "";
      const body = ct.includes("application/json") ? await res.json() : await res.text();

      setData(body);
      setStatus("success");
    } catch (err) {
      setError(err.message || "Erro desconhecido");
      setStatus("error");
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "40px auto", padding: 16, fontFamily: "Inter, system-ui, Arial" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Consulta de SIM — por SERIAL</h1>

      <form onSubmit={consultar} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Ex.: 8955170110379533951"
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
          style={{ flex: 1, padding: "10px 12px", border: "1px solid #ccc", borderRadius: 8 }}
        />
        <button
          type="submit"
          disabled={status === "loading" || !serial.trim()}
          style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#111827", color: "white" }}
        >
          {status === "loading" ? "Consultando..." : "Consultar"}
        </button>
      </form>

      {status === "error" && (
        <div style={{ background: "#FEF2F2", border: "1px solid #FCA5A5", color: "#991B1B", padding: 12, borderRadius: 8, marginBottom: 12 }}>
          Erro: {error}
        </div>
      )}

      {status === "success" && (
        <div style={{ background: "#F9FAFB", border: "1px solid #E5E7EB", padding: 16, borderRadius: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Resultado</h2>
          <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0 }}>
            {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}

      {status === "idle" && <div style={{ color: "#6B7280" }}>Nenhuma consulta realizada ainda.</div>}
    </div>
  );
}
