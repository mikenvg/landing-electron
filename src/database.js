const dns = require('node:dns');
const { MongoClient } = require('mongodb');

let cliente = null;

async function conectar() {
    const uri = (process.env.MONGODB_URI || '').trim();

    if (uri === '') {
        throw new Error('MONGODB_URI is not configured.');
    }

    const opciones = { serverSelectionTimeoutMS: 10000 };

    try {
        return await new MongoClient(uri, opciones).connect();
    } catch (error) {
        // Algunos equipos rechazan las consultas SRV con su DNS local.
        if (error.syscall !== 'querySrv') {
            throw error;
        }

        dns.setServers(['8.8.8.8', '1.1.1.1']);
        return new MongoClient(uri, opciones).connect();
    }
}

async function guardarRegistro(registro) {
    if (cliente === null) {
        cliente = await conectar();
    }

    const baseDatos = process.env.MONGODB_DATABASE || 'central_it';
    const coleccion = process.env.MONGODB_COLLECTION || 'registros';

    await cliente.db(baseDatos).collection(coleccion).insertOne({
        nombre: registro.nombre,
        apellidos: registro.apellidos,
        dni: registro.dni,
        correo: registro.correo,
        telefono: registro.telefono,
        modalidad: registro.modalidad,
        mensaje: registro.mensaje,
        created_at: new Date(),
    });
}

async function cerrarConexion() {
    if (cliente !== null) {
        await cliente.close();
        cliente = null;
    }
}

module.exports = { guardarRegistro, cerrarConexion };
