const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('plc', {
  platform: process.platform
});
