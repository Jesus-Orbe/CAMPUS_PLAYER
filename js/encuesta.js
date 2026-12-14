const formulario = document.getElementById("formEncuesta");
const mensaje = document.getElementById("mensaje");
const boton = document.getElementById("btnEnviar");
const telefonoInput = document.getElementById("telefono");

const contenidoRegistro = document.getElementById("contenidoRegistro");
const exitoPantalla = document.getElementById("exitoPantalla");

// VALIDACIÓN DEL TELÉFONO
telefonoInput.addEventListener("input", () => {
    telefonoInput.value = telefonoInput.value
        .replace(/\D/g, "")
        .slice(0, 10);
});

// ENVÍO DEL FORMULARIO
formulario.addEventListener("submit", async (event) => {

    event.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const telefono = telefonoInput.value.trim();
    const usuario = document.getElementById("usuario").value.trim();
    const juego = document.getElementById("juego").value;

    // VALIDAR CAMPOS
    if (!nombre || !telefono || !usuario || !juego) {
        mostrarMensaje("Completa todos los campos.", false);
        return;
    }

    // VALIDAR TELÉFONO
    if (!/^[0-9]{10}$/.test(telefono)) {
        mostrarMensaje(
            "El teléfono debe tener exactamente 10 números.",
            false
        );
        telefonoInput.focus();
        return;
    }

    boton.disabled = true;
    boton.textContent = "GUARDANDO REGISTRO...";

    mostrarMensaje("Enviando tu registro...", true);

    try {

        // GUARDAR EN SUPABASE
        const { error } = await supabaseClient
            .from("Participantes")
            .insert([
                {
                    nombre: nombre,
                    telefono: telefono,
                    usuario_juego: usuario,
                    juego: juego
                }
            ]);

        if (error) {
            console.error("Error de Supabase:", error);

            mostrarMensaje(
                "No se pudo guardar el registro. Inténtalo nuevamente.",
                false
            );

            return;
        }

        // REGISTRO GUARDADO CORRECTAMENTE
        formulario.reset();

        mensaje.textContent = "";

        contenidoRegistro.hidden = true;
        exitoPantalla.hidden = false;

        document.body.classList.add("registro-completado");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {

        console.error("Error de conexión:", error);

        mostrarMensaje(
            "No se pudo conectar con el servidor. Inténtalo nuevamente.",
            false
        );

    } finally {

        boton.disabled = false;
        boton.textContent = "🎮 REGISTRAR PARTICIPACIÓN";

    }

});

// MOSTRAR MENSAJES
function mostrarMensaje(texto, correcto) {

    mensaje.textContent = texto;

    mensaje.className = correcto
        ? "mensaje correcto"
        : "mensaje error";

}
