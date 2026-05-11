const express = require('express');
const sql = require('mssql');
const router = express.Router();


router.delete('/', async (req, res) => {
  



  const nombreTabla = `BASECABLES`;
  
  const specificDbConfig = {
    user: 'sa',
   password: "Oneforall121212",
   server: "WS-HMT48Y3",
    database: 'CORTECABLES',
    options: {
      encrypt: false,
      enableArithAbort: true
    }
  };

  const pool = new sql.ConnectionPool(specificDbConfig);
  
  try {
    await pool.connect();

    
    const query = `DELETE FROM dbo.${nombreTabla}`;

    
    const result = await pool.request().query(query);

    
    if (result.rowsAffected[0] > 0) {
      console.log(`Se borraron ${result.rowsAffected[0]}  ${nombreTabla}`);
      return res.json({ 
        message: `Base de datos de la planta ${planta} borrada exitosamente`,
        rowsDeleted: result.rowsAffected[0]
      });
    } else {
      console.log(`La tabla ${nombreTabla} ya estaba vacía`);
      return res.json({ 
        message: `La base de datos de la planta ${planta} no contenía registros`,
        rowsDeleted: 0
      });
    }
    
  } catch (err) {
    console.error('Error al ejecutar la consulta:', err);
    res.status(500).json({ 
      error: 'Error en el servidor',
      details: err.message 
    });
  } finally {
    
    if (pool.connected) {
      await pool.close();
    }
  }
});

module.exports = router;