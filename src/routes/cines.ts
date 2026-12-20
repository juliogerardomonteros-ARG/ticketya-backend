import { Router } from "express";
import { Cine } from "../models/Cine";

const router = Router();

// GET /api/cines
router.get("/", async (_req, res) => {
  const cines = await Cine.find().sort({ nombre: 1 });
  res.json(cines);
});

export default router;
