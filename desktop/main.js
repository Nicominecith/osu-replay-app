const { app, BrowserWindow, shell } = require('electron');
const { url } = require('./config.json');
app.whenReady().then(() => {
  const w = new BrowserWindow({ width: 1280, height: 800, autoHideMenuBar: true, backgroundColor: '#12091a' });
  w.webContents.setWindowOpenHandler(({ url: u }) => { if (u.startsWith('https://')) shell.openExternal(u); return { action: 'deny' }; });
  w.loadURL(url);
});
app.on('window-all-closed', () => app.quit());
