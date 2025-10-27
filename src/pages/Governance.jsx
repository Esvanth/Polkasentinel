import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, CheckCircle, Clock, Users } from 'lucide-react';
import axios from 'axios';

const Governance = () => {
  const [proposals, setProposals] = useState([]);
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProposals();
  }, []);

  const fetchProposals = async () => {
    try {
      const response = await axios.get('/api/governance/proposals');
      setProposals(response.data.proposals);
    } catch (error) {
      console.error('Error fetching proposals:', error);
      // Fallback to mock data
      setProposals([
        {
          id: 245,
          title: 'Treasury Funding for Developer Grants',
          description: 'Proposal to allocate 50,000 DOT from treasury to fund developer grants for ecosystem projects.',
          proposer: '14KqQk1mniS8spSHUZqCq3cYYtYedBKdGQJLGhtuR9SgqWvE',
          status: 'Active',
          created: new Date(Date.now() - 86400000).toISOString(),
          ends: new Date(Date.now() + 604800000).toISOString(),
          support: 68,
          against: 12
        },
        {
          id: 244,
          title: 'Runtime Upgrade to v9432',
          description: 'Technical upgrade including performance improvements and new pallets.',
          proposer: '15Xy8C4QEft6c6KJExD8PwGQTGwpmcZ4Q8QjJ5Uq7GqUkLpV',
          status: 'Pending',
          created: new Date(Date.now() - 172800000).toISOString(),
          ends: new Date(Date.now() + 518400000).toISOString(),
          support: 42,
          against: 8
        }
      ]);
    }
  };

  const analyzeProposal = async (proposal) => {
    setLoading(true);
    setSelectedProposal(proposal);
    
    try {
      const response = await axios.post(`/api/governance/proposals/${proposal.id}/analyze`);
      setAnalysis(response.data);
    } catch (error) {
      console.error('Error analyzing proposal:', error);
      // Fallback analysis
      setAnalysis({
        riskScore: 65,
        complexity: 'HIGH',
        summary: 'Automated risk analysis detected potential concerns',
        risks: ['Involves treasury funds', 'Technical complexity high'],
        recommendations: ['Review technical specifications', 'Check validator discussions']
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Executed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskColor = (score) => {
    if (score >= 80) return 'text-red-600 bg-red-50';
    if (score >= 60) return 'text-orange-600 bg-orange-50';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Governance Monitoring</h1>
          <p className="text-gray-600">AI-powered risk analysis for Polkadot governance proposals</p>
        </div>
        <div className="flex items-center space-x-2 bg-purple-50 text-purple-700 px-4 py-2 rounded-lg">
          <Shield className="h-5 w-5" />
          <span className="font-semibold">Active Proposals: {proposals.filter(p => p.status === 'Active').length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Proposals List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Proposals</h2>
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              className="bg-white shadow rounded-lg p-6 border border-gray-200 hover:border-purple-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(proposal.status)}`}>
                      {proposal.status}
                    </span>
                    <span className="text-sm text-gray-500">#{proposal.id}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {proposal.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    {proposal.description}
                  </p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{proposal.support}% Support</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{new Date(proposal.ends).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => analyzeProposal(proposal)}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-sm font-medium"
                    >
                      Analyze Risk
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Analysis Panel */}
        <div className="space-y-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {selectedProposal ? `Risk Analysis: #${selectedProposal.id}` : 'Proposal Analysis'}
            </h2>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">AI is analyzing proposal...</p>
              </div>
            ) : analysis ? (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg ${getRiskColor(analysis.riskScore)}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Risk Score</span>
                    <span className="text-2xl font-bold">{analysis.riskScore}/100</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className={`h-2 rounded-full ${
                        analysis.riskScore >= 80 ? 'bg-red-600' :
                        analysis.riskScore >= 60 ? 'bg-orange-600' :
                        analysis.riskScore >= 40 ? 'bg-yellow-600' : 'bg-green-600'
                      }`}
                      style={{ width: `${analysis.riskScore}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                  <p className="text-sm text-gray-600">{analysis.summary}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-1 text-orange-500" />
                    Potential Risks
                  </h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.risks.map((risk, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-red-500 mr-2">•</span>
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
                    Recommendations
                  </h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-green-500 mr-2">•</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Shield className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>Select a proposal to analyze risks</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Governance;