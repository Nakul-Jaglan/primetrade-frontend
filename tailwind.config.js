/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                montserrat: ['var(--font-montserrat)', 'sans-serif'],
            },
            colors: {
                'bg-primary': '#0a0e27',
                'bg-secondary': '#141829',
                'bg-tertiary': '#1e2442',
                'text-primary': '#f5f7fa',
                'text-secondary': '#a8aec4',
                'text-tertiary': '#7a8096',
                'accent-primary': '#4a90e2',
                'accent-primary-hover': '#3a75c4',
                'accent-secondary': '#5b9eeb',
                'success': '#52d273',
                'warning': '#ffa94d',
                'danger': '#ff6b6b',
                'neutral': '#3a4458',
            },
        },
    },
    plugins: [],
};
