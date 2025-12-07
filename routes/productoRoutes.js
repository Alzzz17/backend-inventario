const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productoController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');

const rolesGestionInventario = ['Administrador', 'Almacén'];
const rolesLectura = ['Administrador', 'Almacén', 'Visualizador'];

// 1. OBTENER TODOS LOS PRODUCTOS (READ - Listado)
router.get(
    '/', 
    verifyToken, 
    checkRole(rolesLectura), 
    productoController.getProductos
);

// 2. OBTENER PRODUCTO POR ID (READ - Detalle)
router.get(
    '/:id', 
    verifyToken, 
    checkRole(rolesLectura), 
    productoController.getProductoById
);

// 3. CREAR PRODUCTO (CREATE)
router.post(
    '/', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    productoController.createProducto
);

// 4. ACTUALIZAR PRODUCTO (UPDATE)
router.put(
    '/:id', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    productoController.updateProducto
);

// 5. ELIMINAR PRODUCTO (DELETE)
router.delete(
    '/:id', 
    verifyToken, 
    checkRole(['Administrador',"Almacén"]), // ⬅️ Opcional: Limitar DELETE solo al Admin por seguridad
    productoController.deleteProducto
);

module.exports = router;