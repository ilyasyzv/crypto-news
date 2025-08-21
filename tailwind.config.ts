import type { Config } from "tailwindcss"
import * as tailwindAnimate from "tailwindcss-animate"

const config: Config = {
  darkMode: ["class", ".dark"],
  content: ["./src/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [tailwindAnimate],
}

export default config
