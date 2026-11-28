'use client';

import { useEffect, useState } from 'react';

interface ExperimentResults {
  experiment: string;
  hypothesis: string;
  totalUsers: number;
  variants: {
    three_field: { users: number; conversions: number; conversionRate: number };
    six_field: { users: number; conversions: number; conversionRate: number };
  };
  lift: number;
  winner: string;
  significance: { zScore: number; pValue: number; significant: boolean };
  dailyBreakdown: Array<{
    day: number;
    three_field: { users: number; conversions: number };
    six_field: { users: number; conversions: number };
  }>;
  timestamp: string;
}

export default function ResultsPage() {
  const [results, setResults] = useState<ExperimentResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/experiment-results/results.json')
      .then((res) => {
        if (!res.ok) throw new Error('Results not found. Run simulation first.');
        return res.json();
      })
      .then((data) => {
        setResults(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading experiment results...</p>
        </div>
      </main>
    );
  }

  if (error || !results) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4">
        <div className="max-w-md mx-auto text-center bg-white p-8 rounded-xl shadow-lg border border-gray-100">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Results not found</h2>
          <p className="text-gray-600 mb-6">{error || 'No experiment data available'}</p>
          <div className="bg-gray-100 p-4 rounded-lg text-left text-sm font-mono">
            <p>Run the simulation first:</p>
            <p className="mt-2 text-blue-600">npx tsx scripts/simulate-traffic.ts</p>
          </div>
        </div>
      </main>
    );
  }

  const { variants, lift, winner, significance, dailyBreakdown, totalUsers, timestamp } = results;

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Experiment Results</h1>
          <p className="text-gray-600">signup_form_fields — 3-field vs 6-field signup form</p>
          <p className="text-sm text-gray-400 mt-1">Generated: {new Date(timestamp).toLocaleString()}</p>
        </div>

        {/* Winner Banner */}
        <div className={`mb-8 p-6 rounded-xl text-center ${
          winner === 'three_field' ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'
        }`}>
          <div className="text-4xl font-bold mb-2">
            {winner === 'three_field' ? '🏆 3-field variant wins!' : '🏆 6-field variant wins!'}
          </div>
          <div className="text-lg">
            {Math.abs(lift).toFixed(1)}% higher conversion rate
            {significance.significant ? ' (statistically significant)' : ' (not statistically significant)'}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            p-value: {significance.pValue} | z-score: {significance.zScore}
          </div>
        </div>

        {/* Main Metrics */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          {/* 3-field card */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Control: 3-field form</h2>
              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm font-medium">Email, Password, Confirm</span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-gray-900">{variants.three_field.users.toLocaleString()}</div>
                <div className="text-sm text-gray-500">Users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">{variants.three_field.conversions.toLocaleString()}</div>
                <div className="text-sm text-gray-500">Signups</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-600">{variants.three_field.conversionRate}%</div>
                <div className="text-sm text-gray-500">Conversion</div>
              </div>
            </div>
          </div>

          {/* 6-field card */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Treatment: 6-field form</h2>
              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm font-medium">+ Name, Company, Role, Phone</span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-gray-900">{variants.six_field.users.toLocaleString()}</div>
                <div className="text-sm text-gray-500">Users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">{variants.six_field.conversions.toLocaleString()}</div>
                <div className="text-sm text-gray-500">Signups</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-600">{variants.six_field.conversionRate}%</div>
                <div className="text-sm text-gray-500">Conversion</div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Breakdown Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Daily Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Day</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">3-field Users</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">3-field Conversions</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">3-field Rate</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">6-field Users</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">6-field Conversions</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-500">6-field Rate</th>
                </tr>
              </thead>
              <tbody>
                {dailyBreakdown.map((day) => (
                  <tr key={day.day} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Day {day.day}</td>
                    <td className="py-3 px-4 text-right text-gray-700">{day.three_field.users}</td>
                    <td className="py-3 px-4 text-right text-green-600 font-medium">{day.three_field.conversions}</td>
                    <td className="py-3 px-4 text-right text-blue-600 font-medium">
                      {(day.three_field.users > 0 ? (day.three_field.conversions / day.three_field.users * 100).toFixed(1) : '0')}%
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700">{day.six_field.users}</td>
                    <td className="py-3 px-4 text-right text-green-600 font-medium">{day.six_field.conversions}</td>
                    <td className="py-3 px-4 text-right text-blue-600 font-medium">
                      {(day.six_field.users > 0 ? (day.six_field.conversions / day.six_field.users * 100).toFixed(1) : '0')}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Statistical Details */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Statistical Analysis</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">{significance.zScore > 0 ? '+' : ''}{significance.zScore}</div>
              <div className="text-sm text-gray-500">z-score</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">{significance.pValue}</div>
              <div className="text-sm text-gray-500">p-value</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">{significance.significant ? '✅ Significant' : '❌ Not Significant'}</div>
              <div className="text-sm text-gray-500">{'p < 0.05'}</div>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4 text-center">
            Two-proportion z-test. Sample size: {totalUsers} users across {dailyBreakdown.length} days.
          </p>
        </div>

        {/* Back link */}
        <div className="text-center">
          <a href="/" className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Experiment
          </a>
        </div>
      </div>
    </main>
  );
}