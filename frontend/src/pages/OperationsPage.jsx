import { useFactory } from "../context/FactoryContext";
import ProductionOverview from "../components/operations/ProductionOverview";
import InventoryDashboard from "../components/operations/InventoryDashboard";
import { LoadingSkeleton } from "../components/common/StateViews";

export default function OperationsPage() {
  const { production, inventory, loading } = useFactory();

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-7">
        <ProductionOverview production={production} />
      </div>
      <div className="xl:col-span-5">
        <InventoryDashboard inventory={inventory} />
      </div>
    </div>
  );
}
