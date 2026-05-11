/*************** VIDEO ***************/
const videoContainer = document.getElementById("video-container");
const videoPlayer = document.getElementById("video-player");

let listaVideos = [];
let videoActual = null;

/* Cargar lista de videos desde el server */
fetch('/videos')
    .then(res => res.json())
    .then(videos => {
        if (Array.isArray(videos) && videos.length > 0) {
            listaVideos = videos;
            console.log("Videos disponibles:", listaVideos);
        } else {
            console.warn("No hay videos disponibles");
        }
    })
    .catch(err => console.error("Error cargando videos:", err));

function reproducirVideoAleatorio() {
    if (listaVideos.length === 0) return;

    let nuevoVideo;
    do {
        nuevoVideo = listaVideos[Math.floor(Math.random() * listaVideos.length)];
    } while (listaVideos.length > 1 && nuevoVideo === videoActual);

    videoActual = nuevoVideo;
    videoPlayer.src = `/videos/${nuevoVideo}`;
    videoPlayer.load();
    videoPlayer.play().catch(() => {});
}
videoPlayer.addEventListener('ended', () => {
    reproducirVideoAleatorio();
});


function mostrarVideo() {
    videoContainer.classList.remove("hidden");

    if (!videoPlayer.src || videoPlayer.paused) {
        reproducirVideoAleatorio();
    }
}

function ocultarVideo() {
    videoContainer.classList.add("hidden");
    videoPlayer.pause();
    videoPlayer.removeAttribute("src");
}

/*************** GRUPO ***************/
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    let value = urlParams.get(param);
    return value ? value.replace(/"/g, '') : null;
}

if (!getQueryParam("grupo")) {
    const newUrl = `${window.location.pathname}?grupo="01-30"`;
    window.location.replace(newUrl);
}

const grupo = getQueryParam("grupo") || "1-7";
const [inicio, fin] = grupo.split('-').map(num => parseInt(num, 10) || 0);

console.log(`Inicio: ${inicio}, Fin: ${fin}`);

/*************** SOCKET ***************/
const socket = io('http://WS-HMT48Y3:8080');

/*************** ELEMENTOS ***************/
const tableBody = document.querySelector('#pedidos-body');
const titulo = document.querySelector('#titulo');
const tablaPedidos = document.querySelector('#tabla-pedidos');
const mensajeSinPedidos = document.querySelector('#sin-pedidos');

/*************** COLORES ***************/
const colorMap = {
    'LG': '#98FB98',
    'G': 'green',
    'L': 'blue',
    'Y': 'yellow',
    'B': 'black',
    'GY': 'gray',
    'P': 'pink',
    'SB': '#ADD8E6',
    'R': 'red',
    'W': 'white',
    'BR': 'brown',
    'V': 'violet',
    'O': 'orange',
    'TA': '#A1A191'
};

function crearColores(codigoColor) {
    if (!codigoColor) return ['', '', ''];
    const colores = codigoColor.split('-');
    return [
        colores[0] || '',
        colores[1] || colores[0] || '',
        colores[2] || colores[0] || ''
    ];
}

/*************** RENDER PEDIDOS ***************/
function renderizarPedidos(pedidos) {
    const pedidosFiltrados = pedidos.filter(pedido => {
        const numMaquina = parseInt(pedido.MAQUINA.match(/M(\d+)/)?.[1] || 0, 10);
        return numMaquina >= inicio && numMaquina <= fin;
    });

    if (pedidosFiltrados.length === 0) {
        titulo.style.display = "none";
        titulo.classList.remove('parpadeo');
        tablaPedidos.classList.add('hidden');
        mensajeSinPedidos.classList.remove('hidden');

        mostrarVideo(); // 🎬 VIDEO FULL
        return;
    }

    ocultarVideo(); // ⛔ HAY PEDIDOS

    titulo.style.display = "block";
    titulo.classList.add('parpadeo');
    tablaPedidos.classList.remove('hidden');
    mensajeSinPedidos.classList.add('hidden');

    tableBody.innerHTML = pedidosFiltrados.map(pedido => {
        const [c1] = crearColores(pedido.FRANJA);
        const [c2] = crearColores(pedido.BASE);
        const [c3] = crearColores(pedido.FRANJA);

        return `
        <tr>
            <td>${pedido.MAQUINA}</td>
            <td>${pedido.ARTICLE}</td>
            <td>${pedido.CALIBRE}</td>
            <td>${pedido.TIPO}</td>
            <td style="background:${colorMap[c1] || 'transparent'}"></td>
            <td style="background:${colorMap[c2] || 'transparent'}"></td>
            <td style="background:${colorMap[c3] || 'transparent'}"></td>
            <td>${pedido.POSICION}</td>
        </tr>`;
    }).join('');
}

/*************** ANUNCIOS ***************/
let intervaloAnuncios = null;
let anunciosActuales = [];

function mostrarAnuncios(nuevosAnuncios) {
    if (!nuevosAnuncios || nuevosAnuncios.length === 0) return;

    if (intervaloAnuncios) clearInterval(intervaloAnuncios);

    anunciosActuales = nuevosAnuncios;
    const mensajeDiv = document.querySelector("#mensaje");

    let index = 0;
    mensajeDiv.textContent = anunciosActuales[index];

    intervaloAnuncios = setInterval(() => {
        index = (index + 1) % anunciosActuales.length;
        mensajeDiv.textContent = anunciosActuales[index];
    }, 20000);
}

/*************** FETCH INICIAL ***************/
fetch('/pedidos')
    .then(res => res.json())
    .then(datos => {
        if (Array.isArray(datos.pedidos)) {
            renderizarPedidos(datos.pedidos);
        }

        if (Array.isArray(datos.anuncios)) {
            const anuncios = datos.anuncios
                .map(a => a.ANUNCIOS?.trim())
                .filter(Boolean);
            mostrarAnuncios(anuncios);
        }
    })
    .catch(err => console.error("Error al cargar datos:", err));

/*************** SOCKET UPDATE ***************/
socket.on('actualizar_pedidos', datos => {
    if (Array.isArray(datos?.pedidos)) {
        renderizarPedidos(datos.pedidos);
    }

    if (Array.isArray(datos?.anuncios)) {
        const anuncios = datos.anuncios
            .map(a => a.ANUNCIOS?.trim())
            .filter(Boolean);
        mostrarAnuncios(anuncios);
    }
});
