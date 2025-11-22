import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  handleSignup,
  handleLogin,
  handleForgotPassword,
  handleVerifyOTP,
  handleResetPassword,
} from "./routes/auth";
import { handleDashboardStats } from "./routes/dashboard";
import {
  handleGetWarehouses,
  handleCreateWarehouse,
  handleUpdateWarehouse,
  handleDeleteWarehouse,
} from "./routes/warehouses";
import {
  handleGetLocations,
  handleGetLocationsByWarehouse,
  handleCreateLocation,
  handleUpdateLocation,
  handleDeleteLocation,
} from "./routes/locations";
import {
  handleGetProducts,
  handleCreateProduct,
  handleUpdateProduct,
  handleDeleteProduct,
} from "./routes/products";
import {
  handleGetStock,
  handleCreateStock,
  handleUpdateStock,
  handleDeleteStock,
} from "./routes/stock";
import {
  handleGetReceipts,
  handleGetReceipt,
  handleCreateReceipt,
  handleUpdateReceipt,
  handleValidateReceipt,
  handleDeleteReceipt,
} from "./routes/receipts";
import {
  handleGetDeliveries,
  handleGetDelivery,
  handleCreateDelivery,
  handleUpdateDelivery,
  handleValidateDelivery,
  handleDeleteDelivery,
} from "./routes/deliveries";
import {
  handleGetAdjustments,
  handleGetAdjustment,
  handleCreateAdjustment,
  handleUpdateAdjustment,
  handleDeleteAdjustment,
} from "./routes/adjustments";
import {
  handleGetMoveHistory,
  handleAddMovement,
  handleGetMovementStats,
} from "./routes/move-history";
import {
  handleGetNotifications,
  handleGetNotification,
  handleGetNotificationStats,
  handleGetNotificationSettings,
  handleUpdateNotificationSetting,
  handleSendTestNotification,
  handleBulkNotificationStats,
} from "./routes/notifications";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Authentication routes
  app.post("/api/auth/signup", handleSignup);
  app.post("/api/auth/login", handleLogin);
  app.post("/api/auth/forgot-password", handleForgotPassword);
  app.post("/api/auth/verify-otp", handleVerifyOTP);
  app.post("/api/auth/reset-password", handleResetPassword);

  // Dashboard routes
  app.get("/api/dashboard/stats", handleDashboardStats);

  // Warehouse routes
  app.get("/api/warehouses", handleGetWarehouses);
  app.post("/api/warehouses", handleCreateWarehouse);
  app.put("/api/warehouses/:id", handleUpdateWarehouse);
  app.delete("/api/warehouses/:id", handleDeleteWarehouse);

  // Location routes
  app.get("/api/locations", handleGetLocations);
  app.get("/api/warehouses/:warehouseId/locations", handleGetLocationsByWarehouse);
  app.post("/api/locations", handleCreateLocation);
  app.put("/api/locations/:id", handleUpdateLocation);
  app.delete("/api/locations/:id", handleDeleteLocation);

  // Product routes
  app.get("/api/products", handleGetProducts);
  app.post("/api/products", handleCreateProduct);
  app.put("/api/products/:id", handleUpdateProduct);
  app.delete("/api/products/:id", handleDeleteProduct);

  // Stock routes
  app.get("/api/stock", handleGetStock);
  app.post("/api/stock", handleCreateStock);
  app.put("/api/stock/:id", handleUpdateStock);
  app.delete("/api/stock/:id", handleDeleteStock);

  // Receipt detail routes
  app.get("/api/receipts/:id", handleGetReceipt);
  app.post("/api/receipts", handleCreateReceipt);
  app.put("/api/receipts/:id", handleUpdateReceipt);
  app.delete("/api/receipts/:id", handleDeleteReceipt);

  // Delivery detail routes
  app.get("/api/deliveries/:id", handleGetDelivery);
  app.post("/api/deliveries", handleCreateDelivery);
  app.put("/api/deliveries/:id", handleUpdateDelivery);
  app.delete("/api/deliveries/:id", handleDeleteDelivery);

  // Adjustment routes
  app.get("/api/adjustments", handleGetAdjustments);
  app.get("/api/adjustments/:id", handleGetAdjustment);
  app.post("/api/adjustments", handleCreateAdjustment);
  app.put("/api/adjustments/:id", handleUpdateAdjustment);
  app.delete("/api/adjustments/:id", handleDeleteAdjustment);

  // Move history routes
  app.get("/api/move-history", handleGetMoveHistory);
  app.post("/api/move-history", handleAddMovement);
  app.get("/api/move-history/stats", handleGetMovementStats);

  // Notification routes
  app.get("/api/notifications", handleGetNotifications);
  app.get("/api/notifications/:id", handleGetNotification);
  app.get("/api/notifications/stats/overview", handleGetNotificationStats);
  app.get("/api/notifications/stats/bulk", handleBulkNotificationStats);
  app.get("/api/notification-settings/:userId", handleGetNotificationSettings);
  app.put("/api/notification-settings/:userId", handleUpdateNotificationSetting);
  app.post("/api/notifications/send-test", handleSendTestNotification);

  return app;
}
