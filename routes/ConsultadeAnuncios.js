const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.get('/', async (req, res) => {


  const dbConfig = {
    user: 'sa',
        password: "Oneforall121212",
   server: "WS-HMT48Y3",
    database: 'CORTECABLES',
    options: { encrypt: false }
  };

  try {
    const pool = await new sql.ConnectionPool(dbConfig).connect();
    const result = await pool.request()
      .query(`SELECT ID, ANUNCIOS AS texto FROM dbo.MENSAJE ORDER BY ID DESC`);

    res.json({
      success: true,
      data: result.recordset
    });

    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
    res.status(500).json({ 
      success: false,
      error: 'Error al consultar anuncios'
    });
  }
});

module.exports = router;