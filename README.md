# Amfani Noma

A Hausa-first farming assistant for smallholder farmers in Kafin Hausa, Jigawa State.

- Chat in Hausa or English about pests, planting times and selling (Groq API)
- Seasonal cropping calendar for millet, sorghum, groundnut, rice and cowpea
- Market timing tips to help farmers avoid selling cheaply at harvest
- Voice input on browsers that support it

## Run locally

Needs Node.js 20 or newer.

    npm install
    cp .env.example .env      # then paste your Groq key into .env
    npm run dev               # http://localhost:3000

## Deploy (Render web service)

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment variable: `GROQ_API_KEY`
