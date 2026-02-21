#!/usr/bin/env node
/**
 * Brand Genome Validator
 * Validates a genome YAML/JSON file against the schema
 */

const fs = require('fs');
const path = require('path');

// Simple YAML parser for genome files
function parseYaml(content) {
  // For production use, install js-yaml: npm install js-yaml
  try {
    const yaml = require('js-yaml');
    return yaml.load(content);
  } catch (e) {
    console.log('Install js-yaml for YAML support: npm install js-yaml');
    console.log('Attempting JSON parse...');
    return JSON.parse(content);
  }
}

const REQUIRED_FIELDS = {
  root: ['brand', 'version', 'genes'],
  gene: ['gene_id', 'category', 'trigger', 'decision_tree'],
  trigger: ['event'],
  decision_tree: ['evaluate', 'branches'],
};

const VALID_CATEGORIES = [
  'crisis', 'pricing', 'competition', 'customer_loss',
  'celebration', 'silence', 'innovation', 'communication', 'identity'
];

function validate(filePath) {
  console.log(`\nValidating: ${filePath}\n`);

  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  let genome;

  try {
    genome = parseYaml(content);
  } catch (e) {
    console.error(`Parse error: ${e.message}`);
    process.exit(1);
  }

  const errors = [];
  const warnings = [];

  // Root validation
  for (const field of REQUIRED_FIELDS.root) {
    if (!genome[field]) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  if (!genome.genes || !Array.isArray(genome.genes)) {
    errors.push('genes must be an array');
  } else {
    // Gene validation
    const geneIds = new Set();

    genome.genes.forEach((gene, idx) => {
      const prefix = `genes[${idx}]`;

      for (const field of REQUIRED_FIELDS.gene) {
        if (!gene[field]) {
          errors.push(`${prefix}: Missing required field: ${field}`);
        }
      }

      if (gene.gene_id) {
        if (geneIds.has(gene.gene_id)) {
          errors.push(`${prefix}: Duplicate gene_id: ${gene.gene_id}`);
        }
        geneIds.add(gene.gene_id);
      }

      if (gene.category && !VALID_CATEGORIES.includes(gene.category)) {
        errors.push(`${prefix}: Invalid category: ${gene.category}`);
      }

      if (gene.trigger) {
        for (const field of REQUIRED_FIELDS.trigger) {
          if (!gene.trigger[field]) {
            errors.push(`${prefix}.trigger: Missing required field: ${field}`);
          }
        }
      }

      if (gene.decision_tree) {
        for (const field of REQUIRED_FIELDS.decision_tree) {
          if (!gene.decision_tree[field]) {
            errors.push(`${prefix}.decision_tree: Missing required field: ${field}`);
          }
        }

        // Check branches have actions
        if (gene.decision_tree.branches) {
          Object.entries(gene.decision_tree.branches).forEach(([name, branch]) => {
            if (!branch.action && !branch.never) {
              warnings.push(`${prefix}.branches.${name}: No action or constraints defined`);
            }
          });
        }
      }

      // Check for "never" constraints (important for agent safety)
      const hasNever = gene.decision_tree?.branches &&
        Object.values(gene.decision_tree.branches).some(b => b.never && b.never.length > 0);

      if (!hasNever && !gene.output_constraints) {
        warnings.push(`${prefix} (${gene.gene_id}): No constraints defined. Consider adding 'never' lists or output_constraints for agent safety.`);
      }
    });

    // Category coverage check
    const coveredCategories = new Set(genome.genes.map(g => g.category).filter(Boolean));
    const missingCategories = VALID_CATEGORIES.filter(c => !coveredCategories.has(c));

    if (missingCategories.length > 0) {
      warnings.push(`Missing gene categories: ${missingCategories.join(', ')}`);
    }
  }

  // Report
  console.log('─'.repeat(50));

  if (errors.length === 0) {
    console.log('VALID - No schema errors found');
  } else {
    console.log(`ERRORS (${errors.length}):`);
    errors.forEach(e => console.log(`  x ${e}`));
  }

  if (warnings.length > 0) {
    console.log(`\nWARNINGS (${warnings.length}):`);
    warnings.forEach(w => console.log(`  ! ${w}`));
  }

  console.log('─'.repeat(50));
  console.log(`Genes: ${genome.genes?.length || 0}`);
  console.log(`Categories covered: ${new Set(genome.genes?.map(g => g.category) || []).size}/${VALID_CATEGORIES.length}`);

  return errors.length === 0;
}

// CLI
const file = process.argv[2];
if (!file) {
  console.log('Usage: node validate.js <genome-file.yaml>');
  process.exit(1);
}

const valid = validate(file);
process.exit(valid ? 0 : 1);
