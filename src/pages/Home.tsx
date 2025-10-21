import PostList from "@/components/PostList";
import { useNavigate } from "react-router-dom";
import Chatbot from "@/components/Chatbot";

export default function Home() {
  const nav = useNavigate();
  return (
    <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <aside className="lg:col-span-1">
        <div className="text-sm font-semibold text-neutral-600 mb-2">Your Trips</div>
        <PostList />
      </aside>
      <section className="lg:col-span-2">
        <div className="bg-white rounded-3xl border border-neutral-200 p-6">
          <h1 className="text-2xl font-bold mb-2">Welcome to Beyond the Miles</h1>
          <p className="text-neutral-700">Create a new trip, write in Markdown, trace your route on the map, and export/share your journey. Data is saved locally (you can swap to a database later).</p>
          <div className="mt-4">
            <button onClick={() => nav("/trip/new")} className="px-4 py-2 rounded-2xl bg-neutral-900 text-white">Create a Trip</button>
          </div>
        </div>
      </section>
      <section className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-3xl border border-neutral-200 p-6">
          {/* existing welcome card ... */}
        </div>
        <Chatbot />
      </section>
    </main>
  );
}
