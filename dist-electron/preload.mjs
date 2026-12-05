let electron = require("electron");
// electron/preload.ts
electron.contextBridge.exposeInMainWorld("electronAPI", {
	getAppVersion: () => electron.ipcRenderer.invoke("app:get-version"),
	selectMedia: () => electron.ipcRenderer.invoke("dialog:open-media"),
	saveImage: (request) => electron.ipcRenderer.invoke("dialog:save-image", request)
});
