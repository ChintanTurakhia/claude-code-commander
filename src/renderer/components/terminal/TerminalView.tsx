import { useEffect, useRef, useCallback } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import { useInstancesStore } from '../../store/instances.store'

interface TerminalViewProps {
  instanceId: string
}

export const TerminalView: React.FC<TerminalViewProps> = ({ instanceId }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const terminalRef = useRef<Terminal | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)
  const fitTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const clearNotification = useInstancesStore((state) => state.clearNotification)

  const handleFit = useCallback(() => {
    // Debounce fit calls to prevent scroll issues
    if (fitTimeoutRef.current) {
      clearTimeout(fitTimeoutRef.current)
    }
    fitTimeoutRef.current = setTimeout(() => {
      if (fitAddonRef.current && terminalRef.current) {
        try {
          fitAddonRef.current.fit()
          window.electronAPI.terminal.resize(
            instanceId,
            terminalRef.current.cols,
            terminalRef.current.rows
          )
        } catch {
          // Ignore fit errors during initialization
        }
      }
    }, 100)
  }, [instanceId])

  useEffect(() => {
    if (!containerRef.current) return

    // Create terminal with neo-brutalist theme
    const terminal = new Terminal({
      fontFamily: 'JetBrains Mono, Fira Code, monospace',
      fontSize: 13,
      lineHeight: 1.2,
      cursorStyle: 'block',
      cursorBlink: true,
      scrollback: 5000,
      theme: {
        background: '#1A1A2E',
        foreground: '#E0E0E0',
        cursor: '#FF6B35',
        cursorAccent: '#1A1A2E',
        selectionBackground: 'rgba(255, 107, 53, 0.3)',
        selectionForeground: '#FFFFFF',
        black: '#1A1A2E',
        red: '#FF0054',
        green: '#00F5A0',
        yellow: '#FFED00',
        blue: '#004E98',
        magenta: '#FF6B35',
        cyan: '#00D4FF',
        white: '#E0E0E0',
        brightBlack: '#4A4A5A',
        brightRed: '#FF4D7D',
        brightGreen: '#00FFAA',
        brightYellow: '#FFF44D',
        brightBlue: '#0066CC',
        brightMagenta: '#FF8855',
        brightCyan: '#00E5FF',
        brightWhite: '#FFFFFF',
      },
    })

    // Add fit addon
    const fitAddon = new FitAddon()
    terminal.loadAddon(fitAddon)

    // Mount terminal
    terminal.open(containerRef.current)

    terminalRef.current = terminal
    fitAddonRef.current = fitAddon

    // Initial fit after a short delay
    setTimeout(handleFit, 50)

    // Subscribe to terminal data from main process
    const unsubData = window.electronAPI.terminal.onData((id, data) => {
      if (id === instanceId) {
        terminal.write(data)
        // Scroll to bottom after writing data
        terminal.scrollToBottom()
      }
    })

    // Handle user input
    const onDataDisposable = terminal.onData((data) => {
      console.log('[Terminal] user typed:', JSON.stringify(data), 'instanceId:', instanceId)
      window.electronAPI.terminal.write(instanceId, data)
      // Clear notification when user types
      clearNotification(instanceId)
    })

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
      handleFit()
    })
    resizeObserver.observe(containerRef.current)

    return () => {
      unsubData()
      onDataDisposable.dispose()
      resizeObserver.disconnect()
      if (fitTimeoutRef.current) {
        clearTimeout(fitTimeoutRef.current)
      }
      terminal.dispose()
    }
  }, [instanceId, handleFit, clearNotification])

  // Focus terminal when clicked
  const handleClick = () => {
    terminalRef.current?.focus()
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[100px] bg-brutal-terminal"
      onClick={handleClick}
    />
  )
}
