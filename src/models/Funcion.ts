import { Schema, model } from "mongoose";

const funcionSchema = new Schema(
  {
    pelicula: { type: Schema.Types.ObjectId, ref: "Pelicula", required: true },
    cine: { type: Schema.Types.ObjectId, ref: "Cine", required: true },
    fechaHora: { type: Date, required: true },
    precio: { type: Number, required: true }, // precio de lista (entrada general)
  },
  { timestamps: true }
);

export const Funcion = model("Funcion", funcionSchema);
