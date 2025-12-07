const db = require('../config/db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10; 

// 1. OBTENER TODOS LOS USUARIOS (GET /)
exports.getAllUsers = async (req, res) => {
    try {
        // CORRECCIÓN: Usar 'id_usuario' en lugar de 'id' en la SELECT
        const query = 'SELECT id_usuario, nombre_usuario, email, id_rol FROM Usuarios ORDER BY nombre_usuario ASC';
        const [usuarios] = await db.query(query); 
        
        return res.json(usuarios);
    } catch (error) {
        console.error("Error al obtener usuarios:", error);
        // Devolvemos el error 500 para fallos en la DB
        return res.status(500).json({ mensaje: "Error interno del servidor al obtener usuarios." });
    }
};

// 2. CREAR USUARIO (POST /)
exports.createUser = async (req, res) => {
    // 1. Obtener datos del cuerpo de la petición
    const { nombre_usuario, email, password, id_rol } = req.body;
    
    if (!nombre_usuario || !email || !password || !id_rol) {
        return res.status(400).json({ mensaje: 'Faltan campos obligatorios: usuario, email, password y id_rol.' });
    }

    try {
        // 2. Hashear la contraseña antes de guardarla
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        // 3. Insertar el nuevo usuario en la DB
        const query = 'INSERT INTO Usuarios (nombre_usuario, email, password_hash, id_rol) VALUES (?, ?, ?, ?)';
        const [result] = await db.query(query, [nombre_usuario, email, passwordHash, id_rol]);
        
        // 4. Respuesta exitosa
        res.status(201).json({ 
            mensaje: 'Usuario trabajador creado con éxito.', 
            id: result.insertId // Esto inserta el ID generado por la DB (ej: id_usuario)
        });

    } catch (error) {
        // Manejo de error de entrada duplicada
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ mensaje: 'El nombre de usuario o email ya está en uso.' });
        }
        
        console.error('Error al crear usuario trabajador:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// 3. ELIMINAR USUARIO (DELETE /:id)
exports.deleteUser = async (req, res) => {
    // El ID viene como 'id' en el parámetro (ej: /usuarios/10)
    const { id } = req.params; 
    
    try {
        // CORRECCIÓN: Buscar y eliminar por 'id_usuario'
        const query = 'DELETE FROM Usuarios WHERE id_usuario = ?';
        const [result] = await db.query(query, [id]);

        // 2. Verificar si se eliminó alguna fila
        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: "Usuario no encontrado para eliminar." });
        }

        // 3. Respuesta exitosa (204 No Content)
        return res.status(204).send(); 
    } catch (error) {
        console.error("Error al eliminar usuario:", error);
        return res.status(500).json({ mensaje: "Error interno del servidor al eliminar usuario." });
    }
};