# DSA Memory — Frontend

A simple, clean, and responsive React (Vite) chatbot frontend for the **DSA Knowledge Assistant** backed by FastAPI.

## Project Structure

```text
src/
  components/
    ChatInput.jsx      # Bottom input box with Enter-to-send and Send button
    ChatWindow.jsx     # Scrollable message list, loading state, empty state, and error banner
    MessageBubble.jsx  # Rounded user and AI messages with PDF source citations
    Sidebar.jsx        # "DSA Memory" branding, Clear Chat button, and backend health status
  services/
    api.js             # Fetch helpers for GET /health and POST /api/chat
  App.jsx              # Main layout and React state
  App.css              # Light-themed responsive styles
  main.jsx             # App entry point
```

## API Contract

Base URL: `http://localhost:8000` (configured in `src/services/api.js`)

- `GET /health` — Checks backend connectivity.
- `POST /api/chat` — Sends `{ "question": "..." }` and renders `{ "answer": "...", "sources": [{ "pdf": "...", "page": 1 }] }`.

## Running Locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default: `http://localhost:5173`).

> **Note:** Make sure your FastAPI backend enables CORS for the frontend origin (e.g. `http://localhost:5173`) using `CORSMiddleware`.

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build for production
- `npm run lint` — Run Oxlint
- `npm run preview` — Preview the production build locally
