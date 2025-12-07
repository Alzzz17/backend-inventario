const db = require('../config/db');

// Función para Listar todos los Proveedores (READ)
exports.getProveedores = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id_proveedor, nombre_proveedor, telefono FROM Proveedores ORDER BY nombre_proveedor');
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error al obtener proveedores:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al consultar proveedores.' });
    }
};

// Función para Crear un nuevo Proveedor (CREATE)
exports.createProveedor = async (req, res) => {
    const { nombre_proveedor, telefono } = req.body;

    if (!nombre_proveedor) {
        return res.status(400).json({ mensaje: 'El nombre del proveedor es obligatorio.' });
    }

    try {
        const query = 'INSERT INTO Proveedores (nombre_proveedor, telefono) VALUES (?, ?)';
        const [result] = await db.query(query, [nombre_proveedor, telefono]);
        
        res.status(201).json({ 
            mensaje: 'Proveedor creado con éxito.', 
            id: result.insertId 
        });

    } catch (error) {
        console.error('Error al crear proveedor:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// Función para Actualizar un Proveedor (UPDATE)
exports.updateProveedor = async (req, res) => {
    const { id } = req.params;
    const { nombre_proveedor, telefono } = req.body;

    if (!nombre_proveedor) {
        return res.status(400).json({ mensaje: 'El nombre del proveedor es obligatorio.' });
    }

    try {
        const query = 'UPDATE Proveedores SET nombre_proveedor = ?, telefono = ? WHERE id_proveedor = ?';
        const [result] = await db.query(query, [nombre_proveedor, telefono, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Proveedor no encontrado.' });
        }
        
        res.status(200).json({ mensaje: 'Proveedor actualizado con éxito.' });

    } catch (error) {
        console.error('Error al actualizar proveedor:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// Función para Eliminar un Proveedor (DELETE)
exports.deleteProveedor = async (req, res) => {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM Proveedores WHERE id_proveedor = ?';
        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Proveedor no encontrado.' });
        }
        
        res.status(200).json({ mensaje: 'Proveedor eliminado con éxito.' });

    } catch (error) {
        // Manejar error de clave foránea
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
             return res.status(409).json({ mensaje: 'No se puede eliminar el proveedor porque está asociado a uno o más productos.' });
        }
        console.error('Error al eliminar proveedor:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};