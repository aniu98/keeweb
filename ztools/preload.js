window.require = (req) => {
    if(req == "electron"){
        return {
            ...require(req),
            remote:{
                app:{
                    getMainWindow:()=>{
                        return {
                            focus: ()=>{
                                window.ztools.showMainWindow();
                            }
                        }
                    }
                }
            }
        }
    }
    return require(req)
}
window.BufferProxy = Buffer
window.runtime = () => process;

// Electron 32+ 移除了 File.path，这里用 webUtils 还原，
// 否则打开的文件拿不到路径，只能存在应用内缓存里而无法写回磁盘
try {
    const { webUtils } = require('electron')
    if (webUtils && typeof webUtils.getPathForFile === 'function' && !('path' in File.prototype)) {
        Object.defineProperty(File.prototype, 'path', {
            configurable: true,
            get() {
                try {
                    return webUtils.getPathForFile(this) || undefined
                } catch (e) {
                    return undefined
                }
            }
        })
    }
} catch (e) {
    // 旧版本 Electron 自带 File.path，忽略
}
