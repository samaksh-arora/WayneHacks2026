# Person 2 — Customer Portal UI Guide
## Your job: Build the customer-facing screens for Sudsly

You are building **two screens**:
1. A **Schedule Pickup Form** — where the customer enters their info and books a pickup
2. An **Order Confirmation Screen** — shown after booking, displays a QR code and order summary

You will be using **Claude (AI) to write most of the code for you**. Your job is to copy the prompts below, paste them into Claude, take the code it gives you, and put it in the right files.

---

## Step 1 — Install the QR Code package

Before writing any code, open the terminal in VSCode and run:

```bash
npm install qrcode.react
```

Wait for it to finish. You should see something like `added 1 package`. If you get an error, make sure you are in the project folder first.

---

## Step 2 — Understand the file structure

You will be creating or editing files inside the `src/` folder. Here is where your files go:

```
src/
  components/
    customer/
      SchedulePickupForm.jsx      ← You create this
      OrderConfirmation.jsx       ← You create this
  pages/
    customer/
      SchedulePage.jsx            ← You create this
      ConfirmationPage.jsx        ← You create this
```

If these files already exist from the scaffold, open them and replace the placeholder content with the code Claude gives you.

---

## Step 3 — Build the Schedule Pickup Form

Copy this prompt **exactly** and paste it into a new Claude chat:

---

**PROMPT FOR CLAUDE:**

```
I am building a React web app called Sudsly — an on-demand laundry pickup and delivery service.

Build me a React component called SchedulePickupForm using Tailwind CSS for styling.

The form must collect:
- Full name (text input)
- Address (text input)
- Pickup date (date picker)
- Pickup time (dropdown: Morning 8am-12pm, Afternoon 12pm-5pm, Evening 5pm-8pm)
- Service tier (dropdown with these exact options and prices):
  - One-Time — $1.95/lb
  - Light (15-25 lbs) — $1.85/lb
  - Standard (26-40 lbs) — $1.80/lb
  - Heavy (41-60 lbs) — $1.78/lb
  - Family (61-80 lbs) — $1.75/lb
- Rush add-on checkbox (+$0.80/lb, same-day only)
- Special notes (optional textarea)

Requirements:
- Use React useState for form state
- All fields required except special notes
- Show a price estimate that updates live as the user selects their tier (use the midpoint weight of each tier for the estimate)
- On submit, call an onSubmit prop function passing the form data as an object
- Do not use any HTML form tags — use div with onClick handlers instead
- Style it cleanly with Tailwind — use a white card, rounded corners, clean labels
- The submit button should say "Schedule My Pickup" and be a dark navy color (#1a2744)
- Export as a named export: export const SchedulePickupForm
```

---

Take the code Claude gives you and paste it into `src/components/customer/SchedulePickupForm.jsx`.

---

## Step 4 — Build the Order Confirmation Screen

Copy this prompt **exactly** and paste it into a new Claude chat:

---

**PROMPT FOR CLAUDE:**

```
I am building a React web app called Sudsly — an on-demand laundry pickup and delivery service.

Build me a React component called OrderConfirmation using Tailwind CSS for styling.

This screen is shown after a customer successfully schedules a pickup.

It receives an order prop with this shape:
{
  id: "uuid-string",
  name: "John Smith",
  address: "123 Lakeshore Dr, Grosse Pointe, MI",
  date: "2026-04-12",
  timeWindow: "Morning 8am-12pm",
  tier: "standard",
  isRush: false,
  estimatedPrice: 57.60,
  status: "scheduled"
}

Requirements:
- Display a green checkmark or success banner at the top saying "Pickup Scheduled!"
- Show a QR code using the QRCode component from qrcode.react — the QR code value should be the order id
- Import it like this: import { QRCode } from 'qrcode.react'
- Display the order details: name, address, date, time window, tier, estimated price
- Show the order ID formatted as #SUDS-XXXX (first 4 characters of the id uppercased)
- Show the current status as a badge: "Scheduled" in blue
- Add a button "Track My Order" that calls an onTrackOrder prop function
- Style cleanly with Tailwind — white card, centered layout, the QR code should be prominently displayed
- Export as a named export: export const OrderConfirmation
```

---

Take the code Claude gives you and paste it into `src/components/customer/OrderConfirmation.jsx`.

---

## Step 5 — Wire them together into pages

Copy this prompt and paste it into Claude:

---

**PROMPT FOR CLAUDE:**

```
I am building a React web app called Sudsly.

I have two components already built:
- SchedulePickupForm (in src/components/customer/SchedulePickupForm.jsx)
- OrderConfirmation (in src/components/customer/OrderConfirmation.jsx)

Build me a page component called SchedulePage that:
- Imports and renders SchedulePickupForm
- On form submit, creates a mock order object (generate a random id using Math.random().toString(36).substr(2, 9)) and sets it in useState
- When an order exists in state, shows OrderConfirmation instead of the form
- Passes a onTrackOrder prop to OrderConfirmation that just console.logs "navigating to tracking" for now (Sam will wire this up later)

Also build a simple page wrapper with a Sudsly logo/header at the top (just the text "SUDSLY" in navy bold as a placeholder).

Export as: export const SchedulePage
Put this in: src/pages/customer/SchedulePage.jsx
```

---

## Step 6 — Check your work

Once all three files are created, go to your terminal and run:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. You should be able to see the form. If you get any errors, **copy the exact error message and paste it into Claude** and ask it to fix it.

---

## Step 7 — Tell Sam you're done

When the form shows up and you can submit it and see the QR code confirmation screen, let Sam know. He will wire up the real Supabase order creation so the data actually saves to the database.

---

## Important rules
- **Do not edit any files in `src/lib/`, `src/hooks/`, or `src/utils/`** — those are Sam's files
- If Claude gives you code that imports something you don't have, paste the error back into Claude and ask it to fix it
- If you're unsure about anything, ask Sam before changing files outside the `src/components/customer/` and `src/pages/customer/` folders