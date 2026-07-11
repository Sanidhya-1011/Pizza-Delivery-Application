require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const createAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  
  const adminEmail = 'admin@pizzahub.com';
  const existing = await User.findOne({ email: adminEmail });
  
  if (existing) {
    console.log('✅ Admin already exists:', adminEmail);
    process.exit(0);
  }
  
  const admin = await User.create({
    name: 'PizzaHub Admin',
    email: adminEmail,
    password: 'Admin@123',
    role: 'admin',
    isVerified: true,
  });
  
  console.log('✅ Admin created!');
  console.log('   Email:', adminEmail);
  console.log('   Password: Admin@123');
  console.log('   (Change this password after first login!)');
  process.exit(0);
};

createAdmin().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
