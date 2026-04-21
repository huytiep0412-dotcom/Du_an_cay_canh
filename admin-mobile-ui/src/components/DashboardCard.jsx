import React from 'react';
import './components.css';

const DashboardCard = ({ title, value, trend, trendValue, icon, delay, extraClass = '' }) => {
  const isPositive = trend === 'up';
  
  return (
    <div className={`dashboard-card glass-panel animate-slide-up ${extraClass}`} style={{ animationDelay: `${delay}s` }}>
      <div className="card-header flex justify-between items-center">
        <span className="card-title text-muted">{title}</span>
        <div className="card-icon">{icon}</div>
      </div>
      <div className="card-body">
        <h3 className="card-value">{value}</h3>
        <div className={`card-trend ${isPositive ? 'text-success' : 'text-danger'} flex items-center gap-2`}>
          {isPositive ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
          )}
          <span>{trendValue} vs last week</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;
