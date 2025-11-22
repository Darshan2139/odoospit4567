import { RequestHandler } from "express";
import { Operation } from "@shared/types";

let deliveries: Operation[] = [
  {
    _id: "1",
    reference: "WH/OUT/0001",
    type: "OUT",
    fromWarehouse: "WH",
    fromLocation: "StockA1",
    toWarehouse: "vendor",
    contact: "acme interior",
    scheduleDate: new Date("2025-01-15"),
    responsible: "staff1",
    status: "Ready",
    items: [{ _id: "i1", productId: "1", quantity: 5 }],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: "2",
    reference: "WH/OUT/0002",
    type: "OUT",
    fromWarehouse: "WH",
    fromLocation: "StockA1",
    toWarehouse: "vendor",
    contact: "acme interior",
    scheduleDate: new Date("2025-01-16"),
    responsible: "staff1",
    status: "Waiting",
    items: [{ _id: "i2", productId: "2", quantity: 3 }],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

let autoIncrementId = 3;

export const handleGetDeliveries: RequestHandler = async (req, res) => {
  try {
    res.json(
      deliveries.map((d) => ({
        _id: d._id,
        reference: d.reference,
        from: d.fromLocation,
        to: d.toWarehouse,
        contact: d.contact,
        scheduleDate: d.scheduleDate.toISOString().split("T")[0],
        status: d.status,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch deliveries" });
  }
};

export const handleGetDelivery: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const delivery = deliveries.find((d) => d._id === id);

    if (!delivery) {
      res.status(404).json({ message: "Delivery not found" });
      return;
    }

    res.json(delivery);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch delivery" });
  }
};

export const handleCreateDelivery: RequestHandler = async (req, res) => {
  try {
    const { fromLocation, toWarehouse, contact, scheduleDate, items } = req.body;

    if (!fromLocation || !toWarehouse || !contact || !scheduleDate) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const warehouseCode = "WH";
    const reference = `${warehouseCode}/OUT/${String(autoIncrementId).padStart(4, "0")}`;
    autoIncrementId++;

    const newDelivery: Operation = {
      _id: Date.now().toString(),
      reference,
      type: "OUT",
      fromWarehouse: "WH",
      fromLocation,
      toWarehouse,
      contact,
      scheduleDate: new Date(scheduleDate),
      responsible: "current-user",
      status: "Draft",
      items: items || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    deliveries.push(newDelivery);
    res.status(201).json(newDelivery);
  } catch (error) {
    res.status(500).json({ message: "Failed to create delivery" });
  }
};

export const handleUpdateDelivery: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { contact, scheduleDate, items, status } = req.body;

    const delivery = deliveries.find((d) => d._id === id);

    if (!delivery) {
      res.status(404).json({ message: "Delivery not found" });
      return;
    }

    if (contact) delivery.contact = contact;
    if (scheduleDate) delivery.scheduleDate = new Date(scheduleDate);
    if (items) delivery.items = items;
    if (status) delivery.status = status;
    delivery.updatedAt = new Date();

    res.json(delivery);
  } catch (error) {
    res.status(500).json({ message: "Failed to update delivery" });
  }
};

export const handleValidateDelivery: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const delivery = deliveries.find((d) => d._id === id);

    if (!delivery) {
      res.status(404).json({ message: "Delivery not found" });
      return;
    }

    if (delivery.status === "Draft") {
      delivery.status = "Waiting";
    } else if (delivery.status === "Waiting") {
      delivery.status = "Ready";
    } else if (delivery.status === "Ready") {
      delivery.status = "Done";
    }

    delivery.updatedAt = new Date();

    res.json(delivery);
  } catch (error) {
    res.status(500).json({ message: "Failed to validate delivery" });
  }
};

export const handleDeleteDelivery: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const index = deliveries.findIndex((d) => d._id === id);

    if (index === -1) {
      res.status(404).json({ message: "Delivery not found" });
      return;
    }

    const deleted = deliveries.splice(index, 1)[0];
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: "Failed to delete delivery" });
  }
};
