import { TrendingUp, ShoppingCart, PackageX, Percent, Building2, Store, Calculator, Boxes, Wallet, Hourglass, Landmark } from 'lucide-react';
import { BaseCard, CardHeader, CardBody } from '@/components/ui/BaseCard';
import { BaseLoader } from '@/components/ui/BaseLoader';
import { StatCard } from '@/features/dashboard/components/StatCard';

const money = (value) => `₹${Number(value ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const pairs = (value) => `${Number(value ?? 0).toLocaleString('en-IN')} pairs`;
const orderCount = (value) => `${Number(value ?? 0).toLocaleString('en-IN')} orders`;

// The owner's one-screen answer to "how is the business doing": what was actually sold, what was lost, the
// GST, everything spent, what is in stock, and where the money stands. Sales / damage / GST / expenses follow
// the selected period; inventory, settlement pending and payable are as of today.
export function BusinessSummaryPanel({ summary, isLoading, isError, rangeLabel }) {
  if (isLoading && !summary) {
    return (
      <BaseCard>
        <CardBody className="flex justify-center px-4 py-6">
          <BaseLoader />
        </CardBody>
      </BaseCard>
    );
  }

  if (isError || !summary) {
    return (
      <BaseCard>
        <CardHeader className="px-4 py-2.5">
          <h3 className="text-sm font-semibold text-text">Business summary</h3>
        </CardHeader>
        <CardBody className="px-4 py-2.5">
          <p className="text-sm text-text-muted">Business summary isn't available right now.</p>
        </CardBody>
      </BaseCard>
    );
  }

  const { actualSales, totalSales, returnedOrCancelled, damage, gst, expenses, inventory, received, settlementPending, payable } = summary;
  const netGstLabel = gst.netPayable >= 0 ? `GST to pay ${money(gst.netPayable)}` : `GST credit ${money(-gst.netPayable)}`;

  return (
    <BaseCard>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <h3 className="text-sm font-semibold text-text">Business summary</h3>
        {rangeLabel && <span className="text-xs text-text-muted">{rangeLabel}</span>}
      </CardHeader>
      <CardBody className="flex flex-col gap-3 px-4 py-3">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            label="Actual sales"
            value={money(actualSales.amount)}
            subtitle={`${pairs(actualSales.units)} · ${orderCount(actualSales.orders)} · taxable ${money(actualSales.taxable)}`}
            icon={TrendingUp}
            tone="navy"
          />
          <StatCard
            label="Total sales (before returns)"
            value={money(totalSales.amount)}
            subtitle={`${pairs(totalSales.units)} · returned/cancelled ${money(returnedOrCancelled.amount)} (${pairs(returnedOrCancelled.units)})`}
            icon={ShoppingCart}
            tone="blue"
          />
          <StatCard
            label="Damage / lost"
            value={money(damage.value)}
            subtitle={`${pairs(damage.units)} · at manufacturing cost`}
            icon={PackageX}
            tone="charcoal"
          />
          <StatCard
            label="GST on sales"
            value={money(gst.outputOnSales)}
            subtitle={`Input credit ${money(gst.inputOnExpenses)} · ${netGstLabel}`}
            icon={Percent}
            tone="sky"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          <StatCard label="Company expense" value={money(expenses.company)} subtitle="Recorded expenses (GST incl.)" icon={Building2} tone="steel" />
          <StatCard label="Marketplace cost" value={money(expenses.marketplace)} subtitle="Amazon ads, shipping, fees, TCS" icon={Store} tone="steel" />
          <StatCard label="Total expense" value={money(expenses.total)} subtitle="Company + marketplace" icon={Calculator} tone="charcoal" />
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard label="Inventory" value={pairs(inventory.units)} subtitle={`${money(inventory.value)} at manufacturing cost`} icon={Boxes} tone="blue" />
          <StatCard
            label="Money received"
            value={money(received.cashFromMarketplace)}
            subtitle="Cash paid out by the marketplace"
            icon={Wallet}
            tone="navy"
          />
          <StatCard
            label="Settlement pending"
            value={money(settlementPending.amount)}
            subtitle={`${orderCount(settlementPending.bills)} open${settlementPending.owedToMarketplace > 0 ? ` · owed to marketplace ${money(settlementPending.owedToMarketplace)}` : ''}`}
            icon={Hourglass}
            tone="sky"
          />
          <StatCard label="Payable" value={money(payable.total)} subtitle="Dues, salary, advances, vendor bills" icon={Landmark} tone="charcoal" />
        </div>
      </CardBody>
    </BaseCard>
  );
}
