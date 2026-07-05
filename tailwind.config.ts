import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12151a",
        paper: "#f7f6f2",
        accent: "#2f6f4f",
        accentSoft: "#e4efe8",
        rose: "#a8455a",
        roseSoft: "#f6e6e9",
      },
    },
  },
  plugins: [],
};
export default config;
