# Brand Genome Specification v1.0

## Overview

The Brand Genome is a structured, machine-readable format for encoding brand behavior. It enables AI agents to make brand-consistent decisions without human supervision for routine interactions, while flagging complex situations for human review.

## Core Concepts

### Gene
The fundamental unit of brand behavior. Each gene encodes one behavioral pattern with a trigger, decision logic, and output constraints.

### Trigger
The condition that activates a gene. Triggers specify an event type, optional severity levels, and optional channel filters.

### Decision Tree
The logic a gene uses to determine the right response. Trees evaluate a condition and branch into different response configurations.

### Output Constraints
Guardrails that apply to all branches of a gene. These include forbidden words, approval requirements, and required elements.

## File Formats

Genomes can be stored as YAML (recommended for human editing) or JSON (recommended for programmatic access).

## Versioning

Genomes follow semantic versioning (MAJOR.MINOR.PATCH):
- MAJOR: Fundamental behavioral changes (new mission, new values)
- MINOR: New genes or modified decision trees
- PATCH: Constraint adjustments, wording changes

## Agent Integration

Agents load the genome at initialization and traverse decision trees when they encounter matching triggers. See AGENT-INTEGRATION.md for implementation details.
