import React, { useEffect, useState } from 'react';
import socketService from '../services/socket';

const ResourceMonitoring = () => {
  const [monitoringData, setMonitoringData] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');

  useEffect(() => {
    const handleData = (data) => {
      setMonitoringData(data);
    };

    const handleConnected = () => {
      setConnectionStatus('connected');
    };

    const handleDisconnected = () => {
      setConnectionStatus('disconnected');
    };

    const handleError = (error) => {
      console.error('Monitoring error:', error);
      setConnectionStatus('error');
    };

    // Connect to socket
    socketService.connect();

    // Subscribe to events
    socketService.on('monitoring:data', handleData);
    socketService.on('monitoring:connected', handleConnected);
    socketService.on('socket:disconnected', handleDisconnected);
    socketService.on('monitoring:error', handleError);

    // Start monitoring
    socketService.startMonitoring();

    return () => {
      // Cleanup
      socketService.off('monitoring:data', handleData);
      socketService.off('monitoring:connected', handleConnected);
      socketService.off('socket:disconnected', handleDisconnected);
      socketService.off('monitoring:error', handleError);
      socketService.stopMonitoring();
    };
  }, []);

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'is-success';
      case 'connecting': return 'is-warning';
      case 'error': return 'is-danger';
      default: return 'is-light';
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatBps = (bps) => {
    if (bps === 0) return '0 bps';
    const k = 1000;
    const sizes = ['bps', 'Kbps', 'Mbps', 'Gbps'];
    const i = Math.floor(Math.log(bps) / Math.log(k));
    return parseFloat((bps / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="box">
      <div className="level">
        <div className="level-left">
          <h2 className="subtitle">Real-time Monitoring</h2>
        </div>
        <div className="level-right">
          <span className={`tag ${getStatusColor()}`}>
            {connectionStatus.toUpperCase()}
          </span>
        </div>
      </div>

      {!monitoringData ? (
        <div className="notification is-warning">
          <p>Waiting for real-time data...</p>
          <progress className="progress is-small is-primary" max="100">15%</progress>
        </div>
      ) : (
        <>
          {/* CPU & Memory */}
          <div className="columns">
            <div className="column">
              <div className="notification is-info">
                <p className="heading">CPU Load</p>
                <div className="level">
                  <div className="level-left">
                    <p className="title">{monitoringData.cpu.load}%</p>
                  </div>
                  <div className="level-right">
                    <div className="progress-wrapper">
                      <progress 
                        className="progress is-small" 
                        value={monitoringData.cpu.load} 
                        max="100"
                      >
                        {monitoringData.cpu.load}%
                      </progress>
                    </div>
                  </div>
                </div>
                <p className="is-size-7">
                  Frequency: {Math.round(monitoringData.cpu.frequency / 1000)} GHz
                </p>
              </div>
            </div>

            <div className="column">
              <div className="notification is-primary">
                <p className="heading">Memory Usage</p>
                <div className="level">
                  <div className="level-left">
                    <p className="title">
                      {formatBytes(monitoringData.memory.used)} / {formatBytes(monitoringData.memory.total)}
                    </p>
                  </div>
                  <div className="level-right">
                    <p className="title">
                      {Math.round((monitoringData.memory.used / monitoringData.memory.total) * 100)}%
                    </p>
                  </div>
                </div>
                <div className="progress-wrapper">
                  <progress 
                    className="progress is-small is-primary" 
                    value={monitoringData.memory.used} 
                    max={monitoringData.memory.total}
                  >
                    {Math.round((monitoringData.memory.used / monitoringData.memory.total) * 100)}%
                  </progress>
                </div>
              </div>
            </div>

            <div className="column">
              <div className="notification is-success">
                <p className="heading">Uptime</p>
                <p className="title">{monitoringData.uptime}</p>
                <p className="is-size-7">
                  Last updated: {new Date(monitoringData.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>

          {/* Network Monitoring */}
          <div className="columns">
            <div className="column">
              <div className="notification is-link">
                <p className="heading">Download</p>
                <p className="title">{formatBps(monitoringData.throughput.rx_bps)}</p>
                <p className="is-size-7">
                  Total: {formatBytes(monitoringData.throughput.rx_bytes)}
                </p>
              </div>
            </div>

            <div className="column">
              <div className="notification is-warning">
                <p className="heading">Upload</p>
                <p className="title">{formatBps(monitoringData.throughput.tx_bps)}</p>
                <p className="is-size-7">
                  Total: {formatBytes(monitoringData.throughput.tx_bytes)}
                </p>
              </div>
            </div>

            <div className="column">
              <div className="notification is-success">
                <p className="heading">Latency</p>
                <p className="title">{monitoringData.latency.avg_latency_ms} ms</p>
                <p className="is-size-7">
                  Target: {monitoringData.latency.target}
                </p>
              </div>
            </div>

            <div className="column">
              <div className={`notification ${monitoringData.latency.packet_loss_percent > 0 ? 'is-danger' : 'is-light'}`}>
                <p className="heading">Packet Loss</p>
                <p className="title">{monitoringData.latency.packet_loss_percent}%</p>
                <p className="is-size-7">
                  Last ping: {new Date(monitoringData.latency.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ResourceMonitoring;