# Ticketya - Backend

Backend (API REST) de **Ticketya**, un sistema de compra de entradas de cine para el curso de Full Stack (Rolling Code).
Stack: **Node + Express + MongoDB (Mongoose) + TypeScript**. Validaciones con **Zod**.

> El frontend está en el repo `ticketya-frontend`.

---

## 1. Qué hace el proyecto

- Registro y login de usuarios (contraseñas con bcrypt, sesión con JWT). Roles: `user` y `admin`.
- 2 cines, cada uno con 1 sala de **8 filas (A-H) x 10 columnas** = 80 butacas.
- Películas y funciones (horarios). Solo el **admin** crea, edita y borra películas y funciones.
- Elección de butacas con **reserva temporal de 5 minutos**:
  - Libre, tuya, en espera (la tiene otra persona) o vendida.
- Cálculo de precio:
  - **Lunes a miércoles:** 2x1.
  - **Jueves y viernes:** precio de lista para todos (estrenos).
  - **Sábado y domingo:** general, jubilado (30% off) y estudiante (20% off).
- **Pago:** no hay pasarela de pagos. El frontend valida el formulario de tarjeta con Zod y muestra una página 404 "pasarela no disponible". También se puede comprar en la boletería del cine, sin usar la web.
- Las bebidas y comidas (pochoclos, etc.) se compran en el candy bar de cada sucursal (es solo un aviso en el frontend).

---

## 2. Requisitos

- Node.js 20 o más nuevo (se probó con v24) y npm.
- Una cuenta gratuita de MongoDB Atlas (ver sección 4).

Para ver tus versiones: `node -v` y `npm -v`.

---

## 3. Cómo se creó el proyecto desde cero (historial de lo que hicimos)

```bash
# 1) inicializar el proyecto
npm init -y

# 2) dependencias de la app
npm install express mongoose cors dotenv bcryptjs jsonwebtoken zod multer

# 3) dependencias de desarrollo (TypeScript y tipos)
npm install -D typescript tsx @types/node @types/express @types/cors @types/jsonwebtoken @types/multer
```

- `express`: el servidor y las rutas.
- `mongoose`: para hablar con MongoDB usando modelos.
- `cors`: permite que el frontend (otro puerto) llame a la API.
- `dotenv`: lee las variables del archivo `.env`.
- `bcryptjs`: encripta contraseñas.
- `jsonwebtoken`: crea y verifica los tokens de sesión.
- `zod`: valida los datos que llegan en los formularios.
- `multer`: recibe los archivos (la imagen de cada película).
- `tsx`: ejecuta TypeScript directo (para `npm run dev` y el seed).

Después se configuró `tsconfig.json`, los scripts del `package.json` y se crearon las carpetas dentro de `src/`.

### Estructura de carpetas

```
src/
  index.ts            -> arranca el servidor Express
  seed.ts             -> carga datos de ejemplo
  config/db.ts        -> conexión a MongoDB
  models/             -> User, Cine, Pelicula, Funcion, Butaca, Imagen
  middlewares/
    auth.ts           -> verificarToken y soloAdmin
    validar.ts        -> valida el body con Zod
    subirImagen.ts    -> multer: recibe la imagen y la guarda en MongoDB
  schemas/index.ts    -> schemas de Zod
  utils/precios.ts    -> reglas de 2x1 y descuentos
  routes/             -> auth, cines, peliculas, funciones, imagenes
```

### Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor en modo desarrollo (se reinicia solo al guardar) |
| `npm run seed` | **Borra todo** y carga datos de ejemplo |
| `npm run typecheck` | Revisa los tipos de TypeScript |
| `npm run build` | Compila a la carpeta `dist/` |
| `npm start` | Ejecuta la versión compilada |

---

## 4. Configurar la base de datos (MongoDB Atlas)

Atlas es MongoDB en la nube, gratis, sin instalar nada.

1. Entrá a <https://www.mongodb.com/cloud/atlas> y creá una cuenta (podés usar Google).
2. Creá un **proyecto** (por ejemplo "ticketya") y después un **cluster**. Elegí el plan **Free (M0)** y la región más cercana. Tarda unos minutos en crearse.
3. **Usuario de la base de datos:** menú *Database Access* → *Add New Database User*.
   - Método: *Password*. Poné un usuario (ej: `ticketya`) y una contraseña.
   - Usá una contraseña **sin símbolos raros** (solo letras y números), así no hay que codificarla en la URL.
   - Permisos: *Read and write to any database*.
4. **Acceso de red:** menú *Network Access* → *Add IP Address*.
   - Para desarrollar, elegí *Allow access from anywhere* (`0.0.0.0/0`), o *Add current IP address*.
5. **Obtener la URL:** en *Database* → botón *Connect* en tu cluster → *Drivers*. Copiá la URL, que se ve así:
   ```
   mongodb+srv://ticketya:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Reemplazá `<password>` por tu contraseña real y agregá el nombre de la base **antes del `?`**:
   ```
   mongodb+srv://ticketya:MiPass123@cluster0.xxxxx.mongodb.net/ticketya?retryWrites=true&w=majority
   ```
   (Si no ponés `/ticketya`, Mongo usa una base llamada `test`.)
7. Creá el archivo `.env` (ver sección 5) y pegá esa URL en `MONGODB_URI`.

> **Importante:** el archivo `.env` tiene tu contraseña. Está en el `.gitignore`, **nunca** lo subas a GitHub.

Si falla la conexión, revisá: contraseña bien copiada, IP permitida en *Network Access*, y que el cluster ya terminó de crearse.

---

## 5. Cómo correr el proyecto

```bash
# 1) instalar dependencias
npm install

# 2) crear el archivo de variables
cp .env.example .env      # en PowerShell: copy .env.example .env
# editar .env y completar MONGODB_URI y JWT_SECRET

# 3) cargar datos de ejemplo
npm run seed

# 4) levantar el servidor
npm run dev
```

El servidor queda en <http://localhost:4000>. Al abrirlo deberías ver `{"mensaje":"API de Ticketya funcionando"}`.

### Variables de entorno (`.env`)

| Variable | Para qué sirve |
| --- | --- |
| `PORT` | Puerto del servidor (4000) |
| `MONGODB_URI` | URL de conexión a MongoDB Atlas |
| `JWT_SECRET` | Texto largo y secreto para firmar los tokens |
| `CLIENT_URL` | URL del frontend permitida por CORS (`http://localhost:5173`) |

### Usuarios que crea el seed

| Rol | Email | Contraseña |
| --- | --- | --- |
| Admin | `admin@ticketya.com` | `Admin1234` |
| Usuario | `demo@ticketya.com` | `Demo1234` |

El seed crea 2 cines, 4 películas, funciones para los próximos 7 días (16:00, 19:00 y 22:00) y algunas butacas ya vendidas para ver ese color en el mapa.

---

## 6. Endpoints de la API

Todas las rutas empiezan con `/api`. 🔒 = necesita token (`Authorization: Bearer <token>`).

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/auth/registro` | Crear cuenta |
| POST | `/auth/login` | Iniciar sesión (devuelve token) |
| GET | `/auth/yo` 🔒 | Datos del usuario logueado |
| GET | `/cines` | Lista de cines |
| GET | `/peliculas` | Lista de películas |
| GET | `/peliculas/:id` | Una película |
| POST / PUT / DELETE | `/peliculas` y `/peliculas/:id` 🔒 admin | Gestionar películas. POST y PUT se envían como `multipart/form-data` con un archivo opcional `imagen` |
| GET | `/imagenes/:id` | Devuelve la imagen de una película (para usar en un `<img>`) |
| GET | `/funciones?pelicula=ID&cine=ID` | Funciones futuras (`&todas=true` trae todas) |
| GET | `/funciones/:id` | Una función |
| POST / PUT / DELETE | `/funciones` y `/funciones/:id` 🔒 admin | Gestionar funciones |
| GET | `/funciones/:id/butacas` 🔒 | Mapa: butacas ocupadas (`en_espera` o `vendida`) |
| PUT | `/funciones/:id/butacas` 🔒 | Reservar butacas por 5 min (reemplaza tu selección anterior) |
| DELETE | `/funciones/:id/butacas` 🔒 | Liberar tus butacas en espera |
| POST | `/funciones/:id/precio` | Calcula el total según día y tipo de entrada |

### Imagen de las películas

- Cada película puede tener **una imagen** (JPG, PNG o WEBP, hasta 2 MB). Es opcional: si no tiene, la tarjeta usa los colores de fondo y de texto.
- El admin la sube desde el formulario de películas. El archivo se guarda **en MongoDB** (colección `imagens`) y en la película solo queda la ruta (ej: `/api/imagenes/65f...`).
- Se ven en `http://localhost:4000/api/imagenes/<id>`.
- Al reemplazar la imagen, quitarla o eliminar la película, la imagen vieja se borra de la base.
- Una imagen vertical (póster, proporción 3:4 o 2:3) queda mejor. Las demás se recortan al centro, sin deformarse.
- Como están en la base y no en el disco, funcionan también en hostings como Vercel.

### Cómo funciona la reserva de butacas

- Solo se guardan las butacas **ocupadas**. Si una butaca no está en la colección, está libre.
- Al continuar desde el mapa, se guardan como `en_espera` con un `expiraEn` (ahora + 5 minutos).
- Un **índice TTL** de MongoDB borra solo esos registros cuando vence (revisa cada ~60 segundos). Por eso las consultas también ignoran las reservas con `expiraEn` vencido.
- Un **índice único** (`funcion + fila + numero`) evita que dos personas reserven la misma butaca al mismo tiempo.

---

## 7. Cosas para tener en cuenta

- El 404 del pago lo muestra el **frontend**; el backend no tiene ruta de pagos.
- Los días de la semana (2x1, descuentos) se calculan con la hora de **Argentina** (`America/Argentina/Buenos_Aires`).
- Los porcentajes de descuento están en `src/utils/precios.ts` (`DESCUENTO_JUBILADO` y `DESCUENTO_ESTUDIANTE`).
- El precio de lista de cada función (9000 en el seed) se puede cambiar desde el panel admin.
- Si corrés `npm run seed` otra vez se **borran todos los datos** y se vuelven a crear.

---

## 8. Publicar en Vercel

El backend corre en Vercel sin configuración especial: Vercel detecta Express y usa la `app` que exporta `src/index.ts` (`export default app`).

- En tu PC (`npm run dev`) el servidor se levanta con `app.listen`. En Vercel esa parte se saltea (Vercel define la variable `VERCEL`).
- La conexión a MongoDB se hace en el primer pedido y se reutiliza (`src/config/db.ts`).
- Las imágenes van a MongoDB, porque el disco de Vercel no es permanente.

**Pasos:** en <https://vercel.com/new> importá este repo y cargá las variables de entorno `MONGODB_URI`, `JWT_SECRET` y `CLIENT_URL` (la URL del frontend en Vercel, sin `/` al final). En MongoDB Atlas, *Network Access* tiene que permitir `0.0.0.0/0`.
