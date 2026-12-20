import { Router } from "express";
import { Funcion } from "../models/Funcion";
import { Butaca } from "../models/Butaca";
import { AuthRequest, soloAdmin, verificarToken } from "../middlewares/auth";
import { validar } from "../middlewares/validar";
import { funcionSchema, precioSchema, seleccionSchema } from "../schemas";
import { calcularPrecio } from "../utils/precios";

const router = Router();

const MINUTOS_RESERVA = 5;
const FILAS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const COLUMNAS = 10;

// GET /api/funciones?pelicula=ID&cine=ID
// Por defecto solo trae funciones futuras. Con ?todas=true trae todas (para el admin).
router.get("/", async (req, res) => {
  const filtro: Record<string, unknown> = {};
  if (req.query.pelicula) filtro.pelicula = req.query.pelicula;
  if (req.query.cine) filtro.cine = req.query.cine;
  if (req.query.todas !== "true") filtro.fechaHora = { $gte: new Date() };

  const funciones = await Funcion.find(filtro)
    .populate("pelicula")
    .populate("cine")
    .sort({ fechaHora: 1 });
  res.json(funciones);
});

// GET /api/funciones/:id
router.get("/:id", async (req, res) => {
  const funcion = await Funcion.findById(req.params.id).populate("pelicula").populate("cine");
  if (!funcion) {
    return res.status(404).json({ mensaje: "Funcion no encontrada" });
  }
  res.json(funcion);
});

// POST /api/funciones  (admin)
router.post("/", verificarToken, soloAdmin, validar(funcionSchema), async (req, res) => {
  const fechaHora = new Date(req.body.fechaHora);
  // como hay una sola sala por cine, no puede haber 2 funciones al mismo horario
  const repetida = await Funcion.findOne({ cine: req.body.cine, fechaHora });
  if (repetida) {
    return res.status(409).json({ mensaje: "Ese cine ya tiene una funcion en ese horario" });
  }
  const funcion = await Funcion.create({ ...req.body, fechaHora });
  res.status(201).json(funcion);
});

// PUT /api/funciones/:id  (admin)
router.put("/:id", verificarToken, soloAdmin, validar(funcionSchema), async (req, res) => {
  const fechaHora = new Date(req.body.fechaHora);
  const repetida = await Funcion.findOne({
    cine: req.body.cine,
    fechaHora,
    _id: { $ne: req.params.id },
  });
  if (repetida) {
    return res.status(409).json({ mensaje: "Ese cine ya tiene una funcion en ese horario" });
  }
  const funcion = await Funcion.findByIdAndUpdate(
    req.params.id,
    { ...req.body, fechaHora },
    { new: true }
  );
  if (!funcion) {
    return res.status(404).json({ mensaje: "Funcion no encontrada" });
  }
  res.json(funcion);
});

// DELETE /api/funciones/:id  (admin)
router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
  const funcion = await Funcion.findByIdAndDelete(req.params.id);
  if (!funcion) {
    return res.status(404).json({ mensaje: "Funcion no encontrada" });
  }
  await Butaca.deleteMany({ funcion: funcion._id });
  res.json({ mensaje: "Funcion eliminada" });
});

// GET /api/funciones/:id/butacas
// Devuelve las butacas ocupadas. "mia" es true si la reserva en espera es del usuario logueado.
router.get("/:id/butacas", verificarToken, async (req: AuthRequest, res) => {
  const ahora = new Date();
  // ignoramos las reservas vencidas (Mongo las borra con un pequeno retraso)
  const ocupadas = await Butaca.find({
    funcion: req.params.id,
    $or: [{ estado: "vendida" }, { expiraEn: { $gt: ahora } }],
  });

  res.json({
    filas: FILAS,
    columnas: COLUMNAS,
    ocupadas: ocupadas.map((b) => ({
      fila: b.fila,
      numero: b.numero,
      estado: b.estado,
      mia: b.usuario?.toString() === req.usuario!.id,
      expiraEn: b.expiraEn,
    })),
  });
});

// PUT /api/funciones/:id/butacas
// El usuario manda TODAS las butacas que quiere. Reemplaza su seleccion anterior.
router.put("/:id/butacas", verificarToken, validar(seleccionSchema), async (req: AuthRequest, res) => {
  const funcionId = req.params.id;
  const usuarioId = req.usuario!.id;
  const pedidas: { fila: string; numero: number }[] = req.body.butacas;

  const funcion = await Funcion.findById(funcionId);
  if (!funcion) {
    return res.status(404).json({ mensaje: "Funcion no encontrada" });
  }
  if (funcion.fechaHora < new Date()) {
    return res.status(400).json({ mensaje: "Esa funcion ya empezo" });
  }

  // 1) borramos las reservas vencidas
  await Butaca.deleteMany({ funcion: funcionId, estado: "en_espera", expiraEn: { $lte: new Date() } });

  // 2) vemos si alguna de las pedidas ya esta ocupada por OTRA persona (o vendida).
  //    Lo hacemos antes de borrar nada, asi si falla el usuario no pierde su seleccion anterior.
  if (pedidas.length > 0) {
    const ocupada = await Butaca.findOne({
      funcion: funcionId,
      usuario: { $ne: usuarioId },
      $or: pedidas.map((p) => ({ fila: p.fila, numero: p.numero })),
    });
    if (ocupada) {
      return res.status(409).json({
        mensaje: `La butaca ${ocupada.fila}${ocupada.numero} ya no esta disponible`,
      });
    }
  }

  // 3) borramos las reservas que el usuario tenia antes en esta funcion
  await Butaca.deleteMany({ funcion: funcionId, estado: "en_espera", usuario: usuarioId });

  // 4) guardamos las nuevas reservas con vencimiento en 5 minutos
  const expiraEn = new Date(Date.now() + MINUTOS_RESERVA * 60 * 1000);
  try {
    await Butaca.insertMany(
      pedidas.map((p) => ({
        funcion: funcionId,
        fila: p.fila,
        numero: p.numero,
        estado: "en_espera",
        usuario: usuarioId,
        expiraEn,
      }))
    );
  } catch (error: any) {
    // codigo 11000 = alguien la reservo justo al mismo tiempo (indice unico)
    if (error.code === 11000) {
      await Butaca.deleteMany({ funcion: funcionId, estado: "en_espera", usuario: usuarioId });
      return res.status(409).json({ mensaje: "Alguien reservo una de esas butacas justo antes que vos" });
    }
    throw error;
  }

  res.json({ mensaje: "Butacas reservadas", expiraEn });
});

// DELETE /api/funciones/:id/butacas  (libera las butacas en espera del usuario)
router.delete("/:id/butacas", verificarToken, async (req: AuthRequest, res) => {
  await Butaca.deleteMany({
    funcion: req.params.id,
    estado: "en_espera",
    usuario: req.usuario!.id,
  });
  res.json({ mensaje: "Butacas liberadas" });
});

// POST /api/funciones/:id/precio   body: { general, jubilado, estudiante }
router.post("/:id/precio", validar(precioSchema), async (req, res) => {
  const funcion = await Funcion.findById(req.params.id);
  if (!funcion) {
    return res.status(404).json({ mensaje: "Funcion no encontrada" });
  }
  const resultado = calcularPrecio(funcion.precio, funcion.fechaHora, req.body);
  if ("error" in resultado) {
    return res.status(400).json({ mensaje: resultado.error });
  }
  res.json(resultado);
});

export default router;
