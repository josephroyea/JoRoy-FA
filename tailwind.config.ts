import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    navy: "#101D35", royal: "#244A73", gold: "#D8A94C", ivory: "#F5F7FA",
    pos: "#248568", neg: "#C45B5B" } } },
  plugins: [],
};
export default config;
