import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { shopify, sessionStorage } from "./shopify";
import { insertWidgetSchema, updateWidgetSchema } from "@shared/schema";
import { getWeather } from "./weather";
import { fromZodError } from "zod-validation-error";

const HOST = process.env.HOST || "http://localhost:5000";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  // Landing page - check auth and serve admin or install page
  app.get("/", async (req, res, next) => {
    const shop = req.query.shop as string;
    
    // If no shop parameter, show installation page
    if (!shop) {
      return res.send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Weather Widget App</title>
            <style>
              body { font-family: system-ui; max-width: 600px; margin: 100px auto; padding: 20px; }
              .install-form { margin-top: 30px; }
              input { padding: 10px; font-size: 16px; width: 300px; }
              button { padding: 10px 20px; font-size: 16px; margin-left: 10px; background: #5C6AC4; color: white; border: none; cursor: pointer; }
            </style>
          </head>
          <body>
            <h1>⛅ Weather Widget for Shopify</h1>
            <p>Add beautiful weather widgets to your store.</p>
            <div class="install-form">
              <h3>Install on your store:</h3>
              <form action="/auth" method="GET">
                <input type="text" name="shop" placeholder="your-store.myshopify.com" required />
                <button type="submit">Install App</button>
              </form>
            </div>
          </body>
        </html>
      `);
    }

    // Check if shop is already authenticated
    const session = await sessionStorage.loadSession(`offline_${shop}`);
    
    if (!session) {
      // Not authenticated, start OAuth flow
      return res.redirect(`/auth?shop=${shop}`);
    }

    // Shop is authenticated, serve the admin dashboard (handled by static file middleware)
    next();
  });

  // Start OAuth flow
  app.get("/auth", async (req, res) => {
    const shop = req.query.shop as string;
    
    if (!shop) {
      return res.status(400).send("Missing shop parameter");
    }

    try {
      await shopify.auth.begin({
        shop: shopify.utils.sanitizeShop(shop, true)!,
        callbackPath: "/auth/callback",
        isOnline: false,
        rawRequest: req,
        rawResponse: res,
      });
    } catch (error: any) {
      console.error("OAuth begin error:", error);
      res.status(500).send(`Error starting OAuth: ${error.message}`);
    }
  });

  // OAuth callback
  app.get("/auth/callback", async (req, res) => {
    try {
      const callback = await shopify.auth.callback({
        rawRequest: req,
        rawResponse: res,
      });

      const { session } = callback;
      
      await sessionStorage.storeSession(session);

      const host = req.query.host as string;
      
      // Redirect to embedded admin dashboard
      const redirectUrl = `/?shop=${session.shop}${host ? `&host=${host}` : ''}`;
      
      res.redirect(redirectUrl);
    } catch (error: any) {
      console.error("OAuth callback error:", error);
      res.status(500).send(`OAuth error: ${error.message}`);
    }
  });

  // Middleware to verify shop session
  const verifyShop = async (req: any, res: any, next: any) => {
    const shop = req.headers["x-shopify-shop"] || req.query.shop;
    
    if (!shop) {
      return res.status(401).json({ error: "Missing shop" });
    }

    const session = await sessionStorage.loadSession(`offline_${shop}`);
    
    if (!session) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    req.shop = shop;
    req.session = session;
    next();
  };

  // Get all widgets for a shop
  app.get("/api/widgets", verifyShop, async (req: any, res) => {
    try {
      const widgets = await storage.getWidgets(req.shop);
      res.json(widgets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get a specific widget
  app.get("/api/widgets/:id", verifyShop, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const widget = await storage.getWidgetByShopAndId(req.shop, id);
      
      if (!widget) {
        return res.status(404).json({ error: "Widget not found" });
      }

      res.json(widget);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create a new widget
  app.post("/api/widgets", verifyShop, async (req: any, res) => {
    try {
      const validationResult = insertWidgetSchema.safeParse({
        ...req.body,
        shop: req.shop,
      });

      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ error: error.message });
      }

      const widget = await storage.createWidget(validationResult.data);
      res.status(201).json(widget);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update a widget
  app.put("/api/widgets/:id", verifyShop, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const existing = await storage.getWidgetByShopAndId(req.shop, id);
      
      if (!existing) {
        return res.status(404).json({ error: "Widget not found" });
      }

      const validationResult = updateWidgetSchema.safeParse(req.body);

      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ error: error.message });
      }

      const widget = await storage.updateWidget(id, validationResult.data);
      res.json(widget);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete a widget
  app.delete("/api/widgets/:id", verifyShop, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const existing = await storage.getWidgetByShopAndId(req.shop, id);
      
      if (!existing) {
        return res.status(404).json({ error: "Widget not found" });
      }

      await storage.deleteWidget(id, req.shop);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Public endpoint to get widget render data
  app.get("/widget/render/:widgetId", async (req, res) => {
    try {
      const id = parseInt(req.params.widgetId);
      const widget = await storage.getWidget(id);
      
      if (!widget) {
        return res.status(404).json({ error: "Widget not found" });
      }

      const weather = await getWeather(widget.latitude, widget.longitude);

      res.json({
        id: widget.id,
        name: widget.name,
        locationName: widget.locationName,
        timezone: widget.timezone,
        temperatureUnit: widget.temperatureUnit,
        stylePreset: widget.stylePreset,
        showForecast: widget.showForecast,
        weather,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Serve widget snippet
  app.get("/widget/snippet.js", (_req, res) => {
    res.type("application/javascript");
    res.send(`
(function() {
  function formatTime(timezone) {
    try {
      return new Date().toLocaleTimeString('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }
  }

  function renderWidget(container, data) {
    const { weather, temperatureUnit, locationName, stylePreset, timezone } = data;
    const temp = temperatureUnit === 'C' ? weather.temp_c : weather.temp_f;
    const time = formatTime(timezone);

    const isCompact = stylePreset === 'compact';
    const isCard = stylePreset === 'card';
    const isMinimal = stylePreset === 'minimal';

    let styles = 'display: inline-flex; align-items: center; gap: 12px; padding: 12px 20px; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); font-family: sans-serif;';
    
    if (isMinimal) {
      styles = 'display: inline-flex; align-items: center; gap: 12px; padding: 12px 20px; background: transparent; border: 1px solid #ddd; border-radius: 8px; font-family: sans-serif;';
    } else if (isCard) {
      styles = 'display: inline-block; padding: 20px; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); font-family: sans-serif; min-width: 250px;';
    }

    let html = '<div style="' + styles + '">';
    
    if (isCard) {
      html += '<div style="display: flex; align-items: center; gap: 12px;">';
      html += '<div style="font-size: 48px;">' + weather.icon + '</div>';
      html += '<div>';
      html += '<div style="font-weight: bold; font-size: 24px;">' + temp + '°' + temperatureUnit + '</div>';
      html += '<div style="font-size: 14px; color: #666;">' + weather.condition + '</div>';
      html += '</div></div>';
      html += '<div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #eee;">';
      html += '<div style="font-size: 12px; color: #666;">Humidity: ' + weather.humidity + '</div>';
      html += '<div style="margin-top: 8px; font-size: 11px; color: #999; text-transform: uppercase;">' + locationName + ' • ' + time + '</div>';
      html += '</div>';
    } else {
      html += '<div style="font-size: 32px;">' + weather.icon + '</div>';
      html += '<div>';
      html += '<div style="font-weight: bold; font-size: 18px;">' + temp + '°' + temperatureUnit + '</div>';
      html += '<div style="font-size: 12px; color: #666;">' + weather.condition + '</div>';
      html += '</div>';
      
      if (isCompact) {
        html += '<div style="border-left: 1px solid #ddd; padding-left: 12px; margin-left: 12px;">';
        html += '<div style="font-size: 12px; font-weight: 500; color: #333;">' + locationName + '</div>';
        html += '<div style="font-size: 10px; color: #999; text-transform: uppercase;">' + time + '</div>';
        html += '</div>';
      }
    }
    
    html += '</div>';
    
    container.innerHTML = html;
    
    // Update time every second
    setInterval(function() {
      const timeEl = container.querySelector('[data-time]');
      if (timeEl) {
        timeEl.textContent = formatTime(timezone);
      }
    }, 1000);
  }

  function initWeatherWidgets() {
    const widgets = document.querySelectorAll('.shopify-weather-widget-container');
    
    widgets.forEach(function(widget) {
      const widgetId = widget.dataset.shopifyWidgetId;
      const apiHost = widget.dataset.apiHost || window.location.origin;
      
      if (!widgetId) return;

      fetch(apiHost + '/widget/render/' + widgetId)
        .then(function(res) { return res.json(); })
        .then(function(data) { renderWidget(widget, data); })
        .catch(function(err) {
          console.error('Failed to load weather widget:', err);
          widget.innerHTML = '<div style="padding: 10px; color: #999;">Weather unavailable</div>';
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWeatherWidgets);
  } else {
    initWeatherWidgets();
  }
})();
    `);
  });

  const httpServer = createServer(app);

  return httpServer;
}
