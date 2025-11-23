# Weather Widget App - Replit Scaffold

This is a scaffold for a Shopify App that provides Weather & Time widgets via Theme App Extensions.

## ⚠️ Mockup Mode Notice

This project is currently in **Frontend Mockup Mode**. 
- The Admin Dashboard is a fully functional React Mockup using `@shopify/polaris`.
- The Theme Extension files are located in `extension/`.
- **Backend logic (Express, OAuth, Database) is NOT implemented** as per environment restrictions.

## Project Structure

```
/client             # React Admin Dashboard (Mockup)
  /src/pages        # Dashboard & Widget Editor
  /src/App.tsx      # Routes & Polaris Provider
/extension          # Shopify Theme App Extension Files
  /blocks           # Liquid blocks (Schema)
  /assets           # Client-side JS snippet
/server             # (Placeholder for backend)
```

## Setup Instructions (Frontend Mockup)

1. **Install Dependencies**: `npm install`
2. **Run Mockup**: `npm run dev`
3. **View Admin**: Open the Replit Webview to see the Admin Dashboard.

## Theme Extension

The theme extension files are ready to be copied to a real Shopify CLI project.

- **Block Schema**: `extension/blocks/weather_widget.liquid`
- **Snippet JS**: `extension/assets/snippet.js`

## Future Backend Implementation Steps (TODO)

To convert this mockup into a real app:

1. Initialize a Shopify App using CLI: `npm init @shopify/app@latest`
2. Copy the `client/` folder contents to the Shopify App's `web/frontend` folder.
3. Implement the Express backend in `web/index.js`:
   - Set up `@shopify/shopify-api` for OAuth.
   - Create SQLite DB for widget storage.
   - Create API routes: `/app/widgets` (GET, POST, PUT, DELETE).
4. Deploy the Theme Extension using Shopify CLI: `shopify app deploy`.

## Environment Variables

Required for the real backend (not used in this mockup):

```env
SHOPIFY_API_KEY=...
SHOPIFY_API_SECRET=...
SCOPES=write_products,write_themes
HOST=https://your-app.replit.app
```
