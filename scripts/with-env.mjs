import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
if (existsSync('.env.local')) process.loadEnvFile('.env.local')
const [command, ...args] = process.argv.slice(2)
const child = spawn(resolve('node_modules/.bin', command), args, { stdio: 'inherit', env: process.env })
child.on('exit', code => process.exit(code ?? 1))
