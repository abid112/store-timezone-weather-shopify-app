import "@shopify/shopify-api/adapters/node";
import { shopifyApi, ApiVersion, Session } from "@shopify/shopify-api";
import { storage } from "./storage";

const HOST = process.env.HOST || "https://store-timezone-weather.replit.app";

// Log configuration for debugging
console.log("Shopify API Configuration:");
console.log("- HOST:", HOST);
console.log("- hostName:", HOST.replace(/https?:\/\//, ""));
console.log("- hostScheme:", HOST.startsWith("https") ? "https" : "http");
console.log("- API Key:", process.env.SHOPIFY_API_KEY ? "Set" : "Missing");
console.log("- API Secret:", process.env.SHOPIFY_API_SECRET ? "Set" : "Missing");
console.log("- Scopes:", process.env.SCOPES || "");

export const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY || "",
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  scopes: (process.env.SCOPES || "").split(","),
  hostName: HOST.replace(/https?:\/\//, ""),
  hostScheme: HOST.startsWith("https") ? "https" : "http",
  apiVersion: ApiVersion.October24,
  isEmbeddedApp: true,
  isCustomStoreApp: false,
});

export async function loadSession(shop: string): Promise<Session | undefined> {
  const shopData = await storage.getShop(shop);
  
  if (!shopData) {
    return undefined;
  }

  return new Session({
    id: `offline_${shop}`,
    shop,
    state: "",
    isOnline: false,
    accessToken: shopData.accessToken,
    scope: shopData.scope || undefined,
  });
}

export async function saveSession(session: Session): Promise<void> {
  const existingShop = await storage.getShop(session.shop);
  
  if (existingShop) {
    await storage.updateShop(
      session.shop,
      session.accessToken || "",
      session.scope || undefined
    );
  } else {
    await storage.createShop({
      shop: session.shop,
      accessToken: session.accessToken || "",
      scope: session.scope || undefined,
    });
  }
}

export const sessionStorage = {
  storeSession: saveSession,
  loadSession: async (id: string) => {
    const shop = id.replace("offline_", "");
    return loadSession(shop);
  },
  deleteSession: async (_id: string) => {
    return true;
  },
  deleteSessions: async (_ids: string[]) => {
    return true;
  },
  findSessionsByShop: async (shop: string) => {
    const session = await loadSession(shop);
    return session ? [session] : [];
  },
};
