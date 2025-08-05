/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#1E2A38',
          light: '#2B3E4E',
          dark: '#121E2B',
        },
        foundry: {
          100: '#e5e7eb',
          400: '#94a3b8',
          600: '#334155',
          700: '#374151',
          800: '#23272f',
          900: '#1a1a1a',
        },
        border: '#344B5E',
        accent: {
          400: '#4FB9E8', // blue
          500: '#00ADEF', // cyan
          600: '#3AAFA9', // teal
          700: '#007C91', // hover
          900: '#1a202c', // dark shade
        },
        warning: {
          400: '#FFB836', // yellow
          700: '#F3722C', // orange
          900: '#F94144', // red
        },
        success: {
          400: '#90BE6D',
          700: '#68a357',
          900: '#2d5012',
        },
        text: {
          DEFAULT: '#E1E1E1',
          dim: '#A0AEC0',
          highlight: '#DDE6F2',
        },
        white: '#FFFFFF',
        error: {
          400: '#F94144', // red
          700: '#dc2626', // darker red
          900: '#991b1b', // darkest red
        },
      },
      borderRadius: {
        'sm': '2px',
        'md': '4px',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'sans-serif'],
        mono: ['Fira Code', 'Menlo', 'monospace'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
} 