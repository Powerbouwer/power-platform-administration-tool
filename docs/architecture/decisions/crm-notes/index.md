---
title: "Notes and notifications"
issue: 76
issueUrl: "https://github.com/Powerbouwer/power-platform-administration-tool/issues/76"
scope: "Core"
decisionDate: "2026-11-27"
---

# Notes and notifications

Source: [Issue #76](https://github.com/Powerbouwer/power-platform-administration-tool/issues/76)

### Scope

Core

### Context and problem statement

PPAT needs a Customer Relationship Management (CRM) feature for notes about Inventory and other items. Users need to link notes to inventory resources, workloads, Message Center messages, and user groups such as resolution groups. Everyone involved should see those notes.

### Decision drivers

- Use out-of-the-box Power Platform capabilities.
- Make it easy for users to add notes with additional settings.
- Possibility to send notes as notifications from the same source

### Considered options

- Enable notes on each Dataverse entity. This won't cover resource types because an API supplies them instead of Dataverse entities.
- Store notes and metadata in one table. Reusing that data consistently across the app would be complex.

### Decision outcome

Create a custom Dataverse entity for notes. Give each note its own record and link it to an object, such as a resource, a workload, or another object.

| Column                | Type                   | Mandatory | Description                                                                                                                |
| --------------------- | ---------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------- |
| Item Type             | Text (single line)     | Yes       | The object for which you want to create a note, such as a workload, Message Center, or resource type                       |
| Item ID               | Text (Key)             | No        | The GUID of the resource related to `Item Type` (for example, for the `Cloud flow` object, the resource GUID of this flow) |
| Parent ID             | Text                   | No        | Enter the associated environment's GUID when the object belongs to an environment                                          |
| Note                  | Text (multi line)      | Yes       | The note about the object                                                                                                  |
| Is Notification       | Boolean (default: no)  | Yes       | Determines whether PPAT should also display and send a notification                                                        |
| Notification Severity | Text (single line)     | No        | Determines the notification type (Error, Warning, Information, or Success)                                                 |
| Notification Read     | Boolean (default: No)  | Yes       | Tracks whether the user or group has read the in-app notification. The user or group must take an action.                  |
| Admin Only            | Boolean (default: Yes) | Yes       | Marks a note for administrators only. Other users can't see it.                                                            |

**Naming**

Choose generic column names: `Item Type` and `Item ID`. An object can represent an inventory resource, a workload, or a resolution group, not just an inventory resource.

**Notifications**

Use one solution for notes and notifications, with several settings for notifications.

_Is Notification_
Identifies a note that should also appear as an in-app notification or go out through Teams or email.

_Notification Severity_
Sets the notification type and optional priority.

_Notification Read_
Tracks whether a user or group has read the notification. The user marks it as read by selecting its "Read" button. That action changes this status to Yes and hides the in-app notification. Each notification also remains a note, so the model-driven app's notification pane keeps a record.

**Admin Only**
This setting lets administrators create notes visible only to other administrators. Administrators can also publish the notes to everyone involved.

### Consequences

- Add a custom entity to the solution.
- Define what happens to notes when users delete resources, for example.

### Participants

@miguelverweij @arijsdijk

### Links

_No response_
