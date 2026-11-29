const BASE_API = "https://portal-escolar-valery-maza.onrender.com";

function escaparHTML(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function construirDescripcionFoto(foto) {
  if (foto && foto.descripcion && String(foto.descripcion).trim()) {
    return String(foto.descripcion).trim();
  }
  const titulo = foto && foto.titulo ? String(foto.titulo).trim() : "Actividad escolar";
  const categoria = foto && foto.categoria ? String(foto.categoria).trim() : "Institución";
  return `Actividad de ${categoria.toLowerCase()} – ${titulo} en la UE. Rafael Valery Maza.`;
}

function limpiarPayloadMatricula(formData) {
  const raw = Object.fromEntries(formData.entries());
  return {
    cedula_escolar: String(raw.cedula_escolar || "").trim(),
    nombres: String(raw.nombres || "").trim(),
    apellidos: String(raw.apellidos || "").trim(),
    sexo: String(raw.sexo || "").trim(),
    grado_ano: String(raw.grado_ano || "").trim(),
    seccion: String(raw.seccion || "").trim(),
    representante_legal: String(raw.representante_legal || "").trim(),
    numero_contacto: String(raw.numero_contacto || "").trim(),
    direccion: String(raw.direccion || "").trim(),
    alergias: String(raw.alergias || "").trim(),
  };
}

function validarMatricula(payload) {
  if (!payload.cedula_escolar || payload.cedula_escolar.length < 5) {
    return "Por favor, ingresa una cédula escolar válida.";
  }
  if (!payload.nombres || payload.nombres.length < 2) {
    return "Por favor, ingresa los nombres del alumno.";
  }
  if (!payload.apellidos || payload.apellidos.length < 2) {
    return "Por favor, ingresa los apellidos del alumno.";
  }
  if (!payload.representante_legal || payload.representante_legal.length < 3) {
    return "Por favor, ingresa el nombre del representante legal.";
  }
  if (!payload.numero_contacto || payload.numero_contacto.length < 7) {
    return "Por favor, ingresa un teléfono de contacto válido.";
  }
  return null;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-portal-link]").forEach((el) => {
    el.setAttribute("href", BASE_API);
  });

  const formMat = document.getElementById("formMatriculaWeb");
  const statusMat = document.getElementById("estadoMatriculaWeb");
  const btnEnviar = document.getElementById("btnEnviarMatricula");

  if (formMat && statusMat) {
    formMat.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = limpiarPayloadMatricula(new FormData(formMat));
      const errorValidacion = validarMatricula(payload);

      if (errorValidacion) {
        statusMat.style.color = "#b42318";
        statusMat.textContent = errorValidacion;
        return;
      }

      if (btnEnviar) btnEnviar.disabled = true;
      statusMat.style.color = "#0f3d6e";
      statusMat.textContent = "Enviando solicitud a la escuela (si el servidor estaba inactivo puede tardar unos segundos)...";

      try {
        const resp = await fetch(`${BASE_API}/api/public/matriculas`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        let data = {};
        try {
          data = await resp.json();
        } catch (_) {
          data = {};
        }

        if (!resp.ok) {
          statusMat.style.color = "#b42318";
          statusMat.textContent = data.detail || "No se pudo enviar la solicitud.";
          return;
        }

        statusMat.style.color = "#0f3d6e";
        const mensajeExito = data.mensaje || "Solicitud enviada correctamente.";
        const anoEscolar = data.ano_escolar ? ` (${escaparHTML(data.ano_escolar)})` : "";
        statusMat.textContent = `${mensajeExito}${anoEscolar}.`;
        formMat.reset();
      } catch (err) {
        statusMat.style.color = "#b42318";
        statusMat.textContent = "No se pudo conectar con el servidor de la escuela. Intenta nuevamente en unos instantes.";
      } finally {
        if (btnEnviar) btnEnviar.disabled = false;
      }
    });
  }

  const gridGaleria = document.getElementById("gridGaleria");
  const gridGaleriaInicio = document.getElementById("gridGaleriaInicio");

  async function renderizarGaleriaEnContenedor(contenedor, esPortada) {
    if (!contenedor) return;
    try {
      const resp = await fetch(`${BASE_API}/api/public/galeria`);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const data = await resp.json();
      const fotos = Array.isArray(data.fotos) ? data.fotos : [];

      if (!fotos.length) {
        contenedor.innerHTML = "<p>Aún no hay fotografías publicadas en la galería.</p>";
        return;
      }

      if (esPortada) {
        contenedor.innerHTML = fotos
          .map((f) => {
            const tituloSeguro = escaparHTML(f.titulo || "Actividad escolar");
            const urlSegura = escaparHTML(f.url || "");
            const descSegura = escaparHTML(construirDescripcionFoto(f));
            return `
              <article class="galeria-card-inst">
                <img src="${urlSegura}" alt="${tituloSeguro}" loading="lazy" />
                <div class="galeria-card-body">
                  <h3 class="galeria-card-titulo">${tituloSeguro}</h3>
                  <p class="galeria-card-desc">${descSegura}</p>
                </div>
              </article>
            `;
          })
          .join("");
      } else {
        contenedor.innerHTML = fotos
          .map((f) => {
            const tituloSeguro = escaparHTML(f.titulo || "Actividad escolar");
            const urlSegura = escaparHTML(f.url || "");
            const descSegura = escaparHTML(construirDescripcionFoto(f));
            return `
              <article class="photo-card">
                <img src="${urlSegura}" alt="${tituloSeguro}" loading="lazy" />
                <div class="photo-caption">
                  <strong>${tituloSeguro}</strong><br />
                  <span>${descSegura}</span>
                </div>
              </article>
            `;
          })
          .join("");
      }
    } catch (err) {
      contenedor.innerHTML = "<p>No se pudieron cargar las fotografías en este momento.</p>";
    }
  }

  renderizarGaleriaEnContenedor(gridGaleria, false);
  renderizarGaleriaEnContenedor(gridGaleriaInicio, true);
});
