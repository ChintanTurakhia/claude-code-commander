export type InstanceStatus = 'idle' | 'running' | 'waiting_input' | 'error' | 'stopped'

export interface Instance {
  id: string
  name: string
  workingDirectory: string
  sessionId?: string
  status: InstanceStatus
  createdAt: string
  lastActiveAt: string
}

export interface InstanceConfig {
  name: string
  workingDirectory: string
  resumeSessionId?: string
  yoloMode?: boolean
}

export interface SpawnOptions {
  workingDirectory?: string
  resumeSession?: boolean
  sessionId?: string
  continueRecent?: boolean
  yoloMode?: boolean
  cols?: number
  rows?: number
}

export interface InputPrompt {
  type: 'permission' | 'question' | 'confirmation' | 'general'
  message: string
  timestamp: string
}

export interface StoredSession {
  instanceId: string
  name: string
  claudeSessionId?: string
  workingDirectory: string
  createdAt: string
  lastActiveAt: string
}

// Display status for header indicators
export type DisplayStatus = 'thinking' | 'needs_input' | 'done' | 'inactive'

// Output state from terminal parsing
export type OutputState = 'processing' | 'ready' | 'waiting_input' | 'unknown'

export interface StateChange {
  state: OutputState
  timestamp: string
}
