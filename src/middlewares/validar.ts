import { NextFunction, Request, Response } from "express";
import fs from "fs";
import { ZodType } from "zod";

// Valida req.body con un schema de Zod. Si hay errores responde 400.
export function validar(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const resultado = schema.safeParse(req.body);
    if (!resultado.success) {
      // si se habia subido una imagen, la borramos para no dejar archivos sueltos
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        mensaje: "Datos invalidos",
        errores: resultado.error.issues.map((i) => ({ campo: i.path.join("."), mensaje: i.message })),
      });
    }
    req.body = resultado.data;
    next();
  };
}
