import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import fs from "fs";
import bcrypt from "bcrypt";
import { sendProductCodesEmail } from "./email";

// Authentication middleware for admin routes
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.adminId) {
    return res.status(401).json({ error: "Unauthorized - Admin access required" });
  }
  next();
}

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter for security
const fileFilter = (req: any, file: any, cb: any) => {
  const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed."), false);
  }
};

const upload = multer({ 
  storage: multerStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files statically
  const express = await import("express");
  app.use("/uploads", express.static(uploadDir));

  // Admin routes
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const admin = await storage.getAdminByUsername(username);
      if (!admin) {
        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      const isValid = await bcrypt.compare(password, admin.password);
      if (!isValid) {
        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      // Set session
      req.session.adminId = admin.id;
      req.session.adminUsername = admin.username;

      // Save session before responding
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ success: false, message: "Failed to create session" });
        }
        res.json({ success: true, admin: { id: admin.id, username: admin.username } });
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/admin/check", requireAdmin, (req, res) => {
    res.json({ 
      success: true, 
      admin: { 
        id: req.session.adminId, 
        username: req.session.adminUsername 
      } 
    });
  });

  // Product routes
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      console.error("Get products error:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Get product error:", error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.post("/api/products", requireAdmin, upload.single("image"), async (req, res) => {
    try {
      const { name, description, price, category, codes } = req.body;
      
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

      const product = await storage.createProduct({
        name,
        description: description || undefined,
        price,
        category,
        imageUrl,
        stock: 0,
      });

      // Process codes if provided
      if (codes) {
        const codeLines = codes.split("\n").filter((line: string) => line.trim());
        if (codeLines.length > 0) {
          const productCodes = codeLines.map((code: string) => ({
            productId: product.id,
            code: code.trim(),
          }));
          
          await storage.createProductCodes(productCodes);
          
          // Update stock count
          await storage.updateProduct(product.id, { stock: codeLines.length });
        }
      }

      const updatedProduct = await storage.getProductById(product.id);
      res.json(updatedProduct);
    } catch (error) {
      console.error("Create product error:", error);
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.patch("/api/products/:id", requireAdmin, upload.single("image"), async (req, res) => {
    try {
      const { name, description, price, category, codes } = req.body;
      
      const updateData: any = {};
      if (name) updateData.name = name;
      if (description !== undefined) updateData.description = description || undefined;
      if (price) updateData.price = price;
      if (category) updateData.category = category;
      if (req.file) {
        updateData.imageUrl = `/uploads/${req.file.filename}`;
      }

      await storage.updateProduct(req.params.id, updateData);

      // Add new codes if provided
      if (codes) {
        const codeLines = codes.split("\n").filter((line: string) => line.trim());
        if (codeLines.length > 0) {
          const productCodes = codeLines.map((code: string) => ({
            productId: req.params.id,
            code: code.trim(),
          }));
          
          await storage.createProductCodes(productCodes);
          
          // Update stock count
          const newStock = await storage.getProductCodeCount(req.params.id);
          await storage.updateProduct(req.params.id, { stock: newStock });
        }
      }

      const updatedProduct = await storage.getProductById(req.params.id);
      res.json(updatedProduct);
    } catch (error) {
      console.error("Update product error:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete product error:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  app.get("/api/products/:id/codes", requireAdmin, async (req, res) => {
    try {
      const codes = await storage.getProductCodes(req.params.id);
      res.json(codes);
    } catch (error) {
      console.error("Get product codes error:", error);
      res.status(500).json({ error: "Failed to fetch product codes" });
    }
  });

  // Order routes
  app.get("/api/orders", requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      
      // Attach items to each order
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => {
          const items = await storage.getOrderItems(order.id);
          return { ...order, items };
        })
      );
      
      res.json(ordersWithItems);
    } catch (error) {
      console.error("Get orders error:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", requireAdmin, async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      const items = await storage.getOrderItems(order.id);
      res.json({ ...order, items });
    } catch (error) {
      console.error("Get order error:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  app.post("/api/orders", upload.single("paymentScreenshot"), async (req, res) => {
    try {
      const { email, discordUsername, totalAmount, items } = req.body;
      
      const screenshotUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

      const order = await storage.createOrder({
        email,
        discordUsername,
        totalAmount,
        paymentScreenshotUrl: screenshotUrl,
        status: "pending",
      });

      // Create order items
      const parsedItems = JSON.parse(items);
      const orderItemsData = parsedItems.map((item: any) => ({
        orderId: order.id,
        productId: item.productId,
        productName: item.productName,
        productPrice: item.productPrice,
        quantity: item.quantity,
        deliveredCodes: [],
      }));

      await storage.createOrderItems(orderItemsData);

      res.json(order);
    } catch (error) {
      console.error("Create order error:", error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.post("/api/orders/:id/confirm", requireAdmin, async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      if (order.status === "confirmed") {
        return res.status(400).json({ error: "Order already confirmed" });
      }

      const orderItems = await storage.getOrderItems(order.id);

      // Get codes for each product and mark as used
      const itemsWithCodes = await Promise.all(
        orderItems.map(async (item) => {
          // Check if codes are already assigned to this order item
          if (item.deliveredCodes && item.deliveredCodes.length > 0) {
            return {
              productName: item.productName,
              codes: item.deliveredCodes,
            };
          }

          // Get new codes if not already assigned
          const codes = await storage.getAvailableCodesForProduct(
            item.productId,
            item.quantity
          );

          if (codes.length < item.quantity) {
            throw new Error(`Not enough codes available for ${item.productName}`);
          }

          const codeIds = codes.map((c) => c.id);
          const codeStrings = codes.map((c) => c.code);

          await storage.markCodesAsUsed(codeIds, order.id);
          await storage.updateOrderItemCodes(item.id, codeStrings);

          // Update product stock
          const product = await storage.getProductById(item.productId);
          if (product) {
            const newStock = await storage.getProductCodeCount(item.productId);
            await storage.updateProduct(item.productId, { stock: newStock });
          }

          return {
            productName: item.productName,
            codes: codeStrings,
          };
        })
      );

      // Update order status first
      const updatedOrder = await storage.updateOrderStatus(
        order.id,
        "confirmed",
        new Date()
      );

      // Try to send email with codes (non-blocking)
      try {
        await sendProductCodesEmail(
          order.email,
          order.discordUsername,
          order.id,
          itemsWithCodes
        );
      } catch (emailError) {
        console.error("Failed to send confirmation email:", emailError);
      }

      res.json(updatedOrder);
    } catch (error) {
      console.error("Confirm order error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to confirm order" });
    }
  });

  app.post("/api/orders/:id/cancel", requireAdmin, async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      if (order.status === "cancelled") {
        return res.status(400).json({ error: "Order already cancelled" });
      }

      if (order.status === "confirmed") {
        return res.status(400).json({ error: "Cannot cancel confirmed order" });
      }

      const updatedOrder = await storage.updateOrderStatus(
        order.id,
        "cancelled"
      );

      res.json(updatedOrder);
    } catch (error) {
      console.error("Cancel order error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to cancel order" });
    }
  });

  // Feedback routes
  app.get("/api/feedback", requireAdmin, async (req, res) => {
    try {
      const feedbackList = await storage.getAllFeedback();
      res.json(feedbackList);
    } catch (error) {
      console.error("Get feedback error:", error);
      res.status(500).json({ error: "Failed to fetch feedback" });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    try {
      const { orderId, discordUsername, rating, comment } = req.body;
      
      const feedbackData = await storage.createFeedback({
        orderId,
        discordUsername,
        rating,
        comment: comment || undefined,
      });

      res.json(feedbackData);
    } catch (error) {
      console.error("Create feedback error:", error);
      res.status(500).json({ error: "Failed to create feedback" });
    }
  });

  // Payment settings routes
  app.get("/api/payment-settings", async (req, res) => {
    try {
      const settings = await storage.getPaymentSettings();
      if (!settings) {
        return res.json({
          upiId: "",
          qrCodeUrl: null,
          instructions: null,
        });
      }
      res.json(settings);
    } catch (error) {
      console.error("Get payment settings error:", error);
      res.status(500).json({ error: "Failed to fetch payment settings" });
    }
  });

  app.post("/api/payment-settings", requireAdmin, upload.single("qrCode"), async (req, res) => {
    try {
      const { upiId, instructions } = req.body;
      
      const qrCodeUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

      const settingsData: any = {
        upiId,
        instructions: instructions || undefined,
      };

      if (qrCodeUrl) {
        settingsData.qrCodeUrl = qrCodeUrl;
      }

      const settings = await storage.createOrUpdatePaymentSettings(settingsData);
      res.json(settings);
    } catch (error) {
      console.error("Update payment settings error:", error);
      res.status(500).json({ error: "Failed to update payment settings" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
