import { RequestHandler } from "express";
import { Location } from "@shared/types";

let locations: Location[] = [
  {
    _id: "1",
    name: "Storage Room A",
    shortCode: "A",
    warehouseId: "1",
  },
  {
    _id: "2",
    name: "Storage Room B",
    shortCode: "B",
    warehouseId: "1",
  },
  {
    _id: "3",
    name: "Storage Room C",
    shortCode: "C",
    warehouseId: "2",
  },
];

export const handleGetLocations: RequestHandler = async (req, res) => {
  try {
    const { warehouseId } = req.query;

    let filtered = locations;
    if (warehouseId) {
      filtered = locations.filter((l) => l.warehouseId === warehouseId);
    }

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch locations" });
  }
};

export const handleGetLocationsByWarehouse: RequestHandler = async (
  req,
  res
) => {
  try {
    const { warehouseId } = req.params;
    const filtered = locations.filter((l) => l.warehouseId === warehouseId);
    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch locations" });
  }
};

export const handleCreateLocation: RequestHandler = async (req, res) => {
  try {
    const { name, shortCode, warehouseId } = req.body;

    if (!name || !shortCode || !warehouseId) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const newLocation: Location = {
      _id: Date.now().toString(),
      name,
      shortCode,
      warehouseId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    locations.push(newLocation);
    res.status(201).json(newLocation);
  } catch (error) {
    res.status(500).json({ message: "Failed to create location" });
  }
};

export const handleUpdateLocation: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, shortCode, warehouseId } = req.body;

    const location = locations.find((l) => l._id === id);

    if (!location) {
      res.status(404).json({ message: "Location not found" });
      return;
    }

    if (name) location.name = name;
    if (shortCode) location.shortCode = shortCode;
    if (warehouseId) location.warehouseId = warehouseId;
    location.updatedAt = new Date();

    res.json(location);
  } catch (error) {
    res.status(500).json({ message: "Failed to update location" });
  }
};

export const handleDeleteLocation: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const index = locations.findIndex((l) => l._id === id);

    if (index === -1) {
      res.status(404).json({ message: "Location not found" });
      return;
    }

    const deleted = locations.splice(index, 1)[0];
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: "Failed to delete location" });
  }
};
