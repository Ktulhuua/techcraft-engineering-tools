# Electronics & Mechanical BOM Cost Estimator

Consolidates raw schematic/CAD CSV exports into a clean procurement BOM with batch pricing (1 / 10 / 100 units) and supply-risk flags.

## Usage

```bash
python3 bom_generator.py sample_bom.csv -o consolidated_bom.csv
```

## Expected Input Columns
`Designator, MPN, Package, Description, Qty, UnitPriceUSD, LeadTimeDays, Supplier`

## Output Columns
`MPN, Package, Description, Designators, QtyPerBoard, UnitPriceUSD, Ext1USD, Batch10USD, Batch100USD, LeadTimeDays, Supplier, SupplyRisk`
