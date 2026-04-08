/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // ANEX HUB Brand Colors
                navy: {
                    DEFAULT: '#0B1C2D',
                    50: '#1a3a5c',
                    100: '#163047',
                    200: '#122638',
                    300: '#0e1c29',
                    400: '#0B1C2D',
                    500: '#091720',
                    600: '#071114',
                    700: '#050c0d',
                    800: '#030607',
                    900: '#010203',
                },
                mint: {
                    DEFAULT: '#2DD4BF',
                    50: '#d5f5f0',
                    100: '#b8efe6',
                    200: '#9be9dc',
                    300: '#7ee3d2',
                    400: '#4addc9',
                    500: '#2DD4BF',
                    600: '#25b3a0',
                    700: '#1d9282',
                    800: '#157163',
                    900: '#0d5045',
                },
                sky: {
                    DEFAULT: '#38BDF8',
                    50: '#e0f4fe',
                    100: '#bae8fd',
                    200: '#7dd5fc',
                    300: '#38BDF8',
                    400: '#0ea5e9',
                    500: '#0284c7',
                    600: '#0369a1',
                    700: '#075985',
                    800: '#0c4a6e',
                    900: '#0a3d5c',
                },
            },
        },
    },
    plugins: [],
}
