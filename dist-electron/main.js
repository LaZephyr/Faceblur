import { BrowserWindow as e, app as t, dialog as n, ipcMain as r } from "electron";
import { readFile as i } from "node:fs/promises";
import { dirname as a, extname as o, join as s, resolve as c } from "node:path";
import { fileURLToPath as l } from "node:url";
// electron/main.ts
var u = a(l(import.meta.url)), d = s(u, "preload.mjs"), f = c(u, "../dist/index.html"), p = process.env.VITE_DEV_SERVER_URL;
function m(e) {
	if (!URL.canParse(e)) return !1;
	let t = new URL(e);
	return p ? t.origin === new URL(p).origin : t.protocol === "file:" && l(t) === f;
}
function h(t) {
	let { senderFrame: n } = t, r = e.fromWebContents(t.sender);
	if (!r || !n || n !== t.sender.mainFrame || !m(n.url)) throw Error("Rejected IPC request from an untrusted renderer.");
	return r;
}
function g() {
	let n = new e({
		width: 1440,
		height: 900,
		webPreferences: {
			preload: d,
			contextIsolation: !0,
			nodeIntegration: !1,
			sandbox: !0
		}
	});
	return n.webContents.setWindowOpenHandler(() => ({ action: "deny" })), n.webContents.on("will-navigate", (e, t) => {
		m(t) || e.preventDefault();
	}), (p ? n.loadURL(p) : n.loadFile(f)).catch((e) => {
		console.error("Failed to load the renderer:", e), n.destroy(), t.quit();
	}), n;
}
t.whenReady().then(() => {
	r.handle("app:get-version", (e) => (h(e), t.getVersion())), r.handle("dialog:open-media", async (e) => {
		let t = h(e), r = await n.showOpenDialog(t, {
			properties: ["openFile"],
			filters: [{
				name: "Media",
				extensions: [
					"jpg",
					"jpeg",
					"png",
					"mp4",
					"mov",
					"webm"
				]
			}]
		}), a = r.filePaths[0];
		if (r.canceled || !a) return null;
		let s = {
			".jpg": "image/jpeg",
			".jpeg": "image/jpeg",
			".png": "image/png"
		}[o(a).toLowerCase()], c = s ? `data:${s};base64,${(await i(a)).toString("base64")}` : void 0;
		return {
			name: a.split(/[\\/]/).pop() ?? a,
			previewDataUrl: c
		};
	}), g(), t.on("activate", () => {
		e.getAllWindows().length === 0 && g();
	});
}).catch((e) => {
	console.error("Failed to initialize the Electron application:", e), t.quit();
}), t.on("window-all-closed", () => {
	process.platform !== "darwin" && t.quit();
});
export {};
