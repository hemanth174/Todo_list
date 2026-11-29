import { useEffect, useRef, useState } from "react";
import { Bot, X, Send, LoaderPinwheelIcon } from "lucide-react";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
const welcome = { role: "assistant", content: "Hi! I can add, complete, reopen, rename, list and delete your tasks." };

export default function AIChat({ onChange }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([welcome]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const bottom = useRef(null);
  const inFlight = useRef(false);
  useEffect(() => { if (open) bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [open, messages, confirmation]);
  const append = (content) => setMessages(old => [...old, { role: "assistant", content }]);
  async function request(path, body) {
    const res = await fetch(BASE + path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed.");
    append(data.reply);
    setConfirmation(data.confirmation || null);
  }
  async function refresh() {
    try { await onChange(); } catch { append("Could not refresh the list. Reload the page to check your tasks."); }
  }
  async function send(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || inFlight.current || confirmation) return;
    inFlight.current = true;
    setBusy(true);
    setInput("");
    setMessages(old => [...old, { role: "user", content: message }]);
    try { await request("/ai/chat", { message, history: messages.slice(-12) }); }
    catch (err) { append(err.message || "Something went wrong."); }
    finally { await refresh(); inFlight.current = false; setBusy(false); }
  }
  async function confirm(approved) {
    if (!confirmation || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try { await request("/ai/confirm", { token: confirmation.token, approved }); }
    catch (err) { append(err.message || "Confirmation failed."); setConfirmation(null); }
    finally { await refresh(); inFlight.current = false; setBusy(false); }
  }
  return (
    <div className="fixed bottom-5 right-5 z-40 text-black">
      {open && <section aria-label="AI Todo Assistant" className="mb-3 flex h-[min(540px,75dvh)] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
        <header className="flex items-center gap-3 bg-black p-4 text-white">
          <Bot className="h-6 w-6" />
          <div className="flex-1"><h2 className="font-bold">Todo Assistant</h2><p className="text-xs text-neutral-300">AI-powered task management</p></div>
          <button type="button" aria-label="Close assistant" onClick={() => setOpen(false)}><X /></button>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {messages.map((m, index) => <div key={index} className={"w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 text-sm " + (m.role === "user" ? "ml-auto bg-black text-white" : "bg-neutral-100 text-black")}>{m.content}</div>)}
          {busy && <div className="flex items-center gap-2 text-sm text-neutral-500"><LoaderPinwheelIcon className="h-4 w-4 animate-spin" /> Working…</div>}
          {confirmation && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm">
            <p className="font-semibold">Confirm deletion</p>
            <ul className="my-2 max-h-28 list-disc overflow-y-auto pl-5">{confirmation.tasks.map(t => <li key={t.id}>{t.title}</li>)}</ul>
            <div className="flex gap-2"><button disabled={busy} onClick={() => confirm(false)} className="rounded-lg border bg-white px-3 py-2">Cancel</button><button disabled={busy} onClick={() => confirm(true)} className="rounded-lg bg-red-700 px-3 py-2 text-white">Delete</button></div>
          </div>}
          <div ref={bottom} />
        </div>
        <form onSubmit={send} className="flex gap-2 border-t border-neutral-200 p-3">
          <input aria-label="Message" maxLength={2000} placeholder="Ask me to manage your tasks…" className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm" value={input} onChange={e => setInput(e.target.value)} disabled={busy || Boolean(confirmation)} />
          <button aria-label="Send message" disabled={busy || !input.trim() || Boolean(confirmation)} className="rounded-lg bg-black p-3 text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
        </form>
      </section>}
      <button type="button" aria-expanded={open} aria-label={open ? "Close AI assistant" : "Open AI assistant"} onClick={() => setOpen(v => !v)} className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-xl">{open ? <X /> : <Bot />}</button>
    </div>
  );
}
