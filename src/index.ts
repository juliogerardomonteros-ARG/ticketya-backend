import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { conectarDB } from "./config/db";
import authRoutes from "./routes/auth";
import cinesRoutes from "./routes/cines";
import peliculasRoutes from "./routes/peliculas";
import funcionesRoutes from "./routes/funciones";
import imagenesRoutes from "./routes/imagenes";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Antes de cada pedido nos aseguramos de tener la base conectada.
// (en Vercel no hay un "arranque" del servidor, asi que se conecta en el primer pedido)
app.use(async (_req, _res, next) => {
  await conectarDB();
  next();
});

app.get("/", (_req, res) => {
  res.json({ mensaje: "API de Ticketya funcionando" });
});

app.use("/api/auth", authRoutes);
app.use("/api/cines", cinesRoutes);
app.use("/api/peliculas", peliculasRoutes);
app.use("/api/funciones", funcionesRoutes);
app.use("/api/imagenes", imagenesRoutes);

// si llega una ruta que no existe
app.use((_req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
});

// manejo general de errores
app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // errores de la subida de imagen (muy pesada o formato no permitido)
  if (error instanceof multer.MulterError) {
    const mensaje = error.code === "LIMIT_FILE_SIZE" ? "La imagen supera los 2 MB" : "Error al subir la imagen";
    return res.status(400).json({ mensaje });
  }
  if (error.message === "La imagen debe ser JPG, PNG o WEBP") {
    return res.status(400).json({ mensaje: error.message });
  }
  console.error(error);
  res.status(500).json({ mensaje: "Error del servidor" });
});

// En tu PC (npm run dev) levantamos el servidor. En Vercel no hace falta: Vercel usa la "app" exportada.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 4000;
  conectarDB()
    .then(() => {
      console.log("MongoDB conectado");
      app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
    })
    .catch((error) => {
      console.error("No se pudo conectar a MongoDB:", error.message);
      process.exit(1);
    });
}

export default app;
