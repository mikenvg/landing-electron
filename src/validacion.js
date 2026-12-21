const CAMPOS = ['nombre', 'apellidos', 'dni', 'correo', 'telefono', 'modalidad', 'mensaje'];
const MODALIDADES = ['presencial', 'online', 'hibrida'];
const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';

function dniNieValido(documento) {
    let numero;

    if (/^[0-9]{8}[A-Z]$/.test(documento)) {
        numero = Number(documento.slice(0, 8));
    } else if (/^[XYZ][0-9]{7}[A-Z]$/.test(documento)) {
        numero = Number('XYZ'.indexOf(documento[0]) + documento.slice(1, 8));
    } else {
        return false;
    }

    return documento.slice(-1) === LETRAS_DNI[numero % 23];
}

function validarRegistro(datos) {
    const entrada = datos && typeof datos === 'object' ? datos : {};
    const valores = {};

    for (const campo of CAMPOS) {
        valores[campo] = typeof entrada[campo] === 'string' ? entrada[campo].trim() : '';
    }

    valores.dni = valores.dni.toUpperCase();

    const errores = [];

    if (!/^[^\r\n]{1,120}$/u.test(valores.nombre)) {
        errores.push('El nombre es obligatorio y no puede superar los 120 caracteres.');
    }

    if (!/^[^\r\n]{1,120}$/u.test(valores.apellidos)) {
        errores.push('Los apellidos son obligatorios y no deben superar los 120 caracteres.');
    }

    if (!dniNieValido(valores.dni)) {
        errores.push('El DNI no es válido, comprueba el formato y/o la letra de control.');
    }

    if (valores.correo.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.correo)) {
        errores.push('Introduce un correo válido.');
    }

    if (valores.telefono.length > 25 || !/^\+?[0-9][0-9 ().-]{5,23}$/.test(valores.telefono)) {
        errores.push('Introduce un teléfono válido.');
    }

    if (!MODALIDADES.includes(valores.modalidad)) {
        errores.push('Selecciona una modalidad válida.');
    }

    if ([...valores.mensaje].length > 1000) {
        errores.push('El mensaje no debe superar los 1000 caracteres.');
    }

    if (entrada.privacidad !== 'si') {
        errores.push('Debes aceptar la casilla de privacidad.');
    }

    return { valores, errores };
}

module.exports = { validarRegistro };
