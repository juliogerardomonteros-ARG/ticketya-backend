import fs from "fs";
import path from "path";
import multer from "multer";

// Carpeta donde se guardan las imagenes de las peliculas
export const CARPETA_UPLOADS = path.join(process.cwd(), "uploads");
fs.mkdirSync(CARPETA_UPLOADS, { recursive: true });

const almacenamiento = multer.diskStorage({
  destination: CARPETA_UPLOADS,
  filename: (_req, archivo, cb) => {
    // nombre unico: fecha + extension original (ej: 1734700000000.jpg)
    cb(null, Date.now() + path.extname(archivo.originalname).toLowerCase());
  },
});

// Middleware: acepta UN archivo en el campo "imagen" (jpg, png o webp, hasta 2 MB)
export const subirImagen = multer({
  storage: almacenamiento,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, archivo, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(archivo.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("La imagen debe ser JPG, PNG o WEBP"));
    }
  },
}).single("imagen");

// Borra un archivo de la carpeta uploads a partir de su ruta guardada (ej: /uploads/123.jpg)
export function borrarImagen(ruta?: string | null) {
  if (!ruta) return;
  fs.unlink(path.join(CARPETA_UPLOADS, path.basename(ruta)), () => {
    // si el archivo no existe no pasa nada
  });
}
