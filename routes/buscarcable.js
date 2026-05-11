const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.post('/', async (req, res) => {
  const { codigo } = req.body;

  // Validar si el código tiene un valor válido
  if (!codigo || typeof codigo !== 'string' || codigo.trim() === '') {
    console.warn('El valor de código es inválido o no fue enviado:', codigo);
    return res.status(400).json({ error: 'Debe proporcionar un valor válido para el código' });
  }

 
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

      
    const request = pool.request();

    
    const query = `
      SELECT * FROM dbo.BASECABLES  WHERE SAP_ID LIKE '%' + @codigo + '%'
    `;
    //console.log('Consulta a ejecutar:', query);
   // console.log('Parámetro codigo:', codigo);

    // Ejecutar la consulta con el parámetro
    const confirmacionResult = await pool.request()
      .input('codigo', sql.VarChar, codigo) // Usar 'codigo' como el nombre del parámetro
      .query(query);

    //console.log('Resultado de la consulta:', confirmacionResult.recordset);

    // Verificar si se encontraron resultados
    if (confirmacionResult.recordset.length === 0) {
      console.warn('No se encontró ningún registro con SAP_ID:', codigo);
      return res.status(404).json({ error: 'No se encontró el cable' });
    }

    const cable = confirmacionResult.recordset[0];
    res.json({
      encontrado: {
        SAP_ID: cable.SAP_ID,
        ARTICLE: cable.ARTICLE,
        CALIBRE: cable.CALIBRE,
        TIPO: cable.TIPO,
        COLOR: cable.COLOR,
        BASE: cable.BASE,
        FRANJA: cable.FRANJA,
        POSICION: cable.POSICION,
      },
    });
  } catch (err) {
    console.error('Error al ejecutar la consulta:', err);
    res.status(500).json({ error: 'Error en el servidor' });
  } finally {
    await pool.close();
  }
});

module.exports = router;
