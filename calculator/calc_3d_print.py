"""Standalone CLI & library for 3D printing production costing and client quotes."""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class PrintQuote:
    currency: str
    quantity: int
    material_cost: float
    electricity_cost: float
    depreciation_cost: float
    labor_cost: float
    failure_buffer: float
    direct_cost: float
    profit: float
    total_quote: float
    unit_quote: float


def estimate_print_quote(
    grams: float,
    print_hours: float,
    spool_price_kg: float = 22.0,
    quantity: int = 1,
    printer_watts: float = 180.0,
    kwh_rate: float = 0.15,
    depreciation_per_hr: float = 0.45,
    labor_minutes: float = 15.0,
    labor_rate_hr: float = 18.0,
    failure_pct: float = 10.0,
    margin_pct: float = 40.0,
    currency: str = "USD",
) -> PrintQuote:
    qty = max(1, int(quantity))
    mat = ((grams * 1.05) / 1000.0) * spool_price_kg * qty
    elec = ((printer_watts * print_hours) / 1000.0) * kwh_rate * qty
    dep = depreciation_per_hr * print_hours * qty
    labor = (labor_minutes / 60.0) * labor_rate_hr * qty
    base = mat + elec + dep + labor
    fail = base * (failure_pct / 100.0)
    direct = base + fail
    margin = max(0.0, min(85.0, margin_pct))
    total = direct / (1.0 - margin / 100.0)
    if qty >= 50:
        total *= 0.88
    elif qty >= 10:
        total *= 0.95
    profit = total - direct
    return PrintQuote(
        currency=currency.upper(),
        quantity=qty,
        material_cost=round(mat, 2),
        electricity_cost=round(elec, 2),
        depreciation_cost=round(dep, 2),
        labor_cost=round(labor, 2),
        failure_buffer=round(fail, 2),
        direct_cost=round(direct, 2),
        profit=round(profit, 2),
        total_quote=round(total, 2),
        unit_quote=round(total / qty, 2),
    )


def main() -> None:
    p = argparse.ArgumentParser(description="3D Printing Production Cost & Quote Estimator")
    p.add_argument("--grams", type=float, required=True)
    p.add_argument("--hours", type=float, required=True)
    p.add_argument("--qty", type=int, default=1)
    p.add_argument("--spool", type=float, default=22.0)
    p.add_argument("--margin", type=float, default=40.0)
    p.add_argument("--currency", default="USD")
    args = p.parse_args()
    q = estimate_print_quote(args.grams, args.hours, args.spool, args.qty, margin_pct=args.margin, currency=args.currency)
    print(json.dumps(asdict(q), indent=2))


if __name__ == "__main__":
    main()
