const express = require('express');
const router = express.Router();
const movimientoController = require('../controllers/movimientoController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');

const rolesGestionInventario = ['Administrador', 'Almacén'];
const rolesLectura = ['Administrador', 'Almacén', 'Visualizador'];

// 1. OBTENER TODOS LOS MOVIMIENTOS (GET /api/movimientos)
// Historial de movimientos.
router.get(
    '/', 
    verifyToken, 
    checkRole(rolesLectura), 
    movimientoController.getMovimientos
);

// 2. CREAR MOVIMIENTO (POST /api/movimientos)
// Solo los roles de gestión pueden registrar entradas/salidas.
router.post(
    '/', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    movimientoController.createMovimiento
);

module.exports = router;