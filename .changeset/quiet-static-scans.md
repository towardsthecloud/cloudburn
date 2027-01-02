---
'@cloudburn/sdk': patch
'cloudburn': patch
---

Speed up static scans by loading the Terraform parser only for Terraform files, reading configuration once per CLI scan, and processing only the datasets that have inputs in each template or module.
