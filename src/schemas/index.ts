import { z } from "zod";

export const registroSchema = z.object({
  nombre: z.string().min(2, "El nombre es muy corto"),
  email: z.string().email("Email invalido"),
  password: z.string().min(6, "La contrasena debe tener al menos 6 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().email("Email invalido"),
  password: z.string().min(1, "Ingresa tu contrasena"),
});

export const peliculaSchema = z.object({
  titulo: z.string().min(1, "Falta el titulo"),
  genero: z.string().min(1, "Falta el genero"),
  duracionMin: z.coerce.number({ error: "Duracion invalida" }).int().min(1, "Duracion invalida"),
  clasificacion: z.enum(["ATP", "+13", "+16", "+18"]),
  sinopsis: z.string().optional(),
  colorFondo: z.string().optional(),
  colorTexto: z.string().optional(),
  quitarImagen: z.string().optional(), // "true" para borrar la imagen actual
});

export const funcionSchema = z.object({
  pelicula: z.string().min(1, "Falta la pelicula"),
  cine: z.string().min(1, "Falta el cine"),
  fechaHora: z.string().min(1, "Falta la fecha y hora"),
  precio: z.number().min(1, "El precio debe ser mayor a 0"),
});

const butacaSchema = z.object({
  fila: z.enum(["A", "B", "C", "D", "E", "F", "G", "H"]),
  numero: z.number().int().min(1).max(10),
});

export const seleccionSchema = z.object({
  butacas: z.array(butacaSchema).max(8, "Podes elegir hasta 8 butacas"),
});

export const precioSchema = z.object({
  general: z.number().int().min(0),
  jubilado: z.number().int().min(0),
  estudiante: z.number().int().min(0),
});
