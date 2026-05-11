document.addEventListener("DOMContentLoaded", function () {
  
  // ========================================
  // EFECTO DE NIEVE - Comentar para desactivar
  /*
  (function createSnowEffect() {
    const snowContainer = document.createElement('div');
    snowContainer.id = 'snow-container';
    snowContainer.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 9999;
      overflow: hidden;
    `;
    document.body.appendChild(snowContainer);

    function createSnowflake() {
      const snowflake = document.createElement('div');
      const size = Math.random() * 5 + 2;
      const startX = Math.random() * window.innerWidth;
      const duration = Math.random() * 3 + 5;
      const delay = Math.random() * 5;
      
      snowflake.style.cssText = `
        position: absolute;
        top: -10px;
        left: ${startX}px;
        width: ${size}px;
        height: ${size}px;
        background: white;
        border-radius: 50%;
        opacity: ${Math.random() * 0.6 + 0.4};
        animation: fall ${duration}s linear ${delay}s infinite;
        box-shadow: 0 0 ${size}px rgba(255, 255, 255, 0.5);
      `;
      
      snowContainer.appendChild(snowflake);
    }

    // Crear copos de nieve
    for (let i = 0; i < 50; i++) {
      createSnowflake();
    }

    // Animación de caída
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fall {
        to {
          transform: translateY(100vh) rotate(360deg);
        }
      }
    `;
    document.head.appendChild(style);
  })();
  // ========================================
  // FIN EFECTO DE NIEVE
  // ========================================
//*/
  // Variables globales
  let currentMachine = '';
  let cableData = null;
  let cancelTimeout = null;
  
  // Elementos del DOM
  const welcomeModal = document.getElementById('welcomeModal');
  const mainContainer = document.getElementById('mainContainer');
  const machineSelect = document.getElementById('machineSelect');
  const confirmBtn = document.getElementById('confirmBtn');
  const selectedMachineDisplay = document.getElementById('selectedMachine');
  const changeMachineBtn = document.getElementById('changeMachineBtn');
  const cableInput = document.getElementById('cableInput');
  const solicitarBtn = document.getElementById('solicitarBtn');
  const entregadoBtn = document.getElementById('entregadoBtn');
  const resultText = document.getElementById('resultText');
  const alertLabel = document.getElementById('alert-label');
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
  "M33-SC": { celda: "C96", cc: "33" },

  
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
  "M51-KX": { celda: "C95", cc: "51" },
  "M67-SC": { celda: "C95", cc: "67" },

  
  "M33-SC": { celda: "C97", cc: "33" }, 
  "M35-KX": { celda: "C97", cc: "35" },
  "M36-CC": { celda: "C97", cc: "36" },
  "M37-CC": { celda: "C97", cc: "37" },
  "M37-SC": { celda: "C97", cc: "37" },
  "M38-CC": { celda: "C97", cc: "38" },
  "M39-CC": { celda: "C97", cc: "39" },
  "M40-CC": { celda: "C97", cc: "40" },
  "M41-CC": { celda: "C97", cc: "41" },
  "M42-CC": { celda: "C97", cc: "42" },
  "M43-CC": { celda: "C97", cc: "43" },
  "M44-CC": { celda: "C97", cc: "44" },
  "M45-SC": { celda: "C97", cc: "45" },
  "M55-CC": { celda: "C97", cc: "55" },
  "M56-CC": { celda: "C97", cc: "56" },
  "M57-CC": { celda: "C97", cc: "57" },
  "M58-CC": { celda: "C97", cc: "58" },
  "M59-CC": { celda: "C97", cc: "59" },
  "M60-CC": { celda: "C97", cc: "60" },
  "M61-CC": { celda: "C97", cc: "61" },
  "M62-CC": { celda: "C97", cc: "62" },
  "M63-CC": { celda: "C97", cc: "63" },
  "M64-KX": { celda: "C97", cc: "64" },
  "M65-KX": { celda: "C97", cc: "65" },
  "M67-SC-2": { celda: "C97", cc: "67" },

  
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
const cerosLink = document.getElementById('cerosLink');
 
function actualizarLink() {
  if (currentMachine && maquinaDict[currentMachine]) {
    const { celda, cc } = maquinaDict[currentMachine];
    cerosLink.href = `http://ws-hmt48y3:7000/cerosMaquina/1750/${celda}/${cc}/`;
  } else {
    cerosLink.href = "#";
  }
}
confirmBtn.addEventListener('click', () => {
  currentMachine = machineSelect.value;
  selectedMachineDisplay.textContent = currentMachine;
  welcomeModal.classList.add('hidden');
  mainContainer.classList.add('active');
  cableInput.focus();
  actualizarLink(); 
});
  function showAlert(message) {
    alertLabel.textContent = message;
    alertLabel.classList.remove('hidden');
    setTimeout(() => {
      alertLabel.classList.add('hidden');
    }, 3000);
  }

  // Auto-cancelar después de 5 minutos
  function autoCancel() {
    if (!entregadoBtn.disabled) {
      entregadoBtn.click();
      showAlert("Solicitud cancelada automáticamente después de 5 minutos");
    }
  }

  // Habilitar botón de confirmar cuando se selecciona una máquina
  machineSelect.addEventListener('change', (e) => {
    confirmBtn.disabled = !e.target.value;
  });

  // Confirmar selección de máquina
  confirmBtn.addEventListener('click', () => {
    currentMachine = machineSelect.value;
    selectedMachineDisplay.textContent = currentMachine;
    welcomeModal.classList.add('hidden');
    mainContainer.classList.add('active');
    cableInput.focus();
  });

  // Cambiar máquina
  changeMachineBtn.addEventListener('click', () => {
    mainContainer.classList.remove('active');
    welcomeModal.classList.remove('hidden');
    machineSelect.value = currentMachine;
    // Limpiar formulario
    cableInput.value = '';
    resultText.textContent = 'Presiona ENTER después de ingresar el código...';
    cableData = null;
    solicitarBtn.disabled = true;
    entregadoBtn.disabled = true;
    if (cancelTimeout) {
      clearTimeout(cancelTimeout);
      cancelTimeout = null;
    }
  });

  // Buscar cable con ENTER
  cableInput.addEventListener('keydown', async function(event) {
    if (event.key === 'Enter') {
      const inputValue = cableInput.value.trim();

      if (inputValue.length === 6) {
        resultText.innerHTML = 'Buscando cable<span class="loading"></span>';
        
        try {
          const response = await fetch('/buscarcable', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ codigo: inputValue }),
          });

          const data = await response.json();

          if (response.ok && data.encontrado) {
            cableData = data.encontrado;
            resultText.textContent = `Cable encontrado: ${cableData.ARTICLE} - ${cableData.TIPO} - ${cableData.COLOR} - ${cableData.POSICION}`;
            solicitarBtn.disabled = false;
            entregadoBtn.disabled = false;
          } else {
            resultText.textContent = 'No se encontró cable con ese código.';
            cableData = null;
            solicitarBtn.disabled = true;
            entregadoBtn.disabled = true;
            setTimeout(() => {
              resultText.textContent = 'Presiona ENTER después de ingresar el código...';
            }, 3000);
          }
        } catch (error) {
          console.error('Error en la solicitud:', error);
          resultText.textContent = 'Error al buscar el cable. Inténtalo nuevamente.';
          setTimeout(() => {
            resultText.textContent = 'Presiona ENTER después de ingresar el código...';
          }, 3000);
        }
      } else {
        resultText.textContent = 'Por favor, ingresa un código de 6 dígitos.';
        setTimeout(() => {
          resultText.textContent = 'Presiona ENTER después de ingresar el código...';
        }, 3000);
      }
    }
  });

  // Botón Solicitar
  solicitarBtn.addEventListener('click', async function() {
    if (!cableData) {
      showAlert('Presiona ENTER primero para realizar una búsqueda.');
      return;
    }

    try {
      const response = await fetch('/solicitandoCable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          machineName: currentMachine,
          cableData: cableData,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        showAlert(`Solicitud enviada con éxito: ${result.message}`);

        if (cancelTimeout) {
          clearTimeout(cancelTimeout);
        }

        cancelTimeout = setTimeout(autoCancel, 900000); // 5 minutos
      } else {
        showAlert('Error al enviar la solicitud. Inténtalo nuevamente.');
      }
    } catch (error) {
      console.error('Error al enviar la solicitud:', error);
      showAlert('Error al enviar la solicitud. Inténtalo nuevamente.');
    }
  });

  // Botón Entregado
  entregadoBtn.addEventListener('click', async function() {
    if (cancelTimeout) {
      clearTimeout(cancelTimeout);
      cancelTimeout = null;
    }

    try {
      const response = await fetch('/BorrarCable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          machineName: currentMachine,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        showAlert(`Cable entregado: ${result.message}`);
      } else {
        showAlert('Error al marcar como entregado. Inténtalo nuevamente.');
      }
    } catch (error) {
      console.error('Error al enviar la solicitud:', error);
      showAlert('Error al marcar como entregado. Inténtalo nuevamente.');
    }
  });

});