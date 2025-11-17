import { Router, Request, Response, NextFunction } from "express";
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/**
 * Inline auth middleware to avoid missing external module.
 * For demonstration this expects an Authorization header "Bearer <userId>"
 * and sets req.userId to that value; replace with real token validation.
 */
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || "";
  const parts = auth.split(" ");
  if (parts.length === 2 && parts[0] === "Bearer" && parts[1]) {
    // In a real app validate the token and extract the user id instead of trusting the raw value.
    (req as any).userId = parts[1];
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
}

import Cart from "../models/Cart";
import Product from "../models/Product";
import mongoose from "mongoose";

const router = Router();

// GET /api/cart (autenticado)
router.get("/", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const cart = await Cart.findOne({ userId }).populate("items.productId");
    return res.status(200).json(cart || { items: [] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/cart/add (autenticado)
router.put("/add", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { productId, quantity } = req.body || {};

    // Validación básica
    if (!productId || typeof productId !== "string" ||
        typeof quantity !== "number" || quantity <= 0) {
      return res.status(400).json({ message: "Invalid fields" });
    }

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Buscamos el carrito del usuario
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    // Miramos si el producto ya está en el carrito
    const existingItem = cart.items.find((item) => item.productId.toString() === productId);

    const currentQuantity = existingItem ? existingItem.quantity : 0;
    const newTotalQuantity = currentQuantity + quantity;

    if (newTotalQuantity > product.stock) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    if (existingItem) {
      existingItem.quantity = newTotalQuantity;
    } else {
      cart.items.push({ productId: product._id as mongoose.Types.ObjectId, quantity });
    }

    await cart.save();

    // Opcional: populate para devolver info del producto
    await cart.populate("items.productId");

    return res.status(200).json(cart);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
