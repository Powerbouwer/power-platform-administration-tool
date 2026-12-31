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

The change monitor uses one app registration with read permissions for the monitored APIs. The API Request table contains the endpoints to call. Each monitor links to one API request, and monitors that need the same response share that request.

1. A Power Automate flow calls each API request once, however many monitors link to it.
2. The flow saves the full response, status code, and check time on the API request, also when the call fails.
3. The flow evaluates the response for each linked monitor with the status reason **Active**. It skips monitors with any other status reason.
4. The flow compares the result with the previous state of the monitor. The first result provides the baseline for later comparisons.
5. An administrator reviews the changelog and decides whether to add or remove settings in configuration management profiles.

When you select monitors and run the flow manually, the flow checks all active monitors that share an API request with your selection.

## Property paths

The property path of a monitor is a JSON path into the saved response, such as `$.body.data[0].properties`. Use dots between property names and a zero-based index for array items.

The monitor mode determines what the flow records:

- **Properties:** a changelog record for each property added to or removed from the object at the path. Changes to values alone don't create records.
- **Specific value:** a changelog record when the value at the path changes.

Dataverse records the change time in the Created On property.

## Process

```mermaid
flowchart TD
  request[API request] --> response --> monitor@{ shape: procs, label: "monitors" } --> changelog
```

## Data model

```mermaid
classDiagram
    apiRequest <-- monitor
    monitor <-- changelog

    class apiRequest {
        name
        method
        endpoint
        headers
        body
        lastResponse
        lastStatusCode
        lastCheckedAt
    }

    class monitor {
        name
        apiRequest
        monitorMode
        propertyPath
        lastKnownState
        lastCheckedAt
    }

    class changelog {
        monitor
        propertyPath
        changeType
    }
```
