import { NotificationEventType } from "@shared/types";

interface TemplateData {
  [key: string]: any;
}

interface EmailTemplate {
  subject: string;
  htmlContent: string;
  textContent: string;
}

const generateBaseHTML = (content: string): string => {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #1e3a8a; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .header h1 { margin: 0; font-size: 24px; }
    .content { background-color: #f9fafb; padding: 20px; }
    .footer { background-color: #f3f4f6; padding: 15px; border-radius: 0 0 8px 8px; font-size: 12px; color: #666; text-align: center; }
    .badge { display: inline-block; padding: 5px 10px; border-radius: 4px; font-weight: bold; font-size: 12px; }
    .badge-draft { background-color: #e5e7eb; color: #374151; }
    .badge-ready { background-color: #dcfce7; color: #166534; }
    .badge-done { background-color: #dbeafe; color: #1e40af; }
    .badge-waiting { background-color: #fed7aa; color: #b45309; }
    .badge-low { background-color: #fecaca; color: #991b1b; }
    .section { margin: 15px 0; }
    .section-title { font-weight: bold; color: #1e3a8a; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e5e7eb; }
    th { background-color: #e5e7eb; font-weight: bold; }
    .cta-button { display: inline-block; background-color: #fbbf24; color: #1e3a8a; padding: 10px 20px; border-radius: 4px; text-decoration: none; font-weight: bold; }
    .highlight { background-color: #fef3c7; padding: 2px 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📦 StockMaster Notification</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>This is an automated notification from StockMaster Inventory Management System</p>
      <p>&copy; 2024 StockMaster. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
};

export const emailTemplates: Record<NotificationEventType, (data: TemplateData) => EmailTemplate> = {
  receipt_assigned: (data) => ({
    subject: `Receipt Assigned: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.staffName}</strong>,</p>
      <p>A new receipt has been assigned to you:</p>
      <div class="section">
        <div class="section-title">Receipt Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Supplier:</strong> ${data.contact}</p>
        <p><strong>Warehouse:</strong> ${data.warehouse}</p>
        <p><strong>Schedule Date:</strong> ${data.scheduleDate}</p>
        <p><strong>Status:</strong> <span class="badge badge-draft">Draft</span></p>
        <p><strong>Items:</strong> ${data.itemCount} item(s)</p>
      </div>
      <p>Please review and process this receipt when ready.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Receipt</a>
      </p>
    `),
    textContent: `Receipt Assigned: ${data.reference}\n\nHello ${data.staffName},\n\nA new receipt has been assigned to you:\n\nReference: ${data.reference}\nSupplier: ${data.contact}\nWarehouse: ${data.warehouse}\nSchedule Date: ${data.scheduleDate}\nItems: ${data.itemCount}\n\nPlease review and process this receipt when ready.\n\nView Receipt: ${data.dashboardUrl}`,
  }),

  receipt_reminder: (data) => ({
    subject: `Receipt Reminder: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.staffName}</strong>,</p>
      <p>This is a reminder about a pending receipt:</p>
      <div class="section">
        <div class="section-title">Receipt Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Supplier:</strong> ${data.contact}</p>
        <p><strong>Schedule Date:</strong> ${data.scheduleDate}</p>
        <p><strong>Days Pending:</strong> <span class="highlight">${data.daysPending}</span></p>
      </div>
      <p>Please process this receipt as soon as possible.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Process Receipt</a>
      </p>
    `),
    textContent: `Receipt Reminder: ${data.reference}\n\nHello ${data.staffName},\n\nThis is a reminder about a pending receipt:\n\nReference: ${data.reference}\nSupplier: ${data.contact}\nSchedule Date: ${data.scheduleDate}\nDays Pending: ${data.daysPending}\n\nPlease process this receipt as soon as possible.\n\nProcess Receipt: ${data.dashboardUrl}`,
  }),

  receipt_late: (data) => ({
    subject: `⚠️ Late Receipt Alert: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>A receipt is <span class="highlight">overdue</span>:</p>
      <div class="section">
        <div class="section-title">Receipt Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Supplier:</strong> ${data.contact}</p>
        <p><strong>Schedule Date:</strong> ${data.scheduleDate}</p>
        <p><strong>Days Late:</strong> <span class="highlight">${data.daysLate}</span></p>
        <p><strong>Responsible:</strong> ${data.responsible}</p>
      </div>
      <p>Please follow up on this receipt immediately.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Receipt</a>
      </p>
    `),
    textContent: `⚠️ Late Receipt Alert: ${data.reference}\n\nHello ${data.managerName},\n\nA receipt is overdue:\n\nReference: ${data.reference}\nSupplier: ${data.contact}\nSchedule Date: ${data.scheduleDate}\nDays Late: ${data.daysLate}\nResponsible: ${data.responsible}\n\nPlease follow up on this receipt immediately.\n\nView Receipt: ${data.dashboardUrl}`,
  }),

  delivery_assigned: (data) => ({
    subject: `Delivery Assigned: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.staffName}</strong>,</p>
      <p>A new delivery has been assigned to you:</p>
      <div class="section">
        <div class="section-title">Delivery Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Customer:</strong> ${data.contact}</p>
        <p><strong>Address:</strong> ${data.address}</p>
        <p><strong>Schedule Date:</strong> ${data.scheduleDate}</p>
        <p><strong>Status:</strong> <span class="badge badge-draft">Draft</span></p>
        <p><strong>Items:</strong> ${data.itemCount} item(s)</p>
      </div>
      <p>Please prepare and process this delivery when ready.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Delivery</a>
      </p>
    `),
    textContent: `Delivery Assigned: ${data.reference}\n\nHello ${data.staffName},\n\nA new delivery has been assigned to you:\n\nReference: ${data.reference}\nCustomer: ${data.contact}\nAddress: ${data.address}\nSchedule Date: ${data.scheduleDate}\nItems: ${data.itemCount}\n\nPlease prepare and process this delivery when ready.\n\nView Delivery: ${data.dashboardUrl}`,
  }),

  delivery_waiting: (data) => ({
    subject: `Delivery Waiting for Stock: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>A delivery is waiting for stock allocation:</p>
      <div class="section">
        <div class="section-title">Delivery Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Customer:</strong> ${data.contact}</p>
        <p><strong>Schedule Date:</strong> ${data.scheduleDate}</p>
        <p><strong>Status:</strong> <span class="badge badge-waiting">Waiting</span></p>
        <p><strong>Missing Items:</strong></p>
        <ul>
          ${data.missingItems.map((item: any) => `<li>${item.name} - Required: ${item.required}, Available: ${item.available}</li>`).join("")}
        </ul>
      </div>
      <p>Please arrange stock to fulfill this delivery.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Review Delivery</a>
      </p>
    `),
    textContent: `Delivery Waiting for Stock: ${data.reference}\n\nHello ${data.managerName},\n\nA delivery is waiting for stock allocation:\n\nReference: ${data.reference}\nCustomer: ${data.contact}\nSchedule Date: ${data.scheduleDate}\nMissing Items:\n${data.missingItems.map((item: any) => `- ${item.name}: Required ${item.required}, Available ${item.available}`).join("\n")}\n\nPlease arrange stock to fulfill this delivery.\n\nReview Delivery: ${data.dashboardUrl}`,
  }),

  delivery_ready: (data) => ({
    subject: `✅ Delivery Ready: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.staffName}</strong>,</p>
      <p>Your delivery is now ready for dispatch:</p>
      <div class="section">
        <div class="section-title">Delivery Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Customer:</strong> ${data.contact}</p>
        <p><strong>Status:</strong> <span class="badge badge-ready">Ready</span></p>
        <p><strong>Items:</strong> ${data.itemCount} item(s)</p>
      </div>
      <p>Please proceed with shipping the delivery to the customer.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Ship Delivery</a>
      </p>
    `),
    textContent: `✅ Delivery Ready: ${data.reference}\n\nHello ${data.staffName},\n\nYour delivery is now ready for dispatch:\n\nReference: ${data.reference}\nCustomer: ${data.contact}\nItems: ${data.itemCount}\n\nPlease proceed with shipping the delivery to the customer.\n\nShip Delivery: ${data.dashboardUrl}`,
  }),

  delivery_done: (data) => ({
    subject: `Delivery Completed: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>A delivery has been successfully completed:</p>
      <div class="section">
        <div class="section-title">Delivery Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Customer:</strong> ${data.contact}</p>
        <p><strong>Status:</strong> <span class="badge badge-done">Done</span></p>
        <p><strong>Items:</strong> ${data.itemCount} item(s)</p>
        <p><strong>Completed Date:</strong> ${data.completedDate}</p>
      </div>
      <p>Stock has been updated in the system.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Details</a>
      </p>
    `),
    textContent: `Delivery Completed: ${data.reference}\n\nHello ${data.managerName},\n\nA delivery has been successfully completed:\n\nReference: ${data.reference}\nCustomer: ${data.contact}\nItems: ${data.itemCount}\nCompleted Date: ${data.completedDate}\n\nStock has been updated in the system.\n\nView Details: ${data.dashboardUrl}`,
  }),

  delivery_late: (data) => ({
    subject: `⚠️ Late Delivery Alert: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>A delivery is <span class="highlight">overdue</span>:</p>
      <div class="section">
        <div class="section-title">Delivery Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Customer:</strong> ${data.contact}</p>
        <p><strong>Schedule Date:</strong> ${data.scheduleDate}</p>
        <p><strong>Days Late:</strong> <span class="highlight">${data.daysLate}</span></p>
        <p><strong>Current Status:</strong> <span class="badge badge-waiting">Waiting</span></p>
      </div>
      <p>Please prioritize this delivery immediately.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Delivery</a>
      </p>
    `),
    textContent: `⚠️ Late Delivery Alert: ${data.reference}\n\nHello ${data.managerName},\n\nA delivery is overdue:\n\nReference: ${data.reference}\nCustomer: ${data.contact}\nSchedule Date: ${data.scheduleDate}\nDays Late: ${data.daysLate}\n\nPlease prioritize this delivery immediately.\n\nView Delivery: ${data.dashboardUrl}`,
  }),

  stock_low: (data) => ({
    subject: `⚠️ Low Stock Alert: ${data.productName}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>Stock level is running low:</p>
      <div class="section">
        <div class="section-title">Stock Details</div>
        <p><strong>Product:</strong> ${data.productName}</p>
        <p><strong>SKU:</strong> ${data.sku}</p>
        <p><strong>Warehouse:</strong> ${data.warehouse}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>Current Stock:</strong> <span class="highlight">${data.currentStock}</span> units</p>
        <p><strong>Reorder Level:</strong> ${data.reorderLevel} units</p>
      </div>
      <p>Please consider placing a new order or conducting a stock adjustment.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Stock</a>
      </p>
    `),
    textContent: `⚠️ Low Stock Alert: ${data.productName}\n\nHello ${data.managerName},\n\nStock level is running low:\n\nProduct: ${data.productName}\nSKU: ${data.sku}\nWarehouse: ${data.warehouse}\nLocation: ${data.location}\nCurrent Stock: ${data.currentStock} units\nReorder Level: ${data.reorderLevel} units\n\nPlease consider placing a new order or conducting a stock adjustment.\n\nView Stock: ${data.dashboardUrl}`,
  }),

  stock_out: (data) => ({
    subject: `🔴 Out of Stock Alert: ${data.productName}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>Product is <span class="highlight">out of stock</span>:</p>
      <div class="section">
        <div class="section-title">Stock Details</div>
        <p><strong>Product:</strong> ${data.productName}</p>
        <p><strong>SKU:</strong> ${data.sku}</p>
        <p><strong>Warehouse:</strong> ${data.warehouse}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>Current Stock:</strong> <span class="highlight">0 units</span></p>
      </div>
      <p>Immediate action required. This product is unavailable for delivery.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Reorder Now</a>
      </p>
    `),
    textContent: `🔴 Out of Stock Alert: ${data.productName}\n\nHello ${data.managerName},\n\nProduct is out of stock:\n\nProduct: ${data.productName}\nSKU: ${data.sku}\nWarehouse: ${data.warehouse}\nLocation: ${data.location}\nCurrent Stock: 0 units\n\nImmediate action required. This product is unavailable for delivery.\n\nReorder Now: ${data.dashboardUrl}`,
  }),

  stock_adjustment: (data) => ({
    subject: `Stock Adjustment Created: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>A stock adjustment has been created:</p>
      <div class="section">
        <div class="section-title">Adjustment Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Product:</strong> ${data.productName}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>System Count:</strong> ${data.systemCount} units</p>
        <p><strong>Physical Count:</strong> ${data.physicalCount} units</p>
        <p><strong>Adjustment:</strong> ${data.adjustment > 0 ? "+" : ""}${data.adjustment} units</p>
        <p><strong>Reason:</strong> ${data.reason}</p>
        <p><strong>Status:</strong> <span class="badge badge-draft">Pending</span></p>
      </div>
      <p>Please review and approve this adjustment.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Review Adjustment</a>
      </p>
    `),
    textContent: `Stock Adjustment Created: ${data.reference}\n\nHello ${data.managerName},\n\nA stock adjustment has been created:\n\nReference: ${data.reference}\nProduct: ${data.productName}\nLocation: ${data.location}\nSystem Count: ${data.systemCount} units\nPhysical Count: ${data.physicalCount} units\nAdjustment: ${data.adjustment > 0 ? "+" : ""}${data.adjustment} units\nReason: ${data.reason}\n\nPlease review and approve this adjustment.\n\nReview Adjustment: ${data.dashboardUrl}`,
  }),

  transfer_assigned: (data) => ({
    subject: `Stock Transfer Assigned: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.staffName}</strong>,</p>
      <p>A stock transfer has been assigned to you:</p>
      <div class="section">
        <div class="section-title">Transfer Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>From Location:</strong> ${data.fromLocation}</p>
        <p><strong>To Location:</strong> ${data.toLocation}</p>
        <p><strong>Product:</strong> ${data.productName}</p>
        <p><strong>Quantity:</strong> ${data.quantity} units</p>
        <p><strong>Schedule Date:</strong> ${data.scheduleDate}</p>
      </div>
      <p>Please process this transfer when ready.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Transfer</a>
      </p>
    `),
    textContent: `Stock Transfer Assigned: ${data.reference}\n\nHello ${data.staffName},\n\nA stock transfer has been assigned to you:\n\nReference: ${data.reference}\nFrom Location: ${data.fromLocation}\nTo Location: ${data.toLocation}\nProduct: ${data.productName}\nQuantity: ${data.quantity} units\nSchedule Date: ${data.scheduleDate}\n\nPlease process this transfer when ready.\n\nView Transfer: ${data.dashboardUrl}`,
  }),

  account_created: (data) => ({
    subject: `Welcome to StockMaster`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.userName}</strong>,</p>
      <p>Your StockMaster account has been successfully created.</p>
      <div class="section">
        <div class="section-title">Account Information</div>
        <p><strong>Login ID:</strong> ${data.loginId}</p>
        <p><strong>Role:</strong> ${data.role === "warehouse-staff" ? "Warehouse Staff" : "Inventory Manager"}</p>
        <p><strong>Email:</strong> ${data.email}</p>
      </div>
      <p>You can now log in to the system with your credentials.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.loginUrl}" class="cta-button">Login to StockMaster</a>
      </p>
    `),
    textContent: `Welcome to StockMaster\n\nHello ${data.userName},\n\nYour StockMaster account has been successfully created.\n\nAccount Information:\nLogin ID: ${data.loginId}\nRole: ${data.role === "warehouse-staff" ? "Warehouse Staff" : "Inventory Manager"}\nEmail: ${data.email}\n\nYou can now log in to the system with your credentials.\n\nLogin to StockMaster: ${data.loginUrl}`,
  }),

  password_reset: (data) => ({
    subject: `Password Reset Confirmation`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.userName}</strong>,</p>
      <p>Your password has been successfully reset.</p>
      <div class="section">
        <p>You can now log in with your new password.</p>
      </div>
      <p>If you did not request this password reset, please contact your administrator immediately.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.loginUrl}" class="cta-button">Login Now</a>
      </p>
    `),
    textContent: `Password Reset Confirmation\n\nHello ${data.userName},\n\nYour password has been successfully reset.\n\nYou can now log in with your new password.\n\nIf you did not request this password reset, please contact your administrator immediately.\n\nLogin Now: ${data.loginUrl}`,
  }),

  otp_sent: (data) => ({
    subject: `Your OTP Code`,
    htmlContent: generateBaseHTML(`
      <p>Hello,</p>
      <p>Your one-time password (OTP) is:</p>
      <div class="section" style="text-align: center;">
        <p style="font-size: 32px; letter-spacing: 5px; font-weight: bold; color: #1e3a8a; background-color: #e0e7ff; padding: 20px; border-radius: 8px;">${data.otp}</p>
        <p style="color: #666;">This code will expire in ${data.expiryMinutes} minutes</p>
      </div>
      <p>Do not share this code with anyone.</p>
    `),
    textContent: `Your OTP Code\n\nYour one-time password (OTP) is:\n\n${data.otp}\n\nThis code will expire in ${data.expiryMinutes} minutes\n\nDo not share this code with anyone.`,
  }),

  receipt_created: (data) => ({
    subject: `New Receipt Created: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>A new receipt has been created:</p>
      <div class="section">
        <div class="section-title">Receipt Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Supplier:</strong> ${data.contact}</p>
        <p><strong>Warehouse:</strong> ${data.warehouse}</p>
        <p><strong>Created By:</strong> ${data.createdBy}</p>
        <p><strong>Items:</strong> ${data.itemCount} item(s)</p>
        <p><strong>Status:</strong> <span class="badge badge-draft">Draft</span></p>
      </div>
      <p>Please review this receipt for approval.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Review Receipt</a>
      </p>
    `),
    textContent: `New Receipt Created: ${data.reference}\n\nHello ${data.managerName},\n\nA new receipt has been created:\n\nReference: ${data.reference}\nSupplier: ${data.contact}\nWarehouse: ${data.warehouse}\nCreated By: ${data.createdBy}\nItems: ${data.itemCount}\n\nPlease review this receipt for approval.\n\nReview Receipt: ${data.dashboardUrl}`,
  }),

  receipt_ready: (data) => ({
    subject: `Receipt Ready for Approval: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>A receipt is ready for approval:</p>
      <div class="section">
        <div class="section-title">Receipt Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Supplier:</strong> ${data.contact}</p>
        <p><strong>Prepared By:</strong> ${data.preparedBy}</p>
        <p><strong>Items:</strong> ${data.itemCount} item(s)</p>
        <p><strong>Status:</strong> <span class="badge badge-ready">Ready</span></p>
      </div>
      <p>Please review and approve to complete this receipt.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Approve Receipt</a>
      </p>
    `),
    textContent: `Receipt Ready for Approval: ${data.reference}\n\nHello ${data.managerName},\n\nA receipt is ready for approval:\n\nReference: ${data.reference}\nSupplier: ${data.contact}\nPrepared By: ${data.preparedBy}\nItems: ${data.itemCount}\n\nPlease review and approve to complete this receipt.\n\nApprove Receipt: ${data.dashboardUrl}`,
  }),

  receipt_approval: (data) => ({
    subject: `Receipt Approved: ${data.reference}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.staffName}</strong>,</p>
      <p>Your receipt has been approved:</p>
      <div class="section">
        <div class="section-title">Receipt Details</div>
        <p><strong>Reference:</strong> ${data.reference}</p>
        <p><strong>Supplier:</strong> ${data.contact}</p>
        <p><strong>Approved By:</strong> ${data.approvedBy}</p>
        <p><strong>Status:</strong> <span class="badge badge-done">Done</span></p>
      </div>
      <p>Stock has been updated in the system.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Details</a>
      </p>
    `),
    textContent: `Receipt Approved: ${data.reference}\n\nHello ${data.staffName},\n\nYour receipt has been approved:\n\nReference: ${data.reference}\nSupplier: ${data.contact}\nApproved By: ${data.approvedBy}\n\nStock has been updated in the system.\n\nView Details: ${data.dashboardUrl}`,
  }),

  reorder_level: (data) => ({
    subject: `Reorder Level Reached: ${data.productName}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>Reorder level has been reached for a product:</p>
      <div class="section">
        <div class="section-title">Product Details</div>
        <p><strong>Product:</strong> ${data.productName}</p>
        <p><strong>SKU:</strong> ${data.sku}</p>
        <p><strong>Current Stock:</strong> ${data.currentStock} units</p>
        <p><strong>Reorder Level:</strong> <span class="highlight">${data.reorderLevel}</span> units</p>
        <p><strong>Reorder Quantity:</strong> ${data.reorderQuantity} units</p>
      </div>
      <p>Please place a purchase order to replenish stock.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">Create Receipt</a>
      </p>
    `),
    textContent: `Reorder Level Reached: ${data.productName}\n\nHello ${data.managerName},\n\nReorder level has been reached for a product:\n\nProduct: ${data.productName}\nSKU: ${data.sku}\nCurrent Stock: ${data.currentStock} units\nReorder Level: ${data.reorderLevel} units\nReorder Quantity: ${data.reorderQuantity} units\n\nPlease place a purchase order to replenish stock.\n\nCreate Receipt: ${data.dashboardUrl}`,
  }),

  daily_summary: (data) => ({
    subject: `Daily Inventory Summary - ${data.date}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>Here is your daily inventory summary:</p>
      <div class="section">
        <div class="section-title">Daily Statistics</div>
        <p><strong>Total Products:</strong> ${data.totalProducts}</p>
        <p><strong>Low Stock Items:</strong> <span class="highlight">${data.lowStockCount}</span></p>
        <p><strong>Out of Stock Items:</strong> <span class="highlight">${data.outOfStockCount}</span></p>
        <p><strong>Receipts Processed:</strong> ${data.receiptsProcessed}</p>
        <p><strong>Deliveries Completed:</strong> ${data.deliveriesCompleted}</p>
        <p><strong>Stock Adjustments:</strong> ${data.adjustmentsCount}</p>
      </div>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Dashboard</a>
      </p>
    `),
    textContent: `Daily Inventory Summary - ${data.date}\n\nHello ${data.managerName},\n\nHere is your daily inventory summary:\n\nDaily Statistics:\nTotal Products: ${data.totalProducts}\nLow Stock Items: ${data.lowStockCount}\nOut of Stock Items: ${data.outOfStockCount}\nReceipts Processed: ${data.receiptsProcessed}\nDeliveries Completed: ${data.deliveriesCompleted}\nStock Adjustments: ${data.adjustmentsCount}\n\nView Dashboard: ${data.dashboardUrl}`,
  }),

  weekly_summary: (data) => ({
    subject: `Weekly Inventory Summary - ${data.weekStart} to ${data.weekEnd}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>Here is your weekly inventory summary:</p>
      <div class="section">
        <div class="section-title">Weekly Statistics</div>
        <p><strong>Period:</strong> ${data.weekStart} to ${data.weekEnd}</p>
        <p><strong>Total Receipts:</strong> ${data.totalReceipts}</p>
        <p><strong>Total Deliveries:</strong> ${data.totalDeliveries}</p>
        <p><strong>Stock Adjustments:</strong> ${data.totalAdjustments}</p>
        <p><strong>Internal Transfers:</strong> ${data.totalTransfers}</p>
        <p><strong>Current Low Stock Items:</strong> <span class="highlight">${data.lowStockCount}</span></p>
      </div>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.dashboardUrl}" class="cta-button">View Reports</a>
      </p>
    `),
    textContent: `Weekly Inventory Summary - ${data.weekStart} to ${data.weekEnd}\n\nHello ${data.managerName},\n\nHere is your weekly inventory summary:\n\nPeriod: ${data.weekStart} to ${data.weekEnd}\nTotal Receipts: ${data.totalReceipts}\nTotal Deliveries: ${data.totalDeliveries}\nStock Adjustments: ${data.totalAdjustments}\nInternal Transfers: ${data.totalTransfers}\nCurrent Low Stock Items: ${data.lowStockCount}\n\nView Reports: ${data.dashboardUrl}`,
  }),

  movement_report: (data) => ({
    subject: `Movement Report Ready: ${data.reportName}`,
    htmlContent: generateBaseHTML(`
      <p>Hello <strong>${data.managerName}</strong>,</p>
      <p>Your movement report is ready:</p>
      <div class="section">
        <div class="section-title">Report Details</div>
        <p><strong>Report Name:</strong> ${data.reportName}</p>
        <p><strong>Period:</strong> ${data.startDate} to ${data.endDate}</p>
        <p><strong>Total Movements:</strong> ${data.totalMovements}</p>
        <p><strong>Generated At:</strong> ${data.generatedAt}</p>
      </div>
      <p>The report is available for download.</p>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${data.downloadUrl}" class="cta-button">Download Report</a>
      </p>
    `),
    textContent: `Movement Report Ready: ${data.reportName}\n\nHello ${data.managerName},\n\nYour movement report is ready:\n\nReport Details:\nReport Name: ${data.reportName}\nPeriod: ${data.startDate} to ${data.endDate}\nTotal Movements: ${data.totalMovements}\nGenerated At: ${data.generatedAt}\n\nThe report is available for download.\n\nDownload Report: ${data.downloadUrl}`,
  }),
};

export const getEmailTemplate = (
  eventType: NotificationEventType,
  data: TemplateData
): EmailTemplate => {
  const template = emailTemplates[eventType];
  if (!template) {
    return {
      subject: "StockMaster Notification",
      htmlContent: "Notification",
      textContent: "Notification",
    };
  }
  return template(data);
};
