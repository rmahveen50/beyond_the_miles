import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import MapEditor from "@/components/MapEditor";
import type { Post, LatLng } from "@/lib/types";
import { upsertPost } from "@/lib/storage";
import DirectionsTool from "@/components/DirectionsTool";
import PointsTool from "@/components/PointsTool";
import type { POI } from "@/lib/types";

type Mode = "none" | "directions" | "points";

const uid = () => Math.random().toString(36).slice(2, 10);
const nowISO = () => new Date().toISOString();

export default function PostEditor({ initialPost, onSave }: { initialPost?: Post; onSave?: (saved: Post) => void; }) {
  const [title, setTitle] = useState(initialPost?.title || "");
  const [content, setContent] = useState(initialPost?.content || "# New trip\n\nWrite your story in **Markdown**.");
  const [route, setRoute] = useState<LatLng[]>(initialPost?.route || []);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [aiSummary, setAiSummary] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("none");
  const [waypoints, setWaypoints] = useState<LatLng[]>(initialPost?.waypoints || []);
  const [pois, setPois] = useState<POI[]>(initialPost?.pois || []);

  
  const draft: Post = useMemo(() => ({
    id: initialPost?.id || uid(),
    title: title.trim() || "Untitled Trip",
    content,
    route,
    waypoints,            // save waypoints too
    pois,                 // save points of interest
    createdAt: initialPost?.createdAt || nowISO(),
    updatedAt: nowISO(),
  }), [title, content, route, waypoints, pois, initialPost]);

  function setRouteFromDirections(poly: LatLng[]) {
    setRoute(poly);
  }

  const overlay =
    mode === "directions" ? (
      <DirectionsTool
        waypoints={waypoints}
        setWaypoints={setWaypoints}
        setRouteFromDirections={setRouteFromDirections}
      />
    ) : mode === "points" ? (
      <PointsTool pois={pois} setPois={setPois} />
    ) : null;

  function importRouteFromText(text: string) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        const ok = parsed.every((p) => Array.isArray(p) && p.length === 2 && !isNaN(p[0]) && !isNaN(p[1]));
        if (ok) { setRoute(parsed as LatLng[]); return; }
      } else if (parsed && parsed.type === "LineString" && Array.isArray(parsed.coordinates)) {
        const coords: LatLng[] = parsed.coordinates.map((c: number[]) => [c[1], c[0]]);
        setRoute(coords); return;
      }
      alert("Unsupported route format. Paste [[lat,lng],...] or a GeoJSON LineString.");
    } catch { alert("Invalid JSON"); }
  }

  function exportAsJSON() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${draft.title.replace(/\s+/g, "-")}.json`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  async function callLLM() {
    const endpoint = import.meta.env.VITE_SUMMARIZE_ENDPOINT as string | undefined;
    if (!endpoint) return alert("LLM endpoint not configured (VITE_SUMMARIZE_ENDPOINT)");
    try {
      setBusy(true);
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: draft.title, content: draft.content, route: draft.route }) });
      if (!res.ok) throw new Error(`LLM error ${res.status}`);
      const json = await res.json();
      setAiSummary(json.summary || "(No summary)");
      setTab("preview");
    } catch (e: any) { alert(e?.message || "LLM call failed"); }
    finally { setBusy(false); }
  }

  function save() {
    upsertPost(draft);
    onSave?.(draft);
  }

  const canSave = (title.trim().length + content.trim().length + route.length) > 0;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-neutral-200">
        <div className="p-4 border-b border-neutral-100 flex items-center gap-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Trip title…" className="w-full text-xl font-semibold outline-none" />
          <div className="flex gap-2">
            <button onClick={() => setTab("edit")} className={`px-3 py-1.5 rounded-full border ${tab === "edit" ? "border-neutral-900" : "border-neutral-200"}`}>Edit</button>
            <button onClick={() => setTab("preview")} className={`px-3 py-1.5 rounded-full border ${tab === "preview" ? "border-neutral-900" : "border-neutral-200"}`}>Preview</button>
          </div>
        </div>
        {tab === "edit" ? (
          <div className="p-4">
            <textarea value={content} onChange={(e) => setContent(e.target.value)} className="w-full min-h-[240px] p-3 border border-neutral-200 rounded-2xl" placeholder="Write your experience in Markdown…" />
          </div>
        ) : (
          <div className="prose max-w-none p-4">
            <ReactMarkdown>{content}</ReactMarkdown>
            {aiSummary && (
              <div className="mt-6 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
                <div className="text-sm font-semibold mb-2">AI Summary</div>
                <div className="prose-sm text-neutral-800 whitespace-pre-wrap">{aiSummary}</div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden">
        <div className="p-4 flex items-center justify-between">
          <div className="font-semibold">Route Map</div>
          <div className="flex gap-2">
            <button onClick={() => setRoute([])} className="px-3 py-2 rounded-2xl border border-neutral-200">Clear</button>
            <button onClick={exportAsJSON} className="px-3 py-2 rounded-2xl border border-neutral-200">Export JSON</button>
            <button onClick={callLLM} disabled={busy} className={`px-3 py-2 rounded-2xl ${!busy ? "bg-neutral-900 text-white" : "bg-neutral-200 text-neutral-500"}`}>{busy ? "Summarizing…" : "AI Summary"}</button>
          </div>
        </div>
        <MapEditor route={route} onAdd={(pt) => setRoute((r) => [...r, pt])} />
        <div className="p-4 border-t border-neutral-100 text-sm text-neutral-600">Click on the map to add points. A polyline will connect them in order. Your route is saved with the post.</div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200 p-4">
        <div className="text-sm font-semibold mb-1">Import Route</div>
        <textarea placeholder="Paste [[lat,lng], ...] or GeoJSON LineString" className="w-full h-28 p-3 border border-neutral-200 rounded-2xl" onBlur={(e) => { const t = e.currentTarget.value.trim(); if (t) importRouteFromText(t); }} />
        <div className="text-xs text-neutral-500 mt-1">Paste JSON and click outside the box to import.</div>
      </div>

      <div className="flex gap-2">
        <button onClick={save} disabled={!canSave} className={`px-4 py-2 rounded-2xl shadow-sm ${canSave ? "bg-neutral-900 text-white" : "bg-neutral-200 text-neutral-500"}`}>Save</button>
      </div>
    </div>
  );
}
