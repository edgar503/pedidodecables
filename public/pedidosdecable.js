document.addEventListener("DOMContentLoaded", function () {
  // =============================
  // Obtener machineName desde la URL
  // =============================
  function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  }

  let machineName = getQueryParam("machineName") || "Desconocido";
  const cerosLink = document.getElementById('cerosLink');

  // =============================
  // Diccionario de máquinas
  // =============================
  const maquinaDict = {
    "M01-KX": { celda: "C96", cc: "01" },
    "M02-KX": { celda: "C96", cc: "02" },
    "M03-KX": { celda: "C96", cc: "03" },
    "M04-KX": { celda: "C96", cc: "04" },
    "M05-KX": { celda: "C96", cc: "05" },
    "M06-KX": { celda: "C96", cc: "06" },
    "M07-KX": { celda: "C96", cc: "07" },
    "M08-KX": { celda: "C96", cc: "08" },
    "M09-KX": { celda: "C96", cc: "09" },
    "M10-KX": { celda: "C96", cc: "10" },
    "M11-KX": { celda: "C96", cc: "11" },
    "M12-KX": { celda: "C96", cc: "12" },
    "M13-KX": { celda: "C96", cc: "13" },
    "M15-AC": { celda: "C96", cc: "15" },
    "M16-AC": { celda: "C96", cc: "16" },
    "M17-AC": { celda: "C96", cc: "17" },
    "M18-AC": { celda: "C96", cc: "18" },
    "M19-KX": { celda: "C95", cc: "19" },
    "M20-KX": { celda: "C95", cc: "20" },
    "M21-KX": { celda: "C95", cc: "21" },
    "M22-CC": { celda: "C95", cc: "22" },
    "M23-CC": { celda: "C95", cc: "23" },
    "M24-CC": { celda: "C95", cc: "24" },
    "M25-CC": { celda: "C95", cc: "25" },
    "M26-CC": { celda: "C95", cc: "26" },
    "M27-CC": { celda: "C95", cc: "27" },
    "M28-CC": { celda: "C95", cc: "28" },
    "M29-CC": { celda: "C95", cc: "29" },
    "M30-CC": { celda: "C95", cc: "30" },
    "M31-CC": { celda: "C95", cc: "31" },
    "M32-SC": { celda: "C95", cc: "32" },
    "M33-SC": { celda: "C97", cc: "33" },
    "M35-KX": { celda: "C97", cc: "35" },
    "M36-CC": { celda: "C97", cc: "36" },
    "M37-CC": { celda: "C97", cc: "37" },
    "M38-CC": { celda: "C97", cc: "38" },
    "M39-CC": { celda: "C97", cc: "39" },
    "M40-CC": { celda: "C97", cc: "40" },
    "M41-CC": { celda: "C97", cc: "41" },
    "M42-CC": { celda: "C97", cc: "42" },
    "M43-CC": { celda: "C97", cc: "43" },
    "M44-CC": { celda: "C97", cc: "44" },
    "M45-SC": { celda: "C97", cc: "45" },
    "M46-AC": { celda: "C94", cc: "46" },
    "M47-AC": { celda: "C94", cc: "47" },
    "M48-AC": { celda: "C94", cc: "48" },
    "M49-AC": { celda: "C94", cc: "49" },
    "M50-CC": { celda: "C94", cc: "50" },
    "M51-CC": { celda: "C94", cc: "51" },
    "M52-CC": { celda: "C94", cc: "52" },
    "M53-CC": { celda: "C94", cc: "53" },
    "M54-KX": { celda: "C93", cc: "54" },
    "M55-KX": { celda: "C93", cc: "55" }
  };

  function actualizarLink() {
    if (machineName && maquinaDict[machineName]) {
      const { celda, cc } = maquinaDict[machineName];
      cerosLink.href = `http://ws-hmt48y3:7000/cerosMaquina/1750/${celda}/${cc}/`;
    } else {
      cerosLink.href = "#";
    }
  }

  actualizarLink();

  // =============================
  // Referencias a elementos
  // =============================
  const input = document.querySelector(".text-input");
  const solicitarButton = document.querySelector(".solicitar");
  const entregadoButton = document.querySelector(".entregado");
  const resultContainer = document.querySelector(".result-text");
  const alertLabel = document.getElementById("alert-label");

  let cableData = null;
  let cancelTimeout = null;

  function showAlert(message) {
    alertLabel.textContent = message;
    alertLabel.style.visibility = "visible";
    setTimeout(() => {
      alertLabel.style.visibility = "hidden";
    }, 2000);
  }

  function autoCancel() {
    if (!entregadoButton.disabled) {
      entregadoButton.click();
      showAlert("Solicitud cancelada automáticamente después de 5 minutos");
    }
  }

  // =============================
  // Eventos
  // =============================
  input.addEventListener("keydown", async function (event) {
    if (event.key === "Enter") {
      const inputValue = input.value.trim();

      if (inputValue.length === 6) {
        try {
          const response = await fetch("/buscarcable", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ codigo: inputValue }),
          });

          const data = await response.json();

          if (response.ok && data.encontrado) {
            cableData = data.encontrado;
            resultContainer.textContent = `Cable encontrado: ${cableData.ARTICLE} - ${cableData.TIPO} - ${cableData.COLOR} - ${cableData.POSICION}`;
            solicitarButton.disabled = false;
            entregadoButton.disabled = false;
            solicitarButton.style.cursor = "pointer";
            entregadoButton.style.cursor = "pointer";
          } else {
            resultContainer.textContent = "No se encontró cable.";
            cableData = null;
            solicitarButton.disabled = true;
            entregadoButton.disabled = true;
            solicitarButton.style.cursor = "not-allowed";
            entregadoButton.style.cursor = "not-allowed";
            setTimeout(() => { resultContainer.textContent = ""; }, 3000);
          }
        } catch (error) {
          console.error(error);
          resultContainer.textContent = "Error al buscar el cable.";
          setTimeout(() => { resultContainer.textContent = ""; }, 3000);
        }
      } else {
        resultContainer.textContent = "Por favor, ingresa un código de 6 dígitos.";
        setTimeout(() => { resultContainer.textContent = ""; }, 3000);
      }
    }
  });

  solicitarButton.addEventListener("click", async function () {
    if (!cableData) {
      showAlert("Presiona ENTER primero para realizar la búsqueda.");
      return;
    }

    try {
      const response = await fetch("/solicitandoCable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ machineName, cableData }),
      });

      if (response.ok) {
        const result = await response.json();
        showAlert(`Solicitud enviada: ${result.message}`);
        if (cancelTimeout) clearTimeout(cancelTimeout);
        cancelTimeout = setTimeout(autoCancel, 600000); // 10 min
      } else {
        showAlert("Error al enviar la solicitud.");
      }
    } catch (error) {
      console.error(error);
      showAlert("Error al enviar la solicitud.");
    }
  });

  entregadoButton.addEventListener("click", async function () {
    if (cancelTimeout) { clearTimeout(cancelTimeout); cancelTimeout = null; }

    try {
      const response = await fetch("/BorrarCable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ machineName }),
      });

      if (response.ok) {
        const result = await response.json();
        showAlert(`Solicitud enviada: ${result.message}`);
      } else {
        showAlert("Error al enviar la solicitud.");
      }
    } catch (error) {
      console.error(error);
      showAlert("Error al enviar la solicitud.");
    }
  });
});