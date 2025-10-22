// Referenced from javascript_database blueprint
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import {
  admins,
  products,
  productCodes,
  orders,
  orderItems,
  feedback,
  paymentSettings,
  type Admin,
  type InsertAdmin,
  type Product,
  type InsertProduct,
  type ProductCode,
  type InsertProductCode,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Feedback,
  type InsertFeedback,
  type PaymentSettings,
  type InsertPaymentSettings,
} from "@shared/schema";

export interface IStorage {
  // Admin methods
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;

  // Product methods
  getAllProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<void>;

  // Product code methods
  createProductCodes(codes: InsertProductCode[]): Promise<ProductCode[]>;
  getAvailableCodesForProduct(productId: string, quantity: number): Promise<ProductCode[]>;
  markCodesAsUsed(codeIds: string[], orderId: string): Promise<void>;
  getProductCodeCount(productId: string): Promise<number>;
  getProductCodes(productId: string): Promise<ProductCode[]>;

  // Order methods
  getAllOrders(): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string, confirmedAt?: Date): Promise<Order | undefined>;

  // Order item methods
  createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]>;
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  updateOrderItemCodes(id: string, codes: string[]): Promise<void>;

  // Feedback methods
  getAllFeedback(): Promise<Feedback[]>;
  createFeedback(feedbackData: InsertFeedback): Promise<Feedback>;

  // Payment settings methods
  getPaymentSettings(): Promise<PaymentSettings | undefined>;
  createOrUpdatePaymentSettings(settings: InsertPaymentSettings): Promise<PaymentSettings>;
}

export class DatabaseStorage implements IStorage {
  // Admin methods
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.username, username));
    return admin || undefined;
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const [admin] = await db.insert(admins).values(insertAdmin).returning();
    return admin;
  }

  // Product methods
  async getAllProducts(): Promise<Product[]> {
    return db.select().from(products).orderBy(desc(products.createdAt));
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db.update(products).set(product).where(eq(products.id, id)).returning();
    return updated || undefined;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Product code methods
  async createProductCodes(codes: InsertProductCode[]): Promise<ProductCode[]> {
    if (codes.length === 0) return [];
    return db.insert(productCodes).values(codes).returning();
  }

  async getAvailableCodesForProduct(productId: string, quantity: number): Promise<ProductCode[]> {
    return db
      .select()
      .from(productCodes)
      .where(and(eq(productCodes.productId, productId), eq(productCodes.isUsed, false)))
      .limit(quantity);
  }

  async markCodesAsUsed(codeIds: string[], orderId: string): Promise<void> {
    for (const codeId of codeIds) {
      await db
        .update(productCodes)
        .set({ isUsed: true, usedAt: new Date(), orderId })
        .where(eq(productCodes.id, codeId));
    }
  }

  async getProductCodeCount(productId: string): Promise<number> {
    const codes = await db
      .select()
      .from(productCodes)
      .where(and(eq(productCodes.productId, productId), eq(productCodes.isUsed, false)));
    return codes.length;
  }

  async getProductCodes(productId: string): Promise<ProductCode[]> {
    return db
      .select()
      .from(productCodes)
      .where(eq(productCodes.productId, productId))
      .orderBy(desc(productCodes.createdAt));
  }

  // Order methods
  async getAllOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string, confirmedAt?: Date): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ status, confirmedAt })
      .where(eq(orders.id, id))
      .returning();
    return updated || undefined;
  }

  // Order item methods
  async createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]> {
    if (items.length === 0) return [];
    return db.insert(orderItems).values(items).returning();
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async updateOrderItemCodes(id: string, codes: string[]): Promise<void> {
    await db.update(orderItems).set({ deliveredCodes: codes }).where(eq(orderItems.id, id));
  }

  // Feedback methods
  async getAllFeedback(): Promise<Feedback[]> {
    return db.select().from(feedback).orderBy(desc(feedback.createdAt));
  }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedback).values(feedbackData).returning();
    return newFeedback;
  }

  // Payment settings methods
  async getPaymentSettings(): Promise<PaymentSettings | undefined> {
    const [settings] = await db.select().from(paymentSettings).limit(1);
    return settings || undefined;
  }

  async createOrUpdatePaymentSettings(settings: InsertPaymentSettings): Promise<PaymentSettings> {
    const existing = await this.getPaymentSettings();
    
    if (existing) {
      const [updated] = await db
        .update(paymentSettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(paymentSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(paymentSettings).values(settings).returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
