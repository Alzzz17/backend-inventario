const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoriaController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');

const rolesGestionInventario = ['Administrador', 'Almacén'];
const rolesLectura = ['Administrador', 'Almacén', 'Visualizador'];

// 1. OBTENER TODAS LAS CATEGORÍAS (GET /api/categorias)
// Permitido para todos los roles que usan el inventario
router.get(
    '/', 
    verifyToken, 
    checkRole(rolesLectura), 
    categoriaController.getCategorias
);

// 2. CREAR CATEGORÍA (POST /api/categorias)
// Permitido solo para roles de gestión (Admin y Almacén)
router.post(
    '/', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    categoriaController.createCategoria
);

// 3. ACTUALIZAR CATEGORÍA (PUT /api/categorias/:id)
router.put(
    '/:id', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    categoriaController.updateCategoria
);

// 4. ELIMINAR CATEGORÍA (DELETE /api/categorias/:id)
router.delete(
    '/:id', 
    verifyToken, 
    checkRole(rolesGestionInventario), 
    categoriaController.deleteCategoria
);

module.exports = router;