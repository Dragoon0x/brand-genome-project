#!/usr/bin/env node
/**
 * Brand Genome Completeness Scorer
 * Scores a genome from 0-100 based on coverage
 */

const fs = require('fs');

function parseFile(filePath) {
  try {
    const yaml = require('js-yaml');
    return yaml.load(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
}

const SCORING = {
  identity: { weight: 20, categories: ['identity', 'communication'] },
  communication: { weight: 20, categories: ['communication'] },
  decisions: { weight: 25, categories: ['pricing', 'crisis', 'competition'] },
  boundaries: { weight: 20, check: 'constraints' },
  temporal: { weight: 15, categories: ['innovation', 'silence'] },
};

function score(filePath) {
  const genome = parseFile(filePath);
  const genes = genome.genes || [];

  let totalScore = 0;
  const breakdown = {};

  // Identity score (20 pts)
  const identityGenes = genes.filter(g =>
    ['identity', 'communication'].includes(g.category)
  );
  const identityScore = Math.min(20, identityGenes.length * 5);
  breakdown.identity = identityScore;
  totalScore += identityScore;

  // Communication score (20 pts)
  const commGenes = genes.filter(g => g.category === 'communication');
  const hasMultiChannel = genes.some(g =>
    g.trigger?.channel && g.trigger.channel.length > 1
  );
  let commScore = Math.min(15, commGenes.length * 5);
  if (hasMultiChannel) commScore += 5;
  commScore = Math.min(20, commScore);
  breakdown.communication = commScore;
  totalScore += commScore;

  // Decision genes score (25 pts)
  const decisionCategories = ['pricing', 'crisis', 'competition', 'customer_loss'];
  const coveredDecisions = decisionCategories.filter(cat =>
    genes.some(g => g.category === cat)
  );
  const decisionScore = Math.round((coveredDecisions.length / decisionCategories.length) * 25);
  breakdown.decisions = decisionScore;
  totalScore += decisionScore;

  // Boundary score (20 pts)
  const genesWithConstraints = genes.filter(g => {
    const hasNever = g.decision_tree?.branches &&
      Object.values(g.decision_tree.branches).some(b => b.never && b.never.length > 0);
    const hasOutputConstraints = g.output_constraints &&
      (g.output_constraints.forbidden_words?.length > 0 || g.output_constraints.requires_human_approval);
    return hasNever || hasOutputConstraints;
  });
  const boundaryRatio = genes.length > 0 ? genesWithConstraints.length / genes.length : 0;
  const boundaryScore = Math.round(boundaryRatio * 20);
  breakdown.boundaries = boundaryScore;
  totalScore += boundaryScore;

  // Temporal score (15 pts)
  const temporalGenes = genes.filter(g =>
    ['innovation', 'silence'].includes(g.category)
  );
  const temporalScore = Math.min(15, temporalGenes.length * 5);
  breakdown.temporal = temporalScore;
  totalScore += temporalScore;

  // Report
  console.log(`\nCompleteness Score: ${genome.brand || 'Unknown Brand'}\n`);
  console.log('─'.repeat(50));
  console.log(`  Identity genes:      ${breakdown.identity}/20`);
  console.log(`  Communication genes: ${breakdown.communication}/20`);
  console.log(`  Decision genes:      ${breakdown.decisions}/25`);
  console.log(`  Boundary coverage:   ${breakdown.boundaries}/20`);
  console.log(`  Temporal genes:      ${breakdown.temporal}/15`);
  console.log('─'.repeat(50));
  console.log(`  TOTAL:               ${totalScore}/100`);
  console.log('');

  if (totalScore < 60) {
    console.log('  Status: INCOMPLETE - Not ready for agent consumption');
    console.log('  Add more genes to reach at least 60/100');
  } else if (totalScore < 80) {
    console.log('  Status: ADEQUATE - Functional but could be stronger');
  } else {
    console.log('  Status: STRONG - Ready for production agent use');
  }

  return totalScore;
}

const file = process.argv[2];
if (!file) {
  console.log('Usage: node completeness-score.js <genome-file.yaml>');
  process.exit(1);
}
score(file);
