/**
 * Validation utilities for common form validations
 */

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): string | null => {
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter";
  }
  if (!/[!@#$%^&*]/.test(password)) {
    return "Password must contain at least one special character (!@#$%^&*)";
  }
  return null;
};

export const validateLoginId = (loginId: string): string | null => {
  if (loginId.length < 6 || loginId.length > 12) {
    return "Login ID must be between 6 and 12 characters";
  }
  return null;
};

export const validateSKU = (sku: string): boolean => {
  return sku.trim().length > 0 && sku.trim().length <= 50;
};

export const validateProductName = (name: string): boolean => {
  return name.trim().length > 0 && name.trim().length <= 100;
};

export const validateWarehouseName = (name: string): boolean => {
  return name.trim().length > 0 && name.trim().length <= 100;
};

export const validateLocationName = (name: string): boolean => {
  return name.trim().length > 0 && name.trim().length <= 100;
};

export const validateShortCode = (code: string): boolean => {
  return code.trim().length > 0 && code.trim().length <= 20;
};

export const validateAddress = (address: string): boolean => {
  return address.trim().length > 0 && address.trim().length <= 200;
};

export const validateQuantity = (quantity: number): boolean => {
  return Number.isInteger(quantity) && quantity >= 0;
};

export const validateUnitCost = (cost: number): boolean => {
  return typeof cost === "number" && cost >= 0;
};

export const validateContact = (contact: string): boolean => {
  return contact.trim().length > 0 && contact.trim().length <= 100;
};

export const validateScheduleDate = (date: Date | string): boolean => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj instanceof Date && !isNaN(dateObj.getTime());
};

export const validatePhysicalCount = (
  systemCount: number,
  physicalCount: number
): boolean => {
  return (
    Number.isInteger(systemCount) &&
    Number.isInteger(physicalCount) &&
    systemCount >= 0 &&
    physicalCount >= 0
  );
};

/**
 * Error message formatting utilities
 */

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    return (error as any).message;
  }
  return "An unexpected error occurred";
};

export const getApiErrorMessage = (status: number): string => {
  switch (status) {
    case 400:
      return "Invalid request. Please check your input.";
    case 401:
      return "You are not authorized. Please log in again.";
    case 403:
      return "You don't have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "This record already exists.";
    case 500:
      return "Server error. Please try again later.";
    case 503:
      return "Service unavailable. Please try again later.";
    default:
      return "An error occurred. Please try again.";
  }
};

/**
 * Form data validation
 */

export interface ReceiptValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateReceiptForm = (data: {
  toLocation?: string;
  contact?: string;
  scheduleDate?: Date | string;
  items?: Array<{ productId?: string; quantity?: number }>;
}): ReceiptValidation => {
  const errors: Record<string, string> = {};

  if (!data.toLocation || !validateLocationName(data.toLocation)) {
    errors.toLocation = "Location is required";
  }

  if (!data.contact || !validateContact(data.contact)) {
    errors.contact = "Contact is required";
  }

  if (!data.scheduleDate || !validateScheduleDate(data.scheduleDate)) {
    errors.scheduleDate = "Valid schedule date is required";
  }

  if (!data.items || data.items.length === 0) {
    errors.items = "At least one item is required";
  } else {
    data.items.forEach((item, index) => {
      if (!item.productId) {
        errors[`items_${index}_productId`] = "Product ID is required";
      }
      if (!item.quantity || !validateQuantity(item.quantity)) {
        errors[`items_${index}_quantity`] = "Valid quantity is required";
      }
    });
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export interface DeliveryValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateDeliveryForm = (data: {
  fromLocation?: string;
  toWarehouse?: string;
  contact?: string;
  scheduleDate?: Date | string;
  items?: Array<{ productId?: string; quantity?: number }>;
}): DeliveryValidation => {
  const errors: Record<string, string> = {};

  if (!data.fromLocation || !validateLocationName(data.fromLocation)) {
    errors.fromLocation = "From location is required";
  }

  if (!data.toWarehouse || !validateWarehouseName(data.toWarehouse)) {
    errors.toWarehouse = "To warehouse is required";
  }

  if (!data.contact || !validateContact(data.contact)) {
    errors.contact = "Contact is required";
  }

  if (!data.scheduleDate || !validateScheduleDate(data.scheduleDate)) {
    errors.scheduleDate = "Valid schedule date is required";
  }

  if (!data.items || data.items.length === 0) {
    errors.items = "At least one item is required";
  } else {
    data.items.forEach((item, index) => {
      if (!item.productId) {
        errors[`items_${index}_productId`] = "Product ID is required";
      }
      if (!item.quantity || !validateQuantity(item.quantity)) {
        errors[`items_${index}_quantity`] = "Valid quantity is required";
      }
    });
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export interface ProductValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateProductForm = (data: {
  name?: string;
  sku?: string;
  unitCost?: number;
}): ProductValidation => {
  const errors: Record<string, string> = {};

  if (!data.name || !validateProductName(data.name)) {
    errors.name = "Product name is required";
  }

  if (!data.sku || !validateSKU(data.sku)) {
    errors.sku = "Valid SKU is required";
  }

  if (data.unitCost === undefined || !validateUnitCost(data.unitCost)) {
    errors.unitCost = "Valid unit cost is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export interface WarehouseValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateWarehouseForm = (data: {
  name?: string;
  shortCode?: string;
  address?: string;
}): WarehouseValidation => {
  const errors: Record<string, string> = {};

  if (!data.name || !validateWarehouseName(data.name)) {
    errors.name = "Warehouse name is required";
  }

  if (!data.shortCode || !validateShortCode(data.shortCode)) {
    errors.shortCode = "Valid short code is required";
  }

  if (!data.address || !validateAddress(data.address)) {
    errors.address = "Valid address is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export interface LocationValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateLocationForm = (data: {
  name?: string;
  shortCode?: string;
  warehouseId?: string;
}): LocationValidation => {
  const errors: Record<string, string> = {};

  if (!data.name || !validateLocationName(data.name)) {
    errors.name = "Location name is required";
  }

  if (!data.shortCode || !validateShortCode(data.shortCode)) {
    errors.shortCode = "Valid short code is required";
  }

  if (!data.warehouseId) {
    errors.warehouseId = "Warehouse is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
