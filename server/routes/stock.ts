import { RequestHandler } from "express";
import { Stock } from "@shared/types";

let stocks: Stock[] = [
  {
    _id: "1",
    productId: "1",
    warehouseId: "1",
    locationId: "1",
    onHand: 50,
    freeToUse: 45,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: "2",
    productId: "2",
    warehouseId: "1",
    locationId: "2",
    onHand: 50,
    freeToUse: 50,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const handleGetStock: RequestHandler = async (req, res) => {
  try {
    const { warehouseId, locationId, productId } = req.query;

    let filtered = stocks;

    if (warehouseId) {
      filtered = filtered.filter((s) => s.warehouseId === warehouseId);
    }
    if (locationId) {
      filtered = filtered.filter((s) => s.locationId === locationId);
    }
    if (productId) {
      filtered = filtered.filter((s) => s.productId === productId);
    }

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch stock" });
  }
};

export const handleCreateStock: RequestHandler = async (req, res) => {
  try {
    const { productId, warehouseId, locationId, onHand, freeToUse } = req.body;

    if (
      !productId ||
      !warehouseId ||
      !locationId ||
      onHand === undefined ||
      freeToUse === undefined
    ) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const newStock: Stock = {
      _id: Date.now().toString(),
      productId,
      warehouseId,
      locationId,
      onHand,
      freeToUse,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    stocks.push(newStock);
    res.status(201).json(newStock);
  } catch (error) {
    res.status(500).json({ message: "Failed to create stock" });
  }
};

export const handleUpdateStock: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { onHand, freeToUse } = req.body;

    const stock = stocks.find((s) => s._id === id);

    if (!stock) {
      res.status(404).json({ message: "Stock not found" });
      return;
    }

    if (onHand !== undefined) stock.onHand = onHand;
    if (freeToUse !== undefined) stock.freeToUse = freeToUse;
    stock.updatedAt = new Date();

    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: "Failed to update stock" });
  }
};

export const handleDeleteStock: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const index = stocks.findIndex((s) => s._id === id);

    if (index === -1) {
      res.status(404).json({ message: "Stock not found" });
      return;
    }

    const deleted = stocks.splice(index, 1)[0];
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: "Failed to delete stock" });
  }
};
