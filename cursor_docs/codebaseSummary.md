# Codebase Summary

## Project Overview
A simple sports bar tracking application for identifying and prioritizing bars in the Denver area for service sales targeting.

## Key Components and Their Interactions
- `src/App.tsx`: Top-level React component orchestrating layout (header, controls, map area, details sidebar). Uses Tailwind for responsive layout (stacked on small screens, split map/sidebar on larger screens).
- `react-leaflet` components: `MapContainer`, `TileLayer`, `Marker`, `Popup` render the map and interactive markers.
- Data source: `src/data/bars.json` provides bar metadata consumed by `App.tsx` for filtering, markers, and details.

## Data Flow
- Local UI state: `selectedPriority`, `selectedBar`, `showAIAnalysis` live in `App.tsx`.
- Derived data: `filteredBars` computed from `bars.json` based on the selected AI priority.
- Interaction: Clicking a marker sets `selectedBar`, which populates the sidebar and popups.

## External Dependencies
- React + ReactDOM (via Vite)
- Leaflet + React-Leaflet
- Tailwind CSS
- TypeScript

## Recent Significant Changes
- Project initialization
- Documentation structure created
- Technology stack defined
- Mobile responsiveness improvements in `src/App.tsx` (stack map and sidebar on small screens; 60vh map on mobile; responsive controls and touch targets)

## User Feedback Integration and Its Impact on Development
*To be tracked as user provides feedback*
