const API = "http://localhost:3000/contactos";
const API_GRUPOS = "http://localhost:3000/grupos";

let idEditar = null;
let gruposMap = {};

// ELEMENTOS
const nombre = document.getElementById("nombre");
const telefono = document.getElementById("telefono");
const correo = document.getElementById("correo");
const grupo = document.getElementById("grupo");
const notas = document.getElementById("notas");

const btnGuardar = document.getElementById("btnGuardar");
const listaContactos = document.getElementById("listaContactos");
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
btnGuardar.addEventListener("click", (event) => {
    event.preventDefault();
    crearContacto();
});

// VALIDAR CORREO ELECTRÓNICO
function validarCorreo(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// CREAR O ACTUALIZAR CONTACTO
async function crearContacto() {

    if (!nombre.value || !telefono.value || !correo.value) {
        mostrarAlerta("Complete todos los campos.");
        return;
    }

    if (!validarCorreo(correo.value.trim())) {
        mostrarAlerta("Por favor ingresa un correo válido (ej: usuario@ejemplo.com)");
        return;
    }

    const nuevoContacto = {
        nombre: nombre.value.trim(),
        telefono: telefono.value.trim(),
        correo: correo.value.trim(),
        grupoId: grupo.value ? grupo.value : null,
        notas: notas.value.trim() || null
    };

    try {

        if (idEditar === null) {

            await axios.post(API, nuevoContacto);

        } else {

            await axios.patch(`${API}/${idEditar}`, nuevoContacto);

            idEditar = null;
            btnGuardar.textContent = "Guardar Contacto";
        }

        limpiarFormulario();
        cargarContactos();

    } catch (error) {
        console.error("Error al guardar:", error);
        mostrarAlerta("No se pudo guardar el contacto.");
    }
}

// LIMPIAR FORMULARIO
function limpiarFormulario() {
    nombre.value = "";
    telefono.value = "";
    correo.value = "";
    grupo.value = "";
    notas.value = "";
}

// CARGAR CONTACTOS
async function cargarContactos() {

    try {

        const response = await axios.get(API);

        listaContactos.innerHTML = "";

        response.data.forEach(contacto => {

            const card = document.createElement("div");
            card.className = "card-contacto";

            const nombreElem = document.createElement("h3");
            nombreElem.textContent = contacto.nombre;

            const telefonoElem = document.createElement("p");
            telefonoElem.textContent = "📞 " + contacto.telefono;

            const correoElem = document.createElement("p");
            correoElem.textContent = "📧 " + contacto.correo;

            const grupoElem = document.createElement("p");
            const grupoNombre = contacto.grupoId && gruposMap[contacto.grupoId] 
                ? gruposMap[contacto.grupoId]
                : "Sin grupo";
            grupoElem.textContent = "👥 " + grupoNombre;
            grupoElem.style.color = grupoNombre === "Sin grupo" ? "#9fb0c7" : "#2dd4bf";

            // Mostrar notas si existen
            let notasElem = null;
            if (contacto.notas) {
                notasElem = document.createElement("p");
                notasElem.textContent = "📝 " + contacto.notas;
                notasElem.style.color = "#9fb0c7";
                notasElem.style.fontSize = "0.9rem";
                notasElem.style.fontStyle = "italic";
                notasElem.style.marginTop = "8px";
                notasElem.style.paddingTop = "8px";
                notasElem.style.borderTop = "1px solid rgba(255, 255, 255, 0.08)";
            }

            const acciones = document.createElement("div");
            acciones.className = "acciones";

            const btnEditar = document.createElement("button");
            btnEditar.textContent = "Editar";
            btnEditar.className = "btn-editar";
            btnEditar.onclick = () => editarContacto(contacto.id);

            const btnEliminar = document.createElement("button");
            btnEliminar.textContent = "Eliminar";
            btnEliminar.className = "btn-eliminar";
            btnEliminar.onclick = () => eliminarContacto(contacto.id);

            acciones.appendChild(btnEditar);
            acciones.appendChild(btnEliminar);

            card.appendChild(nombreElem);
            card.appendChild(telefonoElem);
            card.appendChild(correoElem);
            card.appendChild(grupoElem);
            if (notasElem) {
                card.appendChild(notasElem);
            }
            card.appendChild(acciones);

            listaContactos.appendChild(card);
        });

    } catch (error) {
        console.error("Error al cargar:", error);
        listaContactos.innerHTML = "<p>No se pudieron cargar los contactos.</p>";
    }
}

// EDITAR CONTACTO
async function editarContacto(id) {

    try {

        const response = await axios.get(`${API}/${id}`);
        const contacto = response.data;

        nombre.value = contacto.nombre;
        telefono.value = contacto.telefono;
        correo.value = contacto.correo;
        grupo.value = contacto.grupoId || "";
        notas.value = contacto.notas || "";

        idEditar = id;
        btnGuardar.textContent = "Actualizar Contacto";

    } catch (error) {
        console.error("Error al editar:", error);
    }
}

// ELIMINAR CONTACTO
async function eliminarContacto(id) {

    mostrarConfirm("¿Desea eliminar este contacto?", async (confirmar) => {
        if (!confirmar) return;
        
        try {
            await axios.delete(`${API}/${id}`);
            cargarContactos();
        } catch (error) {
            console.error("Error al eliminar:", error);
        }
    });
}

// CARGAR GRUPOS
async function cargarGrupos() {

    try {

        const response = await axios.get(API_GRUPOS);

        grupo.innerHTML = '<option value="">Seleccione un grupo</option>';
        gruposMap = {};

        response.data.forEach(g => {

            gruposMap[g.id] = g.nombre;
            const option = document.createElement("option");
            option.value = g.id;
            option.textContent = g.nombre;

            grupo.appendChild(option);
        });

    } catch (error) {
        console.error("Error al cargar grupos:", error);
    }
}

// INICIALIZAR
cargarGrupos();
cargarContactos();