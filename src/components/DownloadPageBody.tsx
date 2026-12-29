import AppleIcon from '../AppleIcon.tsx'
import Microsoft from '../MicrosoftIcon.tsx'
import { DEFAULT_MAC_DOWNLOAD_URL, DESKTOP_DOWNLOAD_URL } from '../lib/desktopDownloadDefaults.ts'
import { SeoFaq, SeoFooter, SeoRelated } from './SeoPageLayout.tsx'

export function DownloadPageBody({ platform = null, downloadRequested = false, macUrl = DEFAULT_MAC_DOWNLOAD_URL }: {
  platform?: string | null
  downloadRequested?: boolean
  macUrl?: string
}) {
  const windowsDownloadRequested = platform === 'windows' && downloadRequested
  const macDownloadRequested = platform === 'mac' && downloadRequested

  return (
    <>
      <main id="main" className="download-guide-main">
        <nav className="seo-breadcrumb download-guide-back" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Download</span>
        </nav>

        <header className="download-guide-hero">
          <p className="download-guide-eyebrow">Get started</p>
          <h1>
            {downloadRequested ? 'Install HeySolvely and get set up in minutes.' : 'Download HeySolvely and get set up in minutes.'}
          </h1>
          <p>
            {downloadRequested
              ? 'While your download finishes, follow the installation instructions for your computer below.'
              : "Choose your computer below. We'll walk you through installing the app, opening it for the first time, and giving it the permissions it needs."}
          </p>
          <nav className="download-guide-jump-links" aria-label="Choose your computer">
            <a href="#download-windows"><Microsoft aria-hidden="true" /> Windows</a>
            <a href="#download-mac"><AppleIcon /> Mac</a>
          </nav>
        </header>

        <div className="download-guide-platforms" id="download-options">
          <section id="download-windows" className="download-guide-card" aria-labelledby="download-windows-title">
            <div className="download-guide-card-heading">
              <span className="download-guide-card-icon download-guide-card-icon--windows" aria-hidden="true"><Microsoft /></span>
              <div>
                <p className="download-guide-card-kicker">Windows</p>
                <h2 id="download-windows-title">Install the Windows app</h2>
                <p>Use the installer for the smoothest setup and automatic app shortcut.</p>
              </div>
            </div>

            <ol className="download-guide-steps">
              <li>
                <strong>{windowsDownloadRequested ? 'Wait for the installer to download.' : 'Download the installer.'}</strong>{' '}
                {windowsDownloadRequested ? (
                  <>
                    Your download should start automatically. If it doesn&apos;t,{' '}
                    <a href={DESKTOP_DOWNLOAD_URL} download="HeySolvely-Setup.exe">download the installer again</a>.
                  </>
                ) : 'Select the button below and save the setup file.'}
              </li>
              <li><strong>Open the setup file.</strong> Follow the installation prompts and keep the default options unless you need a different folder.</li>
              <li><strong>Launch HeySolvely.</strong> Open it from the desktop shortcut or Start Menu, then sign in with your account.</li>
              <li><strong>Start your assistant.</strong> Keep the app open, then use the dashboard or overlay when you need help.</li>
            </ol>

            {!windowsDownloadRequested && (
              <a className="download-guide-button download-guide-button--windows" href={DESKTOP_DOWNLOAD_URL} download="HeySolvely-Setup.exe">
                <Microsoft aria-hidden="true" /> Download for Windows
              </a>
            )}
            <p className="download-guide-note">
              If Windows shows a SmartScreen warning while the app is unsigned, choose <strong>More info</strong> and then <strong>Run anyway</strong> only if you downloaded it from this site.
            </p>
          </section>

          <section id="download-mac" className="download-guide-card" aria-labelledby="download-mac-title">
            <div className="download-guide-card-heading">
              <span className="download-guide-card-icon download-guide-card-icon--mac" aria-hidden="true"><AppleIcon /></span>
              <div>
                <p className="download-guide-card-kicker">macOS</p>
                <h2 id="download-mac-title">Install the Mac app</h2>
                <p>The Universal app works on both Intel and Apple Silicon Macs.</p>
              </div>
            </div>

            <ol className="download-guide-steps">
              <li>
                <strong>{macDownloadRequested ? 'Wait for the DMG to download.' : 'Download the DMG.'}</strong>{' '}
                {macDownloadRequested ? (
                  <>
                    Your download should start automatically. If it doesn&apos;t,{' '}
                    <a href={macUrl} download="HeySolvely-macOS.dmg">download the DMG again</a>.
                  </>
                ) : 'Select the button below and wait for the Mac disk image to finish downloading.'}
              </li>
              <li><strong>Move HeySolvely to Applications.</strong> Open the DMG, then drag HeySolvely into your Applications folder.</li>
              <li><strong>Open it the first time.</strong> In Applications, right-click HeySolvely and choose <strong>Open</strong> if macOS asks you to confirm.</li>
              <li><strong>Allow Screen Recording.</strong> If you use screen help, open System Settings → Privacy &amp; Security → Screen Recording and allow HeySolvely.</li>
              <li><strong>Sign in and start.</strong> Return to HeySolvely, sign in, and open the dashboard or overlay.</li>
            </ol>
            <p className="download-guide-note">
              If HeySolvely says <strong>“No question detected on screen,”</strong> open Apple menu → System Settings → Privacy &amp; Security → Screen &amp; System Audio Recording (called <strong>Screen Recording</strong> on older macOS), turn on HeySolvely, then quit with <strong>Command-Q</strong> and reopen it. If HeySolvely is not listed, try <strong>Analyze my screen</strong> once and check this setting again. Keep the question visible and readable on the selected display.
            </p>

            {!macDownloadRequested && (
              <a className="download-guide-button download-guide-button--mac" href={macUrl} download="HeySolvely-macOS.dmg">
                <AppleIcon /> Download for Mac
              </a>
            )}
            <p className="download-guide-note">
              The current Mac build is unsigned while signing is being finalized. If macOS blocks it, use the right-click <strong>Open</strong> option rather than opening it by double-clicking first.
            </p>
          </section>
        </div>

        <section className="download-guide-support" aria-labelledby="download-support-title">
          <div>
            <p className="download-guide-eyebrow">Need help?</p>
            <h2 id="download-support-title">Something not working?</h2>
            <p>
              If the download, installation, sign-in, or permissions do not work as expected,
              contact support and tell us whether you are using Windows or Mac.
            </p>
          </div>
          <a className="download-guide-support-button" href="mailto:support@heysolvely.com?subject=HeySolvely%20download%20help">Ask support</a>
        </section>
        <SeoFaq title="Download and setup questions" faqs={[
          { question: 'Which version should I download?', answer: 'Choose the installer for your operating system. The Mac download is a universal build for Intel and Apple Silicon Macs.' },
          { question: 'Why does screen help need permission?', answer: 'Your operating system may require screen recording permission before the desktop app can capture the question you want to ask about.' },
          { question: 'What if the download does not start?', answer: 'Check your browser downloads and try the matching download button again. Contact support if the installer remains unavailable.' },
        ]} />
        <SeoRelated links={[
          { href: '/features/instant-capture', label: 'Set up Quick Assist' },
          { href: '/features/lecture-transcription', label: 'Explore lecture transcription' },
          { href: '/pricing', label: 'Compare subscription plans' },
        ]} />
      </main>
      <SeoFooter />
    </>
  )
}
