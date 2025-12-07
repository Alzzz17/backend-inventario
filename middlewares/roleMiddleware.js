exports.checkRole = (rolesPermitidos) => {
    return (req, res, next) => {
        // Obtenemos el rol del usuario que está en la petición (gracias a verifyToken)
        const userRole = req.user.rol; 

        if (!userRole) {
             return res.status(403).json({ mensaje: 'Error de autorización: Rol no encontrado en el token.' });
        }

        // 1. Verificar si el rol del usuario está en la lista de roles permitidos
        if (rolesPermitidos.includes(userRole)) {
            next(); // Permiso concedido
        } else {
            // 2. Permiso denegado
            res.status(403).json({ 
                mensaje: `Acceso denegado. Se requiere uno de estos roles: ${rolesPermitidos.join(', ')}.` 
            });
        }
    };
};