# Claude Code Commander

A desktop application to command and control up to 12 Claude Code CLI instances simultaneously. Built with Electron and React, featuring a neo-brutalist design.

![Claude Code Commander](https://img.shields.io/badge/Electron-33+-blue) ![React](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## Features

- **Multi-Instance Management**: Run up to 12 Claude Code instances in parallel
- **Real-Time Status Indicators**: Visual status for each instance (thinking, needs input, ready)
- **Click-to-Navigate**: Click status indicators in the header to jump to any instance
- **Input Notifications**: Native OS notifications when Claude needs your attention
- **Session Persistence**: Save and restore sessions across app restarts
- **YOLO Mode**: Toggle `--dangerously-skip-permissions` for faster workflows
- **Directory Picker**: Browse for directories with native file dialog + recent directories list
- **Neo-Brutalist UI**: Bold, modern design with hard shadows and vibrant colors

## Screenshot

```
┌─────────────────────────────────────────────────────────────┐
│  CLAUDE COMMANDER  [2/12]  [■][■][□]...    [+ ADD INSTANCE] │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐                         │
│  │ Instance 1   │  │ Instance 2   │                         │
│  │              │  │              │                         │
│  │  > claude    │  │  > claude    │                         │
│  │              │  │              │                         │
│  └──────────────┘  └──────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

## Status Indicators

| Color | Status | Description |
|-------|--------|-------------|
| 🟦 Blue (pulsing) | Thinking | Claude is processing your request |
| 🟨 Yellow (pulsing) | Needs Input | Claude is waiting for permission/response |
| 🟩 Green | Ready | Claude is idle, ready for input |
| ⬜ Gray | Inactive | Instance has stopped |

## Installation

```bash
# Clone the repository
git clone https://github.com/chintanturakhia/claude-code-commander.git
cd claude-code-commander

# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build
```

## Requirements

- Node.js 18+
- Claude Code CLI installed and available in PATH (`claude` command)
- macOS, Windows, or Linux

## Tech Stack

- **Electron** - Cross-platform desktop framework
- **React 18** - UI library
- **TypeScript** - Type safety
- **Zustand** - State management
- **xterm.js** - Terminal emulator
- **node-pty** - Pseudo-terminal for spawning processes
- **Tailwind CSS** - Styling
- **electron-store** - Persistent storage

## Project Structure

```
src/
├── main/           # Electron main process
│   ├── ipc/        # IPC handlers
│   ├── storage/    # Session persistence
│   └── terminal/   # PTY management & output parsing
├── preload/        # Electron preload scripts
├── renderer/       # React frontend
│   ├── components/ # UI components
│   ├── store/      # Zustand store
│   └── styles/     # Global styles
└── shared/         # Shared types & constants
```

## Development

```bash
# Start development server with hot reload
npm run dev

# Type check
npm run typecheck

# Lint
npm run lint

# Build for current platform
npm run build
```

## License

MIT
