/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        main: '#05050B',
        secondary: '#0D0B18',
        card: '#121020',
        'brand-purple': '#7B2CFF',
        'brand-violet': '#C044FF',
        'brand-blue': '#315CFF',
        'brand-cyan': '#00D9FF',
        'text-primary': '#FFFFFF',
        'text-secondary': '#A1A1AA',
        'border-subtle': '#282238',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #C044FF 0%, #7B2CFF 35%, #315CFF 70%, #00D9FF 100%)',
        'brand-gradient-h': 'linear-gradient(90deg, #7B2CFF 0%, #315CFF 55%, #00D9FF 100%)',
        'neon-radial': 'radial-gradient(circle at center, rgba(123, 44, 255, 0.18) 0%, rgba(0, 217, 255, 0.06) 45%, transparent 70%)',
      },
      boxShadow: {
        'neon-sm': '0 0 18px -4px rgba(123, 44, 255, 0.45), 0 0 12px -4px rgba(0, 217, 255, 0.25)',
        'neon-md': '0 0 32px -6px rgba(123, 44, 255, 0.5), 0 0 24px -6px rgba(0, 217, 255, 0.3)',
        'card-dark': '0 16px 40px -16px rgba(0, 0, 0, 0.85)',
      },
      animation: {
        'pulse-slow': 'pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
