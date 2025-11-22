import { RequestHandler } from "express";
import { Product } from "@shared/types";

let products: Product[] = [
  {
    _id: "1",
    name: "Desk",
    sku: "DSK001",
    unitCost: 3000,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: "2",
    name: "Table",
    sku: "TBL001",
    unitCost: 3000,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const handleGetProducts: RequestHandler = async (req, res) => {
  try {
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

export const handleCreateProduct: RequestHandler = async (req, res) => {
  try {
    const { name, sku, unitCost } = req.body;

    if (!name || !sku || unitCost === undefined) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const newProduct: Product = {
      _id: Date.now().toString(),
      name,
      sku,
      unitCost,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    products.push(newProduct);
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ message: "Failed to create product" });
  }
};

export const handleUpdateProduct: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, unitCost } = req.body;

    const product = products.find((p) => p._id === id);

    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    if (name) product.name = name;
    if (sku) product.sku = sku;
    if (unitCost !== undefined) product.unitCost = unitCost;
    product.updatedAt = new Date();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Failed to update product" });
  }
};

export const handleDeleteProduct: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const index = products.findIndex((p) => p._id === id);

    if (index === -1) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    const deleted = products.splice(index, 1)[0];
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: "Failed to delete product" });
  }
};
