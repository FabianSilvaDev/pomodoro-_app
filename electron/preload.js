const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  showNotification: (title, body) => {
    ipcRenderer.send('show-notification', { title, body });
  },
  // Send action to main process (for notch -> main window communication)
  sendToMain: (action) => {
    ipcRenderer.send('notch-action', action);
  },
  // Listen for timer state updates from main window
  onTimerState: (callback) => {
    ipcRenderer.on('timer-state-update', (event, state) => callback(state));
  },
  // Send timer state to notch window (from main window)
  sendTimerState: (state) => {
    ipcRenderer.send('timer-state', state);
  },
  // Listen for actions from notch
  onNotchAction: (callback) => {
    ipcRenderer.on('notch-action', (event, action) => callback(action));
  },
  // Listen for timer state requests
  onRequestTimerState: (callback) => {
    ipcRenderer.on('request-timer-state', () => callback());
  },
  // Start dragging the notch window
  startDrag: () => {
    ipcRenderer.send('notch-start-drag');
  }
});
