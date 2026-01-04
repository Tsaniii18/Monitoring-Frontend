// App.jsx - Main Component
import React from 'react';
import RouterInfo from './components/RouterInfo';
import ResourceMonitoring from './components/ResourceMonitoring';
import './index.css';

function App() {
  return (
    <section className="section">
      <div className="container">
        <div className="header">
          <h1 className="title has-text-centered">
            MikroTik Network Monitoring
          </h1>
          <p className="subtitle has-text-centered">
            Real-time monitoring dashboard for MikroTik CHR
          </p>
        </div>

        <div className="content">
          {/* Static Information */}
          <RouterInfo />
          
          {/* Real-time Monitoring */}
          <ResourceMonitoring />
          
          {/* Footer */}
          <footer className="footer">
            <div className="content has-text-centered">
              <p>
                <strong>MikroTik Monitoring System</strong> - Built for research & network analysis
              </p>
              <p className="is-size-7">
                Data updates every 2 seconds | Last refresh: {new Date().toLocaleTimeString()}
              </p>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}

export default App;