require('dotenv').config();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

exports.verifyToken = (req, res, next) => {
    // 1. Obtener el token de la cabecera 'Authorization' (Formato: Bearer TOKEN)
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ mensaje: 'Acceso denegado. Token no proporcionado.' });
    }

    // 2. Verificar la validez del token
    jwt.verify(token, JWT_SECRET, (err, userPayload) => {
        if (err) {
            // Error si el token es inválido o expiró
            return res.status(403).json({ mensaje: 'Token inválido o expirado.' });
        }
        
        // 3. Token válido: Adjuntar la info del usuario a la petición
        req.user = userPayload; 
        
        next(); // Continuar a la siguiente función (el controlador o el roleMiddleware)
    });
};