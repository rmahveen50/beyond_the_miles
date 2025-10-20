import { useEffect, useState } from "react";
import type { Post } from "@/lib/types";
import { loadPosts } from "@/lib/storage";
import { Link } from "react-router-dom";

export default function PostList() {
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => { setPosts(loadPosts()); }, []);

  return (
    <div className="space-y-3">
      {posts.length === 0 && (
        <div className="text-neutral-500 text-sm">No trips yet. Create one!</div>
      )}
      {posts.map((p) => (
        <Link key={p.id} to={`/trip/${p.id}`} className="block p-3 rounded-2xl border border-neutral-200 hover:shadow-sm bg-white">
          <div className="font-semibold">{p.title}</div>
          <div className="text-xs text-neutral-500">{new Date(p.updatedAt).toLocaleString()}</div>
        </Link>
      ))}
    </div>
  );
}
