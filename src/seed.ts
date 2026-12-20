import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { conectarDB } from "./config/db";
import { User } from "./models/User";
import { Cine } from "./models/Cine";
import { Pelicula } from "./models/Pelicula";
import { Funcion } from "./models/Funcion";
import { Butaca } from "./models/Butaca";

// Uso: npm run seed   (BORRA todo y vuelve a cargar los datos de ejemplo)
async function cargarDatos() {
  await conectarDB();

  await Promise.all([
    User.deleteMany({}),
    Cine.deleteMany({}),
    Pelicula.deleteMany({}),
    Funcion.deleteMany({}),
    Butaca.deleteMany({}),
  ]);

  // Usuarios
  await User.create([
    { nombre: "Administrador", email: "admin@ticketya.com", password: await bcrypt.hash("Admin1234", 10), rol: "admin" },
    { nombre: "Usuario Demo", email: "demo@ticketya.com", password: await bcrypt.hash("Demo1234", 10), rol: "user" },
  ]);

  // Cines
  const cines = await Cine.create([
    { nombre: "Cine Rívoli Centro", direccion: "Av. Corrientes 1234" },
    { nombre: "Cine Rívoli Norte", direccion: "Av. Cabildo 5678" },
  ]);

  // Peliculas (los colores salen del diseno)
  const peliculas = await Pelicula.create([
    { titulo: "La última función", genero: "Drama", duracionMin: 118, clasificacion: "ATP", colorFondo: "#8b1c2c", colorTexto: "#f2b134", sinopsis: "Un viejo proyeccionista se resiste a cerrar la sala de su barrio." },
    { titulo: "Órbita cero", genero: "Ciencia ficción", duracionMin: 132, clasificacion: "+13", colorFondo: "#1f3a5f", colorTexto: "#ffffff", sinopsis: "Una tripulación pierde contacto con la Tierra durante una misión orbital." },
    { titulo: "El gato de Boedo", genero: "Animación", duracionMin: 94, clasificacion: "ATP", colorFondo: "#d98c28", colorTexto: "#2b0a10", sinopsis: "Un gato callejero recorre el barrio para salvar a su plaza." },
    { titulo: "Noche sin testigos", genero: "Suspenso", duracionMin: 109, clasificacion: "+16", colorFondo: "#222222", colorTexto: "#e8452c", sinopsis: "Un crimen en una noche de tormenta y nadie vio nada." },
  ]);

  // Funciones: proximos 7 dias, 3 horarios por dia, una pelicula distinta en cada horario
  const horarios = ["16:00", "19:00", "22:00"];
  const funciones: { pelicula: mongoose.Types.ObjectId; cine: mongoose.Types.ObjectId; fechaHora: Date; precio: number }[] = [];
  for (let dia = 0; dia < 7; dia++) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dia);
    const yyyy = fecha.getFullYear();
    const mm = String(fecha.getMonth() + 1).padStart(2, "0");
    const dd = String(fecha.getDate()).padStart(2, "0");

    cines.forEach((cine, i) => {
      horarios.forEach((hora, j) => {
        // "-03:00" = hora de Argentina
        const fechaHora = new Date(`${yyyy}-${mm}-${dd}T${hora}:00-03:00`);
        if (fechaHora < new Date()) return; // no creamos funciones que ya pasaron
        funciones.push({
          pelicula: peliculas[(i + j + dia) % peliculas.length]._id,
          cine: cine._id,
          fechaHora,
          precio: 9000,
        });
      });
    });
  }
  const creadas = await Funcion.create(funciones);

  // Algunas butacas vendidas de ejemplo para ver el color en el mapa
  const vendidas: { funcion: mongoose.Types.ObjectId; fila: string; numero: number; estado: string }[] = [];
  for (const f of creadas) {
    for (const [fila, numero] of [["D", 5], ["D", 6], ["E", 5], ["E", 6], ["B", 2]] as const) {
      vendidas.push({ funcion: f._id, fila, numero, estado: "vendida" });
    }
  }
  await Butaca.insertMany(vendidas);

  console.log(`Seed listo: ${cines.length} cines, ${peliculas.length} peliculas, ${creadas.length} funciones`);
  console.log("Admin: admin@ticketya.com / Admin1234");
  console.log("Usuario: demo@ticketya.com / Demo1234");
}

cargarDatos()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
