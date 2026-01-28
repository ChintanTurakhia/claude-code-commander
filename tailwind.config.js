/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{js,ts,jsx,tsx,html}'],
  theme: {
    extend: {
      colors: {
        'brutal-orange': '#FF6B35',
        'brutal-blue': '#004E98',
        'brutal-yellow': '#FFED00',
        'brutal-green': '#00F5A0',
        'brutal-pink': '#FF0054',
        'brutal-red': '#FF0000',
        'brutal-cream': '#FFFEF0',
        'brutal-black': '#0D0D0D',
        'brutal-terminal': '#1A1A2E',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        heading: ['Space Mono', 'JetBrains Mono', 'monospace'],
        body: ['Inter', 'SF Pro', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'brutal-sm': '2px 2px 0px #0D0D0D',
        'brutal-md': '4px 4px 0px #0D0D0D',
        'brutal-lg': '6px 6px 0px #0D0D0D',
        'brutal-xl': '8px 8px 0px #0D0D0D',
      },
      borderWidth: {
        '3': '3px',
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
