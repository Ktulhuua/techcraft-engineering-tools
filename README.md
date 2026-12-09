# TechCraft Engineering Tools

Practical, zero-dependency utilities and documentation templates for 3D print shops, small hardware teams, and industrial contractors.

**Live Interactive Storefront & 3D Print Cost Calculator:**  
https://ktulhuua.github.io/techcraft-engineering-tools/

## Included Tools & Kits

### 1. 3D Printing Cost & Client Quote Calculator (`calculator/`)
- Standalone browser app (`calculator/index.html`) + Python CLI (`calculator/calc_3d_print.py`)
- Models filament purge/support waste, printer power draw (kWh), hourly machine depreciation, scrap buffer, labor, batch discounts (10+ / 50+ units), and multi-currency (`USD / EUR / UAH`)
- One-click CSV export and print-ready client PDF quote

```bash
python3 calculator/calc_3d_print.py --grams 85 --hours 4.5 --qty 10 --spool 25 --margin 40 --currency USD
```

### 2. Electronics & Mechanical BOM Cost Estimator (`bom-generator/`)
- Consolidates KiCad, EasyEDA, and CAD CSV part lists (`bom-generator/bom_generator.py`)
- Groups duplicate MPNs and designators, computes 1 / 10 / 100-unit landed build curves (parts + PCB + assembly + attrition), and flags high-lead-time or single-source components

```bash
python3 bom-generator/bom_generator.py bom-generator/sample_bom.csv -o consolidated_bom.csv
```

### 3. Hardware & Software Technical Documentation Kit (`tech-doc-templates/`)
- `01_ENGINEERING_SPEC_TEMPLATE.md` - Structured requirements, interfaces, and bench acceptance criteria
- `02_COMMISSIONING_AND_QA_CHECKLIST.md` - Pre-shipment inspection, burn-in, and handover sign-off
- `03_CLIENT_OPERATIONS_MANUAL_UA_EN.md` - Bilingual (EN/UA) quick-start and preventive maintenance schedule

## Custom Engineering & Commercial Licensing
Need a customized calculator with your print farm rates, a full PCB BOM sourcing audit, or tailored Python/Telegram telemetry automation?
- Direct fixed-price support & settlement: https://send.monobank.ua/jar/3c7BCcbRrv
- License: MIT (see `LICENSE`)
