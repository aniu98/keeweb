import { IoFileCache } from 'storage/io-file-cache';

// zTools 的 LMDB 附件接口对同一 id 只能写入一次（重复写入返回 conflict，
// 且删除文档不会清理附件），所以缓存复用文件缓存实现，只把结果转成 ArrayBuffer
const IoZtoolsCache = function (config) {
    this.io = new IoFileCache(config);
    this.logger = config.logger;
};

Object.assign(IoZtoolsCache.prototype, {
    save(id, data, callback) {
        this.io.save(id, data, callback);
    },

    load(id, callback) {
        this.io.load(id, (err, data) => {
            if (callback) {
                callback(err, data ? data.buffer : undefined);
            }
        });
    },

    remove(id, callback) {
        this.io.remove(id, callback);
    }
});

export { IoZtoolsCache };
