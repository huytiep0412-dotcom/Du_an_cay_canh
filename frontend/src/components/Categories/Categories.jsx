import { FiArrowRight } from 'react-icons/fi'
import { PiPlantFill, PiTreeFill, PiCactusFill, PiDropFill, PiPottedPlantFill, PiLeafFill } from 'react-icons/pi'
import './Categories.css'

const categories = [
  {
    id: 1,
    name: 'Indoor Plants',
    count: '120+ Products',
    icon: <PiPlantFill size={28} />,
    color: '#e8f5e9',
  },
  {
    id: 2,
    name: 'Outdoor Plants',
    count: '85+ Products',
    icon: <PiTreeFill size={28} />,
    color: '#e3f2fd',
  },
  {
    id: 3,
    name: 'Succulents',
    count: '60+ Products',
    icon: <PiCactusFill size={28} />,
    color: '#fff3e0',
  },
  {
    id: 4,
    name: 'Plant Care',
    count: '40+ Products',
    icon: <PiDropFill size={28} />,
    color: '#fce4ec',
  },
  {
    id: 5,
    name: 'Pots & Planters',
    count: '90+ Products',
    icon: <PiPottedPlantFill size={28} />,
    color: '#f3e5f5',
  },
  {
    id: 6,
    name: 'Seeds & Bulbs',
    count: '70+ Products',
    icon: <PiLeafFill size={28} />,
    color: '#e0f7fa',
  },
]

function Categories() {
  return (
    <section className="categories section-padding" id="products">
      <div className="container">
        <div className="categories__header">
          <span className="categories__tag">Browse</span>
          <h2 className="categories__title">Shop by Category</h2>
          <p className="categories__subtitle">
            Find the perfect plant for every space and lifestyle
          </p>
        </div>

        <div className="categories__grid">
          {categories.map((cat, index) => (
            <a
              href="#"
              key={cat.id}
              className="category-card"
              style={{
                '--card-color': cat.color,
                animationDelay: `${index * 0.1}s`,
              }}
            >
              <div className="category-card__icon">{cat.icon}</div>
              <div className="category-card__info">
                <h3 className="category-card__name">{cat.name}</h3>
                <span className="category-card__count">{cat.count}</span>
              </div>
              <div className="category-card__arrow">
                <FiArrowRight size={18} />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Categories
