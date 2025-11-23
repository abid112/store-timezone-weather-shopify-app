# Weather Widget App for Shopify

## Overview

A full-stack Shopify application that enables merchants to add customizable weather and time widgets to their storefronts through Theme App Extensions. The app provides an admin dashboard for widget configuration and manages widget data persistence through a database.

## User Preferences

Preferred communication style: Simple, everyday language.

**Project Management:**
- Maintain a To Do list for every prompt/task
- Check PRD.md file before building any feature
- Show completed tasks after every prompt

## System Architecture

### Frontend Architecture

**Admin Dashboard (React + Shopify Polaris)**
- Built with React and Vite for the embedded admin interface
- Uses Shopify Polaris component library for consistent Shopify admin UI/UX
- Implements React Query (@tanstack/react-query) for server state management
- Router implemented with Wouter for lightweight client-side routing
- Form handling via React Hook Form with Zod validation
- Shadow/UI component library based on Radix UI primitives for enhanced UI elements

**Storefront Widget (Vanilla JavaScript)**
- Client-side snippet (`snippet.js`) that dynamically renders widgets on merchant storefronts
- Reads widget configuration from data attributes and fetches widget data from backend
- Renders weather information and real-time clock updates without requiring theme code modifications

### Backend Architecture

**Express.js Server**
- RESTful API endpoints for widget CRUD operations
- Shopify OAuth 2.0 implementation for secure merchant authentication
- Session management for maintaining authenticated shop state
- Separate development and production server configurations

**Key Backend Services:**
- **Storage Service** (`storage.ts`): Database abstraction layer implementing IStorage interface
- **Shopify Service** (`shopify.ts`): Shopify API client configuration and session handling
- **Weather Service** (`weather.ts`): Weather data provider with in-memory caching (10-minute TTL)

**API Endpoints:**
- `GET /` - Landing page with installation flow
- `GET /auth` - Initiates OAuth flow
- `GET /auth/callback` - Handles OAuth callback
- `GET /api/widgets` - List all widgets for a shop
- `POST /api/widgets` - Create new widget
- `PUT /api/widgets/:id` - Update widget
- `DELETE /api/widgets/:id` - Delete widget
- `GET /widget/render/:widgetId` - Fetch widget data for storefront rendering
- `GET /health` - Health check endpoint

### Data Storage

**Database: PostgreSQL (via Neon serverless)**
- ORM: Drizzle ORM with TypeScript schema definitions
- Connection pooling through Neon serverless driver

**Schema:**
- **shops table**: Stores shop domain, OAuth access tokens, and scopes
- **widgets table**: Stores widget configurations including timezone, location, temperature units, style presets, and refresh intervals

**Type Safety:**
- Shared schema definitions in `shared/schema.ts`
- Zod schemas for runtime validation of insert/update operations
- TypeScript types derived from Drizzle schema for compile-time safety

### Authentication & Authorization

**OAuth Flow:**
- Implements Shopify OAuth 2.0 with offline access tokens
- Session persistence using database-backed storage
- Shop-scoped authentication ensuring data isolation between merchants

**Security Considerations:**
- Environment-based configuration for API credentials
- Session validation on protected routes
- Shop verification for all widget operations

### External Dependencies

**Shopify Integration:**
- `@shopify/shopify-api` - Shopify Admin API client and OAuth handling
- `@shopify/polaris` - Shopify's design system for admin UI
- `@shopify/app-bridge-react` - Embedded app framework
- Theme App Extension for storefront widget deployment

**Database:**
- PostgreSQL database (Neon serverless)
- Drizzle ORM for type-safe database operations
- Schema migrations managed through Drizzle Kit

**Weather Data Provider:**
- Currently uses mock weather data during development
- Implements in-memory caching with 10-minute TTL
- Designed for easy integration with external weather APIs (OpenWeatherMap, WeatherAPI, etc.)

**UI Libraries:**
- Radix UI primitives for accessible component foundations
- Tailwind CSS for styling
- shadcn/ui component patterns

**Development Tools:**
- Vite for frontend build and development server
- TypeScript for type safety across the stack
- ESBuild for production backend bundling
- Replit-specific plugins for development experience

### Widget Configuration Model

Widgets support the following configuration options:
- **Location**: Name, latitude/longitude coordinates
- **Timezone**: IANA timezone identifier
- **Temperature Unit**: Celsius or Fahrenheit
- **Forecast Display**: Toggle for showing forecast data
- **Style Preset**: Compact, Card, or Minimal layouts
- **Refresh Interval**: Configurable in seconds (default: 600)

### Deployment Architecture

**Hosting Platform: Replit**
- Single deployment URL for both admin and storefront endpoints
- Environment variables managed through Replit secrets
- Development and production build scripts configured
- Static asset serving for built admin dashboard

**Build Process:**
- Frontend: Vite builds React app to `dist/public`
- Backend: ESBuild bundles Express server to `dist/index.js`
- Production serves pre-built static assets