import multer from "multer";
import { Imagen } from "../models/Imagen";

// Middleware: acepta UN archivo en el campo "imagen" (jpg, png o webp, hasta 2 MB).
// El archivo queda en memoria (req.file.buffer) y despues lo guardamos en MongoDB.
export const subirImagen = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, archivo, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(archivo.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("La imagen debe ser JPG, PNG o WEBP"));
    }
  },
}).single("imagen");

// Guarda la imagen en MongoDB y devuelve la ruta para verla (ej: /api/imagenes/65f...)
export async function guardarImagen(archivo: Express.Multer.File) {
  const imagen = await Imagen.create({ data: archivo.buffer, contentType: archivo.mimetype });
  return "/api/imagenes/" + imagen.id;
}

// Borra una imagen a partir de su ruta guardada (si no existe no pasa nada)
export async function borrarImagen(ruta?: string | null) {
  if (!ruta) return;
  const id = ruta.split("/").pop();
  await Imagen.findByIdAndDelete(id).catch(() => {});
}
