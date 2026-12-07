// NOTE: Tailwind v4 is CSS-first — this file is kept for IDE type hints only.
// All theme configuration is in src/app/globals.css inside @theme {}
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
}

export default config
