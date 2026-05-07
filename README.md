# Tree View Visualizer

An interactive tree-structure renderer built with **React Flow** that displays hierarchical data with clean spacing, clear parent-child relationships, and intuitive interactions.

## Features

### Core
- ✅ Proper tree layout with calculated spacing (dagre)
- ✅ Parent node centered above its children
- ✅ Edges connecting parent and child nodes
- ✅ Expand/Collapse for any node with children
- ✅ Smooth layout recalculation on expand/collapse

### Bonus
- ✨ Hover highlighting with glow effects
- ✨ Expand/collapse animations (CSS transitions)
- ✨ Node metadata display (hover tooltips)
- ✨ Search + highlight with live filtering
- ✨ Auto-pan and zoom (fitView)
- ✨ MiniMap for navigation
- ✨ Premium dark theme with glassmorphism

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 6 | Build tool & dev server |
| @xyflow/react v12 | Flow/graph visualization |
| @dagrejs/dagre | Automatic tree layout |

## Setup & Run

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
git clone <repo-url>
cd tree-view
npm install
npm run dev
```

Opens at `http://localhost:5173`.

### Production Build

```bash
npm run build
npm run preview
```

## Usage

- **Expand/Collapse**: Click the orange dot below any parent node
- **Search**: Type in the search bar (top-left) to highlight matches
- **Expand/Collapse All**: Buttons in the control panel (top-right)
- **Pan & Zoom**: Drag canvas to pan, scroll to zoom
- **MiniMap**: Bottom-right corner for quick navigation

## Project Structure

```
tree-view/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── data/
│   │   └── treeData.js
│   ├── utils/
│   │   ├── treeUtils.js
│   │   └── layoutEngine.js
│   └── components/
│       ├── CustomNode.jsx / .css
│       ├── TreeFlow.jsx / .css
│       ├── SearchBar.jsx / .css
│       └── TreeControls.jsx / .css
```
