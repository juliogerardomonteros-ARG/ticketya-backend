import mongoose from "mongoose";

// Guardamos la conexion para reutilizarla. En Vercel el codigo se ejecuta pedido por pedido,
// asi que cada pedido llama a conectarDB() pero solo la primera vez se conecta de verdad.
let conexion: Promise<typeof mongoose> | null = null;

export function conectarDB() {
  if (!conexion) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      return Promise.reject(new Error("Falta MONGODB_URI en el archivo .env"));
    }
    conexion = mongoose.connect(uri).catch((error) => {
      conexion = null; // si falla, el proximo pedido vuelve a intentar
      throw error;
    });
  }
  return conexion;
}
