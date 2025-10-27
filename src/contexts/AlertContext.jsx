import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AlertContext = createContext();

export const useAlerts = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertProvider');
  }
  return context;
};

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [lastAlert, setLastAlert] = useState(null);

  // Fetch initial alerts
  const fetchAlerts = async () => {
    try {
      const response = await axios.get('/api/alerts');
      setAlerts(response.data.alerts || []);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      // Load demo data if API is not available
      const demoResponse = await axios.get('/api/demo/alerts');
      setAlerts(demoResponse.data);
    }
  };

  // WebSocket connection for real-time alerts
  useEffect(() => {
    const ws = new WebSocket(`ws://${window.location.hostname}:5000`);

    ws.onopen = () => {
      console.log('Connected to alert WebSocket');
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'NEW_ALERT') {
          const newAlert = data.data;
          setAlerts(prev => [newAlert, ...prev]);
          setLastAlert(newAlert);
          
          // Show browser notification
          if (Notification.permission === 'granted') {
            new Notification('PolkaSentinel Alert', {
              body: newAlert.title,
              icon: '/favicon.ico'
            });
          }
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from alert WebSocket');
      setWsConnected(false);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsConnected(false);
    };

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      ws.close();
    };
  }, []);

  // Fetch alerts on component mount
  useEffect(() => {
    fetchAlerts();
  }, []);

  const markAsRead = async (alertId) => {
    try {
      await axios.patch(`/api/alerts/${alertId}/read`);
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId ? { ...alert, isRead: true } : alert
        )
      );
    } catch (error) {
      console.error('Error marking alert as read:', error);
      // Update locally if API fails
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId ? { ...alert, isRead: true } : alert
        )
      );
    }
  };

  const clearAlert = (alertId) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const value = {
    alerts,
    wsConnected,
    lastAlert,
    fetchAlerts,
    markAsRead,
    clearAlert,
    unreadCount: alerts.filter(alert => !alert.isRead).length,
    criticalCount: alerts.filter(alert => alert.severity === 'CRITICAL').length
  };

  return (
    <AlertContext.Provider value={value}>
      {children}
    </AlertContext.Provider>
  );
};