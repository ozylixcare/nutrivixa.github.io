import { build } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
const [{ output }] = await build({
  configFile: false,
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    lib: { entry: 'admin/main.jsx', formats: ['iife'], name: 'NutrivixaDemo' },
  },
})
const logo =
  'data:image/webp;base64,' +
  readFileSync('public/brand/logo.webp').toString('base64')
const js = output
  .find((x) => x.type === 'chunk')
  .code.replace(/\/(?:brand\/logo\.webp)/g, logo)
  .replaceAll('</script', '<\\/script')
const css = output.find((x) => x.fileName.endsWith('.css')).source
writeFileSync(
  'Nutrivixa-Admin-Demo.html',
  readFileSync('admin/index.html', 'utf8').replace(
    '<script type="module" src="./main.jsx"></script>',
    () => '<style>' + css + '</style><script>' + js + '</script>',
  ),
)
