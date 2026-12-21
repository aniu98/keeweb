import { StorageBase } from 'storage/storage-base';

class StorageZtools extends StorageBase {
    name = 'ztools';
    enabled = true;
    system = true;
    cacheName = 'file-attachment';
    init() {}

    save(id, opts, data, callback) {
        const file = Buffer.from(data);
        // 安全删除，兼容 zTools 的 CouchDB 式 API
        const existing = window.ztools.db.get(id);
        if (existing) {
            window.ztools.db.remove(existing);
        }
        window.ztools.db.postAttachment(id, file, 'text/plain');
        return callback && callback();
    }

    load(id, opts, callback) {
        const data = window.ztools.db.getAttachment(id);
        if (data) {
            return callback && callback(null, data.buffer);
        }
        return callback && callback();
    }

    remove(id, opts, callback) {
        const existing = window.ztools.db.get(id);
        if (existing) {
            window.ztools.db.remove(existing);
        }
        return callback && callback();
    }
}

export { StorageZtools };
