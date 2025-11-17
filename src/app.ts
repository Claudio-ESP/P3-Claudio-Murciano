import express from "express";
import authRoutes from "./routes/authRoutes";
import productRoutes from "./routes/productRoutes";
import cartRoutes from "./routes/cartRoutes";
// src/middleware/errorHandler.ts
import { Request, Response, NextFunction } from "express";

export function jsonErrorHandler(err: any, _req: Request, res: Response, next: NextFunction) {
    // Handle invalid JSON body parse errors from express.json()
    if (err && (err instanceof SyntaxError || err.type === "entity.parse.failed")) {
        return res.status(400).json({ message: "Invalid JSON payload" });
    }
    next(err);
}

export function notFoundHandler(_req: Request, res: Response) {
    res.status(404).json({ message: "Resource not found" });
}

export function genericErrorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
    const status = err?.status || 500;
    const message = err?.message || "Internal server error";
    res.status(status).json({ message });
}

const app = express();

// 1. Parsear JSON
app.use(express.json());

// 2. Capturar errores de JSON inválido
app.use(jsonErrorHandler);

// 3. Rutas públicas
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

// 4. Rutas del carrito (dentro ya se usa authMiddleware)
app.use("/api/cart", cartRoutes);

// 5. 404 para rutas no existentes
app.use(notFoundHandler);

// 6. Errores genéricos
app.use(genericErrorHandler);

export default app;
