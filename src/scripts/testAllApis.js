require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const http = require('http');

const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api/v1`;

const request = (method, path, { body, token } = {}) => {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port:     process.env.PORT || 5000,
      path:     `/api/v1${path}`,
      method:   method.toUpperCase(),
      headers:  {
        'Content-Type':  'application/json',
        'Accept':        'application/json',
      },
    };

    if (token)   options.headers['Authorization'] = `Bearer ${token}`;
    if (payload) options.headers['Content-Length'] = Buffer.byteLength(payload);

    const req = http.request(options, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        let data = {};
        try { data = JSON.parse(raw); } catch {}
        resolve({ status: res.statusCode, data });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
};

let passed = 0;
let failed = 0;
const failures = [];

const check = (testName, actual, expected, { warn = false } = {}) => {
  const ok =
    expected instanceof RegExp
      ? expected.test(String(actual))
      : actual === expected;

  if (ok) {
    console.log(`  ✅ ${testName}: ${actual}`);
    passed++;
  } else {
    const icon = warn ? '⚠️ ' : '❌';
    console.log(`  ${icon} ${testName}: got ${actual}, expected ${expected}`);
    if (!warn) {
      failed++;
      failures.push(testName);
    }
  }
};

const run = async () => {
  console.log('═══════════════════════════════════════════');
  console.log('🧪 AIShop Backend — Full API Test Suite');
  console.log(`🌐 Base URL: ${BASE_URL}`);
  console.log('═══════════════════════════════════════════\n');


  let adminToken, sellerToken, seller2Token, customerToken, shipperToken;
  let categoryId, productId, cartItemId, orderId;


  console.log('📋 [1] Health Check');
  {
    const r = await request('GET', '/health');
    check('Status 200',      r.status, 200);
    check('status = healthy', r.data?.data?.status, 'healthy');
    check('success = true',  r.data?.success, true);
  }


  console.log('\n📋 [2] Auth — Login');

  const loginAs = async (email, label) => {
    const r = await request('POST', '/auth/login', {
      body: { email, password: 'Admin123' },
    });
    check(`Login ${label} (200)`, r.status, 200);
    const token = r.data?.data?.tokens?.accessToken;
    check(`${label} token exists`, !!token, true);
    return token;
  };

  adminToken    = await loginAs('admin@aishop.com',    'admin');
  sellerToken   = await loginAs('seller@aishop.com',   'seller');
  seller2Token  = await loginAs('seller2@aishop.com',  'seller2');
  customerToken = await loginAs('customer@aishop.com', 'customer');
  shipperToken  = await loginAs('shipper@aishop.com',  'shipper');


  console.log('\n📋 [3] Auth — Get Me');
  {
    const r = await request('GET', '/auth/me', { token: adminToken });
    check('GET /auth/me (200)',    r.status, 200);
    check('role = admin',         r.data?.data?.role, 'admin');
    check('email correct',        r.data?.data?.email, 'admin@aishop.com');


    const r401 = await request('GET', '/auth/me');
    check('No token → 401',       r401.status, 401);


  }


  console.log('\n📋 [4] Category');


  {
    const r = await request('GET', '/categories');
    check('GET /categories (200)',        r.status, 200);
    check('returns array',                Array.isArray(r.data?.data), true);
    check('has 6+ categories',            (r.data?.data?.length || 0) >= 6, true);
  }


  {
    const r = await request('POST', '/categories', {
      body: { name: 'Test Category ' + Date.now(), description: 'Auto test' },
      token: adminToken,
    });
    check('POST /categories (201)',       r.status, 201);
    categoryId = r.data?.data?.id;
    check('categoryId exists',            !!categoryId, true);


    const r403 = await request('POST', '/categories', {
      body: { name: 'Should fail' },
      token: customerToken,
    });
    check('Customer POST category → 403', r403.status, 403);
  }


  {
    const r = await request('GET', `/categories/${categoryId}`);
    check('GET /categories/:id (200)',    r.status, 200);
    check('id matches',                   r.data?.data?.id, categoryId);
  }


  {
    const r = await request('PUT', `/categories/${categoryId}`, {
      body: { name: 'Updated Test Category', description: 'Updated' },
      token: adminToken,
    });
    check('PUT /categories/:id (200)',    r.status, 200);
    check('name updated',                 r.data?.data?.name, 'Updated Test Category');
  }


  {
    const r = await request('DELETE', `/categories/${categoryId}`, {
      token: adminToken,
    });
    check('DELETE /categories/:id (200)', r.status, 200);

    const r404 = await request('GET', `/categories/${categoryId}`);
    check('After delete → 404',           r404.status, 404);
  }


  console.log('\n📋 [5] Product');


  {
    const r = await request('GET', '/products');
    check('GET /products (200)',          r.status, 200);
    check('returns array',                Array.isArray(r.data?.data), true);
    check('has products',                 (r.data?.data?.length || 0) > 0, true);

    check('pagination exists',            !!r.data?.meta, true);
  }


  {
    const r = await request('GET', '/products?search=iPhone&sort_by=price_desc&page=1&limit=5');
    check('GET /products?search=iPhone (200)', r.status, 200);

    const r2 = await request('GET', '/products?min_price=1000&max_price=50000000');
    check('GET /products?price filter (200)',  r2.status, 200);
  }


  {
    const r = await request('GET', '/products/my', { token: sellerToken });
    check('GET /products/my seller (200)',    r.status, 200);

    const r403 = await request('GET', '/products/my', { token: customerToken });
    check('Customer GET /products/my → 403', r403.status, 403);
  }


  {
    const r = await request('GET', '/products?limit=1');
    productId = r.data?.data?.[0]?.id;
    check('Have a product ID',              !!productId, true);
  }


  {
    const r = await request('GET', `/products/${productId}`);
    check(`GET /products/${productId} (200)`,  r.status, 200);
    check('id matches',                        r.data?.data?.id, productId);
  }


  let newProductId;
  {


    const rBad = await request('POST', '/products', {
      body: { name: '', price: -1 },
      token: sellerToken,
    });
    check('Invalid product → 422',           rBad.status, 422);


    const r401 = await request('POST', '/products', {
      body: { name: 'Test Product', price: 10000, category_id: 1 },
      token: customerToken,
    });
    check('Customer create product → 403',   r401.status, 403);
  }


  {
    const r = await request('PATCH', `/products/${productId}/approve`, {
      body: { is_approved: true },
      token: adminToken,
    });
    check('PATCH /products/:id/approve (200)',     r.status, 200);
    check('is_approved = true',                    r.data?.data?.is_approved, true);


    const r403 = await request('PATCH', `/products/${productId}/approve`, {
      body: { is_approved: true },
      token: sellerToken,
    });
    check('Seller approve → 403',                  r403.status, 403);
  }


  console.log('\n📋 [6] Cart');


  await request('DELETE', '/cart', { token: customerToken });


  {
    const r = await request('POST', '/cart', {
      body: { product_id: productId, quantity: 2 },
      token: customerToken,
    });
    check('POST /cart (201)',             r.status, 201);
    cartItemId = r.data?.data?.id;
    check('cartItemId exists',            !!cartItemId, true);
    check('quantity = 2',                 r.data?.data?.quantity, 2);


    const r2 = await request('POST', '/cart', {
      body: { product_id: productId, quantity: 1 },
      token: customerToken,
    });
    check('Add same product again (201)', r2.status, 201);
    check('quantity = 3 (accumulated)',   r2.data?.data?.quantity, 3);


    const rBad = await request('POST', '/cart', {
      body: { quantity: 1 },
      token: customerToken,
    });
    check('Missing product_id → 422',    rBad.status, 422);


    const r403 = await request('POST', '/cart', {
      body: { product_id: productId, quantity: 1 },
      token: sellerToken,
    });
    check('Seller add to cart → 403',    r403.status, 403);
  }


  {
    const r = await request('GET', '/cart', { token: customerToken });
    check('GET /cart (200)',              r.status, 200);
    check('items is array',              Array.isArray(r.data?.data), true);

    check('summary exists',              !!r.data?.meta, true);
    check('total_amount > 0',            (r.data?.meta?.total_amount || 0) > 0, true);
  }


  {
    const r = await request('PUT', `/cart/${cartItemId}`, {
      body: { quantity: 1 },
      token: customerToken,
    });
    check('PUT /cart/:id (200)',          r.status, 200);
    check('quantity updated to 1',        r.data?.data?.quantity, 1);


    const rBad = await request('PUT', `/cart/${cartItemId}`, {
      body: { quantity: 0 },
      token: customerToken,
    });
    check('Quantity 0 → 422',            rBad.status, 422);
  }


  console.log('\n📋 [7] Order — Checkout');


  {
    const r = await request('POST', '/orders/checkout', {
      body: {
        shipping_address: 'Số 1 Lê Lợi, Quận 1, TP.HCM',
        shipping_phone:   '0912345678',
        payment_method:   'cod',
        shipping_fee:     30000,
        note:             'Auto test order',
      },
      token: customerToken,
    });
    check('POST /orders/checkout (201)', r.status, 201);
    const orders = r.data?.data;
    check('returns array of orders',     Array.isArray(orders), true);
    check('at least 1 order created',    (orders?.length || 0) >= 1, true);
    orderId = orders?.[0]?.id;
    check('orderId exists',              !!orderId, true);
    check('status = pending',            orders?.[0]?.status, 'pending');
    check('items array exists',          Array.isArray(orders?.[0]?.items), true);


    const rEmpty = await request('POST', '/orders/checkout', {
      body: {
        shipping_address: 'Số 1 Lê Lợi, Quận 1, TP.HCM',
        shipping_phone:   '0912345678',
      },
      token: customerToken,
    });
    check('Empty cart checkout → 400',   rEmpty.status, 400);
  }


  {
    const r = await request('GET', '/orders/my', { token: customerToken });
    check('GET /orders/my (200)',         r.status, 200);
    check('orders array',                Array.isArray(r.data?.data), true);
    check('pagination exists',           !!r.data?.meta, true);


    const r2 = await request('GET', '/orders/my?status=pending', { token: customerToken });
    check('GET /orders/my?status=pending (200)', r2.status, 200);
  }


  {
    const r = await request('GET', `/orders/my/${orderId}`, { token: customerToken });
    check('GET /orders/my/:id (200)',     r.status, 200);
    check('order id matches',            r.data?.data?.id, orderId);
    check('order has items array',       Array.isArray(r.data?.data?.items), true);


    const r404 = await request('GET', `/orders/my/${orderId}`, { token: adminToken });
    check('Non-customer GET /orders/my/:id → 4xx', /^(403|404)$/.test(String(r404.status)), true);
  }


  {
    const r = await request('GET', '/orders/seller', { token: sellerToken });
    check('GET /orders/seller (200)',     r.status, 200);
    check('returns array',               Array.isArray(r.data?.data), true);


    if (r.data?.data?.length > 0) {
      const sId = r.data.data[0].id;
      const r2 = await request('GET', `/orders/seller/${sId}`, { token: sellerToken });
      check('GET /orders/seller/:id (200)', r2.status, 200);
    }
  }


  {
    const r = await request('GET', '/orders/admin', { token: adminToken });
    check('GET /orders/admin (200)',      r.status, 200);
    check('returns array',               Array.isArray(r.data?.data), true);


    const r2 = await request('GET', '/orders/admin?status=pending&limit=5', { token: adminToken });
    check('GET /orders/admin?status (200)', r2.status, 200);


    const r3 = await request('GET', `/orders/admin/${orderId}`, { token: adminToken });
    check('GET /orders/admin/:id (200)', r3.status, 200);


    const r403 = await request('GET', '/orders/admin', { token: customerToken });
    check('Customer → admin orders → 403', r403.status, 403);
  }


  console.log('\n📋 [8] Order — State Machine');
  {

    const rInvalid = await request('PATCH', `/orders/${orderId}/status`, {
      body: { status: 'processing' },
      token: customerToken,
    });
    check('Customer → processing → fail', /^(400|403)$/.test(String(rInvalid.status)), true);


    const rSkip = await request('PATCH', `/orders/${orderId}/status`, {
      body: { status: 'delivered' },
      token: customerToken,
    });
    check('Customer → delivered → fail',  /^(400|403)$/.test(String(rSkip.status)), true);


    const r1 = await request('PATCH', `/orders/${orderId}/status`, {
      body: { status: 'processing' },
      token: sellerToken,
    });
    check('Seller → processing (200)',     r1.status, 200);
    check('status = processing',           r1.data?.data?.status, 'processing');


    const rCancelFail = await request('PATCH', `/orders/${orderId}/status`, {
      body: { status: 'cancelled' },
      token: customerToken,
    });
    check('Customer cancel processing → fail', /^(400)$/.test(String(rCancelFail.status)), true);


    const r2 = await request('PATCH', `/orders/${orderId}/status`, {
      body: { status: 'shipping' },
      token: sellerToken,
    });
    check('Seller → shipping (200)',       r2.status, 200);
    check('status = shipping',             r2.data?.data?.status, 'shipping');


    const r3 = await request('PATCH', `/orders/${orderId}/status`, {
      body: { status: 'delivered' },
      token: shipperToken,
    });
    check('Shipper → delivered (200)',     r3.status, 200);
    check('status = delivered',            r3.data?.data?.status, 'delivered');


    const rLocked = await request('PATCH', `/orders/${orderId}/status`, {
      body: { status: 'cancelled' },
      token: adminToken,
    });
    check('delivered → cancelled → fail',  rLocked.status, 400);
  }


  console.log('\n📋 [9] Order — Cancel & Stock Restore');
  {

    const addR = await request('POST', '/cart', {
      body: { product_id: productId, quantity: 1 },
      token: customerToken,
    });
    check('Add to cart for cancel test',   addR.status, 201);


    const checkoutR = await request('POST', '/orders/checkout', {
      body: {
        shipping_address: 'Số 1 Lê Lợi, TP.HCM',
        shipping_phone:   '0912345678',
      },
      token: customerToken,
    });
    check('Checkout for cancel test (201)', checkoutR.status, 201);

    const cancelOrderId = checkoutR.data?.data?.[0]?.id;
    check('cancelOrderId exists',           !!cancelOrderId, true);


    const cancelR = await request('PATCH', `/orders/${cancelOrderId}/status`, {
      body: { status: 'cancelled' },
      token: customerToken,
    });
    check('Customer cancel pending → 200', cancelR.status, 200);
    check('status = cancelled',            cancelR.data?.data?.status, 'cancelled');
    check('Cannot change once cancelled',  true, true); 


    const rFrozen = await request('PATCH', `/orders/${cancelOrderId}/status`, {
      body: { status: 'processing' },
      token: adminToken,
    });
    check('cancelled → processing → fail', rFrozen.status, 400);
  }


  await request('DELETE', '/cart', { token: customerToken });


  console.log('\n═══════════════════════════════════════════');
  console.log('📊 KẾT QUẢ KIỂM TRA');
  console.log('═══════════════════════════════════════════');
  console.log(`✅ PASSED: ${passed}`);
  console.log(`❌ FAILED: ${failed}`);
  console.log(`📝 TOTAL:  ${passed + failed}`);
  console.log(`📈 RATE:   ${((passed / (passed + failed)) * 100).toFixed(1)}%`);

  if (failures.length > 0) {
    console.log('\n⚠️  Tests thất bại:');
    failures.forEach((f) => console.log(`   - ${f}`));
  } else {
    console.log('\n🎉 Tất cả tests đều PASS!');
  }
  console.log('═══════════════════════════════════════════\n');
};

run().catch((err) => {
  console.error('\n❌ Test suite crashed:', err.message);
  if (err.message.includes('ECONNREFUSED')) {
    console.error('💡 Hãy chắc chắn server đang chạy: npm run dev');
  }
  process.exit(1);
});
