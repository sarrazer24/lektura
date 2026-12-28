# Lektura

A reading platform to discover, understand and retain books.

**Live demo:** _add your link here_

## Features
- Discover: curated classics plus Open Library search
- Understand: summaries and key ideas; summarize your own text
- Retain: quizzes with spaced repetition (1, 3, 7, 14, 30 days)
- Personalize: shelf-based recommendations

## How the "AI" works
- Default: extractive summarization (word-frequency sentence scoring) and fill-in-the-blank questions, fully in the browser.
- Optional: Gemini (`gemini-3.5-flash-lite`) with the visitor's own API key, kept in their browser. The server key is an environment variable; no key is stored in this repo.

## AI book quizzes (Vercel only)
Book data and covers come from Open Library. `api/quiz.js` sends it to Gemini; add `GEMINI_API_KEY` in Vercel → Settings → Environment Variables, then redeploy. To run this locally use `npx vercel dev`.

## Run locally
`python -m http.server` then open http://localhost:8000

## Deploy free
- **Vercel:** import the GitHub repo, framework preset "Other", no build command.

Stack: HTML, CSS, vanilla JavaScript.
