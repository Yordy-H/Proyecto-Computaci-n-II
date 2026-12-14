const velocidadEscritura = 20;
const retrasoInicial = 1000;

let indice = 0;
const elementoTexto = document.getElementById("contenido");
const audioAlerta = document.getElementById("audio-alerta");
const btnIniciar = document.getElementById("btn-iniciar");
const pantallaInicio = document.getElementById("pantalla-inicio");
const btnVolver = document.getElementById("btn-volver"); // Referencia al nuevo botón

const mensaje = elementoTexto.textContent;
elementoTexto.textContent = "";

function escribirTexto() {
    if (indice < mensaje.length) {
        elementoTexto.textContent += mensaje.charAt(indice);
        indice++;
        setTimeout(escribirTexto, velocidadEscritura);
    } else {
        // Cuando termina de escribir todo el texto, muestra el botón
        btnVolver.classList.add("visible");
    }
}

btnIniciar.addEventListener("click", () => {
    pantallaInicio.style.display = "none";
    document.body.classList.add("alerta-activa");
    
    audioAlerta.volume = 1.0;
    audioAlerta.play().catch(error => {
        alert("No se pudo cargar el audio. Revisa que el archivo .mp3 esté en la misma carpeta y tenga el nombre exacto.");
        console.error(error);
    });

    elementoTexto.style.visibility = "visible";
    setTimeout(escribirTexto, retrasoInicial);
});
