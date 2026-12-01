# Aurelia Jewellery

This project is separated into two folders:

- `frontend/` — **React.js (Next.js)** storefront UI
- `backend/` — **Node.js (Express + MongoDB)** REST API

## Folder Structure

```text
jewellery/
├── frontend/          # React.js / Next.js app
│   ├── public/        # Static images & assets
│   ├── src/           # React components, pages, styles, API client
│   ├── next.config.ts # Proxies /api/* requests to the Node.js backend
│   └── package.json
├── backend/           # Node.js / Express API
│   ├── lib/           # MongoDB store & seed data
│   ├── routes/        # Express route handlers (/api/*)
│   ├── index.mjs      # Node.js server entry point (port 5000)
│   └── package.json
└── package.json       # Root scripts to run both together
```

## Setup

1. Install dependencies for root, `frontend`, and `backend`:

```bash
npm install
npm run install:all
```

2. Create `backend/.env.local` (see `backend/.env.example`) and set your MongoDB Atlas credentials. Keep this file private; it is ignored by Git.

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.ebox3pj.mongodb.net/
MONGODB_DB=jewellery
```

Do not prefix either variable with `NEXT_PUBLIC_` or put the MongoDB URI in React code.

## Run locally

Run both React (`frontend`) and Node (`backend`) together from the root folder:

```bash
npm run dev
```

Or run each folder separately in two terminals:

```bash
# Terminal 1 - Node.js API (http://127.0.0.1:5000)
cd backend
npm run dev

# Terminal 2 - React.js / Next.js app (http://localhost:3000)
cd frontend
npm run dev
```

The React app sends requests to `/api`; Next.js proxies those requests to the
Node.js API, which reads and writes data in MongoDB Atlas. For a separately
hosted API, set `API_HOST=0.0.0.0` in `backend` and set `API_ORIGIN` in
`frontend` to the API's URL.
