# Denver Sports Bars Tracker

A simple, interactive web app for tracking and prioritizing sports bars in the Denver area for service sales targeting.

## Features

✅ **Interactive Map** - View all bars on an interactive map centered on Denver
✅ **Priority System** - Color-coded markers (Red=High, Yellow=Medium, Green=Low)
✅ **Filter by Priority** - Toggle to show only high/medium/low priority bars
✅ **Bar Details** - Click markers to see detailed information in sidebar
✅ **Mobile-Friendly** - Responsive design that works on all devices

## Quick Start

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Start development server:**
   ```bash
   pnpm dev
   ```

3. **Open in browser:**
   Navigate to `http://localhost:5173`

## How to Use

1. **View All Bars** - The map shows all bars with color-coded markers
2. **Filter by Priority** - Use the dropdown to show only high/medium/low priority bars
3. **View Details** - Click any marker to see bar information in the sidebar
4. **Plan Your Route** - Use the map to plan efficient bar visits

## Data Structure

Bars are stored in `src/data/bars.json` with the following structure:

```json
{
  "id": 1,
  "name": "Bar Name",
  "address": "123 Main St, Denver, CO",
  "phone": "(303) 123-4567",
  "website": "https://example.com",
  "priority": "high|medium|low",
  "coordinates": [39.7508, -104.9965],
  "notes": "Additional notes about the bar"
}
```

## Adding New Bars

Currently, bars are added by editing the `src/data/bars.json` file. Future versions will include a form interface.

## Technology Stack

- **Frontend:** React + TypeScript + Vite
- **Mapping:** Leaflet + React-Leaflet
- **Styling:** Tailwind CSS
- **Data:** JSON file (no database required)

## Next Steps

- [ ] Add form to add/edit bars
- [ ] Export functionality for sales planning
- [ ] Google Places API integration for discovery
- [ ] Contact tracking and visit notes