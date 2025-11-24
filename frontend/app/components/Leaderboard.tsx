'use client';

import { useState, useEffect } from 'react';
import { ApiClient, ReputationResponse } from '../../lib/api';

export default function Leaderboard() {
  const [data, setData] = useState<ReputationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<ReputationResponse | null>(null);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const results = await ApiClient.getTopReputations(10);
      setData(results);
      setError(null);
    } catch (err) {
      setError('Failed to load leaderboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
          <p className="text-gray-600 text-sm font-medium">Loading trust metrics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 max-w-2xl mx-auto">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Data loading error</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Trust Leaderboard</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Real-time reputation scores and trust metrics for top-performing identities in our network
        </p>
      </div>

      {/* Main Leaderboard Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-50/80">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Top Performers</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              {/* <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg> */}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rank</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Identity</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Handle</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Trust Score</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Global</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Network</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Misinfo</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((item, index) => {
                const scorePercent = Math.round(item.reputation.overallScore * 100);
                const globalPercent = Math.round(item.reputation.scores.global * 100);
                const networkPercent = item.reputation.scores.networkTrust !== undefined 
                  ? Math.round(item.reputation.scores.networkTrust * 100) : null;
                const misinfoPercent = item.reputation.scores.misinfoResistance !== undefined
                  ? Math.round(item.reputation.scores.misinfoResistance * 100) : null;
                
                const getScoreColor = (value: number | null) => {
                  if (value === null) return { text: 'text-gray-400', bg: 'bg-gray-100', border: 'border-gray-200' };
                  if (value >= 80) return { text: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' };
                  if (value >= 60) return { text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' };
                  if (value >= 40) return { text: 'text-gray-700', bg: 'bg-gray-50', border: 'border-gray-200' };
                  return { text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' };
                };

                const scoreColors = getScoreColor(scorePercent);

                return (
                  <tr 
                    key={item.subject.id} 
                    className="group hover:bg-gray-50 transition-all duration-200 cursor-pointer"
                    onClick={() => setSelectedUser(item)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                          index === 0 ? 'bg-yellow-100 text-yellow-800' :
                          index === 1 ? 'bg-gray-100 text-gray-800' :
                          index === 2 ? 'bg-orange-100 text-orange-800' :
                          'bg-blue-50 text-blue-700'
                        }`}>
                          {index + 1}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{item.subject.displayName}</div>
                        <div className="text-xs text-gray-500 truncate max-w-[200px]">{item.subject.id}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      @{item.subject.handle || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex justify-end">
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${scoreColors.bg} ${scoreColors.text} border ${scoreColors.border}`}>
                          {scorePercent}%
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                      {globalPercent}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                      {networkPercent !== null ? `${networkPercent}%` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                      {misinfoPercent !== null ? `${misinfoPercent}%` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                          scorePercent >= 80 ? 'bg-green-100 text-green-800 ring-1 ring-green-200' :
                          scorePercent >= 60 ? 'bg-blue-100 text-blue-800 ring-1 ring-blue-200' :
                          scorePercent >= 40 ? 'bg-gray-100 text-gray-800 ring-1 ring-gray-200' :
                          'bg-red-100 text-red-800 ring-1 ring-red-200'
                        }`}>
                          {scorePercent >= 80 ? 'Excellent' :
                           scorePercent >= 60 ? 'Good' :
                           scorePercent >= 40 ? 'Fair' : 'Needs Review'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trust Metrics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {data.slice(0, 4).map((item, index) => {
          const trustScore = Math.round(item.reputation.overallScore * 100);
          const getTrustLevel = (score: number) => {
            if (score >= 80) return { level: 'Excellent', color: 'text-green-600', bg: 'bg-green-500', badge: 'bg-green-100 text-green-800' };
            if (score >= 60) return { level: 'Good', color: 'text-blue-600', bg: 'bg-blue-500', badge: 'bg-blue-100 text-blue-800' };
            if (score >= 40) return { level: 'Fair', color: 'text-gray-600', bg: 'bg-gray-500', badge: 'bg-gray-100 text-gray-800' };
            return { level: 'Review', color: 'text-red-600', bg: 'bg-red-500', badge: 'bg-red-100 text-red-800' };
          };

          const trustInfo = getTrustLevel(trustScore);

          return (
            <div key={item.subject.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 truncate">{item.subject.displayName}</h3>
                  <p className="text-xs text-gray-500">@{item.subject.handle}</p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${trustInfo.badge}`}>
                  {trustInfo.level}
                </span>
              </div>

              {/* Trust Score Circle */}
              <div className="flex justify-center my-6">
                <div className="relative">
                  <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#E5E7EB"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke={trustScore >= 80 ? '#10B981' : trustScore >= 60 ? '#3B82F6' : trustScore >= 40 ? '#6B7280' : '#EF4444'}
                      strokeWidth="3"
                      strokeDasharray={`${trustScore}, 100`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-gray-900">{trustScore}%</span>
                  </div>
                </div>
              </div>

              {/* Metric Breakdown */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">Global Score</span>
                  <span className="font-semibold text-gray-900">
                    {Math.round(item.reputation.scores.global * 100)}%
                  </span>
                </div>
                {item.reputation.scores.networkTrust !== undefined && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">Network Trust</span>
                    <span className="font-semibold text-gray-900">
                      {Math.round(item.reputation.scores.networkTrust * 100)}%
                    </span>
                  </div>
                )}
                {item.reputation.scores.misinfoResistance !== undefined && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">Misinfo Resistance</span>
                    <span className="font-semibold text-gray-900">
                      {Math.round(item.reputation.scores.misinfoResistance * 100)}%
                    </span>
                  </div>
                )}
              </div>

              {/* View Details Button */}
              <button 
                onClick={() => setSelectedUser(item)}
                className="w-full mt-4 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors duration-200"
              >
                View Detailed Analysis
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer Note */}
      <div className="text-center py-8 border-t border-gray-100">
        <p className="text-sm text-gray-500">
          Trust scores are calculated in real-time based on network activity and verification metrics
        </p>
      </div>
    </div>
  );
}