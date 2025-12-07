const db = require('../config/db');

// Función para Listar todos los Movimientos (READ)
exports.getMovimientos = async (req, res) => {
    try {
        const query = `
            SELECT 
                m.id_movimiento, 
                m.tipo_movimiento, 
                m.cantidad, 
                m.fecha_movimiento, 
                p.nombre AS producto_nombre,
                p.sku AS producto_sku,
                u.nombre_usuario AS usuario_registro
            FROM Movimientos m
            JOIN Productos p ON m.id_producto = p.id_producto
            JOIN Usuarios u ON m.id_usuario = u.id_usuario
            ORDER BY m.fecha_movimiento DESC;
        `;
        const [rows] = await db.query(query);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error al obtener movimientos:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al consultar movimientos.' });
    }
};

// Función para Crear un nuevo Movimiento (CREATE) - Con Actualización de Stock
exports.createMovimiento = async (req, res) => {
    const { id_producto, tipo_movimiento, cantidad } = req.body;
    const idUsuario = req.user.id; // ✔ CORRECTO

    if (!idUsuario) {
        return res.status(400).json({ mensaje: "No se pudo obtener el ID del usuario desde el token." });
    }

    if (!id_producto || !tipo_movimiento || !cantidad) {
        return res.status(400).json({ mensaje: "Faltan campos obligatorios." });
    }

    if (cantidad <= 0) {
        return res.status(400).json({ mensaje: "La cantidad debe ser mayor a 0." });
    }

    const connection = await db.getConnection();

    try {
        // Inicia una transacción
        await connection.beginTransaction();

        // 1. Obtener el stock actual del producto
        const queryStock = `SELECT stock FROM Productos WHERE id_producto = ?`;
        const [productoActual] = await connection.query(queryStock, [id_producto]);

        if (!productoActual || productoActual.length === 0) {
            await connection.rollback();
            return res.status(404).json({ mensaje: "Producto no encontrado." });
        }

        const stockActual = productoActual[0].stock;

        // 2. Validar si hay suficiente stock para una SALIDA
        if (tipo_movimiento === 'SALIDA' && stockActual < cantidad) {
            await connection.rollback();
            return res.status(400).json({ 
                mensaje: `Stock insuficiente. Stock disponible: ${stockActual}, cantidad solicitada: ${cantidad}` 
            });
        }

        // 3. Registrar el movimiento
        const queryMovimiento = `
            INSERT INTO Movimientos (id_producto, tipo_movimiento, cantidad, id_usuario, fecha_movimiento) 
            VALUES (?, ?, ?, ?, NOW())
        `;
        await connection.query(queryMovimiento, [id_producto, tipo_movimiento, cantidad, idUsuario]);

        // 4. Actualizar el stock del producto
        let queryActualizarStock;
        if (tipo_movimiento === 'ENTRADA') {
            queryActualizarStock = `UPDATE Productos SET stock = stock + ? WHERE id_producto = ?`;
        } else if (tipo_movimiento === 'SALIDA') {
            queryActualizarStock = `UPDATE Productos SET stock = stock - ? WHERE id_producto = ?`;
        }

        await connection.query(queryActualizarStock, [cantidad, id_producto]);

        // 5. Confirmar la transacción
        await connection.commit();

        res.status(201).json({ 
            mensaje: "Movimiento registrado exitosamente y stock actualizado.",
            nuevoStock: tipo_movimiento === 'ENTRADA' ? stockActual + cantidad : stockActual - cantidad
        });

    } catch (error) {
        // Revertir la transacción en caso de error
        await connection.rollback();
        console.error("Error en la transacción de movimiento:", error);
        res.status(500).json({ mensaje: "Error al registrar movimiento." });
    } finally {
        // Liberar la conexión
        connection.release();
    }
};