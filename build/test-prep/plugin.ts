import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { examDirectory, prepPath } from '../../src/lib/examDirectory.ts'
import { renderPrep } from './page.tsx'

const templateFile = 'test-prep/index.html'

export function testPrepPages(): Plugin {
  return {
    name: 'solvely-test-prep-pages',
    enforce: 'post',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname.replace(/\/+$/, '')
        if (path === prepPath() || examDirectory.some(exam => prepPath(exam.slug) === path)) {
          req.url = path + '/index.html' + url.search
        } else if (path.startsWith(prepPath() + '/') && !path.endsWith('/index.html')) {
          res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Exam guide not found.')
          return
        }
        next()
      })
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0].replace(/\/+$/, '')
        if (path !== prepPath() && !path?.startsWith(prepPath() + '/')) return next()
        const exam = examDirectory.find(item => prepPath(item.slug) === path)
        if (!exam && path !== prepPath()) {
          res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Exam guide not found.')
          return
        }
        try {
          const template = await readFile(resolve(server.config.root, templateFile), 'utf8')
          const html = await server.transformIndexHtml('/' + templateFile, renderPrep(template, exam?.slug))
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
        } catch (error) {
          next(error)
        }
      })
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const asset = bundle[templateFile]
        if (asset?.type !== 'asset' || typeof asset.source !== 'string' || !asset.source.includes('<!--prep-body-->') || !asset.source.includes('<!--prep-head-->')) {
          this.error('Missing test prep HTML template')
        }
        const template = asset.source
        asset.source = renderPrep(template)
        for (const exam of examDirectory) {
          this.emitFile({ type: 'asset', fileName: 'test-prep/' + exam.slug + '/index.html', source: renderPrep(template, exam.slug) })
        }
      },
    },
  }
}
