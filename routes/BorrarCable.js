const express = require("express");
const sql = require("mssql");

module.exports = (io) => {
  const router = express.Router();

  router.post("/", async (req, res) => {
    const { machineName } = req.body;

    const specificDbConfig = {
      user: "sa",
    password: "Oneforall121212",
   server: "WS-HMT48Y3",
      database: "CORTECABLES",
      options: {
        encrypt: false,
        enableArithAbort: true,
      },
    };

    if (!machineName || machineName === "Desconocido") {
      return res.status(400).json({
        error: "El nombre de la máquina no se recibió o es inválido.",
      });
    }

    let pool;
    try {
      pool = await sql.connect(specificDbConfig);

      
      const deleteResult = await pool.request()
        .input("MAQUINA", sql.VarChar(50), machineName)
        .query(`
          DELETE FROM [CORTECABLES].[dbo].[PEDIDOS]
          WHERE [MAQUINA] = @MAQUINA
        `);

      res.status(200).json({
        message: `Se eliminaron todos los registros asociados a la máquina '${machineName}'.`,
        rowsAffected: deleteResult.rowsAffected,
      });

      
      const selectPedidos = await pool.request().query(`
        SELECT TOP 50 * FROM [CORTECABLES].[dbo].[PEDIDOS]
      `);

  
      const selectAnuncios = await pool.request().query(`
        SELECT ANUNCIOS FROM [CORTECABLES].[dbo].[MENSAJE]
      `);

      
      io.emit("actualizar_pedidos", {
        pedidos: selectPedidos.recordset,
        anuncios: selectAnuncios.recordset.map(row => row.ANUNCIOS) 
      });

    } catch (error) {
      console.error("Error en la base de datos:", error);
      res.status(500).json({
        error: "Hubo un error al eliminar los datos. Por favor, inténtelo nuevamente.",
      });
    } finally {
      if (pool) await pool.close();
    }
  });

  return router;
};
