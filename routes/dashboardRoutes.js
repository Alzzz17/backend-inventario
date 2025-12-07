const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Estadísticas del Dashboard
router.get("/stats", async (req, res) => {
    try {
        // Total de productos
        const [totalProductos] = await db.execute(
            "SELECT COUNT(*) AS total FROM Productos"
        );

        // Productos en stock (sumatoria total)
        const [productosStock] = await db.execute(
            "SELECT SUM(stock) AS total FROM Productos"
        );

        // Productos con stock bajo
        const [stockBajo] = await db.execute(
            "SELECT COUNT(*) AS total FROM Productos WHERE stock < 10"
        );

        // Usuarios activos
        const [usuariosActivos] = await db.execute(
            "SELECT COUNT(*) AS total FROM Usuarios"
        );

        res.json({
            totalProductos: totalProductos[0].total,
            productosStock: productosStock[0].total || 0,
            stockBajo: stockBajo[0].total,
            usuariosActivos: usuariosActivos[0].total,
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al obtener estadísticas." });
    }
});

module.exports = router;