---
title: "User profiles"
issue: 35
issueUrl: "https://github.com/Powerbouwer/power-platform-administration-tool/issues/35"
scope: "Core"
decisionDate: "2026-11-27"
---

# User profiles

Source: [Issue #35](https://github.com/Powerbouwer/power-platform-administration-tool/issues/35)

### Scope

Core

### Context and problem statement

Inventory retrieves large datasets that often contain user references. These datasets include only user GUIDs. Display names make this data easier to understand and help users filter it without relying on IDs.

The Inventory API has no built-in user resources, components, or options for joining user details to inventory data. Search Inventory or the custom pages must perform this mapping.

Custom pages need user information in several places:

- **View:** Show the user's display name and ID in inventory views.
- **Filter:** Let users filter by fields such as Created By with a display name instead of an ID.
- **Form:** Show the user's display name and ID on forms.
- **User details:** Consider adding a side pane to forms with details such as contact information, department, and manager.

### Decision drivers

- Use out-of-the-box Power Platform capabilities.
- Support users across the tenant, not only users in a single environment.
- Account for performance when working with large datasets.

### Considered options

- Connectors such as Office 365 Users or Microsoft Entra ID can retrieve user information. However, using them to enrich large datasets may add overhead and slow performance.
- The Dataverse `systemuser` table applies to one environment and lacks the tenant-wide user list this feature needs.

### Decision outcome

Use two approaches:

- The Azure Active Directory (AAD) Users virtual table in Dataverse.
- A connector.

Use the AAD Users virtual table in Dataverse to enrich large datasets for views and forms. Don't repeat a user lookup for every resource. First, create a distinct list of user IDs, then retrieve details for those users. Limit the retrieved information to what's needed, such as the user's display name.

If the team builds a user details (Screen Form), use a connector to retrieve the additional information it needs.

For multiple users in one view, use the virtual table. For one user who needs more detail, use the connector.

For users who don't exist, show the label "Unknown user."

### Consequences

**Positive**

- Show user display names alongside user IDs in inventory views and forms.
- A distinct list of user IDs avoids repeating the same user lookup for every resource.
- Use a consistent approach to retrieve and present user information across the solution.
- The AAD Users virtual table provides access to tenant-wide user information without relying on an environment-specific user list.

**Negative or trade-offs**

- Enriching inventory data with user details adds processing and data retrieval, which may affect performance. Measure the impact with representative dataset sizes.
- The Search Inventory flow or custom pages must map user IDs to user details.
- This ADR doesn't define whether the Search Inventory flow or custom pages will enrich view and form data.
- A user details Screen Form needs a separate connector integration and may add latency, connection requirements, or permission requirements.

### Participants

@arijsdijk @miguelverweij

### Links

_No response_
