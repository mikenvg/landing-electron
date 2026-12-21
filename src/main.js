const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const { app, BrowserWindow, ipcMain } = require('electron');
const { validarRegistro } = require('./validacion');
const { guardarRegistro, cerrarConexion } = require('./database');

function crearVentana() {
    const ventana = new BrowserWindow({
        width: 1280,
        height: 800,
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    ventana.loadFile(path.join(__dirname, '..', 'public', 'index.html'));
}

ipcMain.handle('registro:guardar', async (_evento, datos) => {
    const { valores, errores } = validarRegistro(datos);

    if (errores.length > 0) {
        return { ok: false, errores };
    }

    try {
        await guardarRegistro(valores);
    } catch (error) {
        console.error('MongoDB registration insert failed:', error.name, error.message);
        return { ok: false, errores: ['No se pudo guardar el registro. Inténtalo de nuevo más tarde.'] };
    }

    return {
        ok: true,
        registro: { nombre: valores.nombre, apellidos: valores.apellidos, dni: valores.dni },
    };
});

app.whenReady().then(() => {
    crearVentana();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            crearVentana();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('will-quit', () => {
    cerrarConexion().catch(() => {});
});
