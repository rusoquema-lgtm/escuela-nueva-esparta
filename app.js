const BASE_API = "https://portal-escolar-valery-maza.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-portal-link]").forEach((el) => {
    el.setAttribute("href", "https://portal-escolar-valery-maza.onrender.com/login");
  });

  const formMat = document.getElementById("formMatriculaWeb");
  const statusMat = document.getElementById("estadoMatriculaWeb");
  if (formMat && statusMat) {
    formMat.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusMat.style.color = "#0f3d6e";
      statusMat.textContent = "Enviando solicitud a la escuela...";
      const payload = Object.fromEntries(new FormData(formMat).entries());
      try {
        const resp = await fetch(`${BASE_API}/api/public/matriculas`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await resp.json();
        if (!resp.ok) {
          statusMat.style.color = "#b42318";
          statusMat.textContent = data.detail || "No se pudo enviar la solicitud.";
          return;
        }
        statusMat.style.color = "#0f3d6e";
        statusMat.textContent = `${data.mensaje} (${data.ano_escolar}).`;
        formMat.reset();
      } catch (err) {
        statusMat.style.color = "#b42318";
        statusMat.textContent = "No se pudo conectar con el servidor de la escuela.";
      }
    });
  }

  const formFoto = document.getElementById("formSubirFoto");
  const estadoFoto = document.getElementById("estadoFoto");
  const gridGaleria = document.getElementById("gridGaleria");

  async function cargarGaleria() {
    if (!gridGaleria) return;
    try {
      const resp = await fetch(`${BASE_API}/api/public/galeria`);
      const data = await resp.json();
      const fotos = data.fotos || [];
      if (!fotos.length) {
        gridGaleria.innerHTML = "<p>Aún no hay fotografías publicadas en la galería.</p>";
        return;
      }
      gridGaleria.innerHTML = fotos.map((f) => `
        <article class="photo-card">
          <img src="${f.url}" alt="${f.titulo}" />
          <div class="photo-caption">${f.titulo}</div>
        </article>
      `).join("");
    } catch (err) {
      gridGaleria.innerHTML = "<p>Conecta el servidor de la escuela para ver las fotos.</p>";
    }
  }

  if (formFoto && estadoFoto) {
    cargarGaleria();
    formFoto.addEventListener("submit", async (e) => {
      e.preventDefault();
      estadoFoto.style.color = "#0f3d6e";
      estadoFoto.textContent = "Subiendo fotografía...";
      const fd = new FormData(formFoto);
      try {
        const resp = await fetch(`${BASE_API}/api/public/galeria`, {
          method: "POST",
          body: fd,
        });
        const data = await resp.json();
        if (!resp.ok) {
          estadoFoto.style.color = "#b42318";
          estadoFoto.textContent = data.detail || "No se pudo subir la imagen.";
          return;
        }
        estadoFoto.style.color = "#0f3d6e";
        estadoFoto.textContent = data.mensaje || "Foto publicada.";
        formFoto.reset();
        cargarGaleria();
      } catch (err) {
        estadoFoto.style.color = "#b42318";
        estadoFoto.textContent = "Error al conectar para subir la fotografía.";
      }
    });
  }
});