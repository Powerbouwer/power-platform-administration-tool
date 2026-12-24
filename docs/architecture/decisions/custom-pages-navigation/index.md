---
title: "Custom pages navigation"
issue: 75
issueUrl: "https://github.com/Powerbouwer/power-platform-administration-tool/issues/75"
scope: "Core"
decisionDate: "2026-11-27"
---

# Custom pages navigation

Source: [Issue #75](https://github.com/Powerbouwer/power-platform-administration-tool/issues/75)

### Scope

Core

### Context and problem statement

PPAT should provide a navigation item for each resource type in a model-driven app. This lets users navigate among the available resource types.

One reusable custom page should show any resource type. Duplicating pages for each type would increase maintenance and complicate changes and lifecycle management. The page contains a view (a grid with retrieved data) and a form with details for the selected resource.

### Decision drivers

- Use out-of-the-box Power Platform capabilities.
- Configure the custom page once and reuse it based on the selected navigation item

### Considered options

- One custom page per resource type
- JavaScript to manage navigation from the navigation item to the custom page(s)
- One navigation item named Inventory, with filtering by resource type handled within the custom page
- Use the Navigation Link in the model-driven app

### Decision outcome

Use a Navigation Link in the model-driven app. It calls a relative address and passes two query parameters to the custom page. Microsoft documents these parameters, and custom pages can read them by default:

- entityName ( &etn={entityname} )
- recordId ( &etn={entityname} )

Dataverse tables normally use `entityName` to control navigation. Here, use this parameter to pass information to the custom page instead.

The navigation address looks like this:

`/main.aspx?pagetype=custom&name=ppat_ppatresources_2c91b&etn=microsoft.powerapps/canvasapps`

In this example, we set the `entityName (etn)` parameter to the resource type value `microsoft.powerapps/canvasapps`. We use this value in the custom page to retrieve the correct resources for this specific resource type.

### Consequences

- We do not use the default functionality for adding a custom page as a navigation item through the UI
- Using a query parameter such as `entityName` could be considered misuse, because we are not directly calling an entity

### Participants

@miguelverweij @arijsdijk

### Links

<img width="1405" height="618" alt="image" src="https://github.com/user-attachments/assets/3767e32d-f819-4e07-8d66-00800c1c51ad" />
