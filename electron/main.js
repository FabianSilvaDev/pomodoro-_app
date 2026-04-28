const { app, BrowserWindow, Notification, ipcMain } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

let mainWindow;
let notchWindow;
let httpServer;

const isDev = !app.isPackaged;
const PORT = 4200;
const NOTCH_WIDTH = 160;
const NOTCH_HEIGHT = 44;

// Load saved notch position
function getSavedNotchPosition() {
  try {
    const userDataPath = app.getPath('userData');
    const posFile = path.join(userDataPath, 'notch-position.json');
    if (fs.existsSync(posFile)) {
      const data = fs.readFileSync(posFile, 'utf8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn('Could not load notch position:', e);
  }
  return null;
}

function saveNotchPosition(x, y) {
  try {
    const userDataPath = app.getPath('userData');
    const posFile = path.join(userDataPath, 'notch-position.json');
    fs.writeFileSync(posFile, JSON.stringify({ x, y }));
  } catch (e) {
    console.warn('Could not save notch position:', e);
  }
}

function createNotchWindow() {
  const savedPos = getSavedNotchPosition();
  console.log('Creating notch window, saved position:', savedPos);

  notchWindow = new BrowserWindow({
    width: NOTCH_WIDTH,
    height: NOTCH_HEIGHT,
    x: savedPos?.x,
    y: savedPos?.y,
    frame: false,
    transparent: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    backgroundColor: '#1e1e1e',
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  console.log('Notch window created, actual position:', notchWindow.getPosition());

  if (isDev) {
    notchWindow.loadURL(`http://localhost:${PORT}/notch.html`);
  } else {
    const indexPath = path.join(__dirname, '../dist/pomodoro-app/browser/notch.html');
    notchWindow.loadFile(indexPath);
  }

  notchWindow.once('ready-to-show', () => {
    console.log('Notch window ready (hidden initially)');
    // Don't show initially - only show when main window minimizes
  });

  notchWindow.on('moved', () => {
    const [x, y] = notchWindow.getPosition();
    console.log('Notch moved to:', x, y);
    saveNotchPosition(x, y);
  });

  notchWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      notchWindow.hide();
    }
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    minWidth: 400,
    minHeight: 500,
    frame: true,
    backgroundColor: '#0D0D0F',
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  if (isDev) {
    mainWindow.loadURL(`http://localhost:${PORT}`);
  } else {
    const indexPath = path.join(__dirname, '../dist/pomodoro-app/browser/index.html');
    mainWindow.loadFile(indexPath);
  }

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.log('Main window failed to load:', errorCode, errorDescription);
  });

  mainWindow.webContents.on('did-finish-load', () => {
    console.log('Main window finished loading');
  });

  mainWindow.webContents.on('console-message', (event, level, message, line) => {
    console.log(`Main [${level}]: ${message} (line ${line})`);
  });

  mainWindow.once('ready-to-show', () => {
    console.log('Main window ready to show');
    mainWindow.show();
  });

  // When main window minimizes, show notch
  mainWindow.on('minimize', () => {
    console.log('Main window minimized');
    if (notchWindow && !notchWindow.isDestroyed()) {
      notchWindow.show();
    }
  });

  // When main window restores, hide notch
  mainWindow.on('restore', () => {
    console.log('Main window restored');
    if (notchWindow && !notchWindow.isDestroyed()) {
      notchWindow.hide();
    }
  });

  // When main window gains focus (clicked from taskbar), hide notch
  mainWindow.on('focus', () => {
    console.log('Main window focused');
    if (notchWindow && !notchWindow.isDestroyed()) {
      notchWindow.hide();
    }
  });
}

ipcMain.on('show-notification', (event, { title, body }) => {
  if (Notification.isSupported()) {
    const notification = new Notification({
      title,
      body,
      silent: false
    });
    notification.show();
  }
});

// Handle actions from notch window
ipcMain.on('notch-action', (event, action) => {
  console.log('Notch action received:', action);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('notch-action', action);
  }
});

// Forward timer state from main window to notch
ipcMain.on('timer-state', (event, state) => {
  if (notchWindow && !notchWindow.isDestroyed()) {
    notchWindow.webContents.send('timer-state-update', state);
  }
});

// Start dragging notch window
ipcMain.on('notch-start-drag', () => {
  if (notchWindow && !notchWindow.isDestroyed()) {
    notchWindow.webContents.executeJavaScript('document.body.style.cursor = "grabbing"');
    notchWindow.startDragging();
  }
});

// Poll timer state from main window periodically and send to notch
setInterval(() => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('request-timer-state');
  }
}, 500);

function startHttpServer() {
  const distPath = path.join(__dirname, '../dist/pomodoro-app/browser');
  const srcPath = path.join(__dirname, '../src');

  const server = http.createServer((req, res) => {
    let filePath;

    // Handle /notch.html route
    if (req.url === '/notch.html' || req.url === '/notch') {
      if (isDev) {
        filePath = path.join(srcPath, 'notch.html');
      } else {
        filePath = path.join(distPath, 'notch.html');
      }
    } else {
      filePath = path.join(distPath, req.url === '/' ? 'index.html' : req.url);
    }

    // Handle SPA routes - fallback to index.html
    if (!fs.existsSync(filePath) && !path.extname(filePath)) {
      filePath = path.join(distPath, 'index.html');
    }

    const extname = path.extname(filePath);
    const contentTypes = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpg',
      '.ico': 'image/x-icon'
    };

    const contentType = contentTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
      if (error) {
        if (error.code === 'ENOENT') {
          res.writeHead(404);
          res.end('File not found: ' + filePath);
        } else {
          res.writeHead(500);
          res.end('Server error: ' + error.code);
        }
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });

  server.listen(PORT, () => {
    console.log(`HTTP server running on http://localhost:${PORT}`);
  });

  return server;
}

app.whenReady().then(() => {
  console.log('App ready...');
  if (isDev) {
    httpServer = startHttpServer();
  }
  createNotchWindow();
  createMainWindow();
});

app.isQuitting = false;

app.on('before-quit', () => {
  app.isQuitting = true;
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
