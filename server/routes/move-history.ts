import { RequestHandler } from "express";

interface MovementLog {
  _id: string;
  reference: string;
  type: "IN" | "OUT" | "TRANSFER" | "ADJUSTMENT";
  date: Date;
  productId: string;
  fromLocation: string;
  toLocation: string;
  quantity: number;
  status: string;
  contact: string;
  responsibility?: string;
  createdAt?: Date;
}

let movements: MovementLog[] = [
  {
    _id: "1",
    reference: "WH/IN/0001",
    type: "IN",
    date: new Date(new Date().getTime() - 24 * 60 * 60 * 1000),
    productId: "PROD-001",
    fromLocation: "Vendor",
    toLocation: "WH/RACK-A1",
    quantity: 100,
    status: "Done",
    contact: "Acme Interior",
  },
  {
    _id: "2",
    reference: "WH/OUT/0001",
    type: "OUT",
    date: new Date(),
    productId: "PROD-001",
    fromLocation: "WH/RACK-A1",
    toLocation: "Customer",
    quantity: -50,
    status: "Done",
    contact: "XYZ Trading",
  },
  {
    _id: "3",
    reference: "TRF/0001",
    type: "TRANSFER",
    date: new Date(),
    productId: "PROD-002",
    fromLocation: "WH/RACK-A2",
    toLocation: "WH/RACK-B1",
    quantity: 25,
    status: "Done",
    contact: "Internal",
  },
];

export const handleGetMoveHistory: RequestHandler = async (req, res) => {
  try {
    const { type, status, startDate, endDate, productId } = req.query;

    let filtered = [...movements];

    if (type) {
      filtered = filtered.filter((m) => m.type === type);
    }

    if (status) {
      filtered = filtered.filter((m) => m.status === status);
    }

    if (productId) {
      filtered = filtered.filter((m) => m.productId === productId);
    }

    if (startDate && endDate) {
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      filtered = filtered.filter(
        (m) => new Date(m.date) >= start && new Date(m.date) <= end
      );
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch move history" });
  }
};

export const handleAddMovement: RequestHandler = async (req, res) => {
  try {
    const {
      reference,
      type,
      date,
      productId,
      fromLocation,
      toLocation,
      quantity,
      status,
      contact,
    } = req.body;

    if (
      !reference ||
      !type ||
      !productId ||
      !fromLocation ||
      !toLocation ||
      quantity === undefined
    ) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const newMovement: MovementLog = {
      _id: Date.now().toString(),
      reference,
      type,
      date: new Date(date) || new Date(),
      productId,
      fromLocation,
      toLocation,
      quantity,
      status: status || "Done",
      contact: contact || "System",
      createdAt: new Date(),
    };

    movements.push(newMovement);
    res.status(201).json(newMovement);
  } catch (error) {
    res.status(500).json({ message: "Failed to add movement" });
  }
};

export const handleGetMovementStats: RequestHandler = async (req, res) => {
  try {
    const stats = {
      totalMovements: movements.length,
      inMovements: movements.filter((m) => m.type === "IN").length,
      outMovements: movements.filter((m) => m.type === "OUT").length,
      transfers: movements.filter((m) => m.type === "TRANSFER").length,
      adjustments: movements.filter((m) => m.type === "ADJUSTMENT").length,
      totalQuantityIn: movements
        .filter((m) => m.type === "IN")
        .reduce((sum, m) => sum + m.quantity, 0),
      totalQuantityOut: movements
        .filter((m) => m.type === "OUT")
        .reduce((sum, m) => sum + Math.abs(m.quantity), 0),
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch movement stats" });
  }
};
