import SectionHeader from "../common/SectionHeader";
import StatusBadge from "../common/StatusBadge";
import { EmptyState } from "../common/StateViews";

export default function InventoryDashboard({ inventory }) {
  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5">
      <SectionHeader
        title="Inventory & MRO Spares"
        subtitle="Raw feedstock & critical replacement components"
      />

      {inventory.length === 0 ? (
        <EmptyState title="No inventory items tracked" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-borderSubtle text-[11px] font-mono uppercase text-slate-400">
                <th className="py-2.5 pr-3">SKU</th>
                <th className="py-2.5 px-3">Material / Part</th>
                <th className="py-2.5 px-3 text-right">On Hand</th>
                <th className="py-2.5 px-3 text-right">Min Safety</th>
                <th className="py-2.5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSubtle/60 text-xs">
              {inventory.map((item) => (
                <tr key={item.sku} className="hover:bg-panelHover/60 transition-colors">
                  <td className="py-3 pr-3 font-mono font-medium text-cyan-400 whitespace-nowrap">
                    {item.sku}
                  </td>
                  <td className="py-3 px-3 text-slate-200 font-medium">{item.name}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                    {item.stock} <span className="text-slate-500">{item.unit}</span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-400 whitespace-nowrap">
                    {item.minThreshold} {item.unit}
                  </td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
