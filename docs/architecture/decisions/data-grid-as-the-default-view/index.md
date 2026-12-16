---
title: "Data grid as the default view"
issue: 34
issueUrl: "https://github.com/Powerbouwer/power-platform-administration-tool/issues/34"
scope: "Core"
decisionDate: "2026-11-27"
---

# Data grid as the default view

Source: [Issue #34](https://github.com/Powerbouwer/power-platform-administration-tool/issues/34)

### Scope

Core

### Context and problem statement

PPAT is primarily built as a model-driven app. A key principle when developing the required custom pages is to preserve the look and feel of a model-driven app.

Resources appear on a custom page because a Power Automate flow supplies their data. The model-driven app has no table for them. Modern controls in canvas apps, including custom pages, follow the Fluent UI design language used throughout the model-driven app.

The modern Data grid control displays large amounts of information in a structured format. It behaves like a standard model-driven app view. It supports multi-select, column sorting, adjustable column widths, and keyword search across retrieved records.

The Data grid control can't generate columns from a collection or named formula. Developers must configure each individual column at design time. Resource types in Inventory have different properties, so the grid needs all columns in advance.

### Decision drivers

- Use out-of-the-box Power Platform capabilities.
- Configure the grid once and reuse it through settings. If the app needs multiple custom pages, give each page the same full set of columns. Use configuration to control visibility.

### Considered options

- A gallery requires significant development and may not reproduce the expected grid behavior. Performance may also suffer compared with the Data grid control.
- PCF controls and generative pages don't align with the guiding principles.

### Decision outcome

Use the Data grid control and configure every property (column) across resource types. Set column visibility through configuration. See the [[ADR] Column configuration as settings](https://github.com/Powerbouwer/power-platform-administration-tool/issues/33) for more information.

### Consequences

Positive

- Gives users a structured, familiar experience consistent with standard model-driven app views and Fluent UI.
- Provides multi-select, column sorting, adjustable column widths, and keyword search without custom development.
- Uses one grid configuration across resource types and custom pages. Column settings determine which properties appear.

Negative or trade-offs

- Configure every column in the custom page at design time. The control can't create columns from settings.
- Maintain the full column set as resource types and their properties change, even if a type hides many columns.
- Keyword search covers only retrieved records. It doesn't search the full data set on its own.
- Keep the grid and its column configuration in sync. A configured property won't appear until developers also configure its column in the control.

### Participants

@arijsdijk @miguelverweij

### Links

_No response_
