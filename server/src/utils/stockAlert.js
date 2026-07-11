const Inventory = require('../models/Inventory');
const { sendLowStockAlert } = require('./email');

/**
 * Deduct inventory based on order items.
 * For custom pizzas, deduct base, sauce, cheese, and veggies.
 * Then check if any item dropped below threshold and send email alert.
 */
const deductInventory = async (items) => {
  const lowStockItems = [];

  for (const item of items) {
    const qty = item.quantity || 1;

    if (item.type === 'custom' && item.customPizza) {
      const { base, sauce, cheese, veggies, meats } = item.customPizza;

      // Deduct base
      if (base) {
        const baseItem = await Inventory.findOneAndUpdate(
          { name: base, category: 'base' },
          { $inc: { stock: -qty } },
          { new: true }
        );
        if (baseItem && baseItem.stock < baseItem.threshold) {
          lowStockItems.push(baseItem);
        }
      }

      // Deduct sauce
      if (sauce) {
        const sauceItem = await Inventory.findOneAndUpdate(
          { name: sauce, category: 'sauce' },
          { $inc: { stock: -qty } },
          { new: true }
        );
        if (sauceItem && sauceItem.stock < sauceItem.threshold) {
          lowStockItems.push(sauceItem);
        }
      }

      // Deduct cheese
      if (cheese) {
        const cheeseItem = await Inventory.findOneAndUpdate(
          { name: cheese, category: 'cheese' },
          { $inc: { stock: -qty } },
          { new: true }
        );
        if (cheeseItem && cheeseItem.stock < cheeseItem.threshold) {
          lowStockItems.push(cheeseItem);
        }
      }

      // Deduct veggies
      if (veggies && veggies.length > 0) {
        for (const veggie of veggies) {
          const veggieItem = await Inventory.findOneAndUpdate(
            { name: veggie, category: 'veggie' },
            { $inc: { stock: -qty } },
            { new: true }
          );
          if (veggieItem && veggieItem.stock < veggieItem.threshold) {
            lowStockItems.push(veggieItem);
          }
        }
      }

      // Deduct meats
      if (meats && meats.length > 0) {
        for (const meat of meats) {
          const meatItem = await Inventory.findOneAndUpdate(
            { name: meat, category: 'meat' },
            { $inc: { stock: -qty } },
            { new: true }
          );
          if (meatItem && meatItem.stock < meatItem.threshold) {
            lowStockItems.push(meatItem);
          }
        }
      }
    } else if (item.type === 'preset') {
      // For preset pizzas, deduct a generic "Pizza Base" unit
      const baseItem = await Inventory.findOneAndUpdate(
        { category: 'base' },
        { $inc: { stock: -qty } },
        { new: true, sort: { stock: -1 } }
      );
      if (baseItem && baseItem.stock < baseItem.threshold) {
        lowStockItems.push(baseItem);
      }
    }
  }

  // Filter unique items and send alert
  if (lowStockItems.length > 0) {
    const uniqueItems = lowStockItems.filter(
      (item, index, self) => self.findIndex(i => i._id.toString() === item._id.toString()) === index
    );

    // Mark alerts as sent to avoid flooding
    const itemsToAlert = [];
    for (const item of uniqueItems) {
      if (!item.alertSent) {
        itemsToAlert.push(item);
        await Inventory.findByIdAndUpdate(item._id, { alertSent: true });
      }
    }

    if (itemsToAlert.length > 0) {
      try {
        await sendLowStockAlert(itemsToAlert);
        console.log(`📧 Low stock alert sent for ${itemsToAlert.length} items`);
      } catch (emailError) {
        console.error('Failed to send low stock email:', emailError.message);
      }
    }
  }
};

module.exports = { deductInventory };
