require('dotenv').config();

const run = async () => {
  console.log('=== LOADING ALL MODULES ===');

  const Cart = require('../models/Cart');
  console.log('✅ Cart model OK');

  const { Order, ORDER_STATUSES, PAYMENT_METHODS } = require('../models/Order');
  console.log('✅ Order model OK - statuses:', ORDER_STATUSES.join(', '));
  console.log('   Payment methods:', PAYMENT_METHODS.join(', '));

  const OrderItem = require('../models/OrderItem');
  console.log('✅ OrderItem model OK');

  const models = require('../models');
  console.log('✅ models/index OK - exports:', Object.keys(models).join(', '));

  const cartSchema = require('../validators/cart.schema');
  console.log('✅ cart.schema OK - schemas:', Object.keys(cartSchema).join(', '));

  const orderSchema = require('../validators/order.schema');
  console.log('✅ order.schema OK - schemas:', Object.keys(orderSchema).join(', '));

  const cartSvc = require('../services/cart.service');
  console.log('✅ cart.service OK - methods:', Object.keys(cartSvc).join(', '));

  const orderSvc = require('../services/order.service');
  console.log('✅ order.service OK - methods:', Object.keys(orderSvc).join(', '));

  const cartCtrl = require('../controllers/cart.controller');
  console.log('✅ cart.controller OK - actions:', Object.keys(cartCtrl).join(', '));

  const orderCtrl = require('../controllers/order.controller');
  console.log('✅ order.controller OK - actions:', Object.keys(orderCtrl).join(', '));

  require('../routes/cart.routes');
  console.log('✅ cart.routes OK');

  require('../routes/order.routes');
  console.log('✅ order.routes OK');

  require('../app');
  console.log('✅ app.js OK (all routes mounted)');


  console.log('\n=== TEST STATE MACHINE (canTransitionTo) ===');

  const testOrder = new Order({ status: 'pending' });

  const tests = [
    { from: 'pending',    to: 'cancelled',  role: 'customer', expected: true },
    { from: 'pending',    to: 'delivered',  role: 'customer', expected: false },
    { from: 'pending',    to: 'processing', role: 'seller',   expected: true },
    { from: 'pending',    to: 'processing', role: 'admin',    expected: true },
    { from: 'processing', to: 'shipping',   role: 'seller',   expected: true },
    { from: 'processing', to: 'cancelled',  role: 'admin',    expected: true },
    { from: 'processing', to: 'cancelled',  role: 'customer', expected: false },
    { from: 'shipping',   to: 'delivered',  role: 'shipper',  expected: true },
    { from: 'shipping',   to: 'cancelled',  role: 'customer', expected: false },
    { from: 'delivered',  to: 'cancelled',  role: 'admin',    expected: false },
  ];

  let allPassed = true;
  tests.forEach(({ from, to, role, expected }) => {
    testOrder.status = from;
    const result = testOrder.canTransitionTo(to, role);
    const pass = result === expected;
    if (!pass) allPassed = false;
    const icon = pass ? '✅' : '❌';
    console.log(`  ${icon} [${role}] ${from} → ${to}: ${result} (expected: ${expected})`);
  });


  console.log('\n=== TEST JOI SCHEMAS ===');

  const validCheckout = {
    shipping_address: 'Số 1 Nguyễn Trãi, Hà Nội',
    shipping_phone: '0912345678',
    payment_method: 'cod',
  };
  const { error: e1 } = orderSchema.checkout.body.validate(validCheckout);
  console.log('Checkout valid:', e1 ? '❌ ' + e1.message : '✅ PASS');

  const { error: e2 } = orderSchema.checkout.body.validate({ ...validCheckout, shipping_phone: '123' });
  console.log('Invalid phone caught:', e2 ? '✅ CAUGHT: ' + e2.details[0].message : '❌ Should have failed');

  const { error: e3 } = orderSchema.checkout.body.validate({ ...validCheckout, payment_method: 'bitcoin' });
  console.log('Invalid payment caught:', e3 ? '✅ CAUGHT: ' + e3.details[0].message : '❌ Should have failed');

  const { error: e4 } = cartSchema.addToCart.body.validate({ product_id: 1, quantity: 3 });
  console.log('Cart addToCart valid:', e4 ? '❌ ' + e4.message : '✅ PASS');

  console.log('');
  console.log(allPassed ? '🎉 Tất cả State Machine tests PASSED!' : '⚠️  Có test thất bại trong State Machine!');
  console.log('🎉 Module Cart + Order load và kiểm tra thành công!');
};

run().catch((err) => {
  console.error('❌ Test thất bại:', err.message);
  process.exit(1);
});
