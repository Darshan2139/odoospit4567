export interface User {
  _id?: string;
  loginId: string;
  email: string;
  password?: string;
  role: "warehouse-staff" | "inventory-manager";
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Warehouse {
  _id?: string;
  name: string;
  shortCode: string;
  address: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Location {
  _id?: string;
  name: string;
  shortCode: string;
  warehouseId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Product {
  _id?: string;
  name: string;
  sku: string;
  unitCost: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Stock {
  _id?: string;
  productId: string;
  warehouseId: string;
  locationId: string;
  onHand: number;
  freeToUse: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OperationItem {
  _id?: string;
  productId: string;
  quantity: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Operation {
  _id?: string;
  reference: string;
  type: "IN" | "OUT" | "ADJUSTMENT" | "TRANSFER";
  fromWarehouse?: string;
  fromLocation?: string;
  toWarehouse?: string;
  toLocation?: string;
  contact: string;
  scheduleDate: Date;
  responsible: string;
  status: "Draft" | "Ready" | "Waiting" | "Done";
  items: OperationItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface MovementLog {
  _id?: string;
  operationId: string;
  reference: string;
  date: Date;
  contact: string;
  fromLocation: string;
  toLocation: string;
  productId: string;
  quantity: number;
  type: "IN" | "OUT";
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, "password">;
}

// Notification System Types
export type NotificationEventType =
  | "receipt_assigned"
  | "receipt_reminder"
  | "receipt_late"
  | "delivery_assigned"
  | "delivery_waiting"
  | "delivery_ready"
  | "delivery_done"
  | "delivery_late"
  | "stock_low"
  | "stock_out"
  | "stock_adjustment"
  | "transfer_assigned"
  | "account_created"
  | "password_reset"
  | "otp_sent"
  | "receipt_created"
  | "receipt_ready"
  | "receipt_approval"
  | "reorder_level"
  | "daily_summary"
  | "weekly_summary"
  | "movement_report";

export type NotificationRole = "warehouse-staff" | "inventory-manager" | "all";

export interface NotificationEvent {
  eventType: NotificationEventType;
  role: NotificationRole;
  recipients: string[]; // email addresses
  subject: string;
  data: Record<string, any>;
  timestamp: Date;
}

export interface NotificationLog {
  _id?: string;
  eventType: NotificationEventType;
  recipientEmail: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  status: "pending" | "sent" | "failed";
  error?: string;
  sentAt?: Date;
  createdAt?: Date;
}

export interface NotificationSettings {
  _id?: string;
  userId: string;
  eventType: NotificationEventType;
  enabled: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
