const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getSettings:  ()           => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings)   => ipcRenderer.invoke('save-settings', settings),
  reviewCode:   (payload)    => ipcRenderer.invoke('review-code', payload),
  refactorCode: (payload)    => ipcRenderer.invoke('refactor-code', payload),
})
