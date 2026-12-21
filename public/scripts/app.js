const CLAVE_REGISTRO = 'centralItRegistro';

function leerRegistro() {
    try {
        const registro = JSON.parse(sessionStorage.getItem(CLAVE_REGISTRO));
        return registro && registro.nombre && registro.apellidos && registro.dni ? registro : null;
    } catch {
        return null;
    }
}

function iniciarLanding() {
    const accion = document.querySelector('[data-registro-accion]');
    const bienvenida = document.querySelector('[data-bienvenida]');
    const registro = leerRegistro();

    if (!accion || !registro) {
        return;
    }

    bienvenida.querySelector('[data-bienvenida-nombre]').textContent = `${registro.nombre} ${registro.apellidos}`;
    bienvenida.querySelector('[data-bienvenida-dni]').textContent = registro.dni;
    bienvenida.hidden = false;

    const cerrarSesion = document.createElement('button');
    cerrarSesion.className = 'formu';
    cerrarSesion.type = 'button';
    cerrarSesion.textContent = 'Cerrar sesión';
    cerrarSesion.addEventListener('click', () => {
        sessionStorage.removeItem(CLAVE_REGISTRO);
        window.location.reload();
    });
    accion.replaceWith(cerrarSesion);
}

function mostrarErrores(contenedor, errores) {
    const lista = contenedor.querySelector('ul');
    lista.replaceChildren(...errores.map((error) => {
        const elemento = document.createElement('li');
        elemento.textContent = error;
        return elemento;
    }));
    contenedor.hidden = errores.length === 0;

    if (errores.length > 0) {
        contenedor.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function iniciarFormulario() {
    const formulario = document.querySelector('[data-formulario-registro]');

    if (!formulario) {
        return;
    }

    const contenedorErrores = formulario.querySelector('[data-errores]');
    const botonEnviar = formulario.querySelector('button[type="submit"]');

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const datos = Object.fromEntries(new FormData(formulario).entries());
        botonEnviar.disabled = true;

        try {
            const resultado = await window.centralIt.guardarRegistro(datos);

            if (!resultado.ok) {
                mostrarErrores(contenedorErrores, resultado.errores);
                return;
            }

            sessionStorage.setItem(CLAVE_REGISTRO, JSON.stringify(resultado.registro));
            window.location.href = './gracias.html';
        } catch {
            mostrarErrores(contenedorErrores, ['No se pudo guardar el registro. Inténtalo de nuevo más tarde.']);
        } finally {
            botonEnviar.disabled = false;
        }
    });
}

function iniciarGracias() {
    const aceptar = document.querySelector('[data-aceptar]');

    if (!aceptar) {
        return;
    }

    const registro = leerRegistro();
    const resumen = document.querySelector('[data-gracias-resumen]');

    if (registro) {
        resumen.querySelector('[data-gracias-nombre]').textContent = `${registro.nombre} ${registro.apellidos}`;
        resumen.querySelector('[data-gracias-dni]').textContent = registro.dni;
        resumen.hidden = false;
    }

    aceptar.addEventListener('click', () => {
        window.location.href = './index.html';
    });
    aceptar.focus();
}

iniciarLanding();
iniciarFormulario();
iniciarGracias();
