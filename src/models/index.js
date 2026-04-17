const { sequelize } = require('../config/database');

const User = require('./User');
const RegistrationOtp = require('./RegistrationOtp');
const Category = require('./Category');           
const Product = require('./Product');             
const Cart = require('./Cart');                   
const { Order } = require('./Order');             
const OrderItem = require('./OrderItem');         

User.hasMany(Product, { foreignKey: 'seller_id', as: 'products', onDelete: 'CASCADE' });
Product.belongsTo(User, { foreignKey: 'seller_id', as: 'seller' });

Category.hasMany(Product, { foreignKey: 'category_id', as: 'products', onDelete: 'RESTRICT' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

User.hasMany(Cart, { foreignKey: 'user_id', as: 'cartItems', onDelete: 'CASCADE' });
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Product.hasMany(Cart, { foreignKey: 'product_id', as: 'cartEntries', onDelete: 'CASCADE' });
Cart.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

User.hasMany(Order, { foreignKey: 'user_id', as: 'orders', onDelete: 'RESTRICT' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

User.hasMany(Order, { foreignKey: 'seller_id', as: 'sellerOrders', onDelete: 'RESTRICT' });
Order.belongsTo(User, { foreignKey: 'seller_id', as: 'seller' });

Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'orderItems', onDelete: 'RESTRICT' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

module.exports = {
  sequelize,
  User,
  RegistrationOtp,
  Category,
  Product,
  Cart,
  Order,
  OrderItem,




};
