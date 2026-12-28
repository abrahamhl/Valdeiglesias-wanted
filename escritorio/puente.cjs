// Lo único que la página puede pedirle al ordenador: salir y cambiar entre ventana y pantalla completa.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('VWPC', { sal: () => ipcRenderer.send('sal'), pantalla: () => ipcRenderer.send('pantalla') });
