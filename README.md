# PostDose

> **PostDose is now part of [Recipe Forge](https://github.com/drakeg/revitalized-recipe-forge).** The same free, no-signup planner is at **https://revitalized-recipe-forge.vercel.app/planner**, and the old PostDose address sends visitors there. New work happens in the Recipe Forge repository.

[![React](https://img.shields.io/badge/React-19-087EA4?logo=react)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)](https://www.typescriptlang.org/) [![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vite.dev/)
[![CI](https://github.com/drakeg/postdose/actions/workflows/ci.yml/badge.svg)](https://github.com/drakeg/postdose/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/drakeg/postdose)](https://github.com/drakeg/postdose/blob/main/LICENSE) [![Issues](https://img.shields.io/github/issues/drakeg/postdose)](https://github.com/drakeg/postdose/issues) [![Pull requests](https://img.shields.io/github/issues-pr/drakeg/postdose)](https://github.com/drakeg/postdose/pulls)

A free, working seven-day meal-idea planner. Choose your shot day, gentle-meal days, food preference and meal style. Generate meals, swap recipes, check grocery ingredients and download a PDF. Browse 55 recipe ideas, get alternatives that favor unused recipes, shop by category, and optionally save one plan with grocery progress on this device. No signup or payment.

**Live site:** https://revitalized-recipe-forge.vercel.app/planner (https://postdose-three.vercel.app redirects there, set in `vercel.json`)

The earlier ChatGPT-hosted site is separate and is not automatically updated by GitHub pushes.

## Run locally

Requires Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Vite prints the local and network URLs; configure the port using `npm run dev -- --port 5173`.

```sh
npm test
npm run build
npm run preview
```

Deploy the generated `dist/` directory on a static host. No database, server credentials, or AI API are required. The GitHub version is a portable Vite build of the working Sites app, with its original design and recipe logic preserved.

## Scope
General meal inspiration only, not a nutrition prescription. Recipes are curated, not clinically validated; no individualized nutrition targets. All plan choices remain in the browser. Saving is explicit; the saved data can be opened or removed in the same browser. Existing private hosting data was not copied.

See [CONTRIBUTING](CONTRIBUTING.md), [SPRINTS](SPRINTS.md), [BACKLOG](BACKLOG.md) and [RELEASES](RELEASES.md). MIT licensed.
