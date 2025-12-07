const express = require('express');
const router = express.Router();
const proveedorController = require('../controllers/proveedorController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');

const rolesGestionInventario = ['Administrador', 'Almacén'];
const rolesLectura = ['Administrador', 'Almacén', 'Visualizador'];

// 1. OBTENER PROVEEDORES (GET /api/proveedores)
router.get(
    '/', 
    verifyToken, 
    checkRole(rolesLectura), 
    proveedorController.getProveedores
);

// 2. CREAR PROVEEDOR (POST /api/proveedores)
router.post(
    '/', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    proveedorController.createProveedor
);

// 3. ACTUALIZAR PROVEEDOR (PUT /api/proveedores/:id)
router.put(
    '/:id', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    proveedorController.updateProveedor
);

// 4. ELIMINAR PROVEEDOR (DELETE /api/proveedores/:id)
router.delete(
    '/:id', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    proveedorController.deleteProveedor
);

module.exports = router;