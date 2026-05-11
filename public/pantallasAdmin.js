document.addEventListener('DOMContentLoaded', () => {
   
    const videoList = document.getElementById('videoList');
    const deleteButton = document.getElementById('deleteButton');
    const uploadForm = document.getElementById('uploadForm');
    let selectedVideo = null;
  
    
    async function loadVideos() {
      try {
        const res = await fetch('/videos');
        const videos = await res.json();
        renderVideoList(videos);
      } catch (err) {
        console.error('Error al cargar videos:', err);
      }
    }
  
    
    function renderVideoList(videos) {
      videoList.innerHTML = '';
      videos.forEach(video => {
        const li = document.createElement('li');
        li.textContent = video;
        li.addEventListener('click', () => {
          document.querySelectorAll('#videoList li').forEach(item => item.classList.remove('selected'));
          li.classList.add('selected');
          selectedVideo = video;
        });
        videoList.appendChild(li);
      });
    }
  
    
    deleteButton.addEventListener('click', async () => {
      if (!selectedVideo) {
        alert('Por favor, selecciona un video para borrar.');
        return;
      }
      if (confirm(`¿Estás seguro de borrar el video "${selectedVideo}"?`)) {
        try {
          const res = await fetch(`/Borrar/${selectedVideo}`, { method: 'DELETE' });
          const result = await res.json();
          alert(result.message);
          selectedVideo = null;
          loadVideos();
        } catch (err) {
          console.error('Error al borrar el video:', err);
        }
      }
    });
  
    
    uploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(uploadForm);
      try {
        const res = await fetch('/upload', { method: 'POST', body: formData });
        const result = await res.json();
        alert(result.message);
        uploadForm.reset();
        loadVideos();
      } catch (err) {
        console.error('Error al subir el video:', err);
      }
    });
  
    
    const anuncioList = document.getElementById('anuncioList');
    const deleteAnuncioButton = document.getElementById('deleteAnuncioButton');
    const anuncioForm = document.getElementById('anuncioForm');
    let selectedAnuncio = null;
  
    
    async function loadAnuncios() {
      try {
        const res = await fetch('/Anuncios');
        const data = await res.json();
        if (data.anuncios && Array.isArray(data.anuncios)) {
          renderAnuncioList(data.anuncios);
        } else {
          console.error("Error: data.anuncios no es un array", data);
        }
      } catch (err) {
        console.error("Error al cargar anuncios:", err);
      }
    }
  
    
    function renderAnuncioList(anuncios) {
      anuncioList.innerHTML = '';
      anuncios.forEach(item => {
        const li = document.createElement('li');
        
        li.textContent = item.ANUNCIOS;
        li.addEventListener('click', () => {
          document.querySelectorAll('#anuncioList li').forEach(elem => elem.classList.remove('selected'));
          li.classList.add('selected');
          selectedAnuncio = item.ANUNCIOS;
        });
        anuncioList.appendChild(li);
      });
    }
  
   
    anuncioForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(anuncioForm);
      const anuncio = formData.get('anuncio');
      try {
        const res = await fetch('/AgregarAnuncios', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ anuncio })
        });
        const result = await res.json();
        alert(result.message);
        anuncioForm.reset();
        loadAnuncios();
      } catch (err) {
        console.error("Error al agregar el anuncio:", err);
      }
    });
  
    
    deleteAnuncioButton.addEventListener('click', async () => {
      if (!selectedAnuncio) {
        alert('Por favor, selecciona un anuncio para borrar.');
        return;
      }
      if (confirm(`¿Estás seguro de borrar el anuncio "${selectedAnuncio}"?`)) {
        try {
         
          const res = await fetch(`/BorrarAnuncio/${encodeURIComponent(selectedAnuncio)}`, { method: 'DELETE' });
          const result = await res.json();
          alert(result.message);
          selectedAnuncio = null;
          loadAnuncios();
        } catch (err) {
          console.error("Error al borrar el anuncio:", err);
        }
      }
    });
  
   
    loadVideos();
    loadAnuncios();
  });
  