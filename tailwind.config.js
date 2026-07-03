/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f5ff',
          100: '#e0ebff',
          200: '#c7dcff',
          300: '#9ec1ff',
          400: '#6b9cff',
          500: '#3b71fe',
          600: '#2550f4',
          700: '#1c3ddf',
          800: '#1e33b4',
          900: '#1d2f8f',
        },
        dark: {
          50: '#f6f6f9',
          100: '#ececf3',
          200: '#d5d6e3',
          300: '#b1b4cb',
          400: '#868aa9',
          500: '#64688c',
          600: '#4e5173',
          700: '#3e405d',
          800: '#1e2030',
          900: '#12131e',
          950: '#0a0a10',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
