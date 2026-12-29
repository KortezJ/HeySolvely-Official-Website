import { DEFAULT_MAC_DOWNLOAD_URL, DESKTOP_DOWNLOAD_URL } from './desktopDownloadDefaults.ts'

export { DESKTOP_DOWNLOAD_URL }
export const MAC_DOWNLOAD_URL = import.meta.env.VITE_MAC_DOWNLOAD_URL?.trim() || DEFAULT_MAC_DOWNLOAD_URL
