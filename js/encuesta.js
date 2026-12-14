const formulario = document.getElementById("formEncuesta");
const mensaje = document.getElementById("mensaje");
const boton = document.getElementById("btnEnviar");
const telefonoInput = document.getElementById("telefono");
const contenidoRegistro = document.getElementById("contenidoRegistro");
const exitoPantalla = document.getElementById("exitoPantalla");
const nuevoRegistroBtn = document.getElementById("nuevoRegistroBtn");

// Permite escribir únicamente números y limita el campo a 10 dígitos.
telefonoInput.addEventListener("input", () => {
  telefonoInput.value = telefonoInput.value.replace(/\D/g, "").slice(0, 10);
});

formulario.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const telefono = telefonoInput.value.trim();
  const usuario = document.getElementById("usuario").value.trim();
  const juego = document.getElementById("juego").value;

  if (!nombre || !telefono || !usuario || !juego) {
    mostrarMensaje("Completa todos los campos.", false);
    return;
  }

  if (!/^[0-9]{10}$/.test(telefono)) {
    mostrarMensaje("El teléfono debe tener exactamente 10 números.", false);
    telefonoInput.focus();
    return;
  }

  boton.disabled = true;
  boton.textContent = "GUARDANDO REGISTRO...";
  mostrarMensaje("Enviando tu registro...", true);

  try {
    const { error } = await supabaseClient
      .from("Participantes")
      .insert([{
        nombre_completo: nombre,
        telefono,
        usuario_juego: usuario,
        juego
      }]);

    if (error) {
      console.error("Error al guardar participación:", error);
      mostrarMensaje("No se pudo guardar el registro. Inténtalo nuevamente.", false);
      return;
    }

    formulario.reset();
    mensaje.textContent = "";
    contenidoRegistro.hidden = true;
    exitoPantalla.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    console.error("Error de conexión:", error);
    mostrarMensaje("No se pudo conectar con el servidor. Inténtalo nuevamente.", false);
  } finally {
    boton.disabled = false;
    boton.textContent = "🎮 REGISTRAR PARTICIPACIÓN";
  }
});

nuevoRegistroBtn.addEventListener("click", () => {
  formulario.reset();
  exitoPantalla.hidden = true;
  contenidoRegistro.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function mostrarMensaje(texto, correcto) {
  mensaje.textContent = texto;
  mensaje.className = correcto ? "mensaje correcto" : "mensaje error";
}
