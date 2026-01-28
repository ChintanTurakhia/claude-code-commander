import * as pty from 'node-pty'
import { EventEmitter } from 'events'
import { SpawnOptions, InputPrompt } from '../../shared/types'
import { OutputParser } from './output-parser'

interface PTYProcess {
  id: string
  process: pty.IPty
  sessionId?: string
  parser: OutputParser
}

export class PTYManager extends EventEmitter {
  private processes: Map<string, PTYProcess> = new Map()
  private readonly MAX_INSTANCES = 12

  spawn(instanceId: string, options: SpawnOptions): void {
    if (this.processes.size >= this.MAX_INSTANCES) {
      throw new Error('Maximum instance limit reached (12)')
    }

    if (this.processes.has(instanceId)) {
      throw new Error(`Instance ${instanceId} already exists`)
    }

    const claudeArgs = this.buildClaudeArgs(options)
    const shell = process.platform === 'win32' ? 'powershell.exe' : process.env.SHELL || '/bin/zsh'

    // Resolve working directory - use HOME if not specified or invalid
    let cwd = process.env.HOME || '/'
    if (options.workingDirectory && options.workingDirectory.trim()) {
      // Expand ~ to home directory
      let dir = options.workingDirectory.trim()
      if (dir.startsWith('~')) {
        dir = dir.replace('~', process.env.HOME || '')
      }
      // Only use if it looks like an absolute path
      if (dir.startsWith('/')) {
        cwd = dir
      }
    }

    console.log('[PTY] Spawning shell:', shell)
    console.log('[PTY] Working directory:', cwd)

    // Use login shell (-l) to ensure PATH is loaded from shell profile
    const ptyProcess = pty.spawn(shell, ['-l'], {
      name: 'xterm-256color',
      cols: options.cols || 80,
      rows: options.rows || 24,
      cwd,
      env: {
        ...process.env,
        FORCE_COLOR: '1',
        TERM: 'xterm-256color',
      },
    })

    console.log('[PTY] Shell spawned successfully')

    // After shell starts, automatically run claude command
    const claudeCommand = claudeArgs.length > 0
      ? `claude ${claudeArgs.join(' ')}\n`
      : 'claude\n'

    // Small delay to let shell initialize, then run claude
    setTimeout(() => {
      console.log('[PTY] Writing claude command:', claudeCommand.trim())
      ptyProcess.write(claudeCommand)
    }, 500)

    const parser = new OutputParser()

    ptyProcess.onData((data: string) => {
      this.emit('data', instanceId, data)

      const prompt = parser.parse(data)
      if (prompt) {
        this.emit('inputNeeded', instanceId, prompt)
      }

      // Status change detection
      const stateChange = parser.parseState(data)
      if (stateChange) {
        console.log('[PTY] Status change detected:', instanceId, stateChange.state)
        this.emit('statusChange', instanceId, stateChange)
      }
    })

    ptyProcess.onExit(({ exitCode }) => {
      this.emit('exit', instanceId, exitCode)
      this.processes.delete(instanceId)
    })

    this.processes.set(instanceId, {
      id: instanceId,
      process: ptyProcess,
      sessionId: options.sessionId,
      parser,
    })

    this.emit('spawned', instanceId)
  }

  private buildClaudeArgs(options: SpawnOptions): string[] {
    const args: string[] = []

    if (options.resumeSession && options.sessionId) {
      args.push('-r', options.sessionId)
    } else if (options.continueRecent) {
      args.push('-c')
    }

    // YOLO mode - skip all permission prompts
    if (options.yoloMode) {
      args.push('--dangerously-skip-permissions')
    }

    return args
  }

  write(instanceId: string, data: string): void {
    const proc = this.processes.get(instanceId)
    console.log('[PTY] write called', instanceId, 'proc exists:', !!proc)
    if (proc) {
      proc.process.write(data)
    }
  }

  resize(instanceId: string, cols: number, rows: number): void {
    const proc = this.processes.get(instanceId)
    if (proc) {
      proc.process.resize(cols, rows)
    }
  }

  kill(instanceId: string): void {
    const proc = this.processes.get(instanceId)
    if (proc) {
      proc.process.kill()
      this.processes.delete(instanceId)
      this.emit('killed', instanceId)
    }
  }

  killAll(): void {
    for (const [id] of this.processes) {
      this.kill(id)
    }
  }

  getActiveCount(): number {
    return this.processes.size
  }

  hasInstance(instanceId: string): boolean {
    return this.processes.has(instanceId)
  }
}

export const ptyManager = new PTYManager()
