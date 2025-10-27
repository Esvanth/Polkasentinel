import React, { useState } from 'react';
import { useAlerts } from '../contexts/AlertContext';
import { Bell, AlertTriangle, AlertCircle, Info, CheckCircle, Filter, Search } from 'lucide-react';

const Alerts = () => {
  const { alerts, markAsRead, clearAlert, wsConnected } = useAlerts();
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAlerts = alerts.filter(alert => {
    const matchesFilter = filter === 'ALL' || alert.severity === filter;
    const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'CRITICAL': return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'HIGH': return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      case 'MEDIUM': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      default: return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-50 border-red-200 text-red-800';
      case 'HIGH': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'MEDIUM': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default: return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const severityCounts = {
    ALL: alerts.length,
    CRITICAL: alerts.filter(a => a.severity === 'CRITICAL').length,
    HIGH: alerts.filter(a => a.severity === 'HIGH').length,
    MEDIUM: alerts.filter(a => a.severity === 'MEDIUM').length,
    LOW: alerts.filter(a => a.severity === 'LOW').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Alert Center</h1>
          <p className="text-gray-600">Real-time security alerts and risk notifications</p>
        </div>
        <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
          wsConnected ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          <div className={`h-2 w-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-sm font-medium">
            {wsConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Stats and Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
        {/* Severity Filters */}
        <div className="lg:col-span-4 flex flex-wrap gap-2">
          {Object.entries(severityCounts).map(([sev, count]) => (
            <button
              key={sev}
              onClick={() => setFilter(sev)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                filter === sev
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="font-medium">{sev}</span>
              <span className={`px-2 py-1 text-xs rounded-full ${
                filter === sev ? 'bg-purple-500' : 'bg-gray-100'
              }`}>
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search alerts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`border rounded-lg p-6 ${getSeverityColor(alert.severity)} ${
              !alert.isRead ? 'ring-2 ring-purple-500 ring-opacity-20' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                {getSeverityIcon(alert.severity)}
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-semibold text-lg">{alert.title}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      alert.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      alert.severity === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                      alert.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {alert.severity}
                    </span>
                    {!alert.isRead && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 mb-3">{alert.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>{new Date(alert.timestamp).toLocaleString()}</span>
                    {alert.relatedAddress && (
                      <span className="font-mono">Address: {alert.relatedAddress.slice(0, 8)}...</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                {!alert.isRead && (
                  <button
                    onClick={() => markAsRead(alert.id)}
                    className="bg-white text-gray-700 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm font-medium"
                  >
                    Mark Read
                  </button>
                )}
                <button
                  onClick={() => clearAlert(alert.id)}
                  className="bg-white text-red-700 px-3 py-2 rounded-lg border border-red-300 hover:bg-red-50 text-sm font-medium"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredAlerts.length === 0 && (
          <div className="text-center py-12">
            <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No alerts found</h3>
            <p className="text-gray-600">
              {alerts.length === 0 
                ? "No alerts have been triggered yet. All systems are normal."
                : "No alerts match your current filters."
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Alerts;