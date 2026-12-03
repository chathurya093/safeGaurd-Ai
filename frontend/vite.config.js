import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { spawn, execSync } from 'node:child_process'
import path from 'node:path'
import http from 'node:http'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function checkBackendHealth(port = 8000) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/api/health`, { timeout: 1500 }, (res) => {
      resolve(res.statusCode === 200)
    })
    req.on('error', () => resolve(false))
    req.on('timeout', () => {
      req.destroy()
      resolve(false)
    })
  })
}

function backendAutoStartPlugin() {
  let backendProc = globalThis.__safeguard_backend_proc || null

  const startBackend = async () => {
    const isAlive = await checkBackendHealth(8000)
    if (isAlive) {
      return true
    }

    if (backendProc && !backendProc.killed) {
      // Process already spawned, wait a bit
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 500))
        if (await checkBackendHealth(8000)) return true
      }
      return false
    }

    const backendDir = path.resolve(__dirname, '../backend')
    const venvPythonWin = path.join(backendDir, 'venv', 'Scripts', 'python.exe')
    const venvPythonUnix = path.join(backendDir, 'venv', 'bin', 'python')

    let pythonCmd = 'python'
    if (fs.existsSync(venvPythonWin)) {
      pythonCmd = venvPythonWin
    } else if (fs.existsSync(venvPythonUnix)) {
      pythonCmd = venvPythonUnix
    }

    console.log(`\x1b[36m[SafeGuard]\x1b[0m Auto-launching FastAPI backend (${pythonCmd})...`)

    backendProc = spawn(pythonCmd, ['-m', 'uvicorn', 'main:app', '--reload', '--host', '127.0.0.1', '--port', '8000'], {
      cwd: backendDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false,
    })

    globalThis.__safeguard_backend_proc = backendProc

    backendProc.stdout.on('data', (d) => {
      const line = d.toString().trim()
      if (line) console.log(`\x1b[32m[FastAPI]\x1b[0m ${line}`)
    })

    backendProc.stderr.on('data', (d) => {
      const line = d.toString().trim()
      if (line) console.log(`\x1b[33m[FastAPI]\x1b[0m ${line}`)
    })

    backendProc.on('error', (err) => {
      console.error(`\x1b[31m[FastAPI Error]\x1b[0m ${err.message}`)
    })

    backendProc.on('exit', (code) => {
      console.log(`\x1b[33m[SafeGuard]\x1b[0m Backend process exited (code ${code})`)
      backendProc = null
      globalThis.__safeguard_backend_proc = null
    })

    // Poll until FastAPI is responding
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 500))
      if (await checkBackendHealth(8000)) {
        console.log('\x1b[32m[SafeGuard]\x1b[0m FastAPI Backend is ONLINE at http://127.0.0.1:8000 !')
        return true
      }
    }
    return false
  }

  globalThis.__safeguard_start_backend = startBackend

  const cleanup = () => {
    if (backendProc && !backendProc.killed) {
      console.log('\x1b[33m[SafeGuard]\x1b[0m Shutting down spawned backend process...')
      try {
        if (process.platform === 'win32') {
          execSync(`taskkill /pid ${backendProc.pid} /T /F`, { stdio: 'ignore' })
        } else {
          backendProc.kill('SIGTERM')
        }
      } catch {}
      backendProc = null
      globalThis.__safeguard_backend_proc = null
    }
  }

  if (!globalThis.__safeguard_cleanup_registered) {
    process.on('exit', cleanup)
    process.on('SIGINT', () => { cleanup(); process.exit(); })
    process.on('SIGTERM', () => { cleanup(); process.exit(); })
    globalThis.__safeguard_cleanup_registered = true
  }

  return {
    name: 'safeguard-backend-autostart',
    configureServer(server) {
      // Direct local file stream for /outputs/ so inspection photos never fail even if Python backend is busy
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/outputs/')) {
          const rawName = req.url.replace('/outputs/', '').split('?')[0]
          const backendFile = path.resolve(__dirname, '../backend/outputs', rawName)
          const publicFile = path.resolve(__dirname, 'public/outputs', rawName)
          const target = fs.existsSync(backendFile) ? backendFile : (fs.existsSync(publicFile) ? publicFile : null)
          if (target) {
            res.setHeader('Content-Type', rawName.endsWith('.png') ? 'image/png' : 'image/jpeg')
            fs.createReadStream(target).pipe(res)
            return
          }
        }
        next()
      })

      // Auto-start backend as soon as Vite dev server starts
      startBackend()

      // Endpoint to wake backend on demand if frontend detects it offline
      server.middlewares.use(async (req, res, next) => {
        if (req.url === '/api/__wake_backend') {
          const healthy = await startBackend()
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: healthy, status: healthy ? 'healthy' : 'failed' }))
          return
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), backendAutoStartPlugin()],
  server: {
    host: '0.0.0.0', // Accessible via http://localhost:5173, http://127.0.0.1:5173, and LAN
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
        timeout: 300000,
        configure: (proxy) => {
          proxy.on('error', () => {
            // If proxy gets connection refused, ensure backend is starting
            if (globalThis.__safeguard_start_backend) {
              globalThis.__safeguard_start_backend()
            }
          })
        },
      },
      '/outputs': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
        timeout: 300000,
      },
    },
  },
})

