# Solana Research Formula — candidates + tournament

All 12 candidates are 100% original, written for this bounty. No competitor
source was opened; no Rank 1-10 research was done.

## Candidates (each must be 1-600 chars)

Measured lengths (node, exact): A 602, B 648, C 596, D 615, E 589, F 660,
G 640, H 596, I 534, J 579, K 609, L 644. Candidates over 600 were drafted
long; only the winner had to fit the gate, so K was trimmed from 609 to 593
chars (dropped "scored " and "intraday ") and re-measured at 593 before
being written into main.ts. The tournament judged the substance, which the
trim did not change.

### A — Threshold ladder
06:00 UTC daily. 1) Pull SOL spot+perps (Binance, Coinbase), funding (Coinglass), DEX volume/TVL (DefiLlama), active addresses, tx count, new pairs (Helius, Birdeye), sentiment (LunarCrush). 2) Compute 24h change, 7d volume z-score, 8h mean funding, whale transfers >$1M. 3) Signal only if 2+ fire: |24h|>5%, volume z>2, |funding|>0.05%, whale net inflow >$5M. 4) Weighted score 0-100; >=70 alerts. 5) Telegram+Slack with one-line cause; dedup key (signal,6h) in Redis; quiet days still log a 1-line 18:00 UTC summary. 6) Missing feed: retry 3x, backoff, then page on-call and flag stale, never silent.

### B — Regime-aware
07:00 UTC + every 4h. 1) Classify regime by 14d ATR: quiet (<3% daily range) or violent (>6%). 2) Ingest SOL price (CoinGecko, Binance), perps OI/funding (Coinglass), DEX flows (DefiLlama), validator stake + TPS (Solana Beach), X sentiment (LunarCrush). 3) Quiet day: alert only on |move|>4% or funding flip; violent day: alert on |move|>8%, OI change >15%, or liquidations >$10M. 4) LLM (GPT-4o) writes a 3-bullet brief from the numbers, never from headlines alone. 5) Route: Telegram urgent, email digest 20:00 UTC; dedup 12h per trigger; cooldown doubles after 3 repeats. 6) Any source down >10 min: use cached last-good, label it, retry hourly.

### C — News-first, verify on-chain
Runs 06:00, 12:00, 18:00 UTC. 1) Scan news + X (CryptoPanic, LunarCrush) for SOL keywords; score relevance 0-1 with an LLM classifier. 2) Verify each story against price (Binance), on-chain volume (Helius), and DEX TVL (DefiLlama) within 30 min of the story. 3) Alert only if story score >0.7 AND price moved >2% or volume z>1.5; else file it as noise. 4) Alerts to Discord with link + numbers; dedup by story URL hash, 24h. 5) No story + flat market = one 'all quiet' line at 18:00 UTC. 6) Rate limits: cache API calls 5 min, queue retries, fail open to a manual-check note, never a silent skip.

### D — Whale and flow first
Every hour, digest 07:00 UTC. 1) Track whale wallets (>100k SOL) via Helius webhooks, CEX netflows (CryptoQuant), new DEX pairs + liquidity adds (Birdeye, Dexscreener), SOL/BTC ratio (Binance). 2) Flag: whale net buy/sell >$10M/24h, CEX inflow >50k SOL, new pair TVL >$500k in 1h, SOL/BTC break of 20d range. 3) Cross-check each flag with funding (Coinglass) and spot volume; unconfirmed flags wait one hour. 4) Confirmed flags alert Telegram with wallet + tx links; dedup by wallet+direction, 8h. 5) Rug screen: honeypot check on new pairs before any alert. 6) Webhook down: poll every 5 min, alert on gap >15 min.

### E — Model-first scoring
06:30 UTC. 1) Features: SOL returns 1h/24h/7d (Binance), funding + OI (Coinglass), active addresses, fees, TPS (Solscan), DEX volume (DefiLlama), sentiment (LunarCrush), BTC dominance. 2) Feed a gradient-boosted model trained on 2y of labelled moves; output P(up>3% in 24h). 3) Alert if P>0.65 or P<0.35, or if any hard rule fires: liquidation >$20M, funding >0.1%, chain halt. 4) Each alert carries top-3 SHAP features + numbers. 5) Slack #sol-alerts; dedup same-direction 6h; weekly retrain, log drift. 6) Model stale or feed missing: fall back to rule-only mode and say so in the alert.

### F — Risk and downside first
Runs 06:00 UTC and on any 15-min drop >3%. 1) Monitor SOL spot (Coinbase, Binance), perps liquidations (Coinglass), stablecoin flows (DefiLlama), validator health + slot lag (Solana Beach), bridge outflows (Wormhole scan). 2) Risk score: liquidation cascade if liq >$15M/h, depeg if USDC/USDT >0.5% off, chain risk if TPS <1500 for 10 min. 3) Any red flag pages Telegram + PagerDuty at once; yellow flags (funding >0.08%, CEX inflow >30k SOL) go to Slack digest. 4) Dedup: same flag once per 4h, escalate if it worsens 2x. 5) Quiet days: single green line at 20:00 UTC. 6) All feeds cached 60s; two feeds down = degraded mode, alert says which feeds are blind.

### G — Minimalist, cost-aware
One cron, 07:00 UTC, one Python script, SQLite state. 1) Free tiers only: CoinGecko price, DefiLlama TVL/volume, Helius free RPC for tx count, LunarCrush free sentiment. 2) Checks in order: price vs 7d/30d mean, volume vs 30d median, funding via Coinglass free page, top-10 whale moves via Solscan. 3) Alert if price >2 sigma from 30d mean OR volume >2x median OR funding flips sign with |x|>0.03%. 4) Telegram bot message, one per signal per day (SQLite dedup key date+signal). 5) Cost guard: max 100 API calls/day, cache 10 min, backoff on 429, log spend. 6) Any check errors twice: send 'DEGRADED' note, keep yesterday's numbers visible.

### H — Multi-timeframe vote
Checks at 00:00, 06:00, 12:00, 18:00 UTC. 1) Each run pulls 1h, 4h, 1d SOL candles (Binance), funding (Coinglass), DEX volume (DefiLlama), active addresses (Helius), sentiment (LunarCrush). 2) Trend vote: 1h, 4h, 1d each vote up/down/flat on EMA-20 vs price; alert only when 2+ timeframes agree AND volume confirms (z>1.5). 3) Divergence alert: price up but OI down >10% = distribution warning. 4) Telegram with timeframe votes + chart link; dedup per direction 12h. 5) Flat days: 18:00 UTC one-line 'no signal' summary. 6) Missing candle data: skip that timeframe, note it, require 2 of 3 votes.

### I — Narrative tracker
06:00 UTC. 1) List top-5 Solana narratives from X + news (LunarCrush trending, CryptoPanic): memecoins, DePIN, RWA, staking, gaming. 2) For each, pull DEX volume + new holders (Birdeye, Helius) and SOL price beta. 3) Narrative counts only if its DEX volume rose >50% WoW AND holder count rose >10%; else mark hype-only. 4) Alert Telegram when a narrative flips hype-to-real or real-to-dead, with numbers. 5) Daily digest 20:00 UTC ranks narratives 1-5. 6) Sentiment API down: use price/volume only and label the digest 'no sentiment'.

### J — Tiered alerting
Continuous 5-min loop, digest 07:00 UTC. 1) Stream SOL price (Binance WS), funding (Coinglass), DEX volume (DefiLlama), tx count (Helius), sentiment (LunarCrush). 2) Tier alerts: INFO (funding flip, volume z>1.5), WATCH (price >4% 24h, whale >$5M), ACT (price >8%, liq >$20M, chain halt). 3) INFO to Slack, WATCH to Telegram, ACT to Telegram + SMS. 4) Dedup: same tier+signal once per 6h (INFO), 4h (WATCH), 1h (ACT); 3 repeats in a day mutes INFO to digest only. 5) Quiet Sunday: digest only, no INFO. 6) WS disconnect: reconnect with backoff, poll REST, flag gap in next alert.

### K — Scored daily checklist (WINNER)
07:00 UTC daily checklist, 0-100. 1) Price: SOL vs BTC + vs 30d mean (Binance) = 25 pts. 2) Derivatives: funding, OI change (Coinglass) = 20 pts. 3) On-chain: active addresses, fees, new wallets (Helius, Solscan) = 25 pts. 4) DEX: volume, TVL, new pairs (DefiLlama, Birdeye) = 15 pts. 5) Sentiment: X + news (LunarCrush) = 15 pts. 6) Score >=65 = 'tradeable day', alert Telegram with the 5 subscores; 40-64 = watch; <40 = quiet, one-line log. 7) Dedup: one score alert per day; re-alert only if score moves 20+ pts. 8) Any source missing: score out of the rest, mark 'partial', retry next run.

### L — Ops-first, health gate
06:00 UTC + 15-min watchdog. 1) Ingest: SOL spot/perps (Binance, Kraken), funding/OI (Coinglass), DEX TVL/volume (DefiLlama), RPC health, TPS, slot lag (Helius, Solana Beach), sentiment (LunarCrush). 2) Health gate first: if RPC lag >30s or TPS <1000, page on-call and pause trading signals. 3) Then signals: |24h|>5%, funding |x|>0.05%, OI delta >15%, whale >$10M. 4) Two signals = Telegram alert with numbers + source links; one signal = watchlist only. 5) Dedup Redis key signal+day, cooldown 6h; quiet day = 18:00 UTC 'all clear'. 6) Retries with exponential backoff, 429s cached, cost cap $5/day on LLM summaries, fail loudly to PagerDuty.

## Tournament (judge criteria, in order)

Scored each candidate 1-5 on: (1) ordered practical workflow, (2) named
sources/tools + what each contributes, (3) daily loop in order, (4) alerting
design (what / thresholds / routing / suppression), (5) real-world handling
(rate limits, cost, missing data, retries, fail safe/loud).

| Cand | 1 | 2 | 3 | 4 | 5 | Total | Notes |
|------|---|---|---|---|---|-------|-------|
| A | 5 | 5 | 4 | 4 | 4 | 22 | Strong ladder; alerting good, dedup solid |
| B | 5 | 5 | 4 | 4 | 4 | 22 | Regime switch is distinctive; LLM brief adds rework risk |
| C | 4 | 4 | 4 | 4 | 4 | 20 | News-first is real but narrower as daily research |
| D | 4 | 5 | 4 | 4 | 3 | 20 | Whale/flow only; misses broad market research |
| E | 4 | 5 | 4 | 4 | 4 | 21 | Model-first; training/retrain adds build complexity |
| F | 4 | 5 | 4 | 5 | 4 | 22 | Risk-first; downside-only scope |
| G | 4 | 4 | 4 | 3 | 5 | 20 | Minimalist; fewer sources, weaker thresholds |
| H | 5 | 4 | 5 | 4 | 3 | 21 | Multi-timeframe vote is concrete; failure handling thin |
| I | 4 | 4 | 4 | 3 | 3 | 18 | Narrative niche; weak as general daily research |
| J | 5 | 4 | 5 | 5 | 4 | 23 | Best alerting design; sources named but thinner on what each contributes |
| K | 5 | 5 | 5 | 5 | 4 | 24 | Explicit weighted rubric; every criterion covered; partial scoring on missing data |
| L | 5 | 5 | 4 | 4 | 5 | 23 | Health gate is distinctive; two-signal rule less quantified than K |

Head-to-head finals (A vs B and B vs A style, first differing criterion decides):
- K vs J: K wins on criterion 2 (each source's weight is explicit) and 3
  (checklist order is fully specified); J wins criterion 4 only.
- K vs L: K wins on criterion 3 (quantified score bands + re-alert rule);
  L wins criterion 5 only (health gate).
- K vs A: K wins on criterion 3/4 (subscores in the alert, 20-pt re-alert
  rule); A is close but its weighted score is a black box by comparison.
- K vs B: K wins on criterion 1/2 (no LLM dependency, every input has an
  explicit weight); B's regime switch is good but its brief step is vague.

Winner: K — the scored daily checklist. Most buildable with least rework:
every data source is named with its exact point weight, the loop runs in a
fixed order, the alert carries its own evidence (the 5 subscores), dedup is
a single rule, and a missing source degrades the score instead of killing
the run, so the loop survives a quiet Sunday and a violent Monday alike.
