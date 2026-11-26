const BASE_API = "https://portal-escolar-valery-maza.onrender.com";

function construirDescripcionFoto(foto) {
  if (foto && foto.descripcion && String(foto.descripcion).trim()) {
    return String(foto.descripcion).trim();
  }
  const titulo = (foto && foto.titulo) ? String(foto.titulo).trim() : "Actividad escolar";
  const categoria = (foto && foto.categoria) ? String(foto.categoria).trim() : "Institución";
  return `Actividad de ${categoria.toLowerCase()} ? ${titulo} en la U.E. Rafael Valery Maza.`;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-portal-link]").forEach((el) => {
    el.setAttribute("href", BASE_API);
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

  const gridGaleria = document.getElementById("gridGaleria");
  const gridGaleriaInicio = document.getElementById("gridGaleriaInicio");

  async function renderizarGaleriaEnContenedor(contenedor, esPortada) {
    if (!contenedor) return;
    try {
      const resp = await fetch(`${BASE_API}/api/public/galería`);
      const data = await resp.json();
      const fotos = data.fotos || [];
      if (!fotos.length) {
        contenedor.innerHTML = "<p>Aún no hay fotografías publicadas en la galería.</p>";
        return;
      }
      if (esPortada) {
        contenedor.innerHTML = fotos.map((f) => {
          const desc = construirDescripcionFoto(f);
          return `
            <article class="galería-card-inst">
              <img src="${f.url}" alt="${f.titulo}" loading="lazy" />
              <div class="galería-card-body">
                <h3 class="galería-card-titulo">${f.titulo}</h3>
                <p class="galería-card-desc">${desc}</p>
              </div>
            </article>
          `;
        }).join("");
      } else {
        contenedor.innerHTML = fotos.map((f) => {
          const desc = construirDescripcionFoto(f);
          return `
            <article class="photo-card">
              <img src="${f.url}" alt="${f.titulo}" />
              <div class="photo-caption"><strong>${f.titulo}</strong><br/><span>${desc}</span></div>
            </article>
          `;
        }).join("");
      }
    } catch (err) {
      contenedor.innerHTML = "<p>No se pudieron cargar las fotografías en este momento.</p>";
    }
  }

  renderizarGaleriaEnContenedor(gridGaleria, false);
  renderizarGaleriaEnContenedor(gridGaleriaInicio, true);
});
