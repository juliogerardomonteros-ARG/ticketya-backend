import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { conectarDB } from "./config/db";
import authRoutes from "./routes/auth";
import cinesRoutes from "./routes/cines";
import peliculasRoutes from "./routes/peliculas";
import funcionesRoutes from "./routes/funciones";
import { CARPETA_UPLOADS } from "./middlewares/subirImagen";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// las imagenes subidas se pueden ver en http://localhost:4000/uploads/archivo.jpg
app.use("/uploads", express.static(CARPETA_UPLOADS));

app.get("/", (_req, res) => {
  res.json({ mensaje: "API de Ticketya funcionando" });
});

app.use("/api/auth", authRoutes);
app.use("/api/cines", cinesRoutes);
app.use("/api/peliculas", peliculasRoutes);
app.use("/api/funciones", funcionesRoutes);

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

const PORT = process.env.PORT || 4000;

conectarDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error("No se pudo conectar a MongoDB:", error.message);
    process.exit(1);
  });
