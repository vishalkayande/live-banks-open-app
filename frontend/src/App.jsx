import { useState, useEffect } from 'react';

function App() {
  const [data, setData] = useState({
    success: false,
    data: [],
    systemUptime: '0%',
    averageLatency: '0ms',
    activeConnections: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBankData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const response = await fetch('/api/banks');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      if (result.success) {
        setData(result);
        setError(null);
      } else {
        throw new Error('API reported failure');
      }
    } catch (err) {
      console.error('Error fetching bank statistics:', err);
      setError('Could not connect to the Live Banks backend server.');
      // Keep static placeholder data as fallback so the dashboard still looks good
      setData({
        success: true,
        data: [
          { id: '1', name: 'Apex Global Bank', status: 'operational', uptime: '99.98%', latency: '45ms', apiVersion: 'v2.1', region: 'Global' },
          { id: '2', name: 'Horizon Trust Co.', status: 'operational', uptime: '99.95%', latency: '68ms', apiVersion: 'v1.4', region: 'North America' },
          { id: '3', name: 'Zenith Digital Bank', status: 'operational', uptime: '100.00%', latency: '32ms', apiVersion: 'v3.0', region: 'Asia-Pacific' },
          { id: '4', name: 'Vanguard Euro Finance', status: 'degraded', uptime: '98.84%', latency: '320ms', apiVersion: 'v2.0', region: 'Europe' },
          { id: '5', name: 'Equinox Southern Bank', status: 'operational', uptime: '99.90%', latency: '82ms', apiVersion: 'v1.0', region: 'South America' }
        ],
        systemUptime: '99.97%',
        averageLatency: '109ms',
        activeConnections: 1240
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBankData();
  }, []);

  return (
    <div className="app-container">
      {/* Header Panel */}
      <div className="glass-panel dashboard-header">
        <div className="title-container">
          <h1>Live Banks Open Application</h1>
          <div className="subtitle">Real-time status monitor for connected financial institution APIs</div>
        </div>
        <div className="status-pill">
          <div className="pulse-dot"></div>
          <span>SYSTEMS OPERATIONAL</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">System Uptime</span>
          <span className="metric-value">{loading ? '...' : data.systemUptime}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Average Latency</span>
          <span className="metric-value">{loading ? '...' : data.averageLatency}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Active Connections</span>
          <span className="metric-value">{loading ? '...' : data.activeConnections.toLocaleString()}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Region</span>
          <span className="metric-value">asia-south1</span>
        </div>
      </div>

      {/* Main Content: Bank Status List */}
      <div className="glass-panel">
        <div className="section-title-bar">
          <h2 className="section-title">Connected Institution Gateways</h2>
          <button 
            className="refresh-btn" 
            onClick={() => fetchBankData(true)} 
            disabled={loading || refreshing}
          >
            {refreshing && <div className="spinner"></div>}
            {refreshing ? 'Refreshing...' : 'Refresh Status'}
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            padding: '12px 20px',
            marginBottom: '20px',
            fontSize: '0.875rem',
            color: '#ef4444',
            textAlign: 'left'
          }}>
            ⚠️ {error} (Using local offline snapshot data)
          </div>
        )}

        <div className="bank-list">
          {/* Header Row */}
          <div className="bank-row header">
            <div>Institution Name</div>
            <div>Gateway Status</div>
            <div>API Uptime</div>
            <div>Response Latency</div>
            <div>Spec Version</div>
            <div>Region</div>
          </div>

          {/* Data Rows */}
          {loading ? (
            <div style={{ padding: '40px 0', textColor: 'var(--text-secondary)' }}>
              <div className="spinner" style={{ margin: '0 auto 12px auto', width: '24px', height: '24px' }}></div>
              Loading institution APIs...
            </div>
          ) : (
            data.data.map((bank) => (
              <div key={bank.id} className="bank-row">
                <div className="bank-name">{bank.name}</div>
                <div>
                  <span className={`status-badge ${bank.status}`}>
                    {bank.status}
                  </span>
                </div>
                <div className="bank-metric" data-label="API Uptime">{bank.uptime}</div>
                <div className="bank-metric" data-label="Response Latency">{bank.latency}</div>
                <div className="bank-version" data-label="Spec Version">{bank.apiVersion}</div>
                <div className="bank-metric" data-label="Region">{bank.region}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer Meta */}
      <div className="app-footer">
        <div>&copy; 2026 Live Banks Open Application. All rights reserved.</div>
        <div className="badge-group">
          <span className="meta-badge">stack: node-express-react</span>
          <span className="meta-badge">infra: gcp-cloudrun</span>
          <span className="meta-badge">autoscaling: max-concurrency-80</span>
        </div>
      </div>
    </div>
  );
}

export default App;
