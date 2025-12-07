const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');

// 1. RUTA CRÍTICA: GET para LISTAR TODOS los usuarios
// Resuelve el error 404 Not Found
router.get(
    '/', 
    verifyToken, // Requiere que el usuario esté autenticado
    checkRole(['Administrador', 'Almacen', 'Visualizador']), // Permite ver a todos los roles
    usuarioController.getAllUsers
);

// 2. Ruta para crear nuevos usuarios trabajadores
router.post(
    '/', 
    verifyToken, // Verifica que el usuario esté logueado
    checkRole(['Administrador']), // Solo el Administrador puede crear usuarios
    usuarioController.createUser
);

// 3. RUTA CRÍTICA: DELETE para eliminar un usuario por ID
router.delete(
    '/:id', 
    verifyToken, 
    checkRole(['Administrador']), // Solo el Administrador puede eliminar
    usuarioController.deleteUser
);


module.exports = router;