import { RequestHandler } from "express";
import {
  logNotification,
  getNotificationLogs,
  getNotificationLog,
  getNotificationStats,
} from "../services/notification-logger";
import { sendEmail } from "../services/email-service";
import { getEmailTemplate } from "../services/email-templates";
import { NotificationEventType, NotificationSettings } from "@shared/types";

// In-memory storage for notification settings
let notificationSettings: Map<string, NotificationSettings[]> = new Map();

// Default notification settings for new users
const defaultSettings: Record<NotificationEventType, boolean> = {
  receipt_assigned: true,
  receipt_reminder: true,
  receipt_late: true,
  delivery_assigned: true,
  delivery_waiting: true,
  delivery_ready: true,
  delivery_done: true,
  delivery_late: true,
  stock_low: true,
  stock_out: true,
  stock_adjustment: true,
  transfer_assigned: true,
  account_created: true,
  password_reset: true,
  otp_sent: true,
  receipt_created: true,
  receipt_ready: true,
  receipt_approval: true,
  reorder_level: true,
  daily_summary: true,
  weekly_summary: true,
  movement_report: true,
};

export const handleGetNotifications: RequestHandler = (req, res) => {
  try {
    const eventType = req.query.eventType as NotificationEventType | undefined;
    const recipientEmail = req.query.recipientEmail as string | undefined;
    const status = req.query.status as "pending" | "sent" | "failed" | undefined;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

    const result = getNotificationLogs({
      eventType,
      recipientEmail,
      status,
      startDate,
      endDate,
      limit,
      offset,
    });

    res.json(result);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

export const handleGetNotification: RequestHandler = (req, res) => {
  try {
    const { id } = req.params;
    const notification = getNotificationLog(id);

    if (!notification) {
      res.status(404).json({ message: "Notification not found" });
      return;
    }

    res.json(notification);
  } catch (error) {
    console.error("Error fetching notification:", error);
    res.status(500).json({ message: "Failed to fetch notification" });
  }
};

export const handleGetNotificationStats: RequestHandler = (req, res) => {
  try {
    const stats = getNotificationStats();
    res.json(stats);
  } catch (error) {
    console.error("Error fetching notification stats:", error);
    res.status(500).json({ message: "Failed to fetch notification stats" });
  }
};

export const handleGetNotificationSettings: RequestHandler = (req, res) => {
  try {
    const { userId } = req.params;

    let settings = notificationSettings.get(userId);

    if (!settings) {
      // Create default settings for new user
      settings = Object.entries(defaultSettings).map(([eventType, enabled]) => ({
        _id: Math.random().toString(36).substr(2, 9),
        userId,
        eventType: eventType as NotificationEventType,
        enabled,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
      notificationSettings.set(userId, settings);
    }

    res.json(settings);
  } catch (error) {
    console.error("Error fetching notification settings:", error);
    res.status(500).json({ message: "Failed to fetch notification settings" });
  }
};

export const handleUpdateNotificationSetting: RequestHandler = (req, res) => {
  try {
    const { userId } = req.params;
    const { eventType, enabled } = req.body;

    if (!eventType) {
      res.status(400).json({ message: "eventType is required" });
      return;
    }

    let settings = notificationSettings.get(userId);

    if (!settings) {
      settings = Object.entries(defaultSettings).map(([et, e]) => ({
        _id: Math.random().toString(36).substr(2, 9),
        userId,
        eventType: et as NotificationEventType,
        enabled: e,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
      notificationSettings.set(userId, settings);
    }

    const settingIndex = settings.findIndex((s) => s.eventType === eventType);

    if (settingIndex >= 0) {
      settings[settingIndex].enabled = enabled;
      settings[settingIndex].updatedAt = new Date();
    }

    res.json(settings[settingIndex]);
  } catch (error) {
    console.error("Error updating notification setting:", error);
    res.status(500).json({ message: "Failed to update notification setting" });
  }
};

export const handleSendTestNotification: RequestHandler = async (req, res) => {
  try {
    const { recipientEmail, eventType } = req.body;

    if (!recipientEmail || !eventType) {
      res.status(400).json({ message: "recipientEmail and eventType are required" });
      return;
    }

    const testData = {
      recipientEmail,
      userName: "Test User",
      managerName: "Test Manager",
      staffName: "Test Staff",
      productName: "Test Product",
      sku: "TEST-001",
      warehouse: "Main Warehouse",
      location: "A1",
      reference: "WH/TEST/0001",
      contact: "Test Contact",
      currentStock: 15,
      reorderLevel: 10,
      dashboardUrl: "http://localhost:3000/dashboard",
      loginUrl: "http://localhost:3000/login",
      scheduleDate: new Date().toISOString(),
      systemCount: 20,
      physicalCount: 18,
      adjustment: -2,
      reason: "Test Adjustment",
      itemCount: 5,
      date: new Date().toLocaleDateString(),
      totalProducts: 100,
      lowStockCount: 5,
      outOfStockCount: 2,
      receiptsProcessed: 10,
      deliveriesCompleted: 8,
      adjustmentsCount: 3,
      weekStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      weekEnd: new Date().toLocaleDateString(),
      totalReceipts: 15,
      totalDeliveries: 20,
      totalAdjustments: 5,
      totalTransfers: 3,
      daysLate: 2,
      missingItems: [],
      otp: "123456",
      expiryMinutes: 10,
      loginId: "testuser",
      role: "warehouse-staff",
      email: recipientEmail,
    };

    const template = getEmailTemplate(eventType as NotificationEventType, testData);

    const sent = await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });

    await logNotification(
      eventType as NotificationEventType,
      recipientEmail,
      template.subject,
      template.htmlContent,
      template.textContent,
      sent ? "sent" : "failed",
      sent ? undefined : "Failed to send email"
    );

    res.json({
      message: sent ? "Test notification sent successfully" : "Failed to send test notification",
      sent,
    });
  } catch (error) {
    console.error("Error sending test notification:", error);
    res.status(500).json({ message: "Failed to send test notification" });
  }
};

export const handleBulkNotificationStats: RequestHandler = (req, res) => {
  try {
    const stats = getNotificationStats();
    res.json(stats);
  } catch (error) {
    console.error("Error fetching bulk notification stats:", error);
    res.status(500).json({ message: "Failed to fetch notification stats" });
  }
};
