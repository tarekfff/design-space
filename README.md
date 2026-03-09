# Design Space — Open-Source Canvas Editor

A free, open-source design editor built with **Next.js**, **React-Konva**, and **Tailwind CSS**. No login required. All your designs are saved locally in your browser.

## ✨ Features

- 🎨 **Drag-and-drop canvas** powered by Konva.js
- 📐 **Multiple canvas presets** — Instagram, YouTube, Facebook, Twitter, LinkedIn, Presentation, or custom size
- 🔤 **Text elements** with font family, size, style, alignment, and color controls
- 🟦 **Shapes** — Rectangles, Circles, Lines with fill, stroke, and shadow
- 🖼️ **Images** — Upload from your device or add via URL
- 💾 **Local persistence** — Designs are saved in `localStorage`, no account needed
- 📤 **Export to PNG** at 2× resolution
- ↩️ **Undo / Redo** — Full history support
- 🔲 **Snap guides** and alignment helpers
- ⌨️ **Keyboard shortcuts** — Cmd+Z, Cmd+D, Cmd+C/V, Delete, Arrow nudge, etc.
- 📏 **Layer management** — Bring forward / send backward
- 🔍 **Zoom** — Ctrl+scroll, fit to view, manual zoom controls

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/design`.

## 📁 Project Structure

```
app/
  design/
    page.tsx          # Page 1: Design Space creator (presets + saved designs)
    layout.tsx        # Provides DesignSpaceContext to all /design routes
    [id]/
      page.tsx        # Page 2: Full canvas editor
contexts/
  DesignSpaceContext.tsx  # localStorage-based state management (no auth/Supabase)
components/
  editor/
    TopBar.tsx        # Name editing, Save, Export PNG, Undo/Redo
    LeftPanel.tsx     # Add elements, upload images, canvas settings
    CanvasStage.tsx   # Konva canvas with all element types
    RightPanel.tsx    # Element property editor (position, style, color, shadow)
```

## ⌨️ Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Undo | `Cmd/Ctrl + Z` |
| Redo | `Cmd/Ctrl + Shift + Z` |
| Copy | `Cmd/Ctrl + C` |
| Paste | `Cmd/Ctrl + V` |
| Duplicate | `Cmd/Ctrl + D` |
| Delete | `Delete / Backspace` |
| Bring Forward | `Cmd/Ctrl + ]` |
| Send Backward | `Cmd/Ctrl + [` |
| Zoom In | `Cmd/Ctrl + =` |
| Zoom Out | `Cmd/Ctrl + -` |
| Fit to View | `Cmd/Ctrl + 0` |
| Nudge | `Arrow Keys` |

## 🛠️ Tech Stack

- [Next.js 15](https://nextjs.org/)
- [React-Konva](https://konvajs.org/docs/react/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)

## 📄 License

MIT — free to use, fork, and build on.
