# Sudsly

On-demand laundry pickup and delivery web app built for WayneHacks 2026.

## Demo and Video Presentation

[Sudsly Demo](https://wayne-hacks2026.vercel.app)

[Watch the demo on YouTube](https://www.youtube.com/watch?v=M4qDKe4CvUY)

## About the Project

Sudsly is a full-stack web application that connects customers who need laundry done with Sudsly drivers who pick up, drop off at a laundromat, and deliver it back — all trackable in real time.

### Portals

- **Customer** — Schedule a pickup, track order status in real time, and view order history
- **Driver** — View the open order queue, claim orders, and update order status at each step. QR scanning is not built yet: the scan screen opens the camera but does not read codes, and its "Simulate Scan (Demo)" button is a placeholder
- **Admin** — Monitor all orders, users, and revenue across the platform

### Key Features

- Real-time order tracking with live status updates
- QR code generated for each order (scanning to verify handoffs is planned, not built)
- Driver and customer review system
- Dark mode support
- Role-based access (customer, driver, admin)

## Tech Stack

- React + Vite
- Tailwind CSS
- Supabase (auth, database, realtime)
- qrcode.react for QR code display
- lucide-react for icons
- Vercel for deployment

## Project Structure

```
├── frontend/   # React + Vite app
└── backend/    # Supabase schema, migrations, edge functions
```

## Getting Started

```bash
cd frontend
npm install
cp ../.env.example .env   # fill in your Supabase keys
npm run dev
```

## Database Setup

In your Supabase project's SQL editor, run these two files in order:

1. `backend/supabase/schema.sql` — tables, enums, RLS policies, signup trigger
2. `backend/supabase/migrations/001_production_ready.sql` — order pricing/payment columns, profile address, reviews table (the app fails to create orders without this)

## Environment Variables

See `.env.example` for required variables.
