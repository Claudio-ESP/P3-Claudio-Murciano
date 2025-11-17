import { Router, Request, Response, NextFunction } from "express";
import Product from "../models/Product";

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Simple auth middleware: require an Authorization header.
  // Replace with real token/session validation as needed.
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

const router = Router();

// GET /api/products (público)
router.get("/", async (req: Request, res: Response) => {
  try {
    const products = await Product.find();
    return res.status(200).json(products);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/products (autenticado)
router.post("/", authMiddleware, async (req: Request, res: Response) => {
  try {
    const { name, description, price, stock } = req.body || {};

    if (!name || typeof name !== "string") {
      return res.status(400).json({ message: "Invalid name" });
    }
    if (typeof price !== "number" || price <= 0) {
      return res.status(400).json({ message: "Invalid price" });
    }
    if (typeof stock !== "number" || stock < 0) {
      return res.status(400).json({ message: "Invalid stock" });
    }

    const newProduct = await Product.create({
      name,
      description,
      price,
      stock
    });

    return res.status(201).json(newProduct);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
