const db = require('../config/db');

// Función para Listar todas las Categorías (READ)
exports.getCategorias = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id_categoria, nombre_categoria FROM Categorias ORDER BY id_categoria ASC');
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error al obtener categorías:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al consultar categorías.' });
    }
};

// Función para Crear una nueva Categoría (CREATE)
exports.createCategoria = async (req, res) => {
    const { nombre_categoria } = req.body;

    if (!nombre_categoria) {
        return res.status(400).json({ mensaje: 'El nombre de la categoría es obligatorio.' });
    }

    try {
        const query = 'INSERT INTO Categorias (nombre_categoria) VALUES (?)';
        const [result] = await db.query(query, [nombre_categoria]);
        
        res.status(201).json({ 
            mensaje: 'Categoría creada con éxito.', 
            id: result.insertId 
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ mensaje: 'Esa categoría ya existe.' });
        }
        console.error('Error al crear categoría:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// Función para Actualizar una Categoría (UPDATE)
exports.updateCategoria = async (req, res) => {
    const { id } = req.params;
    const { nombre_categoria } = req.body;

    if (!nombre_categoria) {
        return res.status(400).json({ mensaje: 'El nombre de la categoría es obligatorio.' });
    }

    try {
        const query = 'UPDATE Categorias SET nombre_categoria = ? WHERE id_categoria = ?';
        const [result] = await db.query(query, [nombre_categoria, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Categoría no encontrada.' });
        }
        
        res.status(200).json({ mensaje: 'Categoría actualizada con éxito.' });

    } catch (error) {
        console.error('Error al actualizar categoría:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// Función para Eliminar una Categoría (DELETE)
exports.deleteCategoria = async (req, res) => {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM Categorias WHERE id_categoria = ?';
        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Categoría no encontrada.' });
        }
        
        res.status(200).json({ mensaje: 'Categoría eliminada con éxito.' });

    } catch (error) {
        // Manejar error de clave foránea (si intenta eliminar una categoría usada por un producto)
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
             return res.status(409).json({ mensaje: 'No se puede eliminar la categoría porque está siendo usada por uno o más productos.' });
        }
        console.error('Error al eliminar categoría:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};