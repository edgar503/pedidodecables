const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.delete('/', async (req, res) => {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids)) {
    return res.status(400).json({ 
      success: false,
      error: 'IDs de anuncios requeridos' 
    });
  }

  const dbConfig = {
    user: 'sa',
   password: "Oneforall121212",
   server: "WS-HMT48Y3",
    database: 'CORTECABLES',
    options: { encrypt: false }
  };

  try {
    const pool = await new sql.ConnectionPool(dbConfig).connect();
    const transaction = new sql.Transaction(pool);
    
    await transaction.begin();
    try {
      const numericIds = ids.map(id => {
        const num = parseInt(id);
        if (isNaN(num)) throw new Error('ID no válido');
        return num;
      });

      const query = `DELETE FROM dbo.MENSAJE WHERE ID IN (${numericIds.map((_, i) => `@id${i}`).join(',')})`;
      const request = transaction.request();
      
      numericIds.forEach((id, i) => {
        request.input(`id${i}`, sql.Int, id);
      });

      const result = await request.query(query);
      
      await transaction.commit();
      
      res.json({
        success: true,
        message: `${result.rowsAffected[0]} anuncio(s) eliminado(s)`
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    } finally {
      await pool.close();
    }
  } catch (err) {
    console.error('Error al eliminar:', err);
    res.status(500).json({ 
      success: false,
      error: err.message || 'Error al eliminar anuncios'
    });
  }
});

module.exports = router;
