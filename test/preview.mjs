// Serve the actual production files on a free loopback port. No running
// development server, external network or hardcoded test port is required.
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { listen } from '../server.mjs'

await mkdir('.test', { recursive: true })
const server = listen()
await once(server, 'listening')
server.unref()
export const base = 'http://127.0.0.1:' + server.address().port
export const widths = [320, 375, 390, 768, 1024, 1280, 1440]
