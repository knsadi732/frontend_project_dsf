import { apiClient } from '@/services/api/axios';
import { createCrudApi } from '@/services/api/createCrudApi';

const baseApi = createCrudApi('orders');

// Real backend body (order.validator.js createOrder): { branchId?,
// warehouseId (required), customerId (required), items: [{productVariantId,
// quantity}] }. No orderNumber in the body — server-generated
// (order.repository.js generateOrderNumber).
function toBackendPayload(payload) {
  return {
    branchId: payload.branchId || null,
    warehouseId: payload.warehouseId,
    customerId: payload.customerId,
    // OTIF (On Time In Full) tracking — the sales-committed delivery date.
    ...(payload.promisedDeliveryDate && { promisedDeliveryDate: payload.promisedDeliveryDate }),
    // The marketplace platform's own order number — for reconciling a
    // dispatch against a marketplace_settlements payout row later.
    ...(payload.channelOrderNumber && { channelOrderNumber: payload.channelOrderNumber }),
    items: (payload.items ?? []).map((item) => ({
      productVariantId: item.productVariantId,
      quantity: item.quantity,
    })),
  };
}

// Responses are raw `SELECT * FROM orders` / `order_items` rows
// (order.repository.js) — snake_case Postgres columns, no case-conversion
// layer on the backend. `list` rows carry a lightweight items summary
// (sku/productName/categoryName/quantity, via attachItemSummaries) so the
// grid can show what's being sold without a per-row detail fetch; `get`
// carries the full priced item rows (unit_price/tax_rate/line_total) instead.
function fromBackendOrder(order, submitted = {}) {
  return {
    ...submitted,
    ...order,
    orderNumber: order.orderNumber ?? order.order_number ?? submitted.orderNumber,
    warehouseId: order.warehouseId ?? order.warehouse_id ?? submitted.warehouseId,
    customerId: order.customerId ?? order.customer_id ?? submitted.customerId,
    branchId: order.branchId ?? order.branch_id ?? submitted.branchId,
    subtotal: order.subtotal ?? submitted.subtotal,
    taxAmount: order.taxAmount ?? order.tax_amount ?? submitted.taxAmount,
    total: order.totalAmount ?? order.total_amount ?? submitted.total,
    paymentStatus: order.paymentStatus ?? order.payment_status ?? submitted.paymentStatus,
    orderDate: submitted.orderDate || order.created_at?.slice(0, 10),
    // Set the moment status first reaches "dispatched" (order.repository.js
    // updateStatus) — null until then, which is what tells the invoice PDF
    // whether to print as a Proforma Invoice or a final Tax Invoice.
    dispatchedAt: order.dispatchedAt ?? order.dispatched_at ?? submitted.dispatchedAt ?? null,
    promisedDeliveryDate: order.promisedDeliveryDate ?? order.promised_delivery_date ?? submitted.promisedDeliveryDate ?? null,
    channelOrderNumber: order.channelOrderNumber ?? order.channel_order_number ?? submitted.channelOrderNumber ?? null,
    deliveredAt: order.deliveredAt ?? order.delivered_at ?? submitted.deliveredAt ?? null,
    // 'marketplace' | 'online' | 'offline' — only present on list rows (order.repository.js attachOrderSource).
    orderSource: order.orderSource ?? order.order_source ?? submitted.orderSource ?? null,
    // Cancelled or fully refunded (credit notes) — only present on list rows (order.repository.js attachOrderSource).
    isRefunded: order.isRefunded ?? order.is_refunded ?? submitted.isRefunded ?? false,
    items:
      submitted.items ??
      (order.items ?? []).map((item) => ({
        id: item.id,
        productVariantId: item.productVariantId ?? item.product_variant_id,
        sku: item.sku,
        productName: item.productName ?? item.product_name,
        categoryName: item.categoryName ?? item.category_name,
        quantity: item.quantity,
        unitPrice: item.unitPrice ?? item.unit_price,
        taxRate: item.taxRate ?? item.tax_rate,
        lineTotal: item.lineTotal ?? item.line_total,
        hsnCode: item.hsnCode ?? item.hsn_code,
      })),
  };
}

export const salesApi = {
  list: (params) =>
    baseApi.list(params).then(({ data, total }) => ({ data: data.map((order) => fromBackendOrder(order)), total })),
  get: (id) => baseApi.get(id).then((order) => fromBackendOrder(order)),
  create: (payload) => baseApi.create(toBackendPayload(payload)).then((order) => fromBackendOrder(order, payload)),
  // No generic edit endpoint exists — status/payment-status transitions and
  // updateItems (rate/HSN correction on existing lines, not add/remove) are
  // the only ways to change an order after creation. There's no DELETE either.
  // `reason` is only used when cancelling (the backend appends it to the order's remarks).
  transitionStatus: (id, status, reason) =>
    apiClient.patch(`/orders/${id}/status`, { status, ...(reason && { reason }) }).then((res) => fromBackendOrder(res.data.data)),
  transitionPaymentStatus: (id, paymentStatus) =>
    apiClient.patch(`/orders/${id}/payment-status`, { paymentStatus }).then((res) => fromBackendOrder(res.data.data)),
  // items: [{ id, unitPrice, hsnCode }] — id is the order_item id (existing
  // lines only), unitPrice is the new GST-inclusive rate; subtotal/tax/total
  // recompute server-side from it (order.service.js updateOrderItems).
  updateItems: (id, items) =>
    apiClient
      .patch(`/orders/${id}/items`, { items: items.map(({ id: itemId, unitPrice, hsnCode }) => ({ id: itemId, unitPrice, hsnCode })) })
      .then((res) => fromBackendOrder(res.data.data)),
  generateMarketplaceInvoiceNumber: () =>
    apiClient.get('/orders/marketplace-invoice-number').then((res) => res.data.data.invoiceNumber),
  // Creates the order server-side from the marketplace invoice PDF (order ID,
  // invoice number, customer and SKU lines are read off it) — see
  // marketplaceInvoiceImport.service.js on the backend.
  importMarketplaceInvoice: ({ warehouseId, file }) => {
    const formData = new FormData();
    formData.append('warehouseId', warehouseId);
    formData.append('file', file);
    return apiClient
      .post('/orders/import-marketplace-invoice', formData)
      .then((res) => fromBackendOrder(res.data.data));
  },
};
