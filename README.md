# FLOWMATE

A visual workflow automation workspace and node-based builder. Built with React, Vite, JavaScript, Tailwind CSS, Lucide React and React Flow.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

```sh
npm run check     # ESLint and production build
npm run preview   # Serve the production build after npm run build
```

## Structure

- `src/main.jsx` manages navigation, local state and dialogs.
- `src/components/Shell.jsx` contains the sidebar and header.
- `src/components/Pages.jsx` contains the dashboard and lightweight section views.
- `src/components/Visuals.jsx` contains shared icons, badges and the workflow illustration.
- `src/data.js` holds sample data and browser storage helpers.
- `src/styles.css` defines the Tailwind theme, shared styles and responsive layouts.
- `src/builder/` contains the interactive canvas, block library, properties panel, graph model and builder styles.

Open the builder from the dashboard or select a workflow in the workflow list. Add blocks by dragging or clicking library items, connect their handles, and select blocks to edit their properties. Condition blocks expose true and false outputs. Use the canvas controls to zoom and fit the graph. Select a block or connection and press Delete to remove it.

Graph edits are saved locally in the browser automatically. Save workflow and Ctrl/Cmd+S also save explicitly. The workspace uses sample data. Real execution, authentication, live integrations and backend APIs remain future work. Replace the sample data and local storage boundary with an API client when FastAPI is available.
