---
title: "Configuration management"
layout: doc
---

# Configuration management

Configuration management detects drift in Power Platform settings at both tenant and environment levels. It compares the desired settings with a snapshot of current settings and identifies differences for administrators to review.

The first version provides only a drift viewer. After its release, the team will explore whether administrators can fix drift manually or automatically.

The concept follows [Tenant Configuration Management](https://learn.microsoft.com/en-us/entra/id-governance/tenant-governance/overview#configuration-management), which Microsoft announced for general availability in April 2026. That feature doesn't cover Power Platform. PPAT uses the same concepts: a baseline for the desired configuration and snapshots of the current configuration.

## Tenant configuration management process

At the tenant level, a baseline defines the desired settings. A snapshot captures the current settings, and the system compares it with the baseline to detect drift.

```mermaid
flowchart TD
    setting --> baseline
    tenant --> snapshot
    baseline & snapshot --> drift
    drift --> viewer[Drift viewer]
```

## Environment configuration management process

At the environment level, administrators can define different settings for different environments with separate baselines.

The first version supports one baseline per environment or environment group. Baselines don't stack. Each environment has at most one effective baseline. Stacking baselines could support broader management, but that approach would make the resulting configuration harder to understand, enforce, and check.

For each environment, a snapshot captures the current settings. The system compares the snapshot with its baseline to detect drift. Administrators can use the [change monitor](../change-monitor/index.md) to identify features to add to or remove from profiles.

```mermaid
flowchart TD
    setting --> baseline
    baseline --> environment
    baseline --> group[Environment group]
    group --> environment
    environment --> snapshot
    baseline & snapshot --> drift
    drift --> viewer[Drift viewer]
```
