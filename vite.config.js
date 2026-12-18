import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// The static world has no Vite HTML transform. Give its in-page dialogue
// element one stable module URL, using the same React and SDK as the site.
const dialogueUrl = '/olam-katan/runtime/dialogue-host.js'
const dialogueEntry = 'src/components/olam-katan/DialogueHost.jsx'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      name: 'olam-dialogue-build',
      apply: 'build',
      buildStart() {
        this.emitFile({ type: 'chunk', id: resolve(dialogueEntry), fileName: dialogueUrl.slice(1) })
      },
    },
    {
      name: 'olam-dialogue-preview',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use(dialogueUrl, (_request, response) => {
          response.setHeader('Content-Type', 'text/javascript')
          response.end(`${react.preambleCode.replace('__BASE__', '/')}\nimport('/${dialogueEntry}');`)
        })
      },
    },
    base44({
      // Support for legacy code that imports the base44 SDK with @/integrations, @/entities, etc.
      // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),
    react(),
  ]
});