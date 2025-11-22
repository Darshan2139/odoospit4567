import { NotificationLog, NotificationEventType } from "@shared/types";

let notificationLogs: NotificationLog[] = [];

export const logNotification = async (
  eventType: NotificationEventType,
  recipientEmail: string,
  subject: string,
  htmlContent: string,
  textContent: string,
  status: "pending" | "sent" | "failed" = "pending",
  error?: string
): Promise<NotificationLog> => {
  const log: NotificationLog = {
    _id: Math.random().toString(36).substr(2, 9),
    eventType,
    recipientEmail,
    subject,
    htmlContent,
    textContent,
    status,
    error,
    sentAt: status === "sent" ? new Date() : undefined,
    createdAt: new Date(),
  };

  notificationLogs.push(log);

  // Keep only last 10000 notifications in memory
  if (notificationLogs.length > 10000) {
    notificationLogs = notificationLogs.slice(-10000);
  }

  console.log(`Notification logged: ${eventType} -> ${recipientEmail}`);
  return log;
};

export const getNotificationLogs = (
  filters?: {
    eventType?: NotificationEventType;
    recipientEmail?: string;
    status?: "pending" | "sent" | "failed";
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }
): { logs: NotificationLog[]; total: number } => {
  let filtered = [...notificationLogs];

  if (filters?.eventType) {
    filtered = filtered.filter((log) => log.eventType === filters.eventType);
  }

  if (filters?.recipientEmail) {
    filtered = filtered.filter((log) =>
      log.recipientEmail.toLowerCase().includes(filters.recipientEmail!.toLowerCase())
    );
  }

  if (filters?.status) {
    filtered = filtered.filter((log) => log.status === filters.status);
  }

  if (filters?.startDate) {
    filtered = filtered.filter((log) => log.createdAt! >= filters.startDate!);
  }

  if (filters?.endDate) {
    filtered = filtered.filter((log) => log.createdAt! <= filters.endDate!);
  }

  // Sort by most recent first
  filtered.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));

  const total = filtered.length;
  const limit = filters?.limit || 50;
  const offset = filters?.offset || 0;

  return {
    logs: filtered.slice(offset, offset + limit),
    total,
  };
};

export const getNotificationLog = (id: string): NotificationLog | undefined => {
  return notificationLogs.find((log) => log._id === id);
};

export const getNotificationStats = (): {
  totalSent: number;
  totalFailed: number;
  totalPending: number;
  byEventType: Record<NotificationEventType, number>;
} => {
  const stats = {
    totalSent: 0,
    totalFailed: 0,
    totalPending: 0,
    byEventType: {} as Record<NotificationEventType, number>,
  };

  notificationLogs.forEach((log) => {
    if (log.status === "sent") stats.totalSent++;
    else if (log.status === "failed") stats.totalFailed++;
    else stats.totalPending++;

    stats.byEventType[log.eventType] = (stats.byEventType[log.eventType] || 0) + 1;
  });

  return stats;
};

export const getAllNotifications = (): NotificationLog[] => {
  return [...notificationLogs];
};
