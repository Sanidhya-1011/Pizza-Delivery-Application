const Pizza = require('../models/Pizza');

const pizzaData = [
  {
    name: 'Margherita Classic',
    description: 'Fresh tomatoes, mozzarella cheese, and fragrant basil on our signature tomato base.',
    price: 299,
    category: 'veg',
    ingredients: ['Tomato Sauce', 'Mozzarella', 'Fresh Basil', 'Olive Oil'],
    isPopular: true,
    rating: 4.8,
    image: 'margherita',
  },
  {
    name: 'BBQ Chicken Feast',
    description: 'Smoky BBQ chicken chunks, caramelized onions, bell peppers on tangy BBQ sauce.',
    price: 449,
    category: 'non-veg',
    ingredients: ['BBQ Sauce', 'Grilled Chicken', 'Red Onion', 'Bell Peppers', 'Cheddar'],
    isPopular: true,
    rating: 4.9,
    image: 'bbq_chicken',
  },
  {
    name: 'Veggie Supreme',
    description: 'A garden on a pizza — loaded with fresh veggies, herbs, and our special blend of cheeses.',
    price: 349,
    category: 'veg',
    ingredients: ['Tomato Sauce', 'Mixed Cheese', 'Bell Peppers', 'Mushrooms', 'Olives', 'Corn', 'Onions'],
    isPopular: false,
    rating: 4.6,
    image: 'veggie_supreme',
  },
  {
    name: 'Pepperoni Passion',
    description: 'Classic American style with generous slices of premium pepperoni and melted cheese.',
    price: 499,
    category: 'non-veg',
    ingredients: ['Tomato Sauce', 'Mozzarella', 'Premium Pepperoni'],
    isPopular: true,
    rating: 4.9,
    image: 'pepperoni',
  },
  {
    name: 'Pesto Garden',
    description: 'Aromatic basil pesto sauce with sun-dried tomatoes, artichokes, and parmesan.',
    price: 399,
    category: 'veg',
    ingredients: ['Pesto Sauce', 'Parmesan', 'Sun-dried Tomatoes', 'Artichokes', 'Pine Nuts'],
    isPopular: false,
    rating: 4.5,
    image: 'pesto_garden',
  },
  {
    name: 'Spicy Inferno',
    description: 'For the brave — jalapeños, spicy chicken, ghost pepper sauce, and fiery sriracha drizzle.',
    price: 479,
    category: 'non-veg',
    ingredients: ['Buffalo Sauce', 'Spicy Chicken', 'Jalapeños', 'Mozzarella', 'Sriracha'],
    isPopular: false,
    rating: 4.7,
    image: 'spicy_inferno',
  },
  {
    name: 'Vegan Delight',
    description: 'Completely plant-based with vegan cheese, roasted veggies, and creamy Alfredo sauce.',
    price: 419,
    category: 'vegan',
    ingredients: ['Alfredo Sauce', 'Vegan Cheese', 'Spinach', 'Mushrooms', 'Roasted Peppers'],
    isPopular: false,
    rating: 4.4,
    image: 'vegan_delight',
  },
  {
    name: 'Four Cheese Heaven',
    description: 'Indulgent blend of mozzarella, cheddar, parmesan, and ricotta on garlic butter base.',
    price: 529,
    category: 'veg',
    ingredients: ['Alfredo Sauce', 'Mozzarella', 'Cheddar', 'Parmesan', 'Ricotta', 'Garlic'],
    isPopular: true,
    rating: 4.8,
    image: 'four_cheese',
  },
];

const seedPizzas = async () => {
  try {
    const count = await Pizza.countDocuments();
    if (count === 0) {
      await Pizza.insertMany(pizzaData);
      console.log('✅ Pizza varieties seeded');
    }
  } catch (error) {
    console.error('Error seeding pizzas:', error);
  }
};

module.exports = { seedPizzas };
