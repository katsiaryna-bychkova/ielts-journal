export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#f6f1e8',      // тёплый кремовый фон
        paper: '#fffdf9',      // тёплый белый для карточек
        ink: '#2b2a28',        // тёплый графит вместо чёрного
        moss: '#4a4038',       // тёплый тёмно-коричневый (акцент)
        sage: '#ddd2c2',       // тёплый серо-бежевый
        gold: '#c99a3c',       // тёплое золото
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}