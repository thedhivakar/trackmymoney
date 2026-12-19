import React, { useEffect, useState } from "react";
import { Link2, Loader2, MessageCircle, Unlink } from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_URL ?? "";
type Status = { linked: boolean; notifications: boolean; phone: string; businessNumber?: string };

export const WhatsAppSettings: React.FC = () => {
  const [status, setStatus] = useState<Status>({ linked: false, notifications: false, phone: "" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => {
    const response = await fetch(`${API_BASE}/api/whatsapp/status`, { credentials: "include" });
    if (response.ok) setStatus(await response.json());
  };
  useEffect(() => { void load(); }, []);
  const generateCode = async () => {
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/api/whatsapp/link-code`, { method: "POST", credentials: "include" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not create a link code.");
      setCode(data.code);
      setStatus((current) => ({ ...current, businessNumber: data.businessNumber }));
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not create a link code."); }
    finally { setBusy(false); }
  };
  const update = async (payload: { notifications?: boolean; unlink?: boolean }) => {
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/api/whatsapp/preferences`, { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update WhatsApp settings.");
      setStatus(data);
      if (payload.unlink) setCode("");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update WhatsApp settings."); }
    finally { setBusy(false); }
  };
  return <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
    <div className="flex items-start gap-3">
      <span className="rounded-xl bg-[#E8F5EC] p-2 text-[#16834A]"><MessageCircle className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold text-stone-900">WhatsApp</h2>
        <p className="mt-1 text-xs text-stone-500">Check spending and budgets by messaging TrackMyMoney. Your account data stays private to your linked number.</p>
        {status.linked ? <>
          <p className="mt-3 text-xs font-medium text-stone-700">Connected number {status.phone}</p>
          <label className="mt-3 flex items-center gap-2 text-xs text-stone-700"><input type="checkbox" checked={status.notifications} onChange={(event) => void update({ notifications: event.target.checked })} disabled={busy} />Send me WhatsApp financial notifications</label>
          <button type="button" onClick={() => void update({ unlink: true })} disabled={busy} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-700"><Unlink className="h-3.5 w-3.5" /> Unlink WhatsApp</button>
        </> : <>
          <button type="button" onClick={() => void generateCode()} disabled={busy} className="mt-3 inline-flex h-9 items-center gap-2 rounded-full bg-[#16834A] px-4 text-xs font-semibold text-white disabled:opacity-60">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}Generate link code</button>
          {code && <div className="mt-3 rounded-xl bg-[#F5F2EB] p-3 text-xs text-stone-700">Send <strong>LINK {code}</strong> to <strong>{status.businessNumber}</strong> within 10 minutes. <button type="button" onClick={() => void load()} className="ml-1 font-semibold text-[#805A09]">Refresh status</button></div>}
        </>}
      </div>
    </div>
  </section>;
};
