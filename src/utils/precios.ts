// Reglas de precio:
//  - Lunes a miercoles: 2x1 (se paga 1 de cada 2 entradas)
//  - Jueves y viernes: precio de lista para todos (estrenos)
//  - Sabado y domingo: general, jubilado (30% off) y estudiante (20% off)

export const DESCUENTO_JUBILADO = 0.3;
export const DESCUENTO_ESTUDIANTE = 0.2;

const dias: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// devuelve 0 (domingo) a 6 (sabado) segun la hora de Argentina
export function diaDeLaSemana(fecha: Date): number {
  const corto = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(fecha);
  return dias[corto];
}

export interface Cantidades {
  general: number;
  jubilado: number;
  estudiante: number;
}

export function calcularPrecio(precioLista: number, fecha: Date, c: Cantidades) {
  const dia = diaDeLaSemana(fecha);
  const cantidad = c.general + c.jubilado + c.estudiante;
  const esFinDeSemana = dia === 0 || dia === 6;

  if (cantidad === 0) {
    return { error: "Elegi al menos una entrada" };
  }
  if (!esFinDeSemana && (c.jubilado > 0 || c.estudiante > 0)) {
    return { error: "Las entradas de jubilado y estudiante solo valen sabados y domingos" };
  }

  // Lunes (1), martes (2) y miercoles (3): 2x1
  if (dia >= 1 && dia <= 3) {
    const aPagar = Math.ceil(cantidad / 2);
    return {
      promocion: "2x1",
      descripcion: "Promo 2x1 de lunes a miercoles",
      cantidad,
      entradasAPagar: aPagar,
      precioUnitario: precioLista,
      total: aPagar * precioLista,
    };
  }

  // Sabado y domingo: descuentos por tipo
  if (esFinDeSemana) {
    const pJubilado = precioLista * (1 - DESCUENTO_JUBILADO);
    const pEstudiante = precioLista * (1 - DESCUENTO_ESTUDIANTE);
    const total = c.general * precioLista + c.jubilado * pJubilado + c.estudiante * pEstudiante;
    return {
      promocion: "descuentos",
      descripcion: "Descuento jubilados 30% y estudiantes 20%",
      cantidad,
      entradasAPagar: cantidad,
      precioUnitario: precioLista,
      precioJubilado: pJubilado,
      precioEstudiante: pEstudiante,
      total: Math.round(total),
    };
  }

  // Jueves y viernes: precio de lista
  return {
    promocion: "ninguna",
    descripcion: "Precio de lista (jueves y viernes de estrenos)",
    cantidad,
    entradasAPagar: cantidad,
    precioUnitario: precioLista,
    total: cantidad * precioLista,
  };
}
