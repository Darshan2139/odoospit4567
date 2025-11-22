import { RequestHandler } from "express";

interface AdjustmentItem {
  _id?: string;
  productId: string;
  quantity: number;
}

interface Adjustment {
  _id: string;
  reference: string;
  productId: string;
  warehouseId: string;
  locationId: string;
  systemCount: number;
  physicalCount: number;
  adjustmentQty: number;
  reason: string;
  createdBy: string;
  status: "Pending" | "Approved" | "Applied";
  createdAt: Date;
  updatedAt: Date;
}

let adjustments: Adjustment[] = [];
let autoIncrementId = 1;

export const handleGetAdjustments: RequestHandler = async (req, res) => {
  try {
    res.json(adjustments);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch adjustments" });
  }
};

export const handleGetAdjustment: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const adjustment = adjustments.find((a) => a._id === id);

    if (!adjustment) {
      res.status(404).json({ message: "Adjustment not found" });
      return;
    }

    res.json(adjustment);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch adjustment" });
  }
};

export const handleCreateAdjustment: RequestHandler = async (req, res) => {
  try {
    const {
      productId,
      warehouseId,
      locationId,
      systemCount,
      physicalCount,
      reason,
    } = req.body;

    if (
      !productId ||
      !warehouseId ||
      !locationId ||
      systemCount === undefined ||
      physicalCount === undefined
    ) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const adjustmentQty = physicalCount - systemCount;
    const reference = `ADJ-${String(autoIncrementId).padStart(4, "0")}`;
    autoIncrementId++;

    const newAdjustment: Adjustment = {
      _id: Date.now().toString(),
      reference,
      productId,
      warehouseId,
      locationId,
      systemCount,
      physicalCount,
      adjustmentQty,
      reason: reason || "Manual adjustment",
      createdBy: "current-user",
      status: "Pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    adjustments.push(newAdjustment);
    res.status(201).json(newAdjustment);
  } catch (error) {
    res.status(500).json({ message: "Failed to create adjustment" });
  }
};

export const handleUpdateAdjustment: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const adjustment = adjustments.find((a) => a._id === id);

    if (!adjustment) {
      res.status(404).json({ message: "Adjustment not found" });
      return;
    }

    if (status) {
      adjustment.status = status;
    }
    adjustment.updatedAt = new Date();

    res.json(adjustment);
  } catch (error) {
    res.status(500).json({ message: "Failed to update adjustment" });
  }
};

export const handleDeleteAdjustment: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const index = adjustments.findIndex((a) => a._id === id);

    if (index === -1) {
      res.status(404).json({ message: "Adjustment not found" });
      return;
    }

    const deleted = adjustments.splice(index, 1)[0];
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: "Failed to delete adjustment" });
  }
};
