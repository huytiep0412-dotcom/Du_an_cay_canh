import React from 'react';
import './components.css';

const RecentOrders = () => {
  const orders = [
    { id: '#ORD-001', customer: 'John Doe', items: '2x Margherita, 1x Coke', total: '$32.50', status: 'Preparing', time: '10 min ago' },
    { id: '#ORD-002', customer: 'Jane Smith', items: '1x Pepperoni, 1x Fries', total: '$18.00', status: 'Ready', time: '25 min ago' },
    { id: '#ORD-003', customer: 'Mike Johnson', items: '3x Veggie Supreme', total: '$45.00', status: 'Delivered', time: '1 hr ago' },
  ];

  const getStatusClass = (status) => {
    switch(status) {
      case 'Preparing': return 'status-warning';
      case 'Ready': return 'status-success';
      case 'Delivered': return 'status-muted';
      default: return '';
    }
  };

  return (
    <div className="recent-orders animate-slide-up" style={{ animationDelay: '0.4s' }}>
      <div className="flex justify-between items-center header-row">
        <h3>Recent Orders</h3>
        <button className="text-primary text-sm font-medium">See All</button>
      </div>
      
      <div className="orders-list flex-col gap-3">
        {orders.map((order, idx) => (
          <div key={idx} className="order-item glass-panel flex justify-between items-center">
            <div className="order-info flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="order-id font-semibold">{order.id}</span>
                <span className={`order-status ${getStatusClass(order.status)}`}>{order.status}</span>
              </div>
              <span className="order-customer text-sm">{order.customer}</span>
              <span className="order-items text-muted text-xs truncate">{order.items}</span>
            </div>
            <div className="order-meta flex-col items-end gap-2">
              <span className="order-total font-bold">{order.total}</span>
              <span className="order-time text-muted text-xs">{order.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentOrders;
