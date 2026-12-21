import { Events } from 'framework/events';
import { StartProfiler } from 'comp/app/start-profiler';
import { Locale } from 'util/locale';
import { Logger } from 'util/logger';
import { noop } from 'util/fn';
import { GeneratorView } from 'views/generator-view';

const logger = new Logger('launcher');

const Launcher = {
    name: 'ztools',
    version: '1.0',
    autoTypeSupported: true,
    thirdPartyStoragesSupported: true,
    clipboardSupported: true,
    canMini: false,
    req(req) {
        return window.require(req);
    },
    platform() {
        return 'ztools';
    },
    openLink(href) {
        if (/^(http|https|ftp|sftp|mailto):/i.test(href)) {
            window.ztools.shellOpenExternal(href);
        }
    },
    devTools: true,
    openDevTools() {},
    getSaveFileName(defaultPath, callback) {
        if (defaultPath) {
            const homePath = window.ztools.getPath('desktop');
            defaultPath = this.joinPath(homePath, defaultPath);
        }
        callback(
            window.ztools.showSaveDialog({
                title: Locale.launcherSave,
                defaultPath,
                filters: [{ name: Locale.launcherFileFilter, extensions: ['kdbx'] }]
            })
        );
    },
    getUserDataPath(fileName) {
        if (!this.userDataPath) {
            this.userDataPath = window.ztools.getPath('userData');
        }
        return this.joinPath(this.userDataPath, fileName || '');
    },
    getTempPath(fileName) {
        return this.joinPath(window.ztools.getPath('temp'), fileName || '');
    },
    getDocumentsPath(fileName) {
        return this.joinPath(window.ztools.getPath('documents'), fileName || '');
    },
    getAppPath(fileName) {
        return this.joinPath(this.getPluginPath(), fileName || '');
    },
    getPluginPath() {
        const distSuffix = '/dist/index.html';
        const { pathname } = window.location;
        if (pathname.endsWith(distSuffix)) {
            return decodeURIComponent(pathname.slice(0, -distSuffix.length));
        }
        return window.ztools.getPath('userData');
    },
    getWorkDirPath(fileName) {
        return this.joinPath(window.runtime().cwd(), fileName || '');
    },
    joinPath(...parts) {
        return window.require('path').join(...parts);
    },
    writeFile(path, data, callback) {
        window.require('fs').writeFile(path, Buffer.from(data), callback);
    },
    readFile(path, encoding, callback) {
        window.require('fs').readFile(path, encoding, (err, contents) => {
            const data = typeof contents === 'string' ? contents : new Uint8Array(contents);
            callback(data, err);
        });
    },
    fileExists(path, callback) {
        const fs = window.require('fs');
        fs.access(path, fs.constants.F_OK, (err) => callback(!err));
    },
    fileExistsSync(path) {
        const fs = window.require('fs');
        try {
            fs.accessSync(path);
            return true;
        } catch (e) {
            return false;
        }
    },
    deleteFile(path, callback) {
        window.require('fs').unlink(path, callback || noop);
    },
    statFile(path, callback) {
        window.require('fs').stat(path, (err, stats) => callback(stats, err));
    },
    mkdir(dir, callback) {
        const fs = window.require('fs');
        const path = window.require('path');
        const stack = [];

        const collect = function (dir, stack, callback) {
            fs.stat(dir, (err) => {
                if (!err) {
                    return callback();
                }

                stack.unshift(dir);
                const newDir = path.dirname(dir);
                if (newDir === dir || !newDir || newDir === '.' || newDir === '/') {
                    return callback();
                }

                collect(newDir, stack, callback);
            });
        };

        const create = function (stack, callback) {
            if (!stack.length) {
                return callback();
            }

            fs.mkdir(stack.shift(), (err) => (err ? callback(err) : create(stack, callback)));
        };

        collect(dir, stack, () => create(stack, callback));
    },
    parsePath(fileName) {
        const path = window.require('path');
        return {
            path: fileName,
            dir: path.dirname(fileName),
            file: path.basename(fileName)
        };
    },
    createFsWatcher(path) {
        return window.require('fs').watch(path, { persistent: false });
    },
    loadConfig(name) {
        return new Promise((resolve, reject) => {
            resolve(window.ztools.db.get(name)?.data);
        });
    },
    saveConfig(_id, data) {
        return new Promise((resolve) => {
            const last = window.ztools.db.get(_id);
            if (last) {
                window.ztools.db.put({ _id, data, _rev: last._rev });
            } else {
                window.ztools.db.put({ _id, data });
            }
            resolve();
        });
    },
    ensureRunnable(path) {},
    preventExit(e) {
        e.returnValue = false;
        return false;
    },
    exit() {
        this.exitRequested = true;
        this.requestExit();
    },
    requestExit() {
        window.ztools.hideMainWindow(true);
    },
    requestRestart() {
        this.restartPending = true;
        this.requestExit();
    },
    cancelRestart() {
        this.restartPending = false;
    },
    setClipboardText(text) {
        return window.ztools.copyText(text);
    },
    getClipboardText() {
        return window.require('electron').clipboard.readText();
    },
    clearClipboardText() {
        try {
            window.require('electron').clipboard.clear();
        } catch (e) {
            // 清除失败时忽略
        }
    },
    quitOnRealQuitEventIfMinimizeOnQuitIsEnabled() {
        return this.platform() === 'darwin';
    },
    minimizeApp() {
        window.ztools.hideMainWindow();
    },
    canDetectOsSleep() {
        return window.runtime().platform !== 'linux';
    },
    updaterEnabled() {
        return false;
    },
    getMainWindow() {},
    resolveProxy(url, callback) {},
    hideApp() {
        window.ztools.hideMainWindow();
    },
    isAppFocused() {
        return false;
    },
    showMainWindow() {
        window.ztools.showMainWindow();
    },
    spawn() {
        return null;
    },
    checkOpenFiles() {
        this.readyToOpenFiles = true;
        if (this.pendingFileToOpen) {
            this.openFile(this.pendingFileToOpen);
            delete this.pendingFileToOpen;
        }
    },
    openFile(file) {
        if (this.readyToOpenFiles) {
            Events.emit('launcher-open-file', file);
        } else {
            this.pendingFileToOpen = file;
        }
    },
    setGlobalShortcuts(appSettings) {
        // zTools 环境下全局快捷键由 zTools 本身管理
        // 无需额外处理
    }
};

Events.on('launcher-exit-request', () => {
    setTimeout(() => Launcher.exit(), 0);
});
Events.on('launcher-minimize', () => setTimeout(() => Events.emit('app-minimized'), 0));
Events.on('launcher-started-minimized', () => setTimeout(() => Launcher.minimizeApp(), 0));
Events.on('start-profile', (data) => StartProfiler.reportAppProfile(data));
Events.on('log', (e) => new Logger(e.category || 'remote-app')[e.method || 'info'](e.message));

window.launcherOpen = (file) => Launcher.openFile(file);
if (window.launcherOpenedFile) {
    logger.info('Open file request', window.launcherOpenedFile);
    Launcher.openFile(window.launcherOpenedFile);
    delete window.launcherOpenedFile;
}
window.ztools.onPluginReady(() => {
    Events.emit('app-ready');
});

Window.prototype.getHost = () => {
    let host;
    let url;
    // zTools 没有 getCurrentBrowserUrl API，从剪贴板获取浏览器 URL
    try {
        url = window.require('electron').clipboard.readText();
        if (url && /^https?:\/\//i.test(url)) {
            host = new URL(url)?.hostname;
            if (host && /[a-zA-Z]/.test(host)) {
                host = host?.split('.').slice(-2).join('.');
            }
        }
    } catch (e) {
        // 忽略解析错误
    }
    return host;
};

window.ztools.onPluginEnter(({ code, type, payload }) => {
    const inputEl = document.querySelector('.open__pass-input');
    const appEl = document.querySelector('.app');
    if (code === 'generate') {
        Launcher.canMini = true;
        const generator = new GeneratorView({
            copy: true,
            noTemplateEditor: false,
            pos: {
                left: '50vw',
                top: '50vh',
                transform: 'translate(-50%, -50%)'
            }
        });
        if (appEl) {
            appEl.style.display = 'none';
        }
        generator.render();
        generator.once('remove', () => {
            if (appEl) {
                appEl.style.display = '';
            }
        });
        generator.once('result', () => {
            if (Launcher.canMini) {
                Launcher.minimizeApp();
            }
        });
        return;
    }
    Launcher.canMini = false;
    document.body.click();
    if (appEl) {
        appEl.style.display = '';
    }
    if (code === 'keepass') {
        // 只有输入框不存在时才激活搜索
        if (inputEl == null) {
            window.ztools.setSubInput((val) => {
                if (val) {
                    document.querySelector('.list__search-field').value = val;
                    Events.emit('add-filter', { text: val });
                }
            }, 'search');
            const host = window.getHost();
            if (host) {
                window.ztools.setSubInputValue(host);
                window.ztools.subInputSelect();
            }
        }
    } else if (code === 'fill') {
        Window.prototype.activeApp = '';
        if (type === 'over') {
            Window.prototype.activeApp = payload?.app?.split('.')[0];
        }
        Events.emit('auto-type');
    }
    Events.emit('main-window-focus');
});
Events.on('app-ready', () =>
    setTimeout(() => {
        Launcher.checkOpenFiles();
        Events.emit('main-window-focus');
    }, 0)
);
export { Launcher };
