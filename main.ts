// The Daily Solana Research Formula — winning entry (tournament winner K).
// Writes the formula verbatim to /output/entry.txt (593 chars, within the
// 1-600 char gate). Deterministic: same bytes on every run.
import { mkdirSync, writeFileSync } from "node:fs";

const ENTRY =
  "07:00 UTC daily checklist, 0-100. 1) Price: SOL vs BTC + vs 30d mean (Binance) = 25 pts. 2) Derivatives: funding, OI change (Coinglass) = 20 pts. 3) On-chain: active addresses, fees, new wallets (Helius, Solscan) = 25 pts. 4) DEX: volume, TVL, new pairs (DefiLlama, Birdeye) = 15 pts. 5) Sentiment: X + news (LunarCrush) = 15 pts. 6) Score >=65 = 'tradeable day', alert Telegram with the 5 subscores; 40-64 = watch; <40 = quiet, one-line log. 7) Dedup: one score alert per day; re-alert only if score moves 20+ pts. 8) Any source missing: score out of the rest, mark 'partial', retry next run.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY, "utf8");
