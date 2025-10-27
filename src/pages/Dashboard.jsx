import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { useAlerts } from '../contexts/AlertContext';
import { 
  AlertTriangle, 
  Shield, 
  Activity, 
  TrendingUp,
  ArrowUpIcon,
  ArrowDownIcon
} from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const { isConnected, selectedAccount } = useWeb3();
  const { alerts, unreadCount, criticalCount } = useAlerts();
  const [riskMetrics, setRiskMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRiskMetrics = async () => {
      try {
        const response = await axios.get('/api/demo/risk-metrics');
        setRiskMetrics(response.data);
      } catch (error) {
        console.error('Error fetching risk metrics:', error);
        // Fallback metrics
        setRiskMetrics({
          overallRisk: 42,
          walletRisk: 35,
          governanceRisk: 58,
          transactionRisk: 31,
          riskTrend: 'decreasing',
          alertsThisWeek: unreadCount,
          criticalAlerts: criticalCount
        });
      } finally {
        setLoading(false);
      }
    };

    fetchRiskMetrics();
  }, [unreadCount, criticalCount]);

  const StatCard = ({ title, value, change, icon: Icon, color = 'gray' }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className={`h-6 w-6 ${color}`} />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">{value}</div>
                {change && (
                  <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                    change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {change > 0 ? <ArrowUpIcon className="h-4 w-4" /> : <ArrowDownIcon className="h-4 w-4" />}
                    {Math.abs(change)}%
                  </div>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );

  const RiskGauge = ({ score, title, size = 'medium' }) => {
    const radius = size === 'large' ? 60 : 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (score / 100) * circumference;
    
    const getRiskColor = (score) => {
      if (score >= 80) return '#EF4444';
      if (score >= 60) return '#F59E0B';
      if (score >= 40) return '#EAB308';
      return '#10B981';
    };

    return (
      <div className="text-center">
        <div className="relative inline-block">
          <svg width={radius * 2 + 20} height={radius * 2 + 20}>
            <circle
              cx={radius + 10}
              cy={radius + 10}
              r={radius}
              stroke="#E5E7EB"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx={radius + 10}
              cy={radius + 10}
              r={radius}
              stroke={getRiskColor(score)}
              strokeWidth="8"
              fill="none"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${radius + 10} ${radius + 10})`}
            />
            <text
              x={radius + 10}
              y={radius + 10}
              textAnchor="middle"
              dy="0.3em"
              className="text-2xl font-bold"
            >
              {score}
            </text>
          </svg>
        </div>
        <div className="mt-2 text-sm font-medium text-gray-900">{title}</div>
      </div>
    );
  };

  if (!isConnected) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-16 w-16 text-purple-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to PolkaSentinel</h2>
          <p className="text-gray-600 mb-6">Connect your wallet to start monitoring risks in the Polkadot ecosystem</p>
          <button className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 font-semibold">
            Connect Wallet to Begin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Your personal AI guardian in the Polkadot ecosystem</p>
        </div>
        <div className="text-sm text-gray-500">
          Connected: {selectedAccount?.name || 'Unknown'}
        </div>
      </div>

      {/* Critical Alert Banner */}
      {criticalCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">
                {criticalCount} Critical Alert{criticalCount !== 1 ? 's' : ''} Require Your Attention
              </h3>
              <p className="text-sm text-red-600 mt-1">
                Immediate action recommended to protect your assets
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Risk Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Risk Overview</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {riskMetrics && (
                <>
                  <RiskGauge score={riskMetrics.overallRisk} title="Overall Risk" size="large" />
                  <RiskGauge score={riskMetrics.walletRisk} title="Wallet Risk" />
                  <RiskGauge score={riskMetrics.governanceRisk} title="Governance Risk" />
                  <RiskGauge score={riskMetrics.transactionRisk} title="Transaction Risk" />
                </>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <StatCard
            title="Active Alerts"
            value={unreadCount}
            change={-12}
            icon={Activity}
            color="text-orange-500"
          />
          <StatCard
            title="Critical Alerts"
            value={criticalCount}
            change={5}
            icon={AlertTriangle}
            color="text-red-500"
          />
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Alerts */}
        <div className="lg:col-span-2 bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Alerts</h2>
          <div className="space-y-4">
            {alerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  alert.severity === 'CRITICAL' ? 'bg-red-50 border-red-200' :
                  alert.severity === 'HIGH' ? 'bg-orange-50 border-orange-200' :
                  alert.severity === 'MEDIUM' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <AlertTriangle className={`h-5 w-5 ${
                    alert.severity === 'CRITICAL' ? 'text-red-500' :
                    alert.severity === 'HIGH' ? 'text-orange-500' :
                    alert.severity === 'MEDIUM' ? 'text-yellow-500' :
                    'text-blue-500'
                  }`} />
                  <div>
                    <h3 className="font-medium text-gray-900">{alert.title}</h3>
                    <p className="text-sm text-gray-600">{alert.description}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded ${
                  alert.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                  alert.severity === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                  alert.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {alert.severity}
                </span>
              </div>
            ))}
            
            {alerts.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Shield className="h-12 w-12 mx-auto mb-3 text-green-400" />
                <p>No alerts detected. All systems normal.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition font-medium">
                Analyze Wallet Risk
              </button>
              <button className="w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition font-medium">
                Check Governance Proposals
              </button>
              <button className="w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition font-medium">
                Chat with AI Assistant
              </button>
              <button className="w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition font-medium">
                View Transaction History
              </button>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">System Status</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">AI Guardian</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Active</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Real-time Monitoring</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Enabled</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Alert System</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;