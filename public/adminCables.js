document.addEventListener('DOMContentLoaded', () => {

    function getQueryParam(param) {
        const urlParams = new URLSearchParams(window.location.search);
        let value = urlParams.get(param);
        return value ? value.replace(/"/g, '') : null;
    }

   

    const botonBorrar = document.getElementById('borrarBD');
    if (botonBorrar) {
        botonBorrar.addEventListener('click', borrarBaseDeDatos);
    }

    const excelInput = document.getElementById('excelInput');
    if (excelInput) {
        excelInput.addEventListener('change', subirExcel);
    }

    const botonAgregarAnuncio = document.getElementById('agregarAnuncio');
    if (botonAgregarAnuncio) {
        botonAgregarAnuncio.addEventListener('click', agregarNuevoAnuncio);
    }

    //if (!verificarParametros()) return;
    
    consultarBaseDeDatos();

    // ---------------- FUNCIONES ---------------- //

    async function borrarBaseDeDatos() {
        try {
            const confirmacion = confirm("¿Estás seguro de que quieres borrar TODOS los datos? Esta acción no se puede deshacer.");
            if (!confirmacion) return;

            const boton = document.getElementById('borrarBD');
            const textoOriginal = boton.textContent;
            boton.textContent = "Borrando...";
            boton.disabled = true;

            const response = await fetch(`/BorrarDB`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                let errorMsg = `Error: ${response.status}`;
                try {
                    const errorData = await response.json();
                    if (errorData.error) errorMsg += ` - ${errorData.error}`;
                } catch (e) {}
                throw new Error(errorMsg);
            }

            const result = await response.json();
            const mensaje = result.rowsDeleted > 0
                ? `Se borraron ${result.rowsDeleted} registros`
                : `La base de datos ya estaba vacía`;

            alert(mensaje);
            consultarBaseDeDatos();

        } catch (error) {
            console.error("Error al borrar la base de datos:", error);
            alert("Ocurrió un error al intentar borrar los datos. Por favor intente nuevamente.");
        } finally {
            const boton = document.getElementById('borrarBD');
            if (boton) {
                boton.textContent = "Borrar Base de Datos";
                boton.disabled = false;
            }
        }
    }

    async function subirExcel(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.name.match(/\.(xlsx|xls)$/i)) {
            alert('Por favor, sube un archivo Excel válido (.xlsx o .xls)');
            return;
        }

        const formData = new FormData();
        formData.append('excel', file);

        const label = event.target.previousElementSibling;
        const originalLabelText = label.textContent;

        try {
            label.textContent = "Subiendo...";
            event.target.disabled = true;

            const response = await fetch('/SubirExcel', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Error al subir el archivo');
            }

            const result = await response.json();
            alert(`Archivo subido correctamente: ${result.message}\nRegistros procesados: ${result.registrosProcesados}`);
            consultarBaseDeDatos();

        } catch (error) {
            console.error('Error al subir el archivo:', error);
            alert(`Error al subir el archivo: ${error.message}`);
        } finally {
            label.textContent = originalLabelText;
            event.target.disabled = false;
            event.target.value = '';
        }
    }

    async function consultarBaseDeDatos() {
        try {
            const tablaBody = document.querySelector('#tablaDatos tbody');
            if (tablaBody) tablaBody.innerHTML = '<tr><td colspan="8">Cargando datos...</td></tr>';

            const listaAnuncios = document.getElementById('listaAnuncios');
            if (listaAnuncios) listaAnuncios.innerHTML = '<li>Cargando anuncios...</li>';

            const [datosResponse, anunciosResponse] = await Promise.all([
                fetch(`/consultaDB`),
                fetch(`/ConsultadeAnuncios`)
            ]);

            if (!datosResponse.ok) throw new Error(`Error en datos: ${datosResponse.status}`);
            const datosResult = await datosResponse.json();
            if (!datosResult.success) throw new Error(datosResult.message || 'Error en la consulta de datos');

            mostrarDatosEnTabla(datosResult.data || []);

            if (!anunciosResponse.ok) {
                console.error('Error en anuncios:', anunciosResponse.status);
                if (listaAnuncios) listaAnuncios.innerHTML = '<li>Error al cargar anuncios</li>';
                return;
            }

            const anunciosResult = await anunciosResponse.json();
            mostrarAnuncios(anunciosResult.data || []);

        } catch (error) {
            console.error('Error en las consultas:', error);
            const tablaBody = document.querySelector('#tablaDatos tbody');
            if (tablaBody) {
                tablaBody.innerHTML = `<tr><td colspan="8">Error: ${error.message}</td></tr>`;
            }
        }
    }

    function mostrarDatosEnTabla(datos) {
        const tablaBody = document.querySelector('#tablaDatos tbody');
        if (!tablaBody) return;

        tablaBody.innerHTML = '';

        if (!datos || datos.length === 0) {
            tablaBody.innerHTML = '<tr><td colspan="8">No se encontraron registros</td></tr>';
            return;
        }

        datos.forEach(item => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${item.id || '-'}</td>
                <td>${item.nombre || '-'}</td>
                <td>${item.calibre || '-'}</td>
                <td>${item.tipo || '-'}</td>
                <td>${item.color || '-'}</td>
                <td>${item.base || '-'}</td>
                <td>${item.franja || '-'}</td>
                <td>${item.posicion || '-'}</td>
            `;
            tablaBody.appendChild(fila);
        });
    }

    function mostrarAnuncios(anuncios) {
        const listaAnuncios = document.getElementById('listaAnuncios');
        if (!listaAnuncios) return;

        listaAnuncios.innerHTML = '';

        if (!anuncios || !Array.isArray(anuncios) || anuncios.length === 0) {
            listaAnuncios.innerHTML = '<li>No hay anuncios disponibles</li>';
            return;
        }

        anuncios.forEach(anuncio => {
            const anuncioId = anuncio.ID ?? anuncio.id ?? 'sin-id';
            const textoAnuncio = anuncio.texto || anuncio.ANUNCIOS || 'Sin texto';

            const li = document.createElement('li');
            li.className = 'anuncio-item';

            li.innerHTML = `
                <input type="checkbox"
                       id="anuncio-${anuncioId}"
                       class="anuncio-checkbox"
                       data-id="${anuncioId}">
                <label for="anuncio-${anuncioId}">
                    ${textoAnuncio}
                </label>
            `;
            listaAnuncios.appendChild(li);
        });

        const botonEliminar = document.createElement('button');
        botonEliminar.textContent = 'Eliminar seleccionados';
        botonEliminar.className = 'btn rojo';
        botonEliminar.addEventListener('click', eliminarAnunciosSeleccionados);
        listaAnuncios.appendChild(botonEliminar);
    }

    async function eliminarAnunciosSeleccionados() {
        try {
            const checkboxes = document.querySelectorAll('.anuncio-checkbox:checked');
            if (checkboxes.length === 0) {
                alert('Selecciona al menos un anuncio');
                return;
            }

            const ids = Array.from(checkboxes)
                .map(cb => parseInt(cb.getAttribute('data-id')))
                .filter(id => !isNaN(id));

            if (ids.length === 0) {
                alert('No se encontraron IDs válidos');
                return;
            }

            const response = await fetch('/EliminarAnuncios', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ ids })
            });

            if (!response.ok) throw new Error(`Error ${response.status}`);

            const result = await response.json();
            alert(result.message);
            consultarBaseDeDatos();

        } catch (error) {
            console.error('Error al eliminar:', error);
            alert(`Error: ${error.message}`);
        }
    }

    async function agregarNuevoAnuncio() {
        const inputAnuncio = document.getElementById('nuevoAnuncio');
        const textoAnuncio = inputAnuncio.value.trim();

        if (!textoAnuncio) {
            alert('Por favor escribe un anuncio');
            return;
        }

        const boton = document.getElementById('agregarAnuncio');
        const textoOriginal = boton.textContent;

        try {
            boton.disabled = true;
            boton.textContent = "Agregando...";

            const response = await fetch('/AgregarAnuncios', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    texto: textoAnuncio
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al agregar anuncio');
            }

            const result = await response.json();
            alert(result.message);
            inputAnuncio.value = '';
            consultarBaseDeDatos();

        } catch (error) {
            console.error('Error al agregar anuncio:', error);
            alert(`Error: ${error.message}`);
        } finally {
            boton.textContent = textoOriginal;
            boton.disabled = false;
        }
    }

});
