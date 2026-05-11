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

const pool = new sql.ConnectionPool(dbConfig);
pool.connect().then(() => console.log("Conectado a SQL Server")).catch(err => {
  console.error("Error conectando a SQL Server:", err);
});

router.delete("/:anuncio", async (req, res) => {
  
  const anuncio = req.params.anuncio;
  
  if (!anuncio) {
    return res.status(400).json({ error: "No se proporcionó el anuncio a borrar." });
  }

  try {
    const request = pool.request();
    
    await request
      .input("anuncio", sql.VarChar(255), anuncio)
      .query(`
        DELETE FROM [CORTECABLES].[dbo].[MENSAJE]
        WHERE ANUNCIOS = @anuncio
      `);
      
    res.status(200).json({ message: "Anuncio borrado correctamente." });
  } catch (error) {
    console.error("Error al borrar anuncio:", error);
    res.status(500).json({ error: "Error al borrar anuncio." });
  }
});

module.exports = router;
