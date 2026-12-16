import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0a0b",
        panel: "#121214",
        panel2: "#17171a",
        line: "#26262b",
        graphite: "#3a3a41",
        blood: "#8f1d22",
        crimson: "#c1272d",
        bone: "#f2f0eb",
        muted: "#a8a49c",
      },
      fontFamily: {
        display: ["Archivo", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
