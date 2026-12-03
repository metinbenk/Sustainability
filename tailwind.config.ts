import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        abyss: "#07121c",
        lagoon: "#0c4a4e",
        aqua: "#2bb8a8",
        fog: "#e8eef1",
        panel: "#f5f8fa",
        ink: "#0b1a22",
        muted: "#2f414d",
        amber: "#d4a017",
        // legacy MVP aliases
        spruce: "#0c4a4e",
        moss: "#1a6b68",
        sand: "#dce4e8",
        mist: "#eef3f5",
        clay: "#c45d4a",
        slate: "#2f414d",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "sans-serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
