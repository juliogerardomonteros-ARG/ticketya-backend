import { Schema, model } from "mongoose";

// Cada cine tiene una sola sala de 8 filas (A-H) x 10 columnas
const cineSchema = new Schema({
  nombre: { type: String, required: true },
  direccion: { type: String, required: true },
});

export const Cine = model("Cine", cineSchema);
