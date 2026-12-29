const http = require('node:http')
const os = require('node:os')
const fs = require('node:fs')
const path = require('node:path')

const lan = process.argv.includes('--lan')
const port = Number(process.env.PORT || 5173)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
}
const files = new Set([
  'index.html', 'app.js', 'counter.js', 'style.css',
  'assets/piano.webp', 'assets/piano-small.webp', 'assets/mark.svg', 'assets/manrope.woff2', 'assets/manrope-license.txt',
  'assets/motion/motion.css', 'assets/motion/motion.js'
])

http.createServer((req, res) => {
  const file = req.url.split('?')[0].slice(1) || 'index.html'
  if (!files.has(file) || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404).end()
    return
  }
  fs.readFile(path.join(__dirname, file), (error, data) => {
    if (error) return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': types[path.extname(file)], 'Cache-Control': 'no-cache' })
    res.end(data)
  })
}).listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log('本机打开 http://127.0.0.1:' + port)
  if (lan) {
    for (const info of Object.values(os.networkInterfaces()).flat()) {
      if (info.family === 'IPv4' && !info.internal) console.log('同一网络打开 http://' + info.address + ':' + port)
    }
  }
})
