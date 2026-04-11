import { FiStar, FiPlus, FiArrowRight } from 'react-icons/fi'
import chineseMoney from '../../assets/images/chinese_money_plant.png'
import hyperfresh from '../../assets/images/hyperfresh_plant.png'
import './FeaturedProducts.css'

const products = [
  {
    id: 1,
    name: 'Chinese Money Plant',
    category: 'Indoor',
    price: 35,
    oldPrice: 45,
    rating: 4.9,
    reviews: 128,
    image: chineseMoney,
    badge: 'Bestseller',
  },
  {
    id: 2,
    name: 'HyperFresh Plant',
    category: 'Tropical',
    price: 45,
    oldPrice: null,
    rating: 4.9,
    reviews: 96,
    image: hyperfresh,
    badge: 'New',
  },
  {
    id: 3,
    name: 'Monstera Deliciosa',
    category: 'Indoor',
    price: 55,
    oldPrice: 70,
    rating: 4.8,
    reviews: 214,
    image: chineseMoney,
    badge: 'Popular',
  },
  {
    id: 4,
    name: 'Peace Lily',
    category: 'Air Purifying',
    price: 30,
    oldPrice: null,
    rating: 4.7,
    reviews: 89,
    image: hyperfresh,
    badge: null,
  },
  {
    id: 5,
    name: 'Snake Plant',
    category: 'Low Maintenance',
    price: 25,
    oldPrice: 35,
    rating: 4.9,
    reviews: 312,
    image: chineseMoney,
    badge: 'Sale',
  },
  {
    id: 6,
    name: 'Fiddle Leaf Fig',
    category: 'Statement',
    price: 65,
    oldPrice: null,
    rating: 4.6,
    reviews: 67,
    image: hyperfresh,
    badge: null,
  },
]

function FeaturedProducts() {
  return (
    <section className="featured section-padding" id="shop">
      <div className="container">
        <div className="featured__header">
          <div>
            <span className="featured__tag">Our Collection</span>
            <h2 className="featured__title">Featured Plants</h2>
            <p className="featured__subtitle">
              Discover our handpicked selection of premium indoor plants
            </p>
          </div>
          <a href="#shop" className="featured__see-all">
            See All <FiArrowRight size={16} />
          </a>
        </div>

        <div className="featured__grid">
          {products.map((product, index) => (
            <div
              key={product.id}
              className="product-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="product-card__image-wrapper">
                {product.badge && (
                  <span className={`product-card__badge product-card__badge--${product.badge.toLowerCase()}`}>
                    {product.badge}
                  </span>
                )}
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-card__image"
                />
                <button className="product-card__quick-add" aria-label={`Add ${product.name} to cart`}>
                  <FiPlus size={20} />
                </button>
              </div>
              <div className="product-card__info">
                <span className="product-card__category">{product.category}</span>
                <h3 className="product-card__name">{product.name}</h3>
                <div className="product-card__rating">
                  <div className="product-card__stars">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        size={12}
                        className={`product-card__star ${i < Math.floor(product.rating) ? 'product-card__star--filled' : ''}`}
                      />
                    ))}
                  </div>
                  <span className="product-card__reviews">({product.reviews})</span>
                </div>
                <div className="product-card__price-row">
                  <span className="product-card__price">${product.price}</span>
                  {product.oldPrice && (
                    <span className="product-card__old-price">${product.oldPrice}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturedProducts
