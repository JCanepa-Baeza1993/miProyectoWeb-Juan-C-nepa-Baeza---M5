// Orientación a objetos
class Tarea {
    constructor(id, descripcion, fechaLimite) {
        this.id = id;
        this.descripcion = descripcion;
        this.estado = "pendiente";
        this.fechaCreacion = new Date();
        this.fechaLimite = new Date(fechaLimite);
    }

    cambiarEstado = () => {
        this.estado = this.estado === "pendiente" ? "completada" : "pendiente";
    }
}

class GestorTareas {
    constructor() {
        this.tareas = [];
    }

    agregarTarea = (tarea) => {
        this.tareas = [...this.tareas, tarea]; // spread operator
        this.guardarLocalStorage();
    }

    eliminarTarea = (id) => {
        this.tareas = this.tareas.filter(t => t.id !== id);
        this.guardarLocalStorage();
    }

    guardarLocalStorage = () => {
        localStorage.setItem("tareas", JSON.stringify(this.tareas));
    }

    cargarLocalStorage = () => {
        const datos = JSON.parse(localStorage.getItem("tareas")) || [];

        this.tareas = datos.map(({ id, descripcion, fechaLimite, estado }) => {
            const tarea = new Tarea(id, descripcion, fechaLimite);
            tarea.estado = estado;
            return tarea;
        });
    }
}

const gestor = new GestorTareas();
gestor.cargarLocalStorage();

// Eventos y DOM
const form = document.getElementById("formTarea");
const lista = document.getElementById("listaTareas");
const inputDescripcion = document.getElementById("description");
const inputFecha = document.getElementById("fechaLimite");

// Agregar tarea (con asincronía)
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const descripcion = inputDescripcion.value.trim();
    const fechaLimite = inputFecha.value;

    if (!descripcion || !fechaLimite) return;

    // Simulación de retardo
    setTimeout(() => {
        const nuevaTarea = new Tarea(Date.now(), descripcion, fechaLimite);
        gestor.agregarTarea(nuevaTarea);
        mostrarTareas();
        notificacion("Tarea agregada correctamente");
        form.reset();
    }, 1000); // Simula retardo
});


// Evento keyup (interactividad)
inputDescripcion.addEventListener("keyup", (e) => {
    console.log(`Escribiendo: ${e.target.value}`);
});

//Delegación de eventos
lista.addEventListener("click", (e) => {

    const id = Number(e.target.dataset.id);

    if (e.target.classList.contains("btn-completar")) {
        const tarea = gestor.tareas.find(t => t.id === id);
        if (!tarea) return;

        tarea.cambiarEstado();
        gestor.guardarLocalStorage();
        mostrarTareas();
    }

    if (e.target.classList.contains("btn-eliminar")) {
        gestor.eliminarTarea(id);
        mostrarTareas();
    }
});

// Mostrar tareas
const mostrarTareas = () => {

    lista.innerHTML = "";

    gestor.tareas.forEach(tarea => {

        const li = document.createElement("li");

        li.innerHTML = `
        <span>
        ${tarea.descripcion}
        <span class="contador" id="contador-${tarea.id}"</span>
        </span>
        <div>
        <button class="btn-completar" data-id="${tarea.id}">✔</button>
        <button class="btn-eliminar" data-id="${tarea.id}">❌</button>
        </div>
        `;

        if (tarea.estado === "completada") {
            li.classList.add("completada");
        }

        // Hover dinámico
        li.addEventListener("mouseover", () => {
            li.style.transform = "scale(1.02)";
        });

        li.addEventListener("mouseout", () => {
            li.style.transform = "scale(1)";
        });

        lista.appendChild(li);
        iniciarContador(tarea);
    });
};

// Contador regresivo
const iniciarContador = (tarea) => {
    const intervalo = setInterval(() => {
        const ahora = new Date();
        const diferencia = new Date(tarea.fechaLimite) - ahora;
        const contador = document.getElementById(`contador-${tarea.id}`);

        if (!contador) {
            clearInterval(intervalo);
            return;
        }

        if (diferencia <= 0) {
            contador.textContent = "Vencida";
            clearInterval(intervalo);
        } else {
            const segundos = Math.floor(diferencia / 1000);
            contador.textContent = `Tiempo restante: ${segundos}s`;
        }
    }, 1000);
};

// Notificación
const notificacion = (mensaje) => {
    setTimeout(() => {
        alert(mensaje);
    }, 2000);
};

// Consumo de API
const obtenerTareasAPI = async () => {

    // Si ya existen tareas guardadas, no volver a cargar API
    if (gestor.tareas.length > 0) return;

    try {
        const respuesta = await fetch("https://jsonplaceholder.typicode.com/todos?_limit-3");

        if (!respuesta.ok) {
            throw new Error("Error en la respuesta de la API");
        }

        const datos = await respuesta.json();

        datos.forEach(({ id, title }) => {

            const fechaFutura = new Date();
            fechaFutura.setDate(fechaFutura.getDate() + 1);

            const tarea = new Tarea(id + Date.now(), title, fechaFutura);
            gestor.agregarTarea(tarea);
        });

        mostrarTareas();

    } catch (error) {
        console.log("Error al consumir API:", error.message);
    }
};

// Inicialización
obtenerTareasAPI();
mostrarTareas();