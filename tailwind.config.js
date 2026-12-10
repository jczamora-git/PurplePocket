/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#9FA1FF",
        secondary: "#B5BAFF",
        accent: "#AEE2FF",
        highlight: "#D9F9DF",
      },
    },
  },
  plugins: [],
};
