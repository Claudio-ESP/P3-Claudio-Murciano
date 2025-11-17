import { Schema, model, Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  description?: string;
  price: number;
  stock: number;
  createdAt: Date;
}

const productSchema = new Schema<IProduct>({
  name:        { type: String, required: true, trim: true },
  description: { type: String },
  price:       { type: Number, required: true, min: 0.01 },
  stock:       { type: Number, required: true, min: 0 },
  createdAt:   { type: Date, default: Date.now }
});

const Product = model<IProduct>("Product", productSchema);
export default Product;
