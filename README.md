# Foodie: food delivery website (front-end demo)

Open `index.html` in any modern browser. There's nothing to install and no build step.

## Logging in
- **OTP login:** enter any valid 10-digit Indian mobile number, then OTP **1234**. No SMS is actually sent. New numbers are asked for a name and email.
- **Password login:** `demo@foodie.app` / `demo123`. You can also click **Quick demo login**.

## Features
- 26 restaurants and 236 dishes, all with photos, plus search, categories and filters
- Dish customisation (size, add-ons, spice level, crust and so on) with live prices, and "Repeat last customisation"
- Cart, coupons, checkout with Cash on Delivery or UPI QR (`my-qr.png`)
- Live order tracking: the status updates automatically and a rider moves on a map. **This runs at fast-forward speed, about 3 minutes from order to delivery.**
- My Orders with Reorder
- "Use my current location" in the address form

## Replace the QR code
Put your QR image in this folder as **`my-qr.png`** (lowercase), overwriting the current one.

## Where to edit things
- Restaurants, dishes, prices, photos, coupons and customisation options: `js/data.js`
- Fees, GST, demo OTP, tracking speed (`TRACK`): `js/app.js`
- Colours and fonts: top of `css/style.css`

## Internet requirements
- **Map tiles** (CARTO / OpenStreetMap) and **food photos** (Unsplash) load from the internet. Offline, the map shows a plain background with the route and pins, and photos fall back to `images/food-fallback.jpg`.
- **"Use my current location"** needs an https page (GitHub Pages works) and uses OpenStreetMap's free Nominatim service. That service is meant for light use, which suits a portfolio demo.
- Open `check-images.html` to test every photo URL in your browser.
- The map library (Leaflet) is bundled in `vendor/leaflet`, so it doesn't need a CDN.

## Important limits
This is a **front-end only** demo. Everything is stored in the browser's localStorage:
- Accounts are not real authentication, and the OTP is fixed.
- Orders don't go to any restaurant. Tracking and rider details are simulated, and calling or chatting with the rider is disabled.
- "Confirm Payment" can't verify that a UPI payment actually happened.

## Mobile
The site is tuned for phones from 320px wide (small Androids, iPhone SE) upwards:
- No sideways scrolling on any screen; cart, orders, header and restaurant stats reflow for narrow widths
- Inputs are 16px so iPhones don't zoom in when you tap a field
- Buttons and controls sized for fingers (about 44px), hover effects only on devices with a mouse
- Pop-ups open as bottom sheets that respect the iPhone home bar and Safari's toolbar, and the page behind them stays put
- Notched phones (safe areas) and landscape are handled
