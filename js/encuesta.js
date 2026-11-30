
const formulario = document.getElementById("formEncuesta");
const mensaje = document.getElementById("mensaje");
const boton = document.getElementById("btnEnviar");

formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const usuario = document.getElementById("usuario").value.trim();
    const juego = document.getElementById("juego").value;

    if (!nombre || !telefono || !usuario || !juego) {
        mostrarMensaje("Completa todos los campos.", false);
        return;
    }

    if (!/^[0-9]{7,15}$/.test(telefono)) {
        mostrarMensaje("Ingresa un teléfono válido, usando solo números.", false);
        return;
    }

    boton.disabled = true;
    boton.textContent = "GUARDANDO...";
    mostrarMensaje("Enviando tu registro...", true);

    try {
        const { error } = await supabaseClient
            .from("Participantes")
            .insert([{
                nombre_completo: nombre,
                telefono: telefono,
                usuario_juego: usuario,
                juego: juego
            }]);

        if (error) {
            console.error("Error de Supabase:", error);

            mostrarMensaje(
                "Error al guardar: " + error.message,
                false
            );
        } else {
            mostrarMensaje("¡Registro guardado correctamente!", true);
            formulario.reset();
        }

    } catch (error) {
        console.error("Error de conexión:", error);
        mostrarMensaje("No se pudo conectar con Supabase.", false);

    } finally {
        boton.disabled = false;
        boton.textContent = "REGISTRAR PARTICIPACIÓN";
    }
});

function mostrarMensaje(texto, correcto) {
    mensaje.textContent = texto;
    mensaje.style.color = correcto ? "#39e75f" : "#ff7777";
}
