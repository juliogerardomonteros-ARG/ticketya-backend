import { Schema, model } from "mongoose";

// Solo guardamos las butacas OCUPADAS. Si una butaca no esta en esta coleccion, esta libre.
//  - en_espera: alguien la eligio y tiene 5 minutos para pagar (tiene expiraEn)
//  - vendida: ya se compro (no tiene expiraEn)
const butacaSchema = new Schema({
  funcion: { type: Schema.Types.ObjectId, ref: "Funcion", required: true },
  fila: { type: String, required: true },
  numero: { type: Number, required: true },
  estado: { type: String, enum: ["en_espera", "vendida"], required: true },
  usuario: { type: Schema.Types.ObjectId, ref: "User" },
  expiraEn: { type: Date },
});

// no se puede repetir la misma butaca en la misma funcion
butacaSchema.index({ funcion: 1, fila: 1, numero: 1 }, { unique: true });
// Mongo borra solo los documentos cuando llega expiraEn (revisa cada ~60 seg)
butacaSchema.index({ expiraEn: 1 }, { expireAfterSeconds: 0 });

export const Butaca = model("Butaca", butacaSchema);
