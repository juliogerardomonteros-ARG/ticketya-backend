import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { validar } from "../middlewares/validar";
import { AuthRequest, verificarToken } from "../middlewares/auth";
import { loginSchema, registroSchema } from "../schemas";

const router = Router();

function crearToken(id: string, rol: string) {
  return jwt.sign({ id, rol }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
}

// POST /api/auth/registro
router.post("/registro", validar(registroSchema), async (req, res) => {
  const { nombre, email, password } = req.body;

  const existe = await User.findOne({ email });
  if (existe) {
    return res.status(409).json({ mensaje: "Ya existe una cuenta con ese email" });
  }

  const hash = await bcrypt.hash(password, 10);
  const usuario = await User.create({ nombre, email, password: hash });

  res.status(201).json({
    token: crearToken(usuario.id, usuario.rol),
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
  });
});

// POST /api/auth/login
router.post("/login", validar(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const usuario = await User.findOne({ email });
  const passwordOk = usuario ? await bcrypt.compare(password, usuario.password) : false;
  if (!usuario || !passwordOk) {
    return res.status(401).json({ mensaje: "Email o contrasena incorrectos" });
  }

  res.json({
    token: crearToken(usuario.id, usuario.rol),
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
  });
});

// GET /api/auth/yo  (devuelve el usuario del token)
router.get("/yo", verificarToken, async (req: AuthRequest, res) => {
  const usuario = await User.findById(req.usuario!.id).select("-password");
  if (!usuario) {
    return res.status(404).json({ mensaje: "Usuario no encontrado" });
  }
  res.json(usuario);
});

export default router;
