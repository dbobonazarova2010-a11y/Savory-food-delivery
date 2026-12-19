# Savory Food Delivery
React, Express, MongoDB, JWT authentication, admin routes and optional Telegram order alerts.

## Setup
1. In this workspace, server/.env already contains a locally generated JWT secret. Add your MongoDB Atlas connection string to MONGODB_URI. For a fresh checkout, copy server/.env.example to server/.env and set MONGODB_URI and JWT_SECRET.
2. Install dependencies: npm install, npm install --prefix server, npm install --prefix client.
3. Optional Telegram alerts: create a bot with BotFather, copy its token into TELEGRAM_BOT_TOKEN in server/.env, then send the bot a message and obtain your numeric chat ID for TELEGRAM_ADMIN_CHAT_ID. Restart the server after saving. Keep server/.env private.
4. Seed menu: npm run seed --prefix server. This adds sample foods and can be rerun safely.
5. Start both apps: npm run dev from the root. Client uses port 3000, API port 5000.

Register an account and change its role to admin in MongoDB Atlas to access the dashboard. Public registration cannot set roles. Order prices are fetched from MongoDB on the server; user order history is scoped to the signed-in user. Browser API base can be set with VITE_API_URL. Telegram errors are logged without undoing saved orders.

## API
POST /api/auth/register and /api/auth/login; GET /api/auth/me. GET /api/products and /api/categories. Admin product/category CRUD. POST /api/orders; GET /api/orders/mine; admin order listing/status. PATCH /api/users/profile.

Use HTTPS and a strong JWT secret for deployment. Restrict Atlas network access. Payment processing is not included.

## Telegram bot commands
The Telegraf bot starts with the Express server after MongoDB connects. Set TELEGRAM_BOT_TOKEN and TELEGRAM_BOT_USERNAME in server/.env, then open @savoryyy_bot and send /chatid. Copy that private ID into TELEGRAM_ADMIN_CHAT_ID and restart the server to enable administrator order alerts. BOT_TOKEN and ADMIN_CHAT_ID are also accepted aliases. Never share the bot token. The bot uses the same MongoDB products and orders. Website users can create a one-time 10-minute pairing code from Profile and send /link CODE to @savoryyy_bot.

Commands: /start, /menu, /order, /myorders, /favorites, /offers, /profile, /link, /cancel, /chatid, /help. Promotions are managed through the admin-only /api/promotions endpoints. Payment selection in Telegram records cash or card on delivery; it does not process online payments. The bot is linked to the public SAVORY Delivery page at https://t.me/savoryyy_bot.
