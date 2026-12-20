import { Router } from "express";
import { Pelicula } from "../models/Pelicula";
import { Funcion } from "../models/Funcion";
import { Butaca } from "../models/Butaca";
import { verificarToken, soloAdmin } from "../middlewares/auth";
import { borrarImagen, subirImagen } from "../middlewares/subirImagen";
import { validar } from "../middlewares/validar";
import { peliculaSchema } from "../schemas";

const router = Router();

// GET /api/peliculas
router.get("/", async (_req, res) => {
  const peliculas = await Pelicula.find().sort({ titulo: 1 });
  res.json(peliculas);
});

// GET /api/peliculas/:id
router.get("/:id", async (req, res) => {
  const pelicula = await Pelicula.findById(req.params.id);
  if (!pelicula) {
    return res.status(404).json({ mensaje: "Pelicula no encontrada" });
  }
  res.json(pelicula);
});

// POST /api/peliculas  (admin)
// Se envia como multipart/form-data: campos de texto + un archivo opcional "imagen".
// Orden: primero el token (para no guardar archivos de cualquiera), despues la imagen, despues Zod.
router.post("/", verificarToken, soloAdmin, subirImagen, validar(peliculaSchema), async (req, res) => {
  const { quitarImagen, ...datos } = req.body;
  const pelicula = await Pelicula.create({
    ...datos,
    imagen: req.file ? "/uploads/" + req.file.filename : "",
  });
  res.status(201).json(pelicula);
});

// PUT /api/peliculas/:id  (admin)
router.put("/:id", verificarToken, soloAdmin, subirImagen, validar(peliculaSchema), async (req, res) => {
  const pelicula = await Pelicula.findById(req.params.id);
  if (!pelicula) {
    if (req.file) borrarImagen(req.file.filename);
    return res.status(404).json({ mensaje: "Pelicula no encontrada" });
  }

  const { quitarImagen, ...datos } = req.body;
  pelicula.set(datos);

  if (req.file) {
    // reemplaza la imagen anterior
    borrarImagen(pelicula.imagen);
    pelicula.imagen = "/uploads/" + req.file.filename;
  } else if (quitarImagen === "true") {
    borrarImagen(pelicula.imagen);
    pelicula.imagen = "";
  }

  await pelicula.save();
  res.json(pelicula);
});

// DELETE /api/peliculas/:id  (admin) - tambien borra su imagen, sus funciones y butacas
router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
  const pelicula = await Pelicula.findByIdAndDelete(req.params.id);
  if (!pelicula) {
    return res.status(404).json({ mensaje: "Pelicula no encontrada" });
  }
  borrarImagen(pelicula.imagen);
  const funciones = await Funcion.find({ pelicula: pelicula._id }).select("_id");
  const ids = funciones.map((f) => f._id);
  await Butaca.deleteMany({ funcion: { $in: ids } });
  await Funcion.deleteMany({ pelicula: pelicula._id });
  res.json({ mensaje: "Pelicula eliminada" });
});

export default router;
