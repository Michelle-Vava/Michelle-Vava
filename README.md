## Michelle Vava

Software engineer in Halifax, Nova Scotia. I build systems where the numbers have to be right: money, risk, and forecasts that people make real decisions on.

By day I build pricing and underwriting software for an insurer (C#, .NET, React, Azure). Outside work I build the kind of things I'd want to use, and I hold them to the same bar: the rules written down, the edge cases tested, and nothing that quietly gets the answer wrong.

[Portfolio](https://portfolio-beta-three-8q8rlmg076.vercel.app) · [LinkedIn](https://www.linkedin.com/in/michellevava/)

### Recent work

Newest first.

| | |
|---|---|
| **[world-energy-sim](https://github.com/Michelle-Vava/world-energy-sim)** <br><sub>Python · in progress</sub> | A simulator of the world's energy system on real data: demand and energy mix by country, fuel trade between countries, and a power-grid layer. Ask "what if a war cuts gas exports?" and follow the effect through prices, emissions and blackouts. Every step has a check: energy balances each year, and the model will be tuned on history up to 2000 and judged on 2000–2020. |
| **[local-search](https://github.com/Michelle-Vava/local-search)** <br><sub>Rust · in progress</sub> | A search engine for your own files, built from first principles: inverted index, BM25 ranking, an on-disk index that re-reads only what changed. Each stage is checked against a brute-force answer. |
| **[ledgerly](https://github.com/Michelle-Vava/ledgerly)** <br><sub>TypeScript · Next.js · SQLite</sub> | Personal finance for households. Every change lands in an append-only double-entry journal (enforced by the database, not just the code), so the books always balance, every edit is attributed to a person, and any change can be undone. Owners, editors and viewers share one household. A scenario engine answers "what if we take this loan?" with a projection learned from your own spending and 500 simulated futures. About 400 unit tests plus end-to-end tests. |
| **[kurima](https://github.com/Michelle-Vava/kurima)** <br><sub>TypeScript · PWA · [live](https://kurima-six.vercel.app)</sub> | "Should I plant yet?" for farmers across Africa. Turns satellite and weather-model data into a plant / wait / too dry signal for one district, with the reasons. Tested against four rainfall regimes, so an assumption that only holds in Zimbabwe gets caught early. |
| **[pushready](https://github.com/Michelle-Vava/pushready)** <br><sub>Node.js · CLI</sub> | One command to check a repo before you push it or make it public: committed `.env` files, secrets still in git history after being deleted, missing licence. Runs locally and explains each fix in plain English. |
| **[specdrift](https://github.com/Michelle-Vava/specdrift)** <br><sub>TypeScript · CLI</sub> | Compares two OpenAPI specs and says which changes will break the apps using your API, which are risky and which are safe. You can add your own rules. |
| **[montecarlo](https://github.com/Michelle-Vava/montecarlo)** <br><sub>TypeScript · library</sub> | Describe what you're unsure about and get the odds: "62% chance it ships within 20 days". Seeded runs, so the same inputs always give the same answer. |
| **[loonie](https://github.com/Michelle-Vava/loonie)** <br><sub>TypeScript · [live](https://loonie-alpha.vercel.app)</sub> | Money tools for Canadian freelancers, built on a tested GST/HST/PST/QST engine: which tax to charge which client, how much to set aside, and a warning before you cross the $30K threshold. |

<details>
<summary>Earlier projects</summary>

- [BookNow](https://github.com/Michelle-Vava/BookNow): same-day booking for local services in Halifax, web and mobile
- [VehicleHub](https://github.com/Michelle-Vava/VehicleHub): vehicle manager for personal cars, families and small fleets
- [RideSplit](https://github.com/Michelle-Vava/rideapp): car-sharing for students and commuters (React Native, Expo beta)
- [ShareEats](https://github.com/Michelle-Vava/ShareEats): community food marketplace, a university team project (Django, PostgreSQL)
- [eatsbymichelle.com](https://www.eatsbymichelle.com): site for my meal-prep business

</details>

### How I work

- **Write the rules down before the code.** The tax rules, the planting rule, the ledger's invariants: each has a spec that the tests check against.
- **Check against something independent.** A brute-force search, a hand-worked example, history the model never saw. Passing my own assumptions isn't enough.
- **Show the uncertainty.** A forecast is a range, not a line. Where a number is a guess, the screen says so.
- **Keep people's data theirs.** Most of these run locally or in the browser, and every demo uses made-up data.

<sub>C# · .NET · TypeScript · React · Next.js · Node.js · Python · Rust · SQL Server · PostgreSQL · SQLite · Azure · Playwright · Vitest</sub>
