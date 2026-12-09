"""Electronics & Mechanical BOM Consolidator and Batch Cost Estimator.

Reads schematic/CAD CSV exports, merges duplicate MPN/part entries, flags lead-time
and single-source risks, computes 1/10/100-unit build totals with attrition, and writes
a clean procurement CSV or Excel workbook.
"""

from __future__ import annotations

import argparse
import csv
from collections import defaultdict
from pathlib import Path
from typing import Any


def load_and_consolidate_bom(csv_path: Path) -> list[dict[str, Any]]:
    grouped: dict[tuple[str, str], dict[str, Any]] = {}
    with Path(csv_path).open("r", encoding="utf-8-sig", newline="") as fh:
        for row in csv.DictReader(fh):
            mpn = (row.get("MPN") or row.get("PartNumber") or row.get("Value") or "UNKNOWN").strip()
            pkg = (row.get("Package") or row.get("Footprint") or "").strip()
            key = (mpn.upper(), pkg.upper())
            ref = (row.get("Designator") or row.get("Ref") or "").strip()
            qty = max(1, int(float(row.get("Qty") or 1)))
            unit_usd = float(row.get("UnitPriceUSD") or row.get("Price") or 0.0)
            lead_days = int(float(row.get("LeadTimeDays") or 7))
            supplier = (row.get("Supplier") or "TBD").strip()
            desc = (row.get("Description") or row.get("Value") or "").strip()

            if key not in grouped:
                grouped[key] = {
                    "MPN": mpn,
                    "Package": pkg,
                    "Description": desc,
                    "Designators": [ref] if ref else [],
                    "QtyPerBoard": qty,
                    "UnitPriceUSD": unit_usd,
                    "LeadTimeDays": lead_days,
                    "Supplier": supplier,
                }
            else:
                if ref:
                    grouped[key]["Designators"].append(ref)
                grouped[key]["QtyPerBoard"] += qty
                grouped[key]["LeadTimeDays"] = max(grouped[key]["LeadTimeDays"], lead_days)

    rows: list[dict[str, Any]] = []
    for item in grouped.values():
        ext_1 = round(item["QtyPerBoard"] * item["UnitPriceUSD"], 4)
        ext_10 = round(ext_1 * 10 * 0.92 * 1.05, 2)
        ext_100 = round(ext_1 * 100 * 0.78 * 1.03, 2)
        risk = "HIGH" if item["LeadTimeDays"] > 21 or item["Supplier"].upper() == "TBD" else ("MEDIUM" if item["LeadTimeDays"] > 10 else "LOW")
        rows.append(
            {
                "MPN": item["MPN"],
                "Package": item["Package"],
                "Description": item["Description"],
                "Designators": ", ".join(item["Designators"]),
                "QtyPerBoard": item["QtyPerBoard"],
                "UnitPriceUSD": round(item["UnitPriceUSD"], 4),
                "Ext1USD": round(ext_1, 2),
                "Batch10USD": ext_10,
                "Batch100USD": ext_100,
                "LeadTimeDays": item["LeadTimeDays"],
                "Supplier": item["Supplier"],
                "SupplyRisk": risk,
            }
        )
    return sorted(rows, key=lambda r: r["Ext1USD"], reverse=True)


def export_bom_report(rows: list[dict[str, Any]], out_path: Path, pcb_unit_usd: float = 4.5, assembly_unit_usd: float = 6.0) -> dict[str, Any]:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    headers = [
        "MPN", "Package", "Description", "Designators", "QtyPerBoard",
        "UnitPriceUSD", "Ext1USD", "Batch10USD", "Batch100USD",
        "LeadTimeDays", "Supplier", "SupplyRisk",
    ]
    with out_path.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=headers)
        w.writeheader()
        w.writerows(rows)

    bom_1 = round(sum(r["Ext1USD"] for r in rows), 2)
    bom_10 = round(sum(r["Batch10USD"] for r in rows), 2)
    bom_100 = round(sum(r["Batch100USD"] for r in rows), 2)
    high_risk = [r["MPN"] for r in rows if r["SupplyRisk"] == "HIGH"]
    return {
        "line_items": len(rows),
        "bom_1_usd": bom_1,
        "landed_1_usd": round(bom_1 + pcb_unit_usd + assembly_unit_usd, 2),
        "landed_10_usd": round(bom_10 + (pcb_unit_usd * 0.7 + assembly_unit_usd * 0.75) * 10, 2),
        "landed_100_usd": round(bom_100 + (pcb_unit_usd * 0.45 + assembly_unit_usd * 0.5) * 100, 2),
        "high_risk_parts": high_risk,
        "output_file": str(out_path),
    }


def main() -> None:
    p = argparse.ArgumentParser(description="Hardware BOM Consolidator & Batch Cost Estimator")
    p.add_argument("input_csv", type=Path)
    p.add_argument("-o", "--output", type=Path, default=Path("consolidated_bom.csv"))
    args = p.parse_args()
    rows = load_and_consolidate_bom(args.input_csv)
    summary = export_bom_report(rows, args.output)
    print(summary)


if __name__ == "__main__":
    main()
