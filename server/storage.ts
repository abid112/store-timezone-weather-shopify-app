import { 
  type Shop, 
  type InsertShop, 
  type Widget, 
  type InsertWidget,
  type UpdateWidget,
  shops,
  widgets
} from "@shared/schema";
import { db } from "../db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Shop methods
  getShop(shopDomain: string): Promise<Shop | undefined>;
  createShop(shop: InsertShop): Promise<Shop>;
  updateShop(shopDomain: string, accessToken: string, scope?: string): Promise<Shop>;
  
  // Widget methods
  getWidgets(shopDomain: string): Promise<Widget[]>;
  getWidget(id: number): Promise<Widget | undefined>;
  getWidgetByShopAndId(shopDomain: string, id: number): Promise<Widget | undefined>;
  createWidget(widget: InsertWidget): Promise<Widget>;
  updateWidget(id: number, widget: UpdateWidget): Promise<Widget>;
  deleteWidget(id: number, shopDomain: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Shop methods
  async getShop(shopDomain: string): Promise<Shop | undefined> {
    const result = await db.select().from(shops).where(eq(shops.shop, shopDomain)).limit(1);
    return result[0];
  }

  async createShop(shop: InsertShop): Promise<Shop> {
    const result = await db.insert(shops).values(shop).returning();
    return result[0];
  }

  async updateShop(shopDomain: string, accessToken: string, scope?: string): Promise<Shop> {
    const result = await db
      .update(shops)
      .set({ accessToken, scope })
      .where(eq(shops.shop, shopDomain))
      .returning();
    return result[0];
  }

  // Widget methods
  async getWidgets(shopDomain: string): Promise<Widget[]> {
    return await db.select().from(widgets).where(eq(widgets.shop, shopDomain));
  }

  async getWidget(id: number): Promise<Widget | undefined> {
    const result = await db.select().from(widgets).where(eq(widgets.id, id)).limit(1);
    return result[0];
  }

  async getWidgetByShopAndId(shopDomain: string, id: number): Promise<Widget | undefined> {
    const result = await db
      .select()
      .from(widgets)
      .where(and(eq(widgets.shop, shopDomain), eq(widgets.id, id)))
      .limit(1);
    return result[0];
  }

  async createWidget(widget: InsertWidget): Promise<Widget> {
    const result = await db.insert(widgets).values(widget).returning();
    return result[0];
  }

  async updateWidget(id: number, widget: UpdateWidget): Promise<Widget> {
    const result = await db
      .update(widgets)
      .set({ ...widget, updatedAt: new Date() })
      .where(eq(widgets.id, id))
      .returning();
    return result[0];
  }

  async deleteWidget(id: number, shopDomain: string): Promise<void> {
    await db.delete(widgets).where(and(eq(widgets.id, id), eq(widgets.shop, shopDomain)));
  }
}

export const storage = new DatabaseStorage();
