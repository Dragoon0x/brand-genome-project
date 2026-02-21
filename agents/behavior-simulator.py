"""
Brand Behavior Simulator
Simulates how a brand agent would respond to various scenarios using its genome.
"""

import json
import sys
from pathlib import Path

try:
    import yaml
    HAS_YAML = True
except ImportError:
    HAS_YAML = False


class BehaviorSimulator:
    """Simulates brand responses based on genome decision trees."""

    def __init__(self, genome_path: str):
        content = Path(genome_path).read_text()
        if genome_path.endswith((".yaml", ".yml")):
            if not HAS_YAML:
                raise ImportError("pip install pyyaml")
            self.genome = yaml.safe_load(content)
        else:
            self.genome = json.loads(content)

    def simulate(self, event: str, context: dict) -> dict:
        """
        Simulate a brand response to an event.

        Args:
            event: The trigger event (e.g. "public_criticism")
            context: Additional context like severity, channel, branch selection

        Returns:
            Simulated response with action, tone, and constraints
        """
        severity = context.get("severity")
        channel = context.get("channel")
        branch_key = context.get("branch")

        # Find matching genes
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

        if not matches:
            return {
                "status": "no_matching_gene",
                "event": event,
                "recommendation": "No genome data for this scenario. Escalate to human."
            }

        results = []
        for gene in matches:
            branches = gene.get("decision_tree", {}).get("branches", {})

            if branch_key and branch_key in branches:
                selected = {branch_key: branches[branch_key]}
            else:
                selected = branches

            for name, branch in selected.items():
                result = {
                    "gene_id": gene["gene_id"],
                    "branch": name,
                    "action": branch.get("action", "undefined"),
                    "tone": branch.get("tone", "undefined"),
                    "response_speed": branch.get("response_speed"),
                    "escalation": branch.get("escalation"),
                    "never_do": branch.get("never", []),
                    "requires_approval": gene.get("output_constraints", {}).get("requires_human_approval", False),
                }
                results.append(result)

        return {
            "status": "genes_found",
            "event": event,
            "context": context,
            "possible_responses": results,
        }

    def run_scenario(self, scenario: dict) -> None:
        """Run a named scenario and print results."""
        print(f"\nScenario: {scenario.get('name', 'Unnamed')}")
        print(f"Event: {scenario['event']}")
        print(f"Context: {json.dumps(scenario.get('context', {}))}")
        print("-" * 50)

        result = self.simulate(scenario["event"], scenario.get("context", {}))

        if result["status"] == "no_matching_gene":
            print(f"  No matching gene. {result['recommendation']}")
        else:
            for resp in result["possible_responses"]:
                print(f"  Gene: {resp['gene_id']} -> {resp['branch']}")
                print(f"  Action: {resp['action']}")
                print(f"  Tone: {resp['tone']}")
                if resp["never_do"]:
                    print(f"  NEVER: {', '.join(resp['never_do'])}")
                if resp["requires_approval"]:
                    print(f"  Requires human approval: YES")
                print()


EXAMPLE_SCENARIOS = [
    {
        "name": "Customer publicly criticizes product on Twitter",
        "event": "public_criticism",
        "context": {"severity": "high", "channel": "social", "branch": "valid_criticism"}
    },
    {
        "name": "Competitor launches similar product at lower price",
        "event": "competitor_offers_lower_price",
        "context": {"branch": "large_difference"}
    },
    {
        "name": "Major service outage",
        "event": "service_outage",
        "context": {"severity": "critical", "branch": "full_outage"}
    },
    {
        "name": "Enterprise customer wants to cancel",
        "event": "enterprise_cancellation",
        "context": {"severity": "high", "branch": "competitor_switch"}
    },
]

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python behavior-simulator.py <genome-file.yaml>")
        sys.exit(1)

    sim = BehaviorSimulator(sys.argv[1])
    for scenario in EXAMPLE_SCENARIOS:
        sim.run_scenario(scenario)
