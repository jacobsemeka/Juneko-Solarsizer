import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Geist", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"]
      },
      colors: {
        ink: "#14211b",
        muted: "#637168",
        line: "#dfe6df",
        paper: "#f7f8f3",
        juneko: {
          green: "#0d6b45",
          forest: "#06422b",
          gold: "#efb429",
          blue: "#1769aa"
        }
      },
      boxShadow: {
        panel: "0 18px 45px rgba(20, 33, 27, 0.09)"
      }
    }
  },
  plugins: []
};

export default config;
