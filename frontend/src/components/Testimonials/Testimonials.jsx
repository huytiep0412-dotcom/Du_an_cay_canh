import { FiStar } from 'react-icons/fi'
import './Testimonials.css'

const testimonials = [
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Interior Designer',
    text: `Aether has completely transformed my approach to interior design. The quality of their plants is exceptional, and they arrive in perfect condition every time.`,
    rating: 5,
    initials: 'SJ',
    color: '#a8e063',
  },
  {
    id: 2,
    name: 'Michael Chen',
    role: 'Plant Enthusiast',
    text: `I've ordered from many plant shops, but Aether stands out. Their packaging is sustainable, and the care guides they include are incredibly helpful for beginners.`,
    rating: 5,
    initials: 'MC',
    color: '#4facfe',
  },
  {
    id: 3,
    name: 'Emma Williams',
    role: 'Home Decorator',
    text: `The variety of plants available is amazing. I especially love their rare collection. Customer service is top-notch - they helped me choose the perfect plants for my low-light apartment.`,
    rating: 5,
    initials: 'EW',
    color: '#f093fb',
  },
]

function Testimonials() {
  return (
    <section className="testimonials section-padding" id="blog">
      <div className="container">
        <div className="testimonials__header">
          <span className="testimonials__tag">Testimonials</span>
          <h2 className="testimonials__title">What Our Customers Say</h2>
          <p className="testimonials__subtitle">
            Join thousands of happy plant parents who trust Aether
          </p>
        </div>

        <div className="testimonials__grid">
          {testimonials.map((t, index) => (
            <div
              key={t.id}
              className="testimonial-card"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <div className="testimonial-card__stars">
                {[...Array(t.rating)].map((_, i) => (
                  <FiStar key={i} size={16} className="testimonial-card__star" />
                ))}
              </div>
              <p className="testimonial-card__text">"{t.text}"</p>
              <div className="testimonial-card__author">
                <div
                  className="testimonial-card__avatar"
                  style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}88)` }}
                >
                  {t.initials}
                </div>
                <div>
                  <div className="testimonial-card__name">{t.name}</div>
                  <div className="testimonial-card__role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials
