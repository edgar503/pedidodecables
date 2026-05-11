const express = require('express');
const sql = require('mssql');
const multer = require('multer');
const xlsx = require('xlsx');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.single('excel'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se ha subido ningún archivo' });
  }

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

  try {
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const worksheet = workbook.Sheets['cables'];
    
    if (!worksheet) {
      return res.status(400).json({ error: 'La hoja "cables" no existe en el archivo Excel' });
    }

    const datos = xlsx.utils.sheet_to_json(worksheet);
    
    if (datos.length === 0) {
      return res.status(400).json({ error: 'El archivo Excel no contiene datos' });
    }

    const camposRequeridos = ['SAPID', 'Article', 'Calibre', 'Tipo', 'Color', 'Base', 'Franja', 'Posicion'];
    const primeraFila = datos[0];
    const camposFaltantes = camposRequeridos.filter(campo => !(campo in primeraFila));
    
    if (camposFaltantes.length > 0) {
      return res.status(400).json({ 
        error: `Estructura incorrecta. Faltan: ${camposFaltantes.join(', ')}`
      });
    }

    const pool = await new sql.ConnectionPool(dbConfig).connect();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      let registrosProcesados = 0;

      // Usamos un bucle para procesar cada registro del Excel
      for (const registro of datos) {
        const request = transaction.request();

        // Configuración de parámetros para evitar Inyección SQL y errores de formato
        request.input('SAPID',    sql.VarChar, String(registro.SAPID || ''));
        request.input('Article',  sql.VarChar, String(registro.Article || ''));
        request.input('Calibre',  sql.VarChar, String(registro.Calibre || ''));
        request.input('Tipo',     sql.VarChar, String(registro.Tipo || ''));
        request.input('Color',    sql.VarChar, String(registro.Color || ''));
        request.input('Base',     sql.VarChar, String(registro.Base || ''));
        request.input('Franja',   sql.VarChar, String(registro.Franja || ''));
        request.input('Posicion', sql.VarChar, String(registro.Posicion || ''));

        // Sentencia MERGE: El "Upsert" oficial de SQL Server
        const query = `
          MERGE INTO dbo.${nombreTabla} AS Target
          USING (SELECT @SAPID AS SAP_ID) AS Source
          ON (Target.SAP_ID = Source.SAP_ID)
          WHEN MATCHED THEN
            UPDATE SET 
              ARTICLE = @Article,
              CALIBRE = @Calibre,
              TIPO = @Tipo,
              COLOR = @Color,
              BASE = @Base,
              FRANJA = @Franja,
              POSICION = @Posicion
          WHEN NOT MATCHED THEN
            INSERT (SAP_ID, ARTICLE, CALIBRE, TIPO, COLOR, BASE, FRANJA, POSICION)
            VALUES (@SAPID, @Article, @Calibre, @Tipo, @Color, @Base, @Franja, @Posicion);
        `;

        await request.query(query);
        registrosProcesados++;
      }

      await transaction.commit();
      await pool.close();

      res.json({
        success: true,
        message: 'Proceso de actualización completado',
        registrosProcesados
      });

    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }

  } catch (err) {
    console.error('Error detallado:', err);
    res.status(500).json({ 
      error: 'Error al procesar la actualización',
      details: err.message 
    });
  }
});

module.exports = router;