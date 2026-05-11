const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.post('/', async (req, res) => {
    const { texto, planta } = req.body;

 
    const nombreTabla = `MENSAJE`;
    
    const dbConfig = {
        user: 'sa',
         password: "Oneforall121212",
        server: "WS-HMT48Y3",
        database: 'CORTECABLES',
        options: { encrypt: false }
    };

    try {
        const pool = await new sql.ConnectionPool(dbConfig).connect();
        
        const query = `
            INSERT INTO dbo.${nombreTabla} (ANUNCIOS)
            VALUES (@texto)
        `;
        
        const result = await pool.request()
            .input('texto', sql.NVarChar, texto)
            .query(query);

        await pool.close();
        
        res.json({
            success: true,
            message: 'Anuncio agregado correctamente',
            id: result.recordset 
        });
        
    } catch (err) {
        console.error('Error al agregar anuncio:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error en el servidor',
            details: process.env.NODE_ENV === 'development' ? err.message : null
        });
    }
});

module.exports = router;