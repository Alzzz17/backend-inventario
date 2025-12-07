const bcrypt = require("bcrypt");

async function generar() {
    const hash = await bcrypt.hash("admin123", 10);  // ← aquí cambia la clave que quieres
    console.log(hash);
}

generar();