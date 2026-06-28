const API = "http://localhost:3000/grupos";
const API_CONTACTOS = "http://localhost:3000/contactos";

let idEditar = null;

// ELEMENTOS
const nombreGrupo = document.getElementById("nombreGrupo");
const btnGuardarGrupo = document.getElementById("btnGuardarGrupo");
const listaGrupos = document.getElementById("listaGrupos");
const selectContacto = document.getElementById("selectContacto");
const selectGrupoDestino = document.getElementById("selectGrupoDestino");
const btnAgregarContacto = document.getElementById("btnAgregarContacto");
const modalAlerta = document.getElementById("modalAlerta");
const modalTexto = document.getElementById("modalTexto");
const btnModalAceptar = document.getElementById("btnModalAceptar");

// MOSTRAR ALERTA PERSONALIZADA
function mostrarAlerta(mensaje) {
    modalTexto.textContent = mensaje;
    modalAlerta.style.display = "flex";
    btnModalAceptar.focus();
}

// CERRAR MODAL
btnModalAceptar.addEventListener("click", () => {
    modalAlerta.style.display = "none";
});

// MOSTRAR CONFIRMACIÓN
function mostrarConfirm(mensaje, callback) {
    const originalTexto = modalTexto.textContent;
    const originalBoton = btnModalAceptar.textContent;
    
    modalTexto.textContent = mensaje;
    modalAlerta.style.display = "flex";
    
    // Crear botón de cancelar temporalmente
    const btnCancelar = document.createElement("button");
    btnCancelar.textContent = "Cancelar";
    btnCancelar.className = "btn btn-eliminar";
    btnCancelar.style.marginLeft = "10px";
    
    const contenidoBotones = btnModalAceptar.parentElement;
    contenidoBotones.style.display = "flex";
    contenidoBotones.style.justifyContent = "center";
    contenidoBotones.style.gap = "10px";
    
    // Cambiar texto del botón principal
    btnModalAceptar.textContent = "Confirmar";
    
    // Evento para confirmar
    const handleConfirm = () => {
        callback(true);
        limpiarConfirm();
    };
    
    // Evento para cancelar
    const handleCancel = () => {
        callback(false);
        limpiarConfirm();
    };
    
    function limpiarConfirm() {
        btnModalAceptar.textContent = "Aceptar";
        btnModalAceptar.removeEventListener("click", handleConfirm);
        btnCancelar.removeEventListener("click", handleCancel);
        if (btnCancelar.parentElement) {
            btnCancelar.remove();
        }
        modalAlerta.style.display = "none";
        contenidoBotones.style.display = "block";
    }
    
    btnModalAceptar.addEventListener("click", handleConfirm);
    btnCancelar.addEventListener("click", handleCancel);
    contenidoBotones.appendChild(btnCancelar);
}

// EVENTO GUARDAR
btnGuardarGrupo.addEventListener("click", (event) => {
    event.preventDefault();
    guardarGrupo();
});

// EVENTO AGREGAR CONTACTO A GRUPO
btnAgregarContacto.addEventListener("click", async (event) => {
    event.preventDefault();
    await agregarContactoAGrupo();
});

// CREAR / ACTUALIZAR GRUPO
async function guardarGrupo() {

    if (!nombreGrupo.value.trim()) {
        mostrarAlerta("Ingrese el nombre del grupo.");
        return;
    }

    const nuevoGrupo = {
        nombre: nombreGrupo.value.trim()
    };

    try {

        if (idEditar === null) {

            await axios.post(API, nuevoGrupo);

        } else {

            await axios.patch(`${API}/${idEditar}`, nuevoGrupo);

            idEditar = null;
            btnGuardarGrupo.textContent = "Guardar Grupo";
        }

        limpiarFormulario();
        cargarGrupos();

    } catch (error) {
        console.error("Error al guardar grupo:", error);
    }
}

// LIMPIAR INPUT
function limpiarFormulario() {
    nombreGrupo.value = "";
}

// CARGAR GRUPOS
async function cargarGrupos() {

    try {

        const gruposResponse = await axios.get(API);
        const contactosResponse = await axios.get(API_CONTACTOS);

        listaGrupos.innerHTML = "";

        gruposResponse.data.forEach(grupo => {

            const card = document.createElement("div");
            card.className = "card-contacto";

            const titulo = document.createElement("h3");
            titulo.textContent = grupo.nombre;
            titulo.style.marginBottom = "14px";

            // Filtrar contactos del grupo
            const integrantes = contactosResponse.data.filter(c => c.grupoId === grupo.id);

            // Mostrar integrantes
            const integrantesDiv = document.createElement("div");
            integrantesDiv.style.marginBottom = "14px";
            integrantesDiv.style.paddingBottom = "12px";
            integrantesDiv.style.borderBottom = "1px solid rgba(255, 255, 255, 0.08)";

            if (integrantes.length === 0) {
                const textoVacio = document.createElement("p");
                textoVacio.textContent = "Sin integrantes";
                textoVacio.style.color = "#9fb0c7";
                textoVacio.style.fontSize = "0.95rem";
                integrantesDiv.appendChild(textoVacio);
            } else {
                const etiqueta = document.createElement("p");
                etiqueta.textContent = `👥 ${integrantes.length} integrante${integrantes.length > 1 ? "s" : ""}`;
                etiqueta.style.color = "#2dd4bf";
                etiqueta.style.fontSize = "0.95rem";
                etiqueta.style.marginBottom = "8px";
                etiqueta.style.fontWeight = "600";
                integrantesDiv.appendChild(etiqueta);

                integrantes.forEach(integrante => {
                    const item = document.createElement("p");
                    item.textContent = `👤 Integrante: ${integrante.nombre} (${integrante.telefono})`;
                    item.style.color = "#9fb0c7";
                    item.style.fontSize = "0.9rem";
                    item.style.margin = "4px 0 4px 12px";
                    integrantesDiv.appendChild(item);
                });
            }

            const acciones = document.createElement("div");
            acciones.className = "acciones";

            const btnEditar = document.createElement("button");
            btnEditar.textContent = "Editar";
            btnEditar.className = "btn-editar";
            btnEditar.onclick = () => editarGrupo(grupo.id);

            const btnEliminar = document.createElement("button");
            btnEliminar.textContent = "Eliminar";
            btnEliminar.className = "btn-eliminar";
            btnEliminar.onclick = () => eliminarGrupo(grupo.id);

            acciones.appendChild(btnEditar);
            acciones.appendChild(btnEliminar);

            card.appendChild(titulo);
            card.appendChild(integrantesDiv);
            card.appendChild(acciones);

            listaGrupos.appendChild(card);
        });

    } catch (error) {
        console.error("Error al cargar grupos:", error);
        listaGrupos.innerHTML = "<p>Error al cargar grupos</p>";
    }
}

// EDITAR GRUPO
async function editarGrupo(id) {

    try {

        const response = await axios.get(`${API}/${id}`);

        nombreGrupo.value = response.data.nombre;

        idEditar = id;
        btnGuardarGrupo.textContent = "Actualizar Grupo";

    } catch (error) {
        console.error("Error al editar:", error);
    }
}

// ELIMINAR GRUPO
async function eliminarGrupo(id) {

    if (!confirm("¿Desea eliminar este grupo?")) return;

    try {

        await axios.delete(`${API}/${id}`);

        cargarGrupos();

    } catch (error) {
        console.error("Error al eliminar:", error);
    }
}

// CARGAR CONTACTOS EN SELECTOR
async function cargarContactosEnSelector() {
    try {
        const response = await axios.get(API_CONTACTOS);
        selectContacto.innerHTML = '<option value="">-- Selecciona un contacto --</option>';
        
        response.data.forEach(contacto => {
            const option = document.createElement("option");
            option.value = contacto.id;
            option.textContent = `${contacto.nombre} (${contacto.telefono})`;
            selectContacto.appendChild(option);
        });
    } catch (error) {
        console.error("Error al cargar contactos:", error);
    }
}

// CARGAR GRUPOS EN SELECTOR
async function cargarGruposEnSelector() {
    try {
        const response = await axios.get(API);
        selectGrupoDestino.innerHTML = '<option value="">-- Selecciona un grupo --</option>';
        
        response.data.forEach(grupo => {
            const option = document.createElement("option");
            option.value = grupo.id;
            option.textContent = grupo.nombre;
            selectGrupoDestino.appendChild(option);
        });
    } catch (error) {
        console.error("Error al cargar grupos:", error);
    }
}

// AGREGAR CONTACTO A GRUPO
async function agregarContactoAGrupo() {
    const contactoId = selectContacto.value;
    const grupoId = selectGrupoDestino.value;

    if (!contactoId || !grupoId) {
        mostrarAlerta("Por favor selecciona un contacto y un grupo");
        return;
    }

    try {
        await axios.patch(`${API_CONTACTOS}/${contactoId}`, {
            grupoId: grupoId
        });

        mostrarAlerta("Contacto agregado al grupo correctamente");
        selectContacto.value = "";
        selectGrupoDestino.value = "";
        cargarGrupos(); // Recargar para mostrar los cambios
    } catch (error) {
        console.error("Error al agregar contacto a grupo:", error);
        alert("Error al agregar el contacto al grupo");
    }
}

// INICIALIZAR
cargarGrupos();
cargarContactosEnSelector();
cargarGruposEnSelector();