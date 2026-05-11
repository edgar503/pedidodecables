const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.get('/', async (req, res) => {
  


  const nombreTabla = `BASECABLES`;
  
  const dbConfig = {
    user: 'sa',
  password: "Oneforall121212",
   server: "WS-HMT48Y3",
    database: 'CORTECABLES',
    options: {
      encrypt: false,
      enableArithAbort: true
    }
  };

  const pool = new sql.ConnectionPool(dbConfig);
  
  try {
    await pool.connect();
    
    
    const query = `
      SELECT 
        SAP_ID AS id,
        ARTICLE AS nombre,
        CALIBRE AS calibre,
        TIPO AS tipo,
        COLOR AS color,
        BASE AS base,
        FRANJA AS franja,
        POSICION AS posicion
      FROM dbo.${nombreTabla}
    `;
    
    const result = await pool.request().query(query);
    
    // Verificar si hay datos
    /*if (!result.recordset || result.recordset.length === 0) {
      console.log(`Consulta exitosa pero sin datos para planta ${planta}`);
      return res.json({ 
        success: true,
        data: [],
        message: 'La consulta no devolvió registros'
      });
    }*/

    console.log(`Consulta exitosa para  Registros: ${result.recordset.length}`);
    res.json({
      success: true,
      data: result.recordset,
      count: result.recordset.length
    });
    
  } catch (err) {
    console.error('Error en consulta DB:', {
      error: err.message,
      planta: planta,
      stack: err.stack
    });
    
    res.status(500).json({ 
      success: false,
      error: 'Error en el servidor al consultar datos',
      details: process.env.NODE_ENV === 'development' ? err.message : null
    });
    
  } finally {
    if (pool.connected) {
      try {
        await pool.close();
      } catch (closeErr) {
        console.error('Error al cerrar conexión:', closeErr.message);
      }
    }
  }
});

module.exports = router;