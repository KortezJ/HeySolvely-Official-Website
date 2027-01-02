import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SeoNavbarClient } from './components/SeoNavbarClient'
import { DownloadLinkDialog } from './components/DownloadLinkDialog'
import { DownloadPageBody } from './components/DownloadPageBody'
import { MAC_DOWNLOAD_URL } from './lib/desktopDownload'
import './DownloadPage.css'

export function DownloadPage() {
  const { search, state } = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(search)
  const platform = params.get('platform')
  const showDownloadLink = params.get('send-link') === '1'
  const downloadRequested = (platform === 'windows' || platform === 'mac') && state?.downloadRequested === platform

  useEffect(() => {
    const targetId = platform === 'mac' ? 'download-mac' : platform === 'windows' ? 'download-windows' : null
    if (!targetId) return
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
    return () => window.clearTimeout(timer)
  }, [platform])

  return (
    <div className="search-landing feature-detail-page download-guide-page">
      <SeoNavbarClient />
      <DownloadPageBody platform={platform} downloadRequested={downloadRequested} macUrl={MAC_DOWNLOAD_URL} />
      {showDownloadLink && <DownloadLinkDialog onClose={() => {
        params.delete('send-link')
        const query = params.toString()
        navigate('/download' + (query ? '?' + query : ''), { replace: true })
      }} />}
    </div>
  )
}
