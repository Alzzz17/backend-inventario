require('dotenv').config();
const express = require('express');
const cors = require('cors'); // Requerir la librería CORS

// Archivos Locales
const db = require('./config/db'); // Se ejecuta la prueba de conexión al iniciar
const authRoutes = require('./routes/authRoutes');
const productoRoutes = require('./routes/productoRoutes');
const userRoutes = require('./routes/userRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const proveedorRoutes = require('./routes/proveedorRoutes');
const movimientoRoutes = require('./routes/movimientoRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 3000;


// ----------------------------------------------------
// 2. MIDDLEWARES DE SEGURIDAD Y PARSEO
// ----------------------------------------------------

// ⚠️ CONFIGURACIÓN DE CORS: DEBE IR PRIMERO PARA MANEJAR LAS CABECERAS DE ORIGEN
const frontendURL = process.env.FRONTEND_URL || 'http://localhost:5173';

console.log(`CORS configurado para aceptar origen: ${frontendURL}`);

app.use(cors({
    origin: frontendURL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'] // Crucial para enviar el JWT
}));

// MIDDLEWARE para analizar cuerpos de solicitud JSON
app.use(express.json());


// ----------------------------------------------------
// 3. RUTAS DE LA API
// ----------------------------------------------------

// Ruta de prueba
app.get('/', (req, res) => {
    res.send('API de Inventario de Productos Tecnológicos funcionando.');
});

// Montaje de rutas protegidas
app.use('/api/auth', authRoutes); // /api/auth/login, /api/auth/register-admin
app.use('/api/productos', productoRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/proveedores', proveedorRoutes);
app.use('/api/movimientos', movimientoRoutes);
app.use("/api/dashboard", dashboardRoutes);


// ----------------------------------------------------
// 4. INICIO DEL SERVIDOR
// ----------------------------------------------------

app.listen(PORT, () => {
    console.log(`Servidor Express escuchando en http://localhost:${PORT}`);
});