const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('centralIt', {
    guardarRegistro: (datos) => ipcRenderer.invoke('registro:guardar', datos),
});
