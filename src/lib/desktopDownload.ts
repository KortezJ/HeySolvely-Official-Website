export const DESKTOP_DOWNLOAD_URL =
  'https://github.com/KortezJ/HeySolvely-Desktop/releases/download/latest/HeySolvely-Setup.exe'

export const MAC_DOWNLOAD_URL =
  import.meta.env.VITE_MAC_DOWNLOAD_URL?.trim() ||
  'https://github.com/KortezJ/HeySolvely-Desktop/releases/download/latest/HeySolvely-macOS.dmg'
