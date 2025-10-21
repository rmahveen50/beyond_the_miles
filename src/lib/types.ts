export type LatLng = [number, number];

export type POI = {
  id: string;
  title: string;
  notes?: string;
  coord: LatLng;
};

export type Post = {
  id: string;
  title: string;
  content: string;
  route: LatLng[];        // your drawn/fetched route polyline
  createdAt: string;
  updatedAt: string;

  // NEW:
  waypoints?: LatLng[];   // for directions input
  pois?: POI[];           // points of interest
};
