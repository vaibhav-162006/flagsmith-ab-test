#!/usr/bin/env node
/**
 * Traffic Simulation for Flagsmith A/B Test
 *
 * Simulates users visiting the signup page and converting at different rates
 * for the 3-field vs 6-field form variants.
 *
 * Run: npx tsx scripts/simulate-traffic.ts
 */

// Simulated conversion rates based on typical form length research
// 3-field: ~15% conversion, 6-field: ~8% conversion (hypothesis: shorter = better)
const CONVERSION_RATES = {
  three_field: 0.15,
  six_field: 0.08,
};

const TOTAL_USERS = 2000; // Simulate 2000 users over 4 days
const DAYS = 4;

interface SimulatedUser {
  id: string;
  variant: 'three_field' | 'six_field';
  visited: boolean;
  converted: boolean;
  day: number;
  hour: number;
}

function assignVariant(): 'three_field' | 'six_field' {
  return Math.random() < 0.5 ? 'three_field' : 'six_field';
}

function simulateUser(userId: string, day: number): SimulatedUser {
  const variant = assignVariant();
  const visited = true; // All users visit the page
  const converted = Math.random() < CONVERSION_RATES[variant];
  const hour = Math.floor(Math.random() * 24);

  return {
    id: userId,
    variant,
    visited,
    converted,
    day,
    hour,
  };
}

function runSimulation() {
  console.log('🚀 Starting traffic simulation...');
  console.log(`📊 Simulating ${TOTAL_USERS} users over ${DAYS} days\n`);

  const users: SimulatedUser[] = [];

  for (let day = 1; day <= DAYS; day++) {
    const usersPerDay = Math.floor(TOTAL_USERS / DAYS);
    console.log(`📅 Day ${day}: Generating ${usersPerDay} users...`);

    for (let i = 0; i < usersPerDay; i++) {
      const userId = `user_${day}_${i}_${Math.random().toString(36).slice(2, 8)}`;
      users.push(simulateUser(userId, day));
    }
  }

  // Calculate results
  const threeFieldUsers = users.filter((u) => u.variant === 'three_field');
  const sixFieldUsers = users.filter((u) => u.variant === 'six_field');

  const threeFieldConverted = threeFieldUsers.filter((u) => u.converted).length;
  const sixFieldConverted = sixFieldUsers.filter((u) => u.converted).length;

  const threeFieldRate = (threeFieldConverted / threeFieldUsers.length * 100).toFixed(1);
  const sixFieldRate = (sixFieldConverted / sixFieldUsers.length * 100).toFixed(1);

  const lift = ((threeFieldConverted / threeFieldUsers.length) / (sixFieldConverted / sixFieldUsers.length) - 1) * 100;

  console.log('\n' + '='.repeat(50));
  console.log('📈 EXPERIMENT RESULTS');
  console.log('='.repeat(50));
  console.log(`\n🧪 Experiment: signup_form_fields`);
  console.log(`📋 Hypothesis: Shorter forms (3 fields) convert better than longer forms (6 fields)`);
  console.log(`👥 Total users: ${users.length}`);
  console.log(`\n--- Control (3-field) ---`);
  console.log(`   Users: ${threeFieldUsers.length}`);
  console.log(`   Signups: ${threeFieldConverted}`);
  console.log(`   Conversion rate: ${threeFieldRate}%`);
  console.log(`\n--- Treatment (6-field) ---`);
  console.log(`   Users: ${sixFieldUsers.length}`);
  console.log(`   Signups: ${sixFieldConverted}`);
  console.log(`   Conversion rate: ${sixFieldRate}%`);
  console.log(`\n📊 Relative lift (3-field vs 6-field): ${lift.toFixed(1)}%`);
  console.log(`🏆 Winner: ${lift > 0 ? '3-field (control)' : '6-field (treatment)'}`);

  // Statistical significance (simple z-test for proportions)
  const p1 = threeFieldConverted / threeFieldUsers.length;
  const p2 = sixFieldConverted / sixFieldUsers.length;
  const pPool = (threeFieldConverted + sixFieldConverted) / (threeFieldUsers.length + sixFieldUsers.length);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / threeFieldUsers.length + 1 / sixFieldUsers.length));
  const z = (p1 - p2) / se;
  // Approximate p-value for two-tailed z-test (using erf approximation)
  const erf = (x: number) => {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);
    const t = 1 / (1 + p * x);
    const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return sign * y;
  };
  const pValue = 2 * (1 - 0.5 * (1 + erf(Math.abs(z) / Math.sqrt(2))));

  console.log(`\n📐 Statistical significance:`);
  console.log(`   z-score: ${z.toFixed(2)}`);
  console.log(`   p-value: ${pValue.toFixed(4)}`);
  console.log(`   Significant (p < 0.05): ${pValue < 0.05 ? '✅ YES' : '❌ NO'}`);

  // Daily breakdown
  console.log('\n📅 Daily breakdown:');
  for (let day = 1; day <= DAYS; day++) {
    const dayUsers = users.filter((u) => u.day === day);
    const dayThree = dayUsers.filter((u) => u.variant === 'three_field');
    const daySix = dayUsers.filter((u) => u.variant === 'six_field');
    const dayThreeConv = dayThree.filter((u) => u.converted).length;
    const daySixConv = daySix.filter((u) => u.converted).length;
    console.log(`   Day ${day}: 3-field ${dayThreeConv}/${dayThree.length} (${(dayThreeConv/dayThree.length*100).toFixed(1)}%) | 6-field ${daySixConv}/${daySix.length} (${(daySixConv/daySix.length*100).toFixed(1)}%)`);
  }

  // Output JSON for dashboard
  const results = {
    experiment: 'signup_form_fields',
    hypothesis: 'Shorter forms (3 fields) convert better than longer forms (6 fields)',
    totalUsers: users.length,
    variants: {
      three_field: {
        users: threeFieldUsers.length,
        conversions: threeFieldConverted,
        conversionRate: parseFloat(threeFieldRate),
      },
      six_field: {
        users: sixFieldUsers.length,
        conversions: sixFieldConverted,
        conversionRate: parseFloat(sixFieldRate),
      },
    },
    lift: parseFloat(lift.toFixed(1)),
    winner: lift > 0 ? 'three_field' : 'six_field',
    significance: {
      zScore: parseFloat(z.toFixed(2)),
      pValue: parseFloat(pValue.toFixed(4)),
      significant: pValue < 0.05,
    },
    dailyBreakdown: Array.from({ length: DAYS }, (_, i) => {
      const day = i + 1;
      const dayUsers = users.filter((u) => u.day === day);
      const dayThree = dayUsers.filter((u) => u.variant === 'three_field');
      const daySix = dayUsers.filter((u) => u.variant === 'six_field');
      return {
        day,
        three_field: {
          users: dayThree.length,
          conversions: dayThree.filter((u) => u.converted).length,
        },
        six_field: {
          users: daySix.length,
          conversions: daySix.filter((u) => u.converted).length,
        },
      };
    }),
    timestamp: new Date().toISOString(),
  };

  // Write results to file for dashboard
  const fs = require('fs');
  const path = require('path');
  const outputDir = path.join(process.cwd(), 'public', 'experiment-results');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(outputDir, 'results.json'),
    JSON.stringify(results, null, 2)
  );

  console.log('\n✅ Results saved to public/experiment-results/results.json');
  console.log('\n🎬 Ready for demo video!');
  console.log('   - Show the live app at localhost:3000');
  console.log('   - Show Flagsmith dashboard with experiment config');
  console.log('   - Show these results');

  return results;
}

runSimulation();