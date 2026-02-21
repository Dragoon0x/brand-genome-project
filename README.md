# Brand Genome Project

> **Experimental Project** | This is exploratory, not production-ready. Read [DISCLAIMER.md](DISCLAIMER.md) and [DYOR.md](DYOR.md) before using. No warranties. No professional advice. Use at your own risk.


**Map brand behavior as decision DNA, not visual systems.**

Traditional brand guides are visual artifacts. Colors, fonts, logo spacing, tone words. That worked when humans interpreted guidelines. It breaks completely when AI agents need to represent your brand.

An agent doesn't need your hex code. It needs to know what your brand does when a customer threatens to leave. How it responds when a competitor undercuts pricing. What it says during a crisis vs. a celebration.

Brand behavior is the missing data layer. This repo fixes that.

Created by Dragoon

---

## What This Is

An open-source standard for encoding brand behavior into structured, machine-readable decision trees. Every brand gets decomposed into behavioral genes that agents can read, interpret, and execute.

Think of it like sequencing DNA but for how a brand thinks, decides, and acts.

## Quick Start

```bash
git clone https://github.com/Dragoon0x/brand-genome-project.git
cd brand-genome-project
npm install
node validator/validate.js examples/patagonia-genome.yaml
node validator/completeness-score.js examples/patagonia-genome.yaml
cp templates/starter-genome.yaml my-brand-genome.yaml
```

## How It Works

Every brand behavior is a **gene**. A gene has:
- A **trigger** (what situation activates it)
- A **decision tree** (how the brand thinks through its response)
- **Output constraints** (guardrails on what gets produced)

Genes are grouped into categories: crisis, pricing, competition, customer loss, celebration, silence, and innovation.

An AI agent loads your genome at initialization. When it encounters a situation, it traverses the decision trees to determine the right response.

## Genome Categories

| Category | What It Captures | Example Genes |
|----------|-----------------|---------------|
| Crisis | How the brand handles problems | Apology style, recall speed, transparency level |
| Pricing | How it thinks about value | Discount philosophy, negotiation rules |
| Competition | How it references others | Never name competitors, comparison rules |
| Customer Loss | How it handles churn | Retention offers, exit interview tone |
| Celebration | How it shares success | Achievement announcements, humility threshold |
| Silence | When it chooses not to speak | Political events, trending topics to avoid |
| Innovation | How it frames new things | Launch tone, deprecation language |

## Completeness Scoring

The validator scores genome coverage from 0 to 100. Under 60 is incomplete for agent consumption.

| Component | Points |
|-----------|--------|
| Core identity genes (values, mission logic) | 20 |
| Communication genes (tone per context) | 20 |
| Decision genes (pricing, crisis, competition) | 25 |
| Boundary genes (what brand never does) | 20 |
| Temporal genes (how brand evolves) | 15 |

## Why This Beats Brand Guidelines

- Genomes are **structured** (not PDFs)
- Genomes are **versionable** (diff two versions to see behavioral changes)
- Genomes are **testable** (validate against real scenarios)
- Genomes are **composable** (mix genes from templates)

## Legal

This project is experimental. See [DISCLAIMER.md](DISCLAIMER.md), [DYOR.md](DYOR.md), and [LEGAL.md](LEGAL.md) for important information.

MIT License. See [LICENSE](LICENSE) for full terms.

---

*Part of the Agentic Brand Infrastructure collection by Dragoon*
