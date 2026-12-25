# LAB-A transfer exercise

**Domain variation:** fictional Northline Logistics shipment-exception helper.  
**Mode:** Independent Understanding Assessment after LAB-A independent challenge.

You receive a small helper (not the Meridian catalog) that:

1. Paginates delayed shipments
2. Rejects records missing a `shipment_id`
3. Treats HTTP 202 as success for accepted exception filings
4. Looks up a shipment by `shipment_id`
5. Flags a shipment when `hours_delayed >= sla_hours`

Apply the same workflow: reproduce, isolate, fix, prove with tests, write a short root-cause note.

The transfer task is intentionally a different domain so memorizing Meridian field names is not enough.

Do not use the LAB-A reference solution. Record assistance conditions if any AI tool was used.
