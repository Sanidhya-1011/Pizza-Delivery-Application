const Inventory = require('../models/Inventory');

const inventoryData = [
  // Bases (5 options)
  { name: 'Thin Crust', category: 'base', stock: 100, threshold: 20, unit: 'units', price: 50 },
  { name: 'Thick Crust', category: 'base', stock: 80, threshold: 20, unit: 'units', price: 60 },
  { name: 'Stuffed Crust', category: 'base', stock: 60, threshold: 20, unit: 'units', price: 80 },
  { name: 'Whole Wheat', category: 'base', stock: 70, threshold: 20, unit: 'units', price: 70 },
  { name: 'Gluten-Free', category: 'base', stock: 40, threshold: 15, unit: 'units', price: 90 },

  // Sauces (5 options)
  { name: 'Classic Tomato', category: 'sauce', stock: 120, threshold: 25, unit: 'portions', price: 20 },
  { name: 'BBQ Sauce', category: 'sauce', stock: 90, threshold: 20, unit: 'portions', price: 25 },
  { name: 'Pesto', category: 'sauce', stock: 60, threshold: 15, unit: 'portions', price: 35 },
  { name: 'Alfredo', category: 'sauce', stock: 75, threshold: 20, unit: 'portions', price: 30 },
  { name: 'Buffalo', category: 'sauce', stock: 55, threshold: 15, unit: 'portions', price: 30 },

  // Cheeses (5 options)
  { name: 'Mozzarella', category: 'cheese', stock: 150, threshold: 30, unit: 'portions', price: 40 },
  { name: 'Cheddar', category: 'cheese', stock: 100, threshold: 25, unit: 'portions', price: 45 },
  { name: 'Parmesan', category: 'cheese', stock: 80, threshold: 20, unit: 'portions', price: 50 },
  { name: 'Vegan Cheese', category: 'cheese', stock: 50, threshold: 15, unit: 'portions', price: 60 },
  { name: 'Mixed Cheese', category: 'cheese', stock: 90, threshold: 25, unit: 'portions', price: 55 },

  // Veggies (8 options)
  { name: 'Bell Peppers', category: 'veggie', stock: 100, threshold: 20, unit: 'portions', price: 15 },
  { name: 'Onions', category: 'veggie', stock: 120, threshold: 25, unit: 'portions', price: 10 },
  { name: 'Mushrooms', category: 'veggie', stock: 80, threshold: 20, unit: 'portions', price: 20 },
  { name: 'Olives', category: 'veggie', stock: 70, threshold: 15, unit: 'portions', price: 25 },
  { name: 'Jalapeños', category: 'veggie', stock: 60, threshold: 15, unit: 'portions', price: 20 },
  { name: 'Spinach', category: 'veggie', stock: 90, threshold: 20, unit: 'portions', price: 15 },
  { name: 'Corn', category: 'veggie', stock: 100, threshold: 25, unit: 'portions', price: 15 },
  { name: 'Sun-dried Tomatoes', category: 'veggie', stock: 65, threshold: 15, unit: 'portions', price: 30 },

  // Meats (5 options)
  { name: 'Pepperoni', category: 'meat', stock: 80, threshold: 20, unit: 'portions', price: 60 },
  { name: 'Grilled Chicken', category: 'meat', stock: 70, threshold: 20, unit: 'portions', price: 70 },
  { name: 'Beef', category: 'meat', stock: 60, threshold: 15, unit: 'portions', price: 80 },
  { name: 'Ham', category: 'meat', stock: 55, threshold: 15, unit: 'portions', price: 65 },
  { name: 'Bacon', category: 'meat', stock: 65, threshold: 15, unit: 'portions', price: 75 },
];

const seedInventory = async () => {
  try {
    const count = await Inventory.countDocuments();
    if (count === 0) {
      await Inventory.insertMany(inventoryData);
      console.log('✅ Inventory seeded');
    }
  } catch (error) {
    console.error('Error seeding inventory:', error);
  }
};

module.exports = { seedInventory };
