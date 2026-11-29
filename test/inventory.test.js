const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved) {
  return {
    id: 7,
    sku: 'TEST-007',
    name: 'Test product',
    price: 10,
    stock,
    reserved,
  };
}

test('allows qty equal to one sellable unit', () => {
  const result = inventory.check([product(1, 0)], [{ id: 7, qty: 1 }]);

  assert.deepEqual(result, { ok: true });
});

test('CURRENT BEHAVIOUR: qty above one sellable unit is rejected', () => {
  const result = inventory.check([product(1, 0)], [{ id: 7, qty: 2 }]);

  assert.deepEqual(result, {
    ok: false,
    msg: 'Test product is out of stock (1 sellable available)',
  });
});

test('CURRENT BEHAVIOUR: qty zero passes when one unit is sellable', () => {
  assert.deepEqual(inventory.check([product(1, 0)], [{ id: 7, qty: 0 }]), { ok: true });
});

test('allows the final unreserved unit when stock is 4 and 3 are reserved', () => {
  const result = inventory.check([product(4, 3)], [{ id: 7, qty: 1 }]);

  assert.deepEqual(result, { ok: true });
});

test('allows buying all remaining sellable stock and restores cancelled orders exactly once', () => {
  const stockProduct = product(4, 3);
  assert.deepEqual(inventory.check([stockProduct], [{ id: 7, qty: 1 }]), { ok: true });
  assert.equal(inventory.check([stockProduct], [{ id: 7, qty: 2 }]).ok, false);
  assert.equal(inventory.check([stockProduct], [{ id: 7, qty: 1 }, { id: 7, qty: 1 }]).ok, false);

  const item = {
    id: 7,
    sku: 'TEST-007',
    name: 'Test product',
    hsn: '1006',
    price: 10,
    qty: 2,
  };
  const db = {
    products: [product(5, 2)],
    orders: [{ id: 1002, status: 'pending', paymentMode: 'cash', items: [item], total: 20 }],
  };

  inventory.reserve(db.products, db.orders[0].items);
  assert.deepEqual({ stock: db.products[0].stock, reserved: db.products[0].reserved }, { stock: 3, reserved: 2 });
  assert.equal(orders.cancel(db, 1002, 'test cancellation').ok, true);
  assert.deepEqual({ stock: db.products[0].stock, reserved: db.products[0].reserved }, { stock: 5, reserved: 2 });
  assert.equal(orders.cancel(db, 1002, 'second cancellation').ok, false);
  assert.deepEqual({ stock: db.products[0].stock, reserved: db.products[0].reserved }, { stock: 5, reserved: 2 });
});

test('cancelling a pending order restores stock without changing reserved units', () => {
  const item = {
    id: 7,
    sku: 'TEST-007',
    name: 'Test product',
    hsn: '1006',
    price: 10,
    qty: 2,
  };
  const db = {
    products: [product(5, 2)],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      items: [item],
      total: 20,
    }],
  };
  const stockState = () => ({
    stock: db.products[0].stock,
    reserved: db.products[0].reserved,
  });

  const beforeOrder = stockState();
  inventory.reserve(db.products, db.orders[0].items);
  const afterReserve = stockState();
  const result = orders.cancel(db, 1001, 'test cancellation');
  const afterCancel = stockState();

  assert.equal(result.ok, true);
  assert.deepEqual(beforeOrder, { stock: 5, reserved: 2 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 2 });
  assert.deepEqual(afterCancel, { stock: 5, reserved: 2 });
  assert.equal(result.order.status, 'cancelled');
  assert.equal(orders.cancel(db, 1001, 'second cancellation').ok, false);
  assert.deepEqual(stockState(), { stock: 5, reserved: 2 });
});
