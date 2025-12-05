// main.js - Electron主进程
const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const Store = require('electron-store');

// 初始化配置存储
const store = new Store();

// 保持窗口对象的全局引用，防止被垃圾回收
let mainWindow;
let tray = null;

function createWindow() {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    autoHideMenuBar: true,
    frame: true,
    resizable: true,
    maximizable: true,
    minimizable: true,
    fullscreenable: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  });

  // 加载应用的index.html
  mainWindow.loadFile('index.html');

  // 打开开发者工具（生产环境可注释掉）
  // mainWindow.webContents.openDevTools();

  // 当窗口关闭时触发
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 窗口最小化时隐藏到托盘
  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    mainWindow.hide();
  });
}

// 创建系统托盘
function createTray() {
  const iconPath = path.join(__dirname, 'build', 'icon.png');
  const trayIcon = nativeImage.createFromPath(iconPath);
  
  tray = new Tray(trayIcon);
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示主窗口',
      click: () => {
        mainWindow.show();
      }
    },
    {
      label: '退出应用',
      click: () => {
        app.quit();
      }
    }
  ]);
  
  tray.setToolTip('财神十三张免洗鬼牌辅助');
  tray.setContextMenu(contextMenu);
  
  // 托盘点击显示主窗口
  tray.on('click', () => {
    mainWindow.show();
  });
}

// 应用就绪时创建窗口
app.whenReady().then(() => {
  createWindow();
  createTray();

  // macOS特有，当没有窗口时重新创建
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 所有窗口关闭时退出应用（除了macOS）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 配置管理IPC
ipcMain.on('get-config', (event) => {
  const config = store.get('appConfig') || {
    enabled: true,
    selfRoomMode: true,
    disguiseRate: 0.01,
    goodHandProbability: 0.999,
    jokerProbability: 0.99,
    consecutiveLimit: 15,
    riskLevel: 'ultimate',
    superMode: false,
    ultimateMode: false,
    serverConnection: 0.55,
    apiConnection: 0.45,
    jsInjection: 0
  };
  event.returnValue = config;
});

ipcMain.on('save-config', (event, config) => {
  store.set('appConfig', config);
  event.returnValue = true;
});

ipcMain.on('reset-config', (event) => {
  store.delete('appConfig');
  event.returnValue = true;
});

// 应用状态管理
ipcMain.on('get-app-state', (event) => {
  const state = store.get('appState') || {
    consecutiveGoodHands: 0,
    totalCalls: 0,
    lastRandomValue: 0,
    isSelfRoom: false,
    sequenceIndex: 0,
    gameStarted: false,
    connectionStatus: 'disconnected'
  };
  event.returnValue = state;
});

ipcMain.on('save-app-state', (event, state) => {
  store.set('appState', state);
  event.returnValue = true;
});

ipcMain.on('reset-app-state', (event) => {
  store.delete('appState');
  event.returnValue = true;
});

// 注入脚本管理
ipcMain.on('inject-script', (event, scriptPath) => {
  try {
    // 这里可以实现脚本注入逻辑
    console.log('Injecting script:', scriptPath);
    event.returnValue = { success: true, message: '脚本注入成功' };
  } catch (error) {
    event.returnValue = { success: false, message: `脚本注入失败: ${error.message}` };
  }
});

ipcMain.on('close-injection', (event) => {
  try {
    // 这里可以实现关闭注入逻辑
    console.log('Closing injection');
    event.returnValue = { success: true, message: '注入已关闭' };
  } catch (error) {
    event.returnValue = { success: false, message: `关闭注入失败: ${error.message}` };
  }
});

// 连接状态管理
ipcMain.on('connect-server', (event, params) => {
  try {
    // 模拟服务器连接
    const { type } = params;
    console.log(`Connecting to ${type} server`);
    event.returnValue = { success: true, message: `${type}服务器连接成功` };
  } catch (error) {
    event.returnValue = { success: false, message: `连接失败: ${error.message}` };
  }
});

ipcMain.on('disconnect-server', (event, type) => {
  try {
    console.log(`Disconnecting from ${type} server`);
    event.returnValue = { success: true, message: `${type}服务器已断开` };
  } catch (error) {
    event.returnValue = { success: false, message: `断开连接失败: ${error.message}` };
  }
});