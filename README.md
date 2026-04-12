# Sudsly

On-demand laundry pickup and delivery web app built for WayneHacks 2026.

## Demo and Video Presentation

[Sudsly Demo](https://wayne-hacks2026.vercel.app)

[Watch the demo on YouTube](https://www.youtube.com/watch?v=M4qDKe4CvUY)

## About the Project

Sudsly is a full-stack web application that connects customers who need laundry done with Sudsly drivers who pick up, drop off at a laundromat, and deliver it back — all trackable in real time.

### Portals

- **Customer** — Schedule a pickup, track order status in real time, view order history, and scan a QR code per order
- **Driver** — View assigned order queue, scan QR codes to confirm handoffs, and update order status at each step
- **Admin** — Monitor all orders, users, and revenue across the platform

### Key Features

- Real-time order tracking with live status updates
- QR code generation and scanning for order verification
- Driver and customer review system
- Dark mode support
- Role-based access (customer, driver, admin)

## Tech Stack

- React + Vite
- Tailwind CSS
- Supabase (auth, database, realtime)
- qrcode.react / html5-qrcode for QR code display and scanning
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

Run `backend/supabase/schema.sql` against your Supabase project's SQL editor to create the required tables, enums, and RLS policies.

## Environment Variables

See `.env.example` for required variables.
