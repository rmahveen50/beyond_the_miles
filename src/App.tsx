import { Link, Route, Routes, useNavigate } from "react-router-dom";
import Home from "@/pages/Home";
import TripEditorPage from "@/pages/TripEditorPage";

export default function App() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="sticky top-0 z-10 backdrop-blur bg-white/70 border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/" className="text-2xl font-bold">🗺️ Beyond the Miles</Link>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/" className="px-3 py-2 rounded-2xl border border-neutral-300 shadow-sm bg-white">All Trips</Link>
            <button onClick={() => nav(`/trip/new`)} className="px-3 py-2 rounded-2xl bg-neutral-900 text-white shadow-sm">New Trip</button>
          </div>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trip/:id" element={<TripEditorPage />} />
      </Routes>
      <footer className="max-w-6xl mx-auto px-4 py-10 text-sm text-neutral-600">Built with React, Tailwind, Leaflet & OpenStreetMap.</footer>
    </div>
  );
}
