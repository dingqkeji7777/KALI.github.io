// preload.js - Electron预加载脚本
const { contextBridge, ipcRenderer } = require('electron');

// 向渲染进程暴露安全的API
contextBridge.exposeInMainWorld('electronAPI', {
  // 配置管理
  getConfig: () => ipcRenderer.sendSync('get-config'),
  saveConfig: (config) => ipcRenderer.sendSync('save-config', config),
  resetConfig: () => ipcRenderer.sendSync('reset-config'),
  
  // 应用状态管理
  getAppState: () => ipcRenderer.sendSync('get-app-state'),
  saveAppState: (state) => ipcRenderer.sendSync('save-app-state', state),
  resetAppState: () => ipcRenderer.sendSync('reset-app-state'),
  
  // 脚本注入管理
  injectScript: (scriptPath) => ipcRenderer.sendSync('inject-script', scriptPath),
  closeInjection: () => ipcRenderer.sendSync('close-injection'),
  
  // 服务器连接管理
  connectServer: (params) => ipcRenderer.sendSync('connect-server', params),
  disconnectServer: (type) => ipcRenderer.sendSync('disconnect-server', type),
  
  // 应用控制
  minimize: () => ipcRenderer.send('minimize-window'),
  maximize: () => ipcRenderer.send('maximize-window'),
  close: () => ipcRenderer.send('close-window'),
  
  // 事件监听
  onConfigChange: (callback) => ipcRenderer.on('config-change', (event, config) => callback(config)),
  onStateChange: (callback) => ipcRenderer.on('state-change', (event, state) => callback(state))
});

// 暴露Node.js的process对象，用于检测运行环境
contextBridge.exposeInMainWorld('process', {
  platform: process.platform,
  env: process.env
});