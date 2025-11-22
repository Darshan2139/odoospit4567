import { RequestHandler } from "express";
import { Operation } from "@shared/types";

let receipts: Operation[] = [
  {
    _id: "1",
    reference: "WH/IN/0001",
    type: "IN",
    fromWarehouse: "vendor",
    toWarehouse: "WH",
    toLocation: "StockA1",
    contact: "acme interior",
    scheduleDate: new Date("2025-01-15"),
    responsible: "staff1",
    status: "Ready",
    items: [{ _id: "i1", productId: "1", quantity: 10 }],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: "2",
    reference: "WH/IN/0002",
    type: "IN",
    fromWarehouse: "vendor",
    toWarehouse: "WH",
    toLocation: "StockA1",
    contact: "acme interior",
    scheduleDate: new Date("2025-01-16"),
    responsible: "staff1",
    status: "Draft",
    items: [{ _id: "i2", productId: "2", quantity: 5 }],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

let autoIncrementId = 3;

export const handleGetReceipts: RequestHandler = async (req, res) => {
  try {
    res.json(
      receipts.map((r) => ({
        _id: r._id,
        reference: r.reference,
        from: r.fromWarehouse,
        to: r.toLocation,
        contact: r.contact,
        scheduleDate: r.scheduleDate.toISOString().split("T")[0],
        status: r.status,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch receipts" });
  }
};

export const handleGetReceipt: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const receipt = receipts.find((r) => r._id === id);

    if (!receipt) {
      res.status(404).json({ message: "Receipt not found" });
      return;
    }

    res.json(receipt);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch receipt" });
  }
};

export const handleCreateReceipt: RequestHandler = async (req, res) => {
  try {
    const { fromWarehouse, toLocation, contact, scheduleDate, items } = req.body;

    if (!toLocation || !contact || !scheduleDate) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const warehouseCode = "WH";
    const reference = `${warehouseCode}/IN/${String(autoIncrementId).padStart(4, "0")}`;
    autoIncrementId++;

    const newReceipt: Operation = {
      _id: Date.now().toString(),
      reference,
      type: "IN",
      fromWarehouse: fromWarehouse || "vendor",
      toWarehouse: "WH",
      toLocation,
      contact,
      scheduleDate: new Date(scheduleDate),
      responsible: "current-user",
      status: "Draft",
      items: items || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    receipts.push(newReceipt);
    res.status(201).json(newReceipt);
  } catch (error) {
    res.status(500).json({ message: "Failed to create receipt" });
  }
};

export const handleUpdateReceipt: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { contact, scheduleDate, items, status } = req.body;

    const receipt = receipts.find((r) => r._id === id);

    if (!receipt) {
      res.status(404).json({ message: "Receipt not found" });
      return;
    }

    if (contact) receipt.contact = contact;
    if (scheduleDate) receipt.scheduleDate = new Date(scheduleDate);
    if (items) receipt.items = items;
    if (status) receipt.status = status;
    receipt.updatedAt = new Date();

    res.json(receipt);
  } catch (error) {
    res.status(500).json({ message: "Failed to update receipt" });
  }
};

export const handleValidateReceipt: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const receipt = receipts.find((r) => r._id === id);

    if (!receipt) {
      res.status(404).json({ message: "Receipt not found" });
      return;
    }

    if (receipt.status === "Draft") {
      receipt.status = "Ready";
    } else if (receipt.status === "Ready") {
      receipt.status = "Done";
    }

    receipt.updatedAt = new Date();

    res.json(receipt);
  } catch (error) {
    res.status(500).json({ message: "Failed to validate receipt" });
  }
};

export const handleDeleteReceipt: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const index = receipts.findIndex((r) => r._id === id);

    if (index === -1) {
      res.status(404).json({ message: "Receipt not found" });
      return;
    }

    const deleted = receipts.splice(index, 1)[0];
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: "Failed to delete receipt" });
  }
};
