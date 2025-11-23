# Weather Widget App for Shopify

A full-stack Shopify App that provides beautiful Weather & Time widgets via Theme App Extensions.

## 🌟 Features

- **Shopify OAuth Integration**: Secure authentication with shops
- **Widget Management Dashboard**: Built with Shopify Polaris
- **Multiple Widget Styles**: Compact, Card, and Minimal presets
- **Real-time Weather Data**: Mock provider included (ready for API integration)
- **Theme App Extension**: Easy installation via Shopify Theme Editor
- **PostgreSQL Database**: Persistent storage for widgets and shop sessions

## 📁 Project Structure

```
/client             # React Admin Dashboard (Shopify Polaris)
  /src/pages        # Dashboard & Widget Editor
/server             # Express Backend
  - routes.ts       # API endpoints & OAuth
  - storage.ts      # Database operations
  - shopify.ts      # Shopify API configuration
  - weather.ts      # Weather service with caching
/shared             # Shared types & schemas
/extension          # Shopify Theme App Extension
  /blocks           # Liquid block schema
/db                 # Database connection
```

## 🚀 Setup Instructions

### 1. Environment Variables

Copy `.env.example` and configure:

```bash
SHOPIFY_API_KEY=your_api_key_from_shopify_partners
SHOPIFY_API_SECRET=your_api_secret_from_shopify_partners
SCOPES=write_themes,read_products
HOST=https://your-replit-url.replit.dev
```

Get your API credentials from [Shopify Partners](https://partners.shopify.com/).

### 2. Create Shopify App

1. Go to [Shopify Partners](https://partners.shopify.com/)
2. Create a new app
3. Set **App URL**: `https://your-replit-url.replit.dev`
4. Set **Allowed redirection URL(s)**: `https://your-replit-url.replit.dev/auth/callback`
5. Copy API Key and Secret to environment variables

### 3. Run the Application

```bash
npm install
npm run dev
```

The app will be available at `https://your-replit-url.replit.dev`

### 4. Install on a Dev Store

1. In Shopify Partners, go to your app and click "Test on development store"
2. Select your dev store and click "Install app"
3. Shopify will automatically handle authentication and redirect to the embedded admin dashboard
4. Start creating widgets!

## 🎨 Using the Theme Extension

### Install in Theme Editor

1. In your Shopify admin, go to **Online Store > Themes**
2. Click **Customize** on your theme
3. Add a section and look for **"Weather Widget"** block
4. Copy a Widget ID from the app admin dashboard
5. Paste the Widget ID in the block settings
6. Customize alignment and spacing
7. Save and publish

### Manual Installation (Alternative)

Copy `extension/blocks/weather_widget.liquid` to your theme:

```bash
# In your theme directory
cp extension/blocks/weather_widget.liquid sections/
```

Update the script URL in the Liquid file to match your Replit domain.

## 🔌 API Endpoints

### Authentication
- `GET /` - Embedded admin dashboard (React app)
- `GET /auth` - Start OAuth flow
- `GET /auth/callback` - OAuth callback handler

### Widget Management (Authenticated)
- `GET /api/widgets` - List all widgets for shop
- `GET /api/widgets/:id` - Get single widget
- `POST /api/widgets` - Create new widget
- `PUT /api/widgets/:id` - Update widget
- `DELETE /api/widgets/:id` - Delete widget

### Public Endpoints
- `GET /widget/render/:widgetId` - Get widget data (used by storefront)
- `GET /widget/snippet.js` - JavaScript snippet for rendering
- `GET /health` - Health check

## 🌤️ Weather Integration

Currently using **mock weather data** for development. To integrate a real weather API:

1. Get an API key from [OpenWeatherMap](https://openweathermap.org/api) or [WeatherAPI](https://www.weatherapi.com/)
2. Add `WEATHER_API_KEY` to environment variables
3. Update `server/weather.ts` with the API implementation (commented example included)

## 📝 Database Schema

### Shops Table
- `id` - Primary key
- `shop` - Shop domain (unique)
- `accessToken` - OAuth access token
- `scope` - Granted scopes
- `createdAt` - Timestamp

### Widgets Table
- `id` - Primary key
- `shop` - Shop domain (foreign key)
- `name` - Widget display name
- `locationName` - City/location name
- `timezone` - IANA timezone
- `temperatureUnit` - C or F
- `stylePreset` - compact/card/minimal
- `latitude` / `longitude` - Optional coordinates
- `showForecast` - Boolean
- `refreshIntervalSeconds` - Cache duration
- `createdAt` / `updatedAt` - Timestamps

## 🔒 Security Notes

- OAuth tokens are stored encrypted in PostgreSQL
- Session management via Shopify's session storage
- API endpoints require shop authentication
- CORS is configured for Shopify embedding

## 🛠️ Development

```bash
# Run development server
npm run dev

# Push database schema changes
npm run db:push

# Type check
npm run check

# Build for production
npm run build
```

## 📦 Production Checklist

- [ ] Replace mock weather with real API
- [ ] Set up proper error logging (e.g., Sentry)
- [ ] Configure rate limiting for public endpoints
- [ ] Add webhook handlers for app uninstallation
- [ ] Set up monitoring and alerts
- [ ] Review and optimize database queries
- [ ] Add unit tests for critical paths
- [ ] Configure CDN for widget snippet
- [ ] Document API for merchants
- [ ] Prepare for Shopify App Review

## 📄 License

MIT
