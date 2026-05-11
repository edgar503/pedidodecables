const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");

router.delete('/:filename', (req, res) => {
  const { filename } = req.params;
  
  const filePath = path.join(__dirname, '../public/videos', filename);

  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      return res.status(404).json({ error: 'Archivo no encontrado' });
    }

    fs.unlink(filePath, (err) => {
      if (err) {
        console.error('Error al borrar el archivo:', err);
        return res.status(500).json({ error: 'Error al borrar el archivo' });
      }
      res.status(200).json({ message: 'Archivo borrado correctamente' });
    });
  });
});

module.exports = router;
