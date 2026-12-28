# Expense Tracker

A responsive personal expense tracker built with React 19, TypeScript, Vite and
Tailwind CSS v4. Transactions and theme preference persist to `localStorage`.

## Features

- **Dashboard** — total income, expenses and balance, a 6-month income vs.
  expenses chart, an expense breakdown by category, and a recent transactions
  list.
- **Transactions** — add, edit and delete income/expense transactions with
  form validation, search, type/category filtering, sorting and a delete
  confirmation dialog.
- **Categories** — 15 predefined income and expense categories, each with a
  distinct color and icon.
- **Light & dark themes**, a desktop sidebar, a mobile bottom navigation bar,
  and realistic seeded sample data on first launch.

## Getting started

```bash
npm install
npm run dev
```

The app runs at the URL Vite prints (defaults to `http://localhost:5173`).

## Available scripts

| Script             | Description                                  |
| ------------------ | --------------------------------------------- |
| `npm run dev`       | Start the Vite dev server                     |
| `npm run build`      | Type-check and build for production (`dist/`) |
| `npm run preview`    | Preview the production build locally          |
| `npm run lint`       | Run ESLint                                     |
| `npm run test`       | Run the test suite once                        |
| `npm run test:watch` | Run the test suite in watch mode               |

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Vitest ·
React Testing Library · ESLint

## Data persistence

Transactions and the selected theme are stored in the browser's
`localStorage` under the `expense-tracker:*` keys, so they survive page
reloads. No backend or network access is required — sample data is generated
on first run if no stored transactions are found.
