const loginCaja = document.getElementById("loginCaja");
const recuperarCaja = document.getElementById("recuperarCaja");
const nuevaClaveCaja = document.getElementById("nuevaClaveCaja");
const panelCaja = document.getElementById("panelCaja");

const loginForm = document.getElementById("loginForm");
const loginMensaje = document.getElementById("loginMensaje");
const loginBtn = document.getElementById("loginBtn");

const recuperarBtn = document.getElementById("recuperarBtn");
const solicitarRecuperacionForm = document.getElementById("solicitarRecuperacionForm");
const recuperacionMensaje = document.getElementById("recuperacionMensaje");
const enviarRecuperacionBtn = document.getElementById("enviarRecuperacionBtn");

const nuevaClaveForm = document.getElementById("nuevaClaveForm");
const nuevaClaveMensaje = document.getElementById("nuevaClaveMensaje");
const guardarClaveBtn = document.getElementById("guardarClaveBtn");

const registrosBody = document.getElementById("registrosBody");
const tablaMensaje = document.getElementById("tablaMensaje");
const buscador = document.getElementById("buscador");

const JUEGOS = {
  ajedrez: "Ajedrez Battle Cats",
  lluvia: "Call of Rain",
  space: "Space waves"
};

let registros = [];

function ocultarSecciones() {
  loginCaja.hidden = true;
  recuperarCaja.hidden = true;
  nuevaClaveCaja.hidden = true;
  panelCaja.hidden = true;
}

function mostrarLogin() {
  ocultarSecciones();
  loginCaja.hidden = false;
}

function mostrarRecuperacion() {
  ocultarSecciones();
  recuperarCaja.hidden = false;
  document.getElementById("correoRecuperacion").value =
    document.getElementById("correo").value.trim();
}

function mostrarNuevaClave() {
  ocultarSecciones();
  nuevaClaveCaja.hidden = false;
}

async function mostrarPanel() {
  ocultarSecciones();
  panelCaja.hidden = false;
  await cargarRegistros();
}

supabaseClient.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") {
    mostrarNuevaClave();
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginBtn.disabled = true;
  loginBtn.textContent = "VERIFICANDO...";
  loginMensaje.textContent = "";

  const email = document.getElementById("correo").value.trim();
  const password = document.getElementById("contrasena").value;

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });

  if (error) {
    console.error("Error de inicio de sesión:", error);
    loginMensaje.textContent = "No se pudo iniciar sesión. Revisa el correo y la contraseña.";
    loginMensaje.className = "mensaje error";
    loginBtn.disabled = false;
    loginBtn.textContent = "INICIAR SESIÓN";
    return;
  }

  loginBtn.disabled = false;
  loginBtn.textContent = "INICIAR SESIÓN";
  await mostrarPanel();
});

recuperarBtn.addEventListener("click", mostrarRecuperacion);
document.getElementById("volverLoginBtn").addEventListener("click", mostrarLogin);

solicitarRecuperacionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  enviarRecuperacionBtn.disabled = true;
  enviarRecuperacionBtn.textContent = "ENVIANDO...";

  const email = document.getElementById("correoRecuperacion").value.trim();
  const redirectTo = `${window.location.origin}${window.location.pathname}`;

  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo });

  if (error) {
    console.error("Error al solicitar recuperación:", error);
    recuperacionMensaje.textContent = "No se pudo enviar el correo. Revisa la configuración de URL en Supabase.";
    recuperacionMensaje.className = "mensaje error";
  } else {
    recuperacionMensaje.textContent = "Solicitud enviada. Revisa tu correo y también la carpeta Spam.";
    recuperacionMensaje.className = "mensaje correcto";
  }

  enviarRecuperacionBtn.disabled = false;
  enviarRecuperacionBtn.textContent = "ENVIAR ENLACE";
});

nuevaClaveForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("nuevaClave").value;
  const confirmacion = document.getElementById("confirmarClave").value;

  if (password.length < 8) {
    nuevaClaveMensaje.textContent = "La contraseña debe tener al menos 8 caracteres.";
    nuevaClaveMensaje.className = "mensaje error";
    return;
  }
  if (password !== confirmacion) {
    nuevaClaveMensaje.textContent = "Las contraseñas no coinciden.";
    nuevaClaveMensaje.className = "mensaje error";
    return;
  }

  guardarClaveBtn.disabled = true;
  guardarClaveBtn.textContent = "GUARDANDO...";

  const { error } = await supabaseClient.auth.updateUser({ password });

  if (error) {
    console.error("Error al actualizar contraseña:", error);
    nuevaClaveMensaje.textContent = "No se pudo cambiar la contraseña. Solicita un nuevo enlace e inténtalo otra vez.";
    nuevaClaveMensaje.className = "mensaje error";
    guardarClaveBtn.disabled = false;
    guardarClaveBtn.textContent = "GUARDAR NUEVA CONTRASEÑA";
    return;
  }

  nuevaClaveMensaje.textContent = "Contraseña actualizada correctamente.";
  nuevaClaveMensaje.className = "mensaje correcto";
  nuevaClaveForm.reset();
  guardarClaveBtn.disabled = false;
  guardarClaveBtn.textContent = "GUARDAR NUEVA CONTRASEÑA";
  await mostrarPanel();
});

async function cargarRegistros() {
  tablaMensaje.textContent = "Cargando registros...";
  tablaMensaje.className = "mensaje";

  const { data, error } = await supabaseClient
    .from("Participantes")
    .select("id,nombre_completo,telefono,usuario_juego,juego,created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error al consultar participantes:", error);
    tablaMensaje.textContent = "No se pudieron consultar los registros. Comprueba los permisos de lectura del administrador en Supabase.";
    tablaMensaje.className = "mensaje error";
    return;
  }

  registros = data || [];
  actualizarResumen();
  dibujarRegistros(registros);
  tablaMensaje.textContent = `Se encontraron ${registros.length} registro(s).`;
  tablaMensaje.className = "mensaje correcto";
}

function actualizarResumen() {
  document.getElementById("totalRegistros").textContent = registros.length;
  document.getElementById("totalAjedrez").textContent =
    registros.filter(r => r.juego === JUEGOS.ajedrez).length;
  document.getElementById("totalLluvia").textContent =
    registros.filter(r => r.juego === JUEGOS.lluvia).length;
  document.getElementById("totalSpace").textContent =
    registros.filter(r => r.juego === JUEGOS.space).length;
}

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

buscador.addEventListener("input", () => {
  const termino = buscador.value.trim().toLocaleLowerCase();
  const filtrados = registros.filter(r =>
    [r.nombre_completo, r.telefono, r.usuario_juego, r.juego]
      .some(valor => String(valor ?? "").toLocaleLowerCase().includes(termino))
  );
  dibujarRegistros(filtrados);
});

document.getElementById("actualizarBtn").addEventListener("click", cargarRegistros);

document.getElementById("salirBtn").addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  registros = [];
  buscador.value = "";
  loginForm.reset();
  loginBtn.disabled = false;
  loginBtn.textContent = "INICIAR SESIÓN";
  mostrarLogin();
});

(async function revisarSesion() {
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    console.error("Error al revisar sesión:", error);
    mostrarLogin();
    return;
  }
  if (data.session) await mostrarPanel();
  else mostrarLogin();
})();
