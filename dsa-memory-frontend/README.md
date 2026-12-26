# DSA Memory — Frontend

A simple, clean, and responsive React (Vite) chatbot frontend for the **DSA Knowledge Assistant** backed by FastAPI.

## Project Structure

```text
src/
  components/
    ChatInput.jsx/.css       # Message composer and its styles
    ChatWindow.jsx/.css      # Conversation view and empty/loading/error states
    MessageBubble.jsx/.css   # User/assistant messages and PDF citations
    MobileHeader.jsx/.css    # Compact navigation for mobile screens
    Sidebar.jsx/.css         # Branding, theme toggle, chat controls, backend status
  hooks/
    useBackendHealth.js      # Backend status and health checks
    useChat.js               # Conversation state and message sending
    useTheme.js              # Persistent light/dark theme selection
  services/
    api.js                   # Fetch helpers for GET /health and POST /api/chat
  styles/
    theme.css                # Orange Soft design tokens and global styles
  App.jsx                    # Composes the app layout and UI
  App.css                    # Main responsive layout
  main.jsx                   # App entry point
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
