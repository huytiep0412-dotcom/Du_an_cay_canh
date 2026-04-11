import { FiPackage, FiShoppingBag, FiUsers, FiDollarSign, FiTrendingUp, FiTrendingDown, FiFileText, FiStar, FiBox } from 'react-icons/fi'
import '../Admin/ProductManager.css'
import './Dashboard.css'

const stats = [
  { label: 'Tổng sản phẩm', value: '20', icon: <FiPackage size={22} />, change: '+3', up: true, color: '#4caf50' },
  { label: 'Đơn hàng tháng', value: '48', icon: <FiShoppingBag size={22} />, change: '+12', up: true, color: '#2196f3' },
  { label: 'Doanh thu tháng', value: '24.5M ₫', icon: <FiDollarSign size={22} />, change: '+18%', up: true, color: '#ff9800' },
  { label: 'Người dùng', value: '156', icon: <FiUsers size={22} />, change: '+8', up: true, color: '#9c27b0' },
]

const recentOrders = [
  { id: 'DH008', customer: 'Bùi Thị H', total: '680.000 ₫', status: 'Chờ xác nhận', statusColor: '#e65100' },
  { id: 'DH007', customer: 'Đỗ Văn G', total: '445.000 ₫', status: 'Đang giao', statusColor: '#7b1fa2' },
  { id: 'DH004', customer: 'Phạm Thị D', total: '1.500.000 ₫', status: 'Đang xử lý', statusColor: '#1565c0' },
  { id: 'DH005', customer: 'Hoàng Văn E', total: '880.000 ₫', status: 'Đã giao', statusColor: '#4caf50' },
  { id: 'DH001', customer: 'Nguyễn Văn A', total: '1.250.000 ₫', status: 'Đã giao', statusColor: '#4caf50' },
]

const topProducts = [
  { name: 'Monstera Deliciosa', sold: 45, revenue: '20.250.000 ₫' },
  { name: 'Sen Đá Echeveria', sold: 38, revenue: '3.230.000 ₫' },
  { name: 'Kim Tiền', sold: 32, revenue: '11.200.000 ₫' },
  { name: 'Lưỡi Hổ', sold: 28, revenue: '5.040.000 ₫' },
  { name: 'Lan Hồ Điệp', sold: 15, revenue: '11.250.000 ₫' },
]

const monthlyRevenue = [
  { month: 'T1', revenue: 12, expense: 8 },
  { month: 'T2', revenue: 15, expense: 9 },
  { month: 'T3', revenue: 18, expense: 10 },
  { month: 'T4', revenue: 24.5, expense: 12 },
]

function Dashboard() {
  return (
    <div className="pm">
      <div className="pm-page-header">
        <div className="pm-page-header__left">
          <h1>Tổng quan</h1>
          <p>Tổng quan hoạt động kinh doanh của cửa hàng</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="dash-stats">
        {stats.map((stat, i) => (
          <div key={i} className="dash-stat-card">
            <div className="dash-stat-card__icon" style={{ background: stat.color + '15', color: stat.color }}>
              {stat.icon}
            </div>
            <div className="dash-stat-card__info">
              <div className="dash-stat-card__value">{stat.value}</div>
              <div className="dash-stat-card__label">{stat.label}</div>
            </div>
            <div className={`dash-stat-card__change ${stat.up ? 'dash-stat-card__change--up' : 'dash-stat-card__change--down'}`}>
              {stat.up ? <FiTrendingUp size={14} /> : <FiTrendingDown size={14} />}
              {stat.change}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="dash-grid">
        {/* Revenue Chart */}
        <div className="dash-card dash-card--lg">
          <div className="dash-card__header">
            <h3>Doanh thu & Chi phí</h3>
            <span className="dash-card__subtitle">4 tháng gần nhất (triệu ₫)</span>
          </div>
          <div className="dash-chart-bars">
            {monthlyRevenue.map((m, i) => (
              <div key={i} className="dash-chart-bar-group">
                <div className="dash-chart-bar-container">
                  <div className="dash-chart-bar dash-chart-bar--revenue" style={{ height: `${(m.revenue / 30) * 100}%` }}>
                    <span className="dash-chart-bar__tooltip">{m.revenue}M</span>
                  </div>
                  <div className="dash-chart-bar dash-chart-bar--expense" style={{ height: `${(m.expense / 30) * 100}%` }}>
                    <span className="dash-chart-bar__tooltip">{m.expense}M</span>
                  </div>
                </div>
                <span className="dash-chart-bar__label">{m.month}</span>
              </div>
            ))}
          </div>
          <div className="dash-chart-legend">
            <span className="dash-chart-legend__item"><span className="dash-chart-legend__dot" style={{ background: '#4caf50' }}></span>Doanh thu</span>
            <span className="dash-chart-legend__item"><span className="dash-chart-legend__dot" style={{ background: '#ff9800' }}></span>Chi phí</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="dash-card">
          <div className="dash-card__header">
            <h3>Tình trạng kho</h3>
          </div>
          <div className="dash-inventory-stats">
            <div className="dash-inv-item">
              <div className="dash-inv-item__icon" style={{ background: '#e8f5e9', color: '#4caf50' }}><FiBox size={18} /></div>
              <div>
                <div className="dash-inv-item__value">423</div>
                <div className="dash-inv-item__label">Tổng tồn kho</div>
              </div>
            </div>
            <div className="dash-inv-item">
              <div className="dash-inv-item__icon" style={{ background: '#fff3e0', color: '#e65100' }}><FiPackage size={18} /></div>
              <div>
                <div className="dash-inv-item__value">5</div>
                <div className="dash-inv-item__label">Sắp hết hàng</div>
              </div>
            </div>
            <div className="dash-inv-item">
              <div className="dash-inv-item__icon" style={{ background: '#e3f2fd', color: '#1565c0' }}><FiFileText size={18} /></div>
              <div>
                <div className="dash-inv-item__value">10</div>
                <div className="dash-inv-item__label">Bài viết</div>
              </div>
            </div>
            <div className="dash-inv-item">
              <div className="dash-inv-item__icon" style={{ background: '#f3e5f5', color: '#7b1fa2' }}><FiStar size={18} /></div>
              <div>
                <div className="dash-inv-item__value">4.5 <FiStar size={14} style={{ fill: '#f5c518', color: '#f5c518', verticalAlign: 'middle' }} /></div>
                <div className="dash-inv-item__label">Đánh giá TB</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="dash-grid">
        {/* Recent Orders */}
        <div className="dash-card">
          <div className="dash-card__header">
            <h3>Đơn hàng gần đây</h3>
          </div>
          <table className="dash-table">
            <thead>
              <tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Trạng thái</th></tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id}>
                  <td><strong>{o.id}</strong></td>
                  <td>{o.customer}</td>
                  <td>{o.total}</td>
                  <td><span className="dash-status" style={{ color: o.statusColor, background: o.statusColor + '15' }}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top Products */}
        <div className="dash-card">
          <div className="dash-card__header">
            <h3>Sản phẩm bán chạy</h3>
          </div>
          <table className="dash-table">
            <thead>
              <tr><th>Sản phẩm</th><th>Đã bán</th><th>Doanh thu</th></tr>
            </thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={i}>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.sold}</td>
                  <td>{p.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
