const express = require("express");
const sql = require("mssql");
const router = express.Router();

const dbConfig = {
  user: "sa",
  password: "Oneforall121212",
   server: "WS-HMT48Y3",
  database: "CORTECABLES",
  options: {
    encrypt: false,
    enableArithAbort: true,
    trustServerCertificate: true
  }
};

// Conexión global (mejor práctica)
const pool = new sql.ConnectionPool(dbConfig);
pool.connect().then(() => console.log('Conectado a SQL Server'));

router.get("/", async (req, res) => {
  try {
    const request = pool.request();
    
    const selectPedidos = await request.query(`
      SELECT * 
      FROM [CORTECABLES].[dbo].[PEDIDOS]
      
    `);

    const selectAnuncios = await request.query(`
      SELECT ANUNCIOS 
      FROM [CORTECABLES].[dbo].[MENSAJE]
    `);

    res.json({
      pedidos: selectPedidos.recordset,
      anuncios: selectAnuncios.recordset
    });
    
  } catch (error) {
    console.error("Error al obtener pedidos:", error);
    res.status(500).json({ error: "Error al obtener datos" });
  }
});

module.exports = router;