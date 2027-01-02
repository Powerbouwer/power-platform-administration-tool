---
title: "Change monitor"
layout: doc
---

# Change monitor

The change monitor helps administrators discover features added to or removed from Power Platform APIs by tracking JSON response property paths.
PPAT maintainers can use these changes to develop and maintain PPAT, while Power Platform administrators can use them to keep configuration management profiles current.

For example, a new property path in an Inventory API response may reveal a setting to add to a configuration management profile. A deleted path may indicate that an administrator should remove a setting from a profile.

The change monitor tracks property paths and their inferred types. A **Full value** monitor tracks the complete value at one path. [Configuration Management](../configuration-management/index.md) defines the desired values in profiles and detects drift from those values. The change monitor supports the lifecycle of those profiles by identifying features to review for addition or removal.

## How it works

The change monitor uses one app registration with read permissions for the monitored APIs. The API Request table contains the endpoints to call. Each monitor links to one API request, and monitors that need the same response share that request.

Optionally, use **Docs** on an API request to link to its API documentation.

1. Every day at 06:00 Western European time, a Power Automate flow calls each active API request once, however many monitors link to it.
2. The flow saves the full response, status code, and check time on the API request, also when the call fails.
3. After a successful call, the flow evaluates the saved response for each linked monitor with the status reason **Published**.
4. The flow compares the result with the previous state of the monitor. The first result provides the baseline for later comparisons.
5. An administrator reviews the changelog and decides whether to add or remove settings in configuration management profiles.

## Authentication

The **Auth** column of an API request determines how the flow calls the endpoint:

| Auth                             | Action                                | Use for                               |
| -------------------------------- | ------------------------------------- | ------------------------------------- |
| **Power Platform API** (default) | HTTP with Microsoft Entra ID          | Endpoints on `api.powerplatform.com`. |
| **No Auth**                      | HTTP, without authentication settings | Public endpoints without sign-in.     |

For example, use **No Auth** with the method `GET` and the endpoint `https://learn.microsoft.com/en-us/rest/api/toc.json` to track the API documentation index.

Because the child flow contains an HTTP action, your data policies must allow the HTTP connector, a premium connector, in the same data group as Dataverse and HTTP with Microsoft Entra ID. This also applies when all API requests use **Power Platform API**. Endpoint filtering in a data policy doesn't apply to the **No Auth** action, because the flow reads the endpoint at runtime. Limit who can create and edit API requests, and don't put secrets in the headers of a **No Auth** request.

When **Auth** is **No Auth**, the API Request form shows information about the HTTP connector and applicable data policies. The message appears when the form opens or **Auth** changes, and disappears when you select another authentication option. It's informational, not a request to complete a review. It doesn't block saving or validate DLP compliance. A successful request doesn't prove endpoint approval.

## Flows

The names of all flows start with `PPAT - Change Monitor -`.

| Flow                                   | Start                     | Purpose                                               |
| -------------------------------------- | ------------------------- | ----------------------------------------------------- |
| `CHILD - API request handler`          | Another flow              | Calls one API request and saves the response.         |
| `CHILD - Evaluate monitor`             | Another flow              | Evaluates one monitor against the saved response.     |
| `PARENT - Daily run`                   | Daily                     | Calls all active API requests and evaluates monitors. |
| `PARENT - Manual selected API request` | Selected API request rows | Gets a new response without evaluating monitors.      |
| `PARENT - Manual selected monitor`     | Selected monitor rows     | Evaluates monitors without calling the API again.     |

## Test a monitor

1. Set the status reason of the monitor to **Test**.
2. Run `PARENT - Manual selected API request` on its API request.
3. Run `PARENT - Manual selected monitor` on the monitor, and check **Last Known State**. Repeat this step after you change the property path.
4. Set the status reason to **Published**.

A test monitor saves its state but doesn't write to the changelog, and the daily run skips it. The last test result becomes the baseline, so evaluate the monitor again after your last change.

## Property paths

The property path of a monitor is a JSON path into the saved response, such as `$.body.data[0].properties`. Use dots between property names and a zero-based index for array items.

The monitor mode determines what the flow records:

- **One-level schema:** one changelog record per evaluation when the object at the path gains or loses properties, or an inferred type changes. Value changes that keep the same type don't create records.
- **Full value:** a changelog record when the value at the path changes. The value includes all nested objects and arrays, but not properties alongside the path.

For both modes, **Old Value** and **New Value** hold the complete states, up to 1,048,576 characters each. Earlier changelog records retain their original values in the previous columns; the JSON Diff Viewer uses only the new columns.

For **One-level schema** monitors, **Last Known State** stores the inferred JSON type of each direct property under the full monitor path. Nested properties aren't expanded.

The change type of the record is **Property added** or **Property removed** when that's the only kind of difference. Otherwise, it's **Value changed**.

For example, a monitor with the path `$.body.data[0].properties` can store:

```json
{
  "$.body.data[0].properties": {
    "enabled": "boolean",
    "name": "string"
  }
}
```

Existing states in the earlier array or object format remain usable, but only added or removed properties count as differences for them. When the property path changes after a state has been saved in the new format, the next evaluation establishes a new baseline without logging property changes.

This inference can classify numeric-looking strings as numbers and the strings `true` or `false` as booleans. It can't distinguish an empty string from `null`.

For **Full value** monitors, the state is a JSON object with the property path as its key and the selected value as its value. After upgrading from the earlier text-only format, or changing the path, the next evaluation establishes a new baseline without logging a change.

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
        docs
        auth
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
        previousValue
        newValue
    }
```

## Ticketing integration

The **Create ticket** button on a saved Change Log record requests a ticket from a configured integration. PPAT doesn't require a specific ticketing system. The Change Log status reason remains independent of the ticket status.

Configure one automated flow for the integration. Then set the environment variable **Enable ticketing integration** (`ppat_EnableTicketingIntegration`) to `yes`. The default is `no`. Make sure users can read the setting and update the Change Log record. Use only one active integration flow to avoid creating duplicate tickets.

| Column | Logical name | Purpose |
| --- | --- | --- |
| Ticket status | `ppat_ticketstatus` | Execution state |
| Ticket reference | `ppat_ticketreference` | External ticket identifier |
| Ticket URL | `ppat_ticketurl` | Link to the ticket |
| Ticket error | `ppat_ticketerror` | Safe failure information |
| Ticket requested on | `ppat_ticketrequestedon` | Request time |
| Ticket completed on | `ppat_ticketcompletedon` | Completion or failure time |

The local choice uses the following values:

| Value | Label |
| --- | --- |
| 422590000 | Not requested |
| 422590001 | Sending ticket |
| 422590002 | Ticket created |
| 422590003 | Failed |

1. Use the Dataverse trigger **When a row is added, modified or deleted**. Set Change type to **Modified**, Table name to **Change Logs**, Scope to **Organization**, Select columns to `ppat_ticketstatus`, and Filter rows to `ppat_ticketstatus eq 422590001 and statecode eq 0`.
2. Read the current row. Process only a pending request without an external reference. Configure trigger concurrency and use the Change Log GUID as an idempotency key when the destination supports it.
3. Create the external ticket. Write the reference, URL, completion time, and status **Ticket created** in the same update. On failure, write a safe error, completion time, and status **Failed**. Don't include secrets or raw connector responses.
4. The command displays progress for up to 30 seconds, then refreshes the form. A timeout doesn't cancel the flow. Verify the destination before resetting a failed or stale request to **Not requested**. The command doesn't automatically retry.

### Jira example

The disabled `PPAT - Change Monitor - PARENT - Create Jira issue` flow is a temporary example. Configure the Jira connection reference, instance, project, issue type, and browser URL in the flow designer before enabling it. For OAuth connections, use the Jira cloud ID in the connector and the instance URL for the browser link. The example sends only the change name and Change Log GUID; review data policies and permissions before extending the mapping. It disables retries on issue creation to reduce duplicate creation after ambiguous failures.

Remove the example flow and its Jira connection reference from the solution before distributing PPAT without Jira dependencies. The command and data contract don't depend on the example. Test success, failure, timeout, and duplicate requests in a development environment before enabling the integration.
