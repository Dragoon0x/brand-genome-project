# How to Map Your Brand Genome

## The Process

Mapping your brand genome is not a solo exercise. It requires cross-functional input from people who actually make brand decisions. Here is the recommended process.

### Step 1: Gather Your Decision Makers (2 hours)

Bring together:
- Brand/marketing lead
- Customer support lead
- Sales lead
- Product lead
- CEO/founder (for identity genes)

### Step 2: The Brand Autopsy (1 hour)

List every brand decision from the last 12 months that went well or poorly:
- How did we handle that outage?
- What did we say when the competitor launched?
- How did we respond to that viral complaint?
- What was our pricing strategy for the enterprise deal?

For each, document: what happened, what we did, what we should have done.

### Step 3: Extract Genes (2 hours)

Take each scenario and extract the behavioral pattern:
1. What was the trigger? (event + severity + channel)
2. What did we evaluate? (the decision point)
3. What were the branches? (different responses for different situations)
4. What would we never do? (constraints)

### Step 4: Fill the Template (1-2 hours)

Use `templates/starter-genome.yaml` and fill in each gene based on your extracted patterns.

### Step 5: Validate and Score (30 minutes)

Run the validator and completeness scorer. Aim for at least 60/100 before giving it to any agent.

### Step 6: Test with Scenarios (ongoing)

Use `agents/behavior-simulator.py` to test your genome against hypothetical scenarios. Does the genome produce responses you'd be proud of? If not, refine.

## Tips

- Start with crisis genes. They're the highest stakes and easiest to define.
- Don't overthink it. A rough genome is infinitely better than no genome.
- Update quarterly. Your brand evolves, your genome should too.
- Get customer support involved. They know more about your real brand behavior than marketing does.
