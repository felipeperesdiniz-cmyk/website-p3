/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#00E5A0',
          dark: '#00B87A',
          light: '#33FFBA',
        },
        accent: {
          DEFAULT: '#7B5CFA',
          light: '#A48BFC',
        },
        bg: {
          DEFAULT: '#0A0A0F',
          card: '#111118',
          elevated: '#1A1A25',
          input: '#1E1E2C',
        },
        content: {
          primary: '#F0F0FF',
          secondary: '#8888AA',
          muted: '#555570',
        },
        border: {
          DEFAULT: '#2A2A3A',
          focus: '#00E5A0',
        },
        status: {
          green: '#00E5A0',
          yellow: '#FFD166',
          red: '#FF4D6A',
          blue: '#4DA6FF',
          orange: '#FF8C42',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #00E5A0, #7B5CFA)',
        'gradient-card': 'linear-gradient(135deg, #1A1A25, #111118)',
        'gradient-hero': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0,229,160,0.15), transparent)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(0,229,160,0)' },
          '50%': { boxShadow: '0 0 20px 4px rgba(0,229,160,0.25)' },
        },
      },
    },
  },
  plugins: [],
};
