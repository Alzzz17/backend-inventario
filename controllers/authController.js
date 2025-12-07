require('dotenv').config();
const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const SALT_ROUNDS = 10; 

// 1. Función para registrar el Administrador inicial (solo para setup)
exports.registerAdmin = async (req, res) => {
    const { nombre_usuario, email, password } = req.body;
    // Asume que el id_rol=1 es 'Administrador' según el script SQL
    const adminRoleId = 1; 

    if (!nombre_usuario || !email || !password) {
        return res.status(400).json({ mensaje: 'Todos los campos son obligatorios.' });
    }

    try {
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
        const query = 'INSERT INTO Usuarios (nombre_usuario, email, password_hash, id_rol) VALUES (?, ?, ?, ?)';
        
        await db.query(query, [nombre_usuario, email, passwordHash, adminRoleId]);
        
        res.status(201).json({ mensaje: 'Administrador registrado con éxito.' });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ mensaje: 'El nombre de usuario o email ya está en uso.' });
        }
        console.error('Error al registrar administrador:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// 2. Función de Login
exports.login = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const query = `
            SELECT u.id_usuario, u.nombre_usuario, u.password_hash, r.nombre_rol 
            FROM Usuarios u JOIN Roles r ON u.id_rol = r.id_rol 
            WHERE u.email = ?
        `;
        const [rows] = await db.query(query, [email]);

        if (rows.length === 0) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas.' });
        }

        const user = rows[0];
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        
        if (!passwordMatch) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas.' });
        }
        
        // Generar JWT
        const token = jwt.sign(
            { 
                id: user.id_usuario, 
                usuario: user.nombre_usuario,
                rol: user.nombre_rol 
            }, 
            JWT_SECRET, 
            { expiresIn: '1h' } 
        );

        res.status(200).json({
            mensaje: 'Login exitoso',
            token: token,
            usuario: { id: user.id_usuario, nombre: user.nombre_usuario, rol: user.nombre_rol }
        });

    } catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};