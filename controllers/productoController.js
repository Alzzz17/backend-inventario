const db = require('../config/db');

// 1. Obtener todos los productos (READ - Listado con nombres de entidades)
exports.getProductos = async (req, res) => {
    try {
        const query = `
            SELECT 
                p.id_producto, 
                p.sku, 
                p.nombre, 
                p.precio, 
                p.stock, 
                c.nombre_categoria, 
                pr.nombre_proveedor
            FROM Productos p
            JOIN Categorias c ON p.id_categoria = c.id_categoria
            JOIN Proveedores pr ON p.id_proveedor = pr.id_proveedor
            ORDER BY p.nombre;
        `;
        const [rows] = await db.query(query);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al consultar productos.' });
    }
};

// 2. Obtener un solo producto por ID (READ - Detalle)
exports.getProductoById = async (req, res) => {
    const { id } = req.params;
    try {
        const query = `
            SELECT p.*, c.nombre_categoria, pr.nombre_proveedor
            FROM Productos p
            JOIN Categorias c ON p.id_categoria = c.id_categoria
            JOIN Proveedores pr ON p.id_proveedor = pr.id_proveedor
            WHERE p.id_producto = ?;
        `;
        const [rows] = await db.query(query, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado.' });
        }
        res.status(200).json(rows[0]);
    } catch (error) {
        console.error('Error al obtener detalle del producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// 3. Crear un nuevo producto (CREATE)
exports.createProducto = async (req, res) => {
    const { sku, nombre, precio, stock, id_categoria, id_proveedor } = req.body;
    
    // Verificación más estricta de campos obligatorios
    if (!sku || !nombre || !precio || !id_categoria || !id_proveedor) {
        return res.status(400).json({ mensaje: 'Faltan campos obligatorios (SKU, nombre, precio, categoría, proveedor).' });
    }
    
    // Opcional: Para auditoría
    console.log(`Creando producto, solicitado por: ${req.user.usuario} (${req.user.rol})`);

    try {
        const query = 'INSERT INTO Productos (sku, nombre, precio, stock, id_categoria, id_proveedor) VALUES (?, ?, ?, ?, ?, ?)';
        const [result] = await db.query(query, [sku, nombre, precio, stock || 0, id_categoria, id_proveedor]);
        
        res.status(201).json({ 
            mensaje: 'Producto creado con éxito.', 
            id: result.insertId 
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ mensaje: 'El SKU ya está registrado.' });
        }
        console.error('Error al crear producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al crear producto.' });
    }
};

// 4. Actualizar un producto (UPDATE)
exports.updateProducto = async (req, res) => {
    const { id } = req.params;
    const { sku, nombre, precio, stock, id_categoria, id_proveedor } = req.body;
    
    if (!sku || !nombre || !precio || !id_categoria || !id_proveedor) {
        return res.status(400).json({ mensaje: 'Faltan campos obligatorios.' });
    }

    try {
        const query = `
            UPDATE Productos 
            SET sku = ?, nombre = ?, precio = ?, stock = ?, id_categoria = ?, id_proveedor = ?
            WHERE id_producto = ?
        `;
        const [result] = await db.query(query, [sku, nombre, precio, stock, id_categoria, id_proveedor, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado.' });
        }
        
        res.status(200).json({ mensaje: 'Producto actualizado con éxito.' });
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};

// 5. Eliminar un producto (DELETE)
exports.deleteProducto = async (req, res) => {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM Productos WHERE id_producto = ?';
        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado.' });
        }
        
        res.status(200).json({ mensaje: 'Producto eliminado con éxito.' });

    } catch (error) {
        // Manejar la posible restricción de clave foránea si el producto tiene movimientos
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
             return res.status(409).json({ mensaje: 'No se puede eliminar el producto porque tiene movimientos registrados.' });
        }
        console.error('Error al eliminar producto:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor.' });
    }
};