# Arday Desk

*Arday* means "student" in Somali. This is a help desk where students ask about fees, exams, admission and documents in English, Somali, Arabic or Kiswahili.

Live: https://arday-desk.vercel.app

It uses [TensorPass AI Connect](https://github.com/tensorpass/aiconnect), so each answer runs on the student's own AI account and the university pays nothing per question.

Hilaal University is not real. The fees, dates and offices are sample data.

## Why a student desk

I work in finance at a university in Nairobi, and before that I was head of examinations. In both jobs a wrong amount or a wrong date causes real trouble for a student, so that is what this project is careful about:

- Fees are calculated in code. The AI only explains the result.
- If the desk can't solve a problem, it writes a short report for the right office and says clearly that nothing has been sent.
- Phone numbers, emails and ID numbers are taken out of that report. The site saves nothing.

My notes on selling this to universities are in [docs/business-case.md](docs/business-case.md).

## Run it

You need Node.js 22 or later.

```bash
npm install
npm start      # http://localhost:7200
npm test
```

To chat, add [AI Wallet](https://tensorpass.app) to your browser and connect an AI account.

## What is missing

- AI Connect has no Somali or Kiswahili, so some chat buttons stay in English on those pages.
- Answers in Somali and Kiswahili are only as good as the AI model the student uses.
- It knows the published rules, not a student's own account.

Built with Claude Opus 5.6, which wrote the code, the tests and the first drafts of the text.

Apache-2.0
