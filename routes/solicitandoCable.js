const express = require("express");
const sql = require("mssql");


const dbConfig = {
  user: "sa",
  password: "Ayutla17602023",
password: "Oneforall121212",
   server: "WS-HMT48Y3",
  database: "CORTECABLES",
  options: {
    encrypt: false,
    enableArithAbort: true,
    trustServerCertificate: true
  }
};

module.exports = (io) => {
  const router = express.Router();

  router.post("/", async (req, res) => {
    const { machineName, cableData } = req.body;
    const pool = new sql.ConnectionPool(dbConfig);

    
    if (!machineName || machineName === "Desconocido") {
      return res.status(400).json({ 
        error: "Nombre de máquina inválido" 
      });
    }

    if (!cableData || !cableData.ARTICLE || !cableData.TIPO || !cableData.COLOR || !cableData.POSICION) {
      return res.status(400).json({ 
        error: "Datos del cable incompletos" 
      });
    }

    try {
      await pool.connect();

      
      const insertRequest = pool.request();
      insertRequest.input("MAQUINA", sql.VarChar(50), machineName);
      insertRequest.input("SAP_ID", sql.VarChar(50), cableData.SAP_ID || "N/A");
      insertRequest.input("ARTICLE", sql.VarChar(100), cableData.ARTICLE);
      insertRequest.input("CALIBRE", sql.VarChar(50), cableData.CALIBRE || "N/A");
      insertRequest.input("TIPO", sql.VarChar(50), cableData.TIPO);
      insertRequest.input("COLOR", sql.VarChar(50), cableData.COLOR);
      insertRequest.input("BASE", sql.VarChar(50), cableData.BASE || "N/A");
      insertRequest.input("FRANJA", sql.VarChar(50), cableData.FRANJA || "N/A");
      insertRequest.input("POSICION", sql.VarChar(50), cableData.POSICION);

      await insertRequest.query(`
        INSERT INTO [CORTECABLES].[dbo].[PEDIDOS] (
          [MAQUINA], [SAP_ID], [ARTICLE], [CALIBRE], 
          [TIPO], [COLOR], [BASE], [FRANJA], [POSICION]
        ) VALUES (
          @MAQUINA, @SAP_ID, @ARTICLE, @CALIBRE, 
          @TIPO, @COLOR, @BASE, @FRANJA, @POSICION
        )
      `);

      
      const selectPedidos = await pool.request().query(`
        SELECT * FROM [CORTECABLES].[dbo].[PEDIDOS]
      `);

      
      const selectAnuncios = await pool.request().query(`
        SELECT ANUNCIOS FROM [CORTECABLES].[dbo].[MENSAJE]
      `);

      
      io.emit("actualizar_pedidos", {
        pedidos: selectPedidos.recordset,
        anuncios: selectAnuncios.recordset.map(row => row.ANUNCIOS) 
      });

      res.status(201).json({
        message: "Pedido registrado exitosamente",
        rowsAffected: 1
      });

    } catch (error) {
      console.error("Error en base de datos:", error);
      res.status(500).json({ 
        error: "Error al procesar el pedido" 
      });
    } finally {
      pool.close();
    }
  });

  return router;
};
