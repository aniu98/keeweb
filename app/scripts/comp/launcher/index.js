let Launcher;

if (window.process && window.process.versions && window.process.versions.electron) {
    Launcher = require('./launcher-electron').Launcher;
}
if (window.ztools) {
    globalThis.Buffer = window.BufferProxy;
    Launcher = require('./launcher-ztools').Launcher;
}

export { Launcher };
