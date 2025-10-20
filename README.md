# TravelBlog (Vite + React Router + Tailwind + Leaflet)

Multi-file React project for writing travel posts, tracing exact routes on a map, and (optionally) generating AI summaries.

## Features
- Multi-page routing: Home list + `/trip/:id` editor
- Markdown editor + preview
- Click-to-draw route polyline (Leaflet / OpenStreetMap)
- Import route from `[[lat,lng],...]` or GeoJSON LineString
- Export a post as JSON
- LocalStorage persistence (swap for a DB later)
- Optional AI summary via `VITE_SUMMARIZE_ENDPOINT`

## Quickstart
```bash
npm install
npm run dev
# open http://localhost:5173
```
> If you see missing Leaflet marker icons, copy them after install:
```bash
mkdir -p public/leaflet
cp node_modules/leaflet/dist/images/* public/leaflet/
```
(They are git-ignored in many templates — commit them to your repo if you prefer.)

## Deploy
- **Netlify/Vercel (static)**: push and import the repo
- **GitHub Pages**: `npm run build` then publish `dist/`

## Optional AI
Set an endpoint that accepts `POST { title, content, route }` and returns `{ summary }`:
```
VITE_SUMMARIZE_ENDPOINT=https://your-domain.com/api/summarize
```
Keep your model/API keys on the server only.

MIT License — enjoy!
