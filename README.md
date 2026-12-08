# The Daily Solana Research Formula

[![make.fun badge](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f)
[![rank](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f/hitomiinaraa/solana-research-formula-6210d10f/rank.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f)
[![reward](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f/hitomiinaraa/solana-research-formula-6210d10f/reward.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f)

Entry for the make.fun bounty [The Daily Solana Research Formula](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f).

## The entry

A practical AI workflow formula for automating daily Solana market research
and alerting, written as a scored daily checklist. `main.ts` writes the
formula (593 characters) to `/output/entry.txt`.

The formula runs a 07:00 UTC daily checklist scored 0-100 across five
named buckets, each with an explicit weight:

1. **Price** (25 pts) — SOL vs BTC and vs its 30-day mean (Binance)
2. **Derivatives** (20 pts) — funding and open-interest change (Coinglass)
3. **On-chain** (25 pts) — active addresses, fees, new wallets (Helius, Solscan)
4. **DEX** (15 pts) — volume, TVL, new pairs (DefiLlama, Birdeye)
5. **Sentiment** (15 pts) — X + news (LunarCrush)

A score of 65+ means a "tradeable day" and alerts Telegram with all five
subscores as evidence; 40-64 is watch; below 40 is quiet, logged in one
line. Dedup is a single rule (one score alert per day, re-alert only if
the score moves 20+ points), and a missing source degrades the score
instead of killing the run — the loop survives a quiet Sunday and a
violent Monday alike.

## How it was chosen

Twelve candidate formulas were drafted from different angles (threshold
ladder, regime-aware, news-first, whale-first, model-first, risk-first,
minimalist, multi-timeframe, narrative, tiered alerting, scored checklist,
ops-first) and run through a head-to-head tournament against the judge's
criteria: ordered practical workflow, named sources/tools, daily loop in
order, alerting design, and real-world failure handling. The scored
checklist won: every input has an explicit weight, the loop runs in a fixed
order, the alert carries its own evidence, and missing data degrades
gracefully. See `NOTES.md` for the candidates and the tournament table.

## Run

```sh
node main.ts   # writes /output/entry.txt
```

Deterministic: two runs produce byte-identical output
(sha256 `65c1a6433b45dd3eb4eab7e3e0caef79a184250e5f6ca52193f0ffa6fd9d5ff0`).
