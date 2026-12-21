import { Launcher } from 'comp/launcher';
import { IoFileCache } from 'storage/io-file-cache';
import { IoBrowserCache } from 'storage/io-browser-cache';
import { IoZtoolsCache } from 'storage/io-ztools-cache';

const IoCache = window.ztools ? IoZtoolsCache : Launcher ? IoFileCache : IoBrowserCache;

export { IoCache };
