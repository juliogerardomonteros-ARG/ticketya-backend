import { Schema, model } from "mongoose";

// Las imagenes de las peliculas se guardan en MongoDB (no en el disco),
// asi funcionan tambien en hostings como Vercel donde el disco no es permanente.
const imagenSchema = new Schema({
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true },
});

export const Imagen = model("Imagen", imagenSchema);
