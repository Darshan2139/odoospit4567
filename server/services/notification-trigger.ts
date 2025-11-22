import { NotificationEventType } from "@shared/types";
import { sendEmail } from "./email-service";
import { getEmailTemplate } from "./email-templates";
import { logNotification } from "./notification-logger";

interface NotificationOptions {
  eventType: NotificationEventType;
  recipientEmail: string;
  templateData: Record<string, any>;
}

export const triggerNotification = async (options: NotificationOptions): Promise<boolean> => {
  try {
    const { eventType, recipientEmail, templateData } = options;

    // Get email template
    const template = getEmailTemplate(eventType, templateData);

    // Send email
    const sent = await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });

    // Log notification
    await logNotification(
      eventType,
      recipientEmail,
      template.subject,
      template.htmlContent,
      template.textContent,
      sent ? "sent" : "failed",
      sent ? undefined : "Failed to send email"
    );

    return sent;
  } catch (error) {
    console.error(`Error triggering notification for ${options.eventType}:`, error);
    return false;
  }
};

export const triggerBulkNotifications = async (
  notifications: NotificationOptions[]
): Promise<{ succeeded: number; failed: number }> => {
  let succeeded = 0;
  let failed = 0;

  for (const notification of notifications) {
    const sent = await triggerNotification(notification);
    if (sent) {
      succeeded++;
    } else {
      failed++;
    }
    // Small delay to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return { succeeded, failed };
};

// Helper functions for common notification scenarios

export const notifyReceiptAssigned = async (
  staffEmail: string,
  staffName: string,
  reference: string,
  contact: string,
  warehouse: string,
  scheduleDate: string,
  itemCount: number,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "receipt_assigned",
    recipientEmail: staffEmail,
    templateData: {
      staffName,
      reference,
      contact,
      warehouse,
      scheduleDate,
      itemCount,
      dashboardUrl,
    },
  });
};

export const notifyReceiptReminder = async (
  staffEmail: string,
  staffName: string,
  reference: string,
  contact: string,
  scheduleDate: string,
  daysPending: number,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "receipt_reminder",
    recipientEmail: staffEmail,
    templateData: {
      staffName,
      reference,
      contact,
      scheduleDate,
      daysPending,
      dashboardUrl,
    },
  });
};

export const notifyDeliveryAssigned = async (
  staffEmail: string,
  staffName: string,
  reference: string,
  contact: string,
  address: string,
  scheduleDate: string,
  itemCount: number,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "delivery_assigned",
    recipientEmail: staffEmail,
    templateData: {
      staffName,
      reference,
      contact,
      address,
      scheduleDate,
      itemCount,
      dashboardUrl,
    },
  });
};

export const notifyDeliveryWaiting = async (
  managerEmail: string,
  managerName: string,
  reference: string,
  contact: string,
  scheduleDate: string,
  missingItems: Array<{ name: string; required: number; available: number }>,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "delivery_waiting",
    recipientEmail: managerEmail,
    templateData: {
      managerName,
      reference,
      contact,
      scheduleDate,
      missingItems,
      dashboardUrl,
    },
  });
};

export const notifyDeliveryReady = async (
  staffEmail: string,
  staffName: string,
  reference: string,
  contact: string,
  itemCount: number,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "delivery_ready",
    recipientEmail: staffEmail,
    templateData: {
      staffName,
      reference,
      contact,
      itemCount,
      dashboardUrl,
    },
  });
};

export const notifyStockLow = async (
  managerEmail: string,
  managerName: string,
  productName: string,
  sku: string,
  warehouse: string,
  location: string,
  currentStock: number,
  reorderLevel: number,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "stock_low",
    recipientEmail: managerEmail,
    templateData: {
      managerName,
      productName,
      sku,
      warehouse,
      location,
      currentStock,
      reorderLevel,
      dashboardUrl,
    },
  });
};

export const notifyStockOut = async (
  managerEmail: string,
  managerName: string,
  productName: string,
  sku: string,
  warehouse: string,
  location: string,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "stock_out",
    recipientEmail: managerEmail,
    templateData: {
      managerName,
      productName,
      sku,
      warehouse,
      location,
      dashboardUrl,
    },
  });
};

export const notifyStockAdjustment = async (
  managerEmail: string,
  managerName: string,
  reference: string,
  productName: string,
  location: string,
  systemCount: number,
  physicalCount: number,
  adjustment: number,
  reason: string,
  dashboardUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "stock_adjustment",
    recipientEmail: managerEmail,
    templateData: {
      managerName,
      reference,
      productName,
      location,
      systemCount,
      physicalCount,
      adjustment,
      reason,
      dashboardUrl,
    },
  });
};

export const notifyAccountCreated = async (
  userEmail: string,
  userName: string,
  loginId: string,
  role: "warehouse-staff" | "inventory-manager",
  loginUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "account_created",
    recipientEmail: userEmail,
    templateData: {
      userName,
      loginId,
      role,
      email: userEmail,
      loginUrl,
    },
  });
};

export const notifyPasswordReset = async (
  userEmail: string,
  userName: string,
  loginUrl: string
): Promise<boolean> => {
  return triggerNotification({
    eventType: "password_reset",
    recipientEmail: userEmail,
    templateData: {
      userName,
      loginUrl,
    },
  });
};

export const notifyOTPSent = async (
  userEmail: string,
  otp: string,
  expiryMinutes: number = 10
): Promise<boolean> => {
  return triggerNotification({
    eventType: "otp_sent",
    recipientEmail: userEmail,
    templateData: {
      otp,
      expiryMinutes,
    },
  });
};

export const notifyDailySummary = async (
  managerEmail: string,
  managerName: string,
  totalProducts: number,
  lowStockCount: number,
  outOfStockCount: number,
  receiptsProcessed: number,
  deliveriesCompleted: number,
  adjustmentsCount: number,
  dashboardUrl: string
): Promise<boolean> => {
  const date = new Date().toLocaleDateString();
  return triggerNotification({
    eventType: "daily_summary",
    recipientEmail: managerEmail,
    templateData: {
      managerName,
      date,
      totalProducts,
      lowStockCount,
      outOfStockCount,
      receiptsProcessed,
      deliveriesCompleted,
      adjustmentsCount,
      dashboardUrl,
    },
  });
};

export const notifyWeeklySummary = async (
  managerEmail: string,
  managerName: string,
  totalReceipts: number,
  totalDeliveries: number,
  totalAdjustments: number,
  totalTransfers: number,
  lowStockCount: number,
  dashboardUrl: string
): Promise<boolean> => {
  const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString();
  const weekEnd = new Date().toLocaleDateString();

  return triggerNotification({
    eventType: "weekly_summary",
    recipientEmail: managerEmail,
    templateData: {
      managerName,
      weekStart,
      weekEnd,
      totalReceipts,
      totalDeliveries,
      totalAdjustments,
      totalTransfers,
      lowStockCount,
      dashboardUrl,
    },
  });
};
