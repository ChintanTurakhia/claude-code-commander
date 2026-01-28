import { InputPrompt, OutputState, StateChange } from '../../shared/types'

export class OutputParser {
  private buffer: string = ''
  private lastState: OutputState = 'unknown'

  private readonly PERMISSION_PATTERNS = [
    /Claude wants to (read|write|execute|access)/i,
    /Allow Claude to/i,
    /\[y\/n\]/i,
    /\(yes\/no\)/i,
    /Permission required/i,
    /Do you want to allow/i,
    /Allow\?/i,
    /Approve\?/i,
  ]

  private readonly QUESTION_PATTERNS = [
    /\?\s*$/,
    /What would you like/i,
    /Please (provide|specify|enter)/i,
    /Enter your/i,
    /How should I/i,
    /Would you like/i,
  ]

  // Patterns indicating Claude is ready for input
  private readonly READY_PATTERNS = [
    />\s*$/m, // Claude's prompt character
    /What would you like to work on\?/i, // Initial ready message
    /How can I help/i,
    /What can I help you with/i,
    /╭─/m, // Claude's box drawing characters at start of prompt
  ]

  // Patterns indicating Claude is processing/working
  private readonly PROCESSING_PATTERNS = [
    /⠋|⠙|⠹|⠸|⠼|⠴|⠦|⠧|⠇|⠏/, // Unicode spinners (Braille dots)
    /◐|◓|◑|◒/, // Alternative spinners
    /⣾|⣽|⣻|⢿|⡿|⣟|⣯|⣷/, // More spinner variants
    /Thinking/i,
    /Reading/i,
    /Writing/i,
    /Searching/i,
    /Analyzing/i,
    /Processing/i,
    /Running/i,
    /Executing/i,
    /Compiling/i,
    /Installing/i,
    /Fetching/i,
    /Loading/i,
  ]

  parse(data: string): InputPrompt | null {
    const cleanData = this.stripAnsi(data)
    this.buffer += cleanData

    if (this.buffer.length > 10000) {
      this.buffer = this.buffer.slice(-5000)
    }

    for (const pattern of this.PERMISSION_PATTERNS) {
      if (pattern.test(cleanData)) {
        return {
          type: 'permission',
          message: this.extractContext(cleanData, pattern),
          timestamp: new Date().toISOString(),
        }
      }
    }

    for (const pattern of this.QUESTION_PATTERNS) {
      if (pattern.test(cleanData)) {
        return {
          type: 'question',
          message: cleanData.trim().slice(-200),
          timestamp: new Date().toISOString(),
        }
      }
    }

    return null
  }

  private stripAnsi(str: string): string {
    return str.replace(
      // eslint-disable-next-line no-control-regex
      /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g,
      ''
    )
  }

  private extractContext(buffer: string, pattern: RegExp): string {
    const match = buffer.match(pattern)
    if (match) {
      const idx = buffer.indexOf(match[0])
      return buffer.slice(Math.max(0, idx - 50), Math.min(buffer.length, idx + match[0].length + 50)).trim()
    }
    return buffer.slice(-100).trim()
  }

  clearBuffer(): void {
    this.buffer = ''
  }

  parseState(data: string): StateChange | null {
    const cleanData = this.stripAnsi(data)

    // Check for permission/question patterns (waiting_input) - highest priority
    for (const pattern of this.PERMISSION_PATTERNS) {
      if (pattern.test(cleanData)) {
        if (this.lastState !== 'waiting_input') {
          this.lastState = 'waiting_input'
          return { state: 'waiting_input', timestamp: new Date().toISOString() }
        }
        return null
      }
    }

    // Check processing patterns next - Claude is doing something
    for (const pattern of this.PROCESSING_PATTERNS) {
      if (pattern.test(cleanData)) {
        if (this.lastState !== 'processing') {
          this.lastState = 'processing'
          return { state: 'processing', timestamp: new Date().toISOString() }
        }
        return null
      }
    }

    // Check ready patterns - Claude is idle/waiting
    for (const pattern of this.READY_PATTERNS) {
      if (pattern.test(cleanData)) {
        if (this.lastState !== 'ready') {
          this.lastState = 'ready'
          return { state: 'ready', timestamp: new Date().toISOString() }
        }
        return null
      }
    }

    return null
  }
}
