export type LatLng = [number, number];

export type Post = {
  id: string;
  title: string;
  content: string; // markdown
  route: LatLng[]; // [lat, lng]
  createdAt: string; // ISO
  updatedAt: string; // ISO
};
