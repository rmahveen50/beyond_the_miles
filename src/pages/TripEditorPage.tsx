import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PostEditor from "@/components/PostEditor";
import type { Post } from "@/lib/types";
import { loadPosts, deletePost } from "@/lib/storage";

const uid = () => Math.random().toString(36).slice(2, 10);

export default function TripEditorPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => { setPosts(loadPosts()); }, []);

  const initialPost = useMemo(() => {
    if (!id || id === "new") return undefined;
    return posts.find((p) => p.id === id);
  }, [id, posts]);

  useEffect(() => {
    if (id === "new") {
      const nid = uid();
      nav(`/trip/${nid}`, { replace: true });
    }
  }, [id, nav]);

  return (
    <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <aside className="lg:col-span-1 space-y-3">
        <div className="text-sm font-semibold text-neutral-600 mb-2">Editing</div>
        <div className="text-sm text-neutral-600">Trip ID: {id}</div>
        {initialPost && (
          <button onClick={() => { deletePost(initialPost.id); nav("/"); }} className="px-3 py-2 rounded-2xl border border-red-300 text-red-700">Delete</button>
        )}
        <button onClick={() => nav("/")} className="px-3 py-2 rounded-2xl border border-neutral-300">Back</button>
      </aside>
      <section className="lg:col-span-2">
        <PostEditor initialPost={initialPost} onSave={() => { /* no-op */ }} />
      </section>
    </main>
  );
}
