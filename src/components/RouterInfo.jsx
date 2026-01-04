import React, { useEffect, useState } from 'react';
import { getRouterInfo, getInterfaces } from '../services/api';

const RouterInfo = () => {
  const [staticData, setStaticData] = useState(null);
  const [interfaces, setInterfaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStaticData = async () => {
      try {
        setLoading(true);
        const [routerData, interfacesData] = await Promise.all([
          getRouterInfo(),
          getInterfaces(),
        ]);
        
        if (routerData.success) setStaticData(routerData.data);
        if (interfacesData.success) setInterfaces(interfacesData.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStaticData();
  }, []);

  if (loading) {
    return (
      <div className="box">
        <h2 className="subtitle">Router Information</h2>
        <progress className="progress is-small is-primary" max="100">Loading...</progress>
      </div>
    );
  }

  if (error) {
    return (
      <div className="box">
        <h2 className="subtitle">Router Information</h2>
        <div className="notification is-danger">
          <p>Error loading router information: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="box">
      <h2 className="subtitle">Router Information</h2>
      
      {staticData && (
        <div className="content">
          <div className="columns">
            <div className="column">
              <table className="table is-fullwidth is-striped">
                <tbody>
                  <tr>
                    <td><strong>Device Name</strong></td>
                    <td>{staticData.identity}</td>
                  </tr>
                  <tr>
                    <td><strong>RouterOS Version</strong></td>
                    <td>{staticData.version}</td>
                  </tr>
                  <tr>
                    <td><strong>Architecture</strong></td>
                    <td>{staticData.architecture}</td>
                  </tr>
                  <tr>
                    <td><strong>CPU Cores</strong></td>
                    <td>{staticData.cpu_cores}</td>
                  </tr>
                  <tr>
                    <td><strong>CPU Frequency</strong></td>
                    <td>{Math.round(staticData.cpu_frequency / 1000)} GHz</td>
                  </tr>
                  <tr>
                    <td><strong>Total Memory</strong></td>
                    <td>{Math.round(staticData.total_memory / 1024 / 1024)} MB</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="column">
              <h3 className="title is-5">Active Interfaces</h3>
              {interfaces.length > 0 ? (
                <div className="tags">
                  {interfaces.map(iface => (
                    <span key={iface.name} className="tag is-info is-light">
                      {iface.name} ({iface.type})
                    </span>
                  ))}
                </div>
              ) : (
                <p>No active interfaces found</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouterInfo;