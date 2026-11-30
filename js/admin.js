
// ==========================================
// CAMPUS PLAYER - ADMINISTRACIÓN
// ==========================================

const loginForm = document.getElementById("loginForm");
const loginCaja = document.getElementById("loginCaja");
const panelCaja = document.getElementById("panelCaja");
const loginMensaje = document.getElementById("loginMensaje");
const loginBtn = document.getElementById("loginBtn");

const recuperarCaja = document.getElementById("recuperarCaja");
const recuperarForm = document.getElementById("recuperarForm");
const recuperarMensaje = document.getElementById("recuperarMensaje");
const recuperarBtn = document.getElementById("recuperarBtn");

const nuevaClaveCaja = document.getElementById("nuevaClaveCaja");
const nuevaClaveForm = document.getElementById("nuevaClaveForm");
const nuevaClaveMensaje = document.getElementById("nuevaClaveMensaje");
const guardarRecuperadaBtn = document.getElementById("guardarRecuperadaBtn");

const cambiarClaveForm = document.getElementById("cambiarClaveForm");
const claveMensaje = document.getElementById("claveMensaje");
const guardarClaveBtn = document.getElementById("guardarClaveBtn");

const registrosBody = document.getElementById("registrosBody");
const tablaMensaje = document.getElementById("tablaMensaje");
const buscador = document.getElementById("buscador");

let registros = [];
let modoRecuperacion = false;


// ==========================================
// MOSTRAR UNA SOLA PANTALLA
// ==========================================

function mostrarPantalla(pantalla) {
    loginCaja.hidden = pantalla !== "login";
    recuperarCaja.hidden = pantalla !== "recuperar";
    nuevaClaveCaja.hidden = pantalla !== "nuevaClave";
    panelCaja.hidden = pantalla !== "panel";
}


// ==========================================
// INICIAR SESIÓN
// ==========================================

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    loginBtn.disabled = true;
    loginBtn.textContent = "VERIFICANDO...";
    loginMensaje.textContent = "";

    const email = document.getElementById("correo").value.trim();
    const password = document.getElementById("contrasena").value;

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        if (!data.session) {
            throw new Error("No se pudo crear la sesión.");
        }

        mostrarPantalla("panel");
        await cargarRegistros();

    } catch (error) {
        console.error("Error de acceso:", error);
        loginMensaje.textContent = "Error de acceso: " + error.message;
        loginMensaje.style.color = "#ff7777";

    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "INICIAR SESIÓN";
    }
});


// ==========================================
// ABRIR RECUPERACIÓN DE CONTRASEÑA
// ==========================================

document.getElementById("olvidoClave").addEventListener("click", (event) => {
    event.preventDefault();

    recuperarForm.reset();
    recuperarMensaje.textContent = "";

    const correoActual = document.getElementById("correo").value.trim();

    if (correoActual) {
        document.getElementById("correoRecuperacion").value = correoActual;
    }

    mostrarPantalla("recuperar");
});


// VOLVER AL LOGIN

document.getElementById("volverLogin").addEventListener("click", (event) => {
    event.preventDefault();
    recuperarMensaje.textContent = "";
    mostrarPantalla("login");
});


// ==========================================
// ENVIAR CORREO DE RECUPERACIÓN
// ==========================================

recuperarForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("correoRecuperacion").value.trim();

    recuperarBtn.disabled = true;
    recuperarBtn.textContent = "ENVIANDO...";

    recuperarMensaje.textContent = "";

    try {
        const redirectTo = window.location.origin + window.location.pathname;

        const { error } = await supabaseClient.auth.resetPasswordForEmail(
            email,
            { redirectTo }
        );

        if (error) throw error;

        recuperarMensaje.textContent =
            "Si el correo corresponde a una cuenta, recibirás un enlace de recuperación. Revisa también el spam.";

        recuperarMensaje.style.color = "#39e75f";

    } catch (error) {
        console.error("Error de recuperación:", error);

        recuperarMensaje.textContent =
            "No se pudo enviar el correo: " + error.message;

        recuperarMensaje.style.color = "#ff7777";

    } finally {
        recuperarBtn.disabled = false;
        recuperarBtn.textContent = "ENVIAR CORREO DE RECUPERACIÓN";
    }
});


// ==========================================
// DETECTAR ENLACE DE RECUPERACIÓN
// ==========================================

supabaseClient.auth.onAuthStateChange((event, session) => {

    if (event === "PASSWORD_RECOVERY") {
        modoRecuperacion = true;
        mostrarPantalla("nuevaClave");
        nuevaClaveMensaje.textContent =
            "Escribe tu nueva contraseña.";
    }

    if (event === "SIGNED_OUT") {
        modoRecuperacion = false;
        mostrarPantalla("login");
    }

});


// ==========================================
// GUARDAR NUEVA CONTRASEÑA DESDE EL CORREO
// ==========================================

nuevaClaveForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = document.getElementById("claveRecuperada").value;
    const confirmacion = document.getElementById("confirmarRecuperada").value;

    nuevaClaveMensaje.textContent = "";

    if (password.length < 8) {
        nuevaClaveMensaje.textContent =
            "La contraseña debe tener al menos 8 caracteres.";
        nuevaClaveMensaje.style.color = "#ff7777";
        return;
    }

    if (password !== confirmacion) {
        nuevaClaveMensaje.textContent =
            "Las contraseñas no coinciden.";
        nuevaClaveMensaje.style.color = "#ff7777";
        return;
    }

    guardarRecuperadaBtn.disabled = true;
    guardarRecuperadaBtn.textContent = "GUARDANDO...";

    try {
        const { error } = await supabaseClient.auth.updateUser({
            password
        });

        if (error) throw error;

        nuevaClaveMensaje.textContent =
            "Contraseña actualizada correctamente. Ya puedes iniciar sesión.";

        nuevaClaveMensaje.style.color = "#39e75f";

        nuevaClaveForm.reset();
        modoRecuperacion = false;

        await supabaseClient.auth.signOut();

        setTimeout(() => {
            nuevaClaveMensaje.textContent = "";
            mostrarPantalla("login");
        }, 2500);

    } catch (error) {
        console.error("Error al guardar contraseña:", error);

        nuevaClaveMensaje.textContent =
            "No se pudo actualizar la contraseña: " + error.message;

        nuevaClaveMensaje.style.color = "#ff7777";

    } finally {
        guardarRecuperadaBtn.disabled = false;
        guardarRecuperadaBtn.textContent = "GUARDAR NUEVA CONTRASEÑA";
    }
});


// ==========================================
// MOSTRAR PANEL
// ==========================================

async function cargarPanel() {
    mostrarPantalla("panel");
    await cargarRegistros();
}


// ==========================================
// CARGAR PARTICIPANTES
// ==========================================

async function cargarRegistros() {
    tablaMensaje.textContent = "Cargando registros...";

    try {
        const { data, error } = await supabaseClient
            .from("Participantes")
            .select("id,nombre_completo,telefono,usuario_juego,juego,created_at")
            .order("created_at", { ascending: false });

        if (error) throw error;

        registros = data || [];

        actualizarResumen();
        dibujarRegistros(registros);

        tablaMensaje.textContent =
            `Se encontraron ${registros.length} registro(s).`;

        tablaMensaje.style.color = "#39e75f";

    } catch (error) {
        console.error("Error al consultar participantes:", error);

        tablaMensaje.textContent =
            "Error al consultar participantes: " + error.message;

        tablaMensaje.style.color = "#ff7777";
    }
}


// ==========================================
// CONTADORES
// ==========================================

function actualizarResumen() {
    document.getElementById("totalRegistros").textContent = registros.length;

    document.getElementById("totalAjedrez").textContent =
        registros.filter(r => r.juego === "Ajedrez Battle Cats").length;

    document.getElementById("totalLluvia").textContent =
        registros.filter(r => r.juego === "Call of Rain").length;

    document.getElementById("totalSpace").textContent =
        registros.filter(r => r.juego === "Space Waves").length;
}


// ==========================================
// DIBUJAR TABLA
// ==========================================

function dibujarRegistros(lista) {
    registrosBody.replaceChildren();

    if (!lista.length) {
        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 5;
        celda.className = "vacio";
        celda.textContent = "No hay registros para mostrar.";

        fila.appendChild(celda);
        registrosBody.appendChild(fila);
        return;
    }

    lista.forEach(registro => {
        const fila = document.createElement("tr");

        const fecha = registro.created_at
            ? new Date(registro.created_at).toLocaleString("es-EC")
            : "—";

        [
            registro.nombre_completo,
            registro.telefono,
            registro.usuario_juego,
            registro.juego,
            fecha
        ].forEach(valor => {
            const celda = document.createElement("td");
            celda.textContent = valor ?? "—";
            fila.appendChild(celda);
        });

        registrosBody.appendChild(fila);
    });
}


// ==========================================
// BUSCADOR
// ==========================================

buscador.addEventListener("input", () => {
    const termino = buscador.value.trim().toLocaleLowerCase();

    const filtrados = registros.filter(r =>
        [
            r.nombre_completo,
            r.telefono,
            r.usuario_juego,
            r.juego
        ].some(valor =>
            String(valor ?? "").toLocaleLowerCase().includes(termino)
        )
    );

    dibujarRegistros(filtrados);
});


// ==========================================
// ACTUALIZAR REGISTROS
// ==========================================

document.getElementById("actualizarBtn")
    .addEventListener("click", cargarRegistros);


// ==========================================
// CAMBIAR CONTRASEÑA DENTRO DEL PANEL
// ==========================================

cambiarClaveForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = document.getElementById("nuevaClave").value;
    const confirmacion = document.getElementById("confirmarClave").value;

    claveMensaje.textContent = "";

    if (password.length < 8) {
        claveMensaje.textContent =
            "La contraseña debe tener al menos 8 caracteres.";
        claveMensaje.style.color = "#ff7777";
        return;
    }

    if (password !== confirmacion) {
        claveMensaje.textContent = "Las contraseñas no coinciden.";
        claveMensaje.style.color = "#ff7777";
        return;
    }

    guardarClaveBtn.disabled = true;
    guardarClaveBtn.textContent = "ACTUALIZANDO...";

    try {
        const { error } = await supabaseClient.auth.updateUser({
            password
        });

        if (error) throw error;

        claveMensaje.textContent =
            "¡Contraseña actualizada correctamente!";

        claveMensaje.style.color = "#39e75f";
        cambiarClaveForm.reset();

    } catch (error) {
        console.error("Error al cambiar contraseña:", error);

        claveMensaje.textContent =
            "No se pudo cambiar la contraseña: " + error.message;

        claveMensaje.style.color = "#ff7777";

    } finally {
        guardarClaveBtn.disabled = false;
        guardarClaveBtn.textContent = "ACTUALIZAR CONTRASEÑA";
    }
});


// ==========================================
// CERRAR SESIÓN
// ==========================================

document.getElementById("salirBtn").addEventListener("click", async () => {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Error al cerrar sesión:", error);
        return;
    }

    loginForm.reset();
    cambiarClaveForm.reset();

    registros = [];
    loginMensaje.textContent = "";
    claveMensaje.textContent = "";

    mostrarPantalla("login");
});


// ==========================================
// COMPROBAR SESIÓN AL ABRIR
// ==========================================

(async function revisarSesion() {
    try {
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) throw error;

        if (data.session && !modoRecuperacion) {
            await cargarPanel();
        }

    } catch (error) {
        console.error("Error al comprobar sesión:", error);
    }
})();
