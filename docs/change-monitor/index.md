---
title: "Change monitor"
layout: doc
---

# Change monitor

The change monitor helps administrators discover features added to or removed from Power Platform APIs by tracking JSON response property paths.
PPAT maintainers can use these changes to develop and maintain PPAT, while Power Platform administrators can use them to keep configuration management profiles current.

For example, a new property path in an Inventory API response may reveal a setting to add to a configuration management profile. A deleted path may indicate that an administrator should remove a setting from a profile.

The change monitor tracks the presence of property paths, not changes to their values. [Configuration Management](../configuration-management/index.md) defines the desired values in profiles and detects drift from those values. The change monitor supports the lifecycle of those profiles by identifying features to review for addition or removal.

## How it works

The change monitor uses one app registration with read permissions for the monitored APIs. The source table contains the endpoints to check.

1. A Power Automate flow reads the endpoints from the source table and retrieves a JSON response snapshot from each endpoint.
2. The flow compares the property paths in each snapshot with the previous snapshot. The first snapshot provides the baseline for later comparisons.
3. For each created or deleted property path, the flow adds a record to the changelog. Changes to values alone don't create records.
4. An administrator reviews the changelog and decides whether to add or remove settings in configuration management profiles.

Each changelog record identifies the source, property path, and whether the path appeared or disappeared. Dataverse records the change time in the Created On property.

## Process

```mermaid
flowchart TD
    source[Source table] --> flow[Power Automate flow]
    app[App registration: read access] --> flow
    flow --> snapshot[Compare JSON property paths]
    snapshot --> changelog[Changelog: created or deleted paths]
    changelog --> admin[Administrator reviews profile changes]
```

## Data model

```mermaid
classDiagram
    source --> changelog

    class source {
        name
        endpoint
        lastSnapshot
        lastCheckedAt
    }

    class changelog {
        source
        propertyPath
        changeType
    }
```
