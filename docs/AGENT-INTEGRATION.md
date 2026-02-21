# Agent Integration Guide

## How AI Agents Consume Brand Genomes

### Loading

```python
from genome_reader import GenomeReader

reader = GenomeReader("path/to/your-genome.yaml")
```

### Querying

When your agent encounters a situation, query the genome:

```python
# Find relevant genes
genes = reader.get_genes_for_situation(
    event="public_criticism",
    severity="high",
    channel="social"
)

# Get the appropriate response
response = reader.get_response(
    gene_id="crisis-public-criticism",
    branch_key="valid_criticism"
)

# Always check constraints
constraints = reader.get_constraints("crisis-public-criticism")
```

### Decision Flow

1. Agent receives input (customer message, event trigger, etc.)
2. Agent classifies the event type and severity
3. Agent queries genome for matching genes
4. Agent evaluates the decision tree condition
5. Agent selects the appropriate branch
6. Agent checks constraints before generating output
7. If `requires_human_approval` is true, queue for review
8. Otherwise, generate response within constraints

### Safety

- Always check the `never` list before producing any output
- Always respect `requires_human_approval` flags
- If no matching gene exists, default to human escalation
- Log all genome-based decisions for audit

### Updating

When the genome file is updated, agents should reload within 5 minutes. Use a file watcher or periodic refresh.
