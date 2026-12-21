const IoZtoolsCache = function (config) {
    this.basePath = null;
    this.cacheName = 'file-' + config.cacheName;
    this.logger = config.logger;
};

Object.assign(IoZtoolsCache.prototype, {
    save(id, data, callback) {
        const file = Buffer.from(data);
        // 安全删除，兼容 zTools 的 CouchDB 式 API
        const existing = window.ztools.db.get(id);
        if (existing) {
            window.ztools.db.remove(existing);
        }
        const res = window.ztools.db.postAttachment(id, file, 'text/plain');
        this.logger.debug('cache saved', id, res);
        return callback && callback();
    },

    load(id, callback) {
        const data = window.ztools.db.getAttachment(id);
        if (data) {
            return callback && callback(null, data.buffer);
        }
        return callback && callback();
    },

    remove(id, callback) {
        const existing = window.ztools.db.get(id);
        if (existing) {
            window.ztools.db.remove(existing);
        }
        return callback && callback();
    }
});

export { IoZtoolsCache };
