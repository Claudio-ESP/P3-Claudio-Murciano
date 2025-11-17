import { Request, Response, NextFunction } from "express";

// Para JSON inválido: express lanza un error con type: 'entity.parse.failed'
export function jsonErrorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  return next(err);
}

// 404 para rutas no existentes
export function notFoundHandler(req: Request, res: Response) {
  return res.status(404).json({ message: "Not found" });
}

// Manejo genérico de errores (por si algo se escapa)
export function genericErrorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  return res.status(500).json({ message: "Internal server error" });
}
