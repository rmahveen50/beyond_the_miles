import type { Post } from "./types";

const STORAGE_KEY = "travelblog_posts_v1";

export const loadPosts = (): Post[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
};

export const savePosts = (posts: Post[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
};

export const upsertPost = (draft: Post): Post[] => {
  const posts = loadPosts();
  const idx = posts.findIndex((p) => p.id === draft.id);
  const next = idx >= 0 ? posts.toSpliced(idx, 1, draft) : [draft, ...posts];
  savePosts(next);
  return next;
};

export const deletePost = (id: string): Post[] => {
  const posts = loadPosts().filter((p) => p.id !== id);
  savePosts(posts);
  return posts;
};
