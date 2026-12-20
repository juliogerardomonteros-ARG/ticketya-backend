import { Schema, model } from "mongoose";

const peliculaSchema = new Schema(
  {
    titulo: { type: String, required: true, trim: true },
    genero: { type: String, required: true },
    duracionMin: { type: Number, required: true },
    clasificacion: { type: String, enum: ["ATP", "+13", "+16", "+18"], required: true },
    sinopsis: { type: String, default: "" },
    // ruta de la imagen (ej: /api/imagenes/65f...), guardada en la coleccion imagens. Vacio = sin imagen
    imagen: { type: String, default: "" },
    // colores de la tarjeta (como en el diseno de Cine Rivoli)
    colorFondo: { type: String, default: "#8b1c2c" },
    colorTexto: { type: String, default: "#f2b134" },
  },
  { timestamps: true }
);

export const Pelicula = model("Pelicula", peliculaSchema);
