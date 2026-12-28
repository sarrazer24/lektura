# 📚 Lektura

**A cozy online library that helps you discover books, understand them and remember what you read.**

**[Live demo →](https://lektura.vercel.app/)**

## Features

- **Discover:** browse classics on virtual shelves, or search Open Library for any book, with covers
- **Understand:** open a book to read its summary or description
- **Test yourself:** built-in quizzes for six classics, and AI-generated quizzes for other books in English, French or Arabic
- **Remember:** spaced review brings questions back after 1, 3, 7, 14 and 30 days; missed ones return immediately
- **Study your own text:** turn a chapter or notes into a summary and quiz
- **Personal shelf:** saved books and simple tag-based recommendations, no account needed

## How it works

```mermaid
flowchart LR
  B[Browser] -->|search, covers| O[Open Library]
  B -->|book ID, language| F[Vercel function]
  F -->|book data| O
  F -->|prompt| G[Gemini]
```

| Task | Method |
|---|---|
| Book quizzes | Gemini (`gemini-3.5-flash-lite`) through `api/quiz.js` |
| Study a text, default | In-browser extractive NLP: word-frequency sentence scoring and fill-in-the-blank questions |
| Study a text, optional | Gemini with the visitor's own API key, stored in their browser |

## Design choices for the AI endpoint

- The server API key is an environment variable and never reaches the browser.
- The endpoint accepts only an Open Library ID and a language. Book data is fetched server-side, so visitors can't send free-form prompts.
- Book descriptions are marked as untrusted data in the prompt, which reduces but doesn't eliminate prompt-injection risk.
- The model is told to decline books it doesn't know rather than invent details.
- Successful quizzes are cached on the CDN to save free-tier quota.

## Limitations

AI quizzes can contain mistakes, especially for lesser-known books. The endpoint has no rate limiting of its own. Shelf and review progress stay in one browser.

## Run locally

```bash
git clone https://github.com/sarrazer24/lektura.git
cd lektura
echo "GEMINI_API_KEY=your_key" > .env.local
npx vercel dev
```

## Stack

HTML, CSS, vanilla JavaScript, Vercel serverless functions, Gemini API, Open Library API.