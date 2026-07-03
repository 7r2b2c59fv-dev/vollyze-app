import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        court: {
          50: "#f8fbff",
          100: "#edf6ff",
          700: "#1262a3",
          900: "#0c3151"
        },
        line: "#d6dee8"
      }
    }
  },
  plugins: []
};

export default config;
