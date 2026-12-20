import { Router } from "express";
import { Imagen } from "../models/Imagen";

const router = Router();

// GET /api/imagenes/:id  (devuelve la imagen para usarla en un <img>)
router.get("/:id", async (req, res) => {
  const imagen = await Imagen.findById(req.params.id).catch(() => null);
  if (!imagen) {
    return res.status(404).json({ mensaje: "Imagen no encontrada" });
  }
  res.set("Content-Type", imagen.contentType);
  // cada subida genera un id nuevo, asi que el navegador puede guardarla mucho tiempo
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.send(imagen.data);
});

export default router;
