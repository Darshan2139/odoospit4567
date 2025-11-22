import { RequestHandler } from "express";
import { Warehouse } from "@shared/types";

let warehouses: Warehouse[] = [
  {
    _id: "1",
    name: "Main Warehouse",
    shortCode: "WH",
    address: "123 Industrial Ave, Industrial City, IC 12345",
  },
  {
    _id: "2",
    name: "Secondary Warehouse",
    shortCode: "WH2",
    address: "456 Storage Lane, Storage Town, ST 67890",
  },
];

export const handleGetWarehouses: RequestHandler = async (req, res) => {
  try {
    res.json(warehouses);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch warehouses" });
  }
};

export const handleCreateWarehouse: RequestHandler = async (req, res) => {
  try {
    const { name, shortCode, address } = req.body;

    if (!name || !shortCode || !address) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const newWarehouse: Warehouse = {
      _id: Date.now().toString(),
      name,
      shortCode,
      address,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    warehouses.push(newWarehouse);
    res.status(201).json(newWarehouse);
  } catch (error) {
    res.status(500).json({ message: "Failed to create warehouse" });
  }
};

export const handleUpdateWarehouse: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, shortCode, address } = req.body;

    const warehouse = warehouses.find((w) => w._id === id);

    if (!warehouse) {
      res.status(404).json({ message: "Warehouse not found" });
      return;
    }

    if (name) warehouse.name = name;
    if (shortCode) warehouse.shortCode = shortCode;
    if (address) warehouse.address = address;
    warehouse.updatedAt = new Date();

    res.json(warehouse);
  } catch (error) {
    res.status(500).json({ message: "Failed to update warehouse" });
  }
};

export const handleDeleteWarehouse: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const index = warehouses.findIndex((w) => w._id === id);

    if (index === -1) {
      res.status(404).json({ message: "Warehouse not found" });
      return;
    }

    const deleted = warehouses.splice(index, 1)[0];
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: "Failed to delete warehouse" });
  }
};
