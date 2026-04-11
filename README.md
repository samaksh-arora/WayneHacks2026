# Sudsly

On-demand laundry pickup and delivery web app.

## Portals

- **Customer** — Schedule pickup, view order status, see QR code per order
- **Driver** — View assigned orders queue, mark order status at each step
- **Admin** — View all active orders, revenue dashboard

## Tech Stack

- React + Vite
- Tailwind CSS
- Supabase (auth, database, realtime)
- qrcode.react for QR code display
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
