const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require('path');
const cors = require("cors");
const fs = require('fs');
const multer  = require('multer');

const app = express();
const server = http.createServer(app);


app.use(express.json());
app.use(cors());


const io = socketIo(server, { cors: { origin: "*" } });


const solicitandoCable = require("./routes/solicitandoCable")(io); // ✅
const buscarcable = require("./routes/buscarcable.js");
const BorrarCable = require("./routes/BorrarCable.js")(io);
const upload = require("./routes/upload.js");
const Borrar = require("./routes/Borrar.js");
const Anuncios = require("./routes/Anuncios.js")
const AgregarAnuncios = require("./routes/AgregarAnuncios.js");
const BorrarAnuncio = require("./routes/BorrarAnuncio.js");

const SubirExcel = require("./routes/SubirExcel.js");
const ConsultaDB = require("./routes/ConsultaDB.js");
const EliminarAnuncios = require("./routes/EliminarAnuncios.js");
const ConsultadeAnuncios = require("./routes/ConsultadeAnuncios.js");
const BorrarDB = require("./routes/BorrarDB.js");


const pedidosRouter = require("./routes/pedidos.js");
app.use("/solicitandoCable", solicitandoCable);
app.use("/buscarcable",buscarcable);
app.use("/pedidos", pedidosRouter);
app.use("/BorrarCable",BorrarCable);
app.use("/upload",upload);
app.use("/Borrar",Borrar);
app.use("/Anuncios",Anuncios);
app.use("/AgregarAnuncios",AgregarAnuncios);
app.use("/BorrarAnuncio",BorrarAnuncio);

app.use("/BorrarDB", BorrarDB);
app.use("/SubirExcel", SubirExcel);
app.use("/ConsultaDB", ConsultaDB);
app.use("/EliminarAnuncios", EliminarAnuncios);
app.use("/ConsultadeAnuncios", ConsultadeAnuncios);



app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
  }
}));
app.get('/videos', (req, res) => {
  const videosDir = path.join(__dirname, 'public', 'videos');
  
  fs.readdir(videosDir, (err, files) => {
      if (err) {
          console.error("Error al leer la carpeta de videos:", err);
          return res.status(500).json({ error: "Error al obtener la lista de videos" });
      }

      
      const videos = files.filter(file => /\.(mp4|webm|ogg)$/i.test(file));
      res.json(videos);
  });
});



io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);
  socket.on("disconnect", () => {
    console.log("Cliente desconectado");
  });
});


server.listen(8080, () => console.log("Servidor en http://localhost:8080"));