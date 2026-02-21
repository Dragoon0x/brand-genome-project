"""
Brand Genome Reader
Loads and interprets brand genomes for AI agent consumption.
"""

import json
import sys
from pathlib import Path

try:
    import yaml
    HAS_YAML = True
except ImportError:
    HAS_YAML = False


class GenomeReader:
    """Reads and queries brand genomes for agent decision-making."""

    def __init__(self, genome_path: str):
        self.genome = self._load(genome_path)
        self.genes_by_id = {g["gene_id"]: g for g in self.genome.get("genes", [])}
        self.genes_by_category = {}
        for gene in self.genome.get("genes", []):
            cat = gene.get("category", "uncategorized")
            self.genes_by_category.setdefault(cat, []).append(gene)

    def _load(self, path: str) -> dict:
        content = Path(path).read_text()
        if path.endswith((".yaml", ".yml")):
            if not HAS_YAML:
                raise ImportError("Install PyYAML: pip install pyyaml")
            return yaml.safe_load(content)
        return json.loads(content)

    @property
    def brand(self) -> str:
        return self.genome.get("brand", "Unknown")

    @property
    def categories(self) -> list:
        return list(self.genes_by_category.keys())

    def get_gene(self, gene_id: str) -> dict | None:
        return self.genes_by_id.get(gene_id)

    def get_genes_for_situation(self, event: str, severity: str = None, channel: str = None) -> list:
        """Find all genes that match a given situation."""
        matches = []
        for gene in self.genome.get("genes", []):
            trigger = gene.get("trigger", {})
            if trigger.get("event") != event:
                continue
            if severity and trigger.get("severity") and severity not in trigger["severity"]:
                continue
            if channel and trigger.get("channel") and channel not in trigger["channel"]:
                continue
            matches.append(gene)
        return matches

    def get_response(self, gene_id: str, branch_key: str) -> dict | None:
        """Get the response configuration for a specific gene branch."""
        gene = self.get_gene(gene_id)
        if not gene:
            return None
        branches = gene.get("decision_tree", {}).get("branches", {})
        return branches.get(branch_key)

    def get_constraints(self, gene_id: str) -> dict:
        """Get all constraints (never lists + output constraints) for a gene."""
        gene = self.get_gene(gene_id)
        if not gene:
            return {}

        constraints = {
            "never": [],
            "forbidden_words": [],
            "requires_approval": False,
        }

        # Collect 'never' from all branches
        branches = gene.get("decision_tree", {}).get("branches", {})
        for branch in branches.values():
            if "never" in branch:
                constraints["never"].extend(branch["never"])

        # Output constraints
        oc = gene.get("output_constraints", {})
        if oc.get("forbidden_words"):
            constraints["forbidden_words"] = oc["forbidden_words"]
        if oc.get("requires_human_approval"):
            constraints["requires_approval"] = True

        return constraints

    def summary(self) -> str:
        """Print a human-readable genome summary."""
        lines = [
            f"Brand: {self.brand}",
            f"Version: {self.genome.get('version', 'unknown')}",
            f"Total genes: {len(self.genome.get('genes', []))}",
            f"Categories: {', '.join(self.categories)}",
            "",
            "Genes:",
        ]
        for gene in self.genome.get("genes", []):
            branches = list(gene.get("decision_tree", {}).get("branches", {}).keys())
            lines.append(f"  [{gene['category']}] {gene['gene_id']}")
            lines.append(f"    Trigger: {gene['trigger']['event']}")
            lines.append(f"    Branches: {', '.join(branches)}")
        return "\n".join(lines)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python genome-reader.py <genome-file.yaml>")
        sys.exit(1)

    reader = GenomeReader(sys.argv[1])
    print(reader.summary())
