# 12. Inventory

## 12.1 Products and variants
- **Product:** brand + line (e.g. "X-Pression Pre-Stretched", "Relaxer, Brand Y Regular"), and `state` (`active` / `discontinued` / `temporarily_unavailable` / `archived`). Archived products disappear from selection lists but stay in historical appointments, purchases and reports.
- **Variant:** texture, color (1B, 30, 613, ombré…), length, pack size, unit (pack, bundle, oz, each), SKU or supplier link, `reorder_at`.
- **StockLot:** `variant_id`, `location_id`, `qty`, `opened` (bool), `remaining` (for opened jars and bottles), `expires_on?`, `unit_cost`.
- **StockMove:** `purchase`, `use`, `transfer` (between her locations), `waste`, `expired`, `count` (a physical count correction), `return`, `sale`. Each has quantity, lot, cost and reason. Stock is the sum of moves.

## 12.2 Expected vs. actual usage
- UsageTemplate gives the **expected** usage. At checkout she sees, for example, "Expected: 8 packs 1B 30in, ¼ jar mousse" and confirms or edits the **actual** usage.
- Only the actual usage creates StockMoves and the consumed cost on that appointment. Nothing is deducted blindly.
- Hair the client brings is recorded but never moves stock.

## 12.3 Purchases
One **Purchase** (receipt photo, vendor, lines) creates the stock moves and one Expense (the cash outflow), exactly once (idempotent). Consuming that stock later never creates another cash record.

## 12.4 Retail (optional)
A **Sale** (variant, quantity, price, discount) creates a Transaction, a `sale` StockMove and a margin. This is off unless she sells products.
