
export function analyzeSchedule(input) {
  const orders = input.productionOrders;
  const capacities = new Map(
    input.machineCapacities.map(capacity => [
      capacity.machineId,
      capacity
    ])
  );

  const orderMap = new Map(
    orders.map(order => [order.orderId, order])
  );

  // Detect dependency cycles.
  const visiting = new Set();
  const visited = new Set();

  function visit(orderId) {
    if (visiting.has(orderId)) {
      throw new Error("Production dependency cycle detected");
    }

    if (visited.has(orderId)) return;

    visiting.add(orderId);

    const order = orderMap.get(orderId);

    for (const dependency of order.dependencies) {
      visit(dependency);
    }

    visiting.delete(orderId);
    visited.add(orderId);
  }

  for (const order of orders) {
    visit(order.orderId);
  }

  const remaining = new Set(orders.map(o => o.orderId));

  const machineAvailableAt = new Map();

  for (const [machineId, capacity] of capacities) {
    machineAvailableAt.set(
      machineId,
      input.currentTimeHours + capacity.unavailableHours
    );
  }

  const completed = new Map();
  const scheduled = [];

  const priorityRank = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3
  };

  while (remaining.size > 0) {
    const readyOrders = [...remaining]
      .map(id => orderMap.get(id))
      .filter(order =>
        order.dependencies.every(
          dependency => completed.has(dependency)
        )
      );

    if (readyOrders.length === 0) {
      throw new Error("Unable to resolve production dependencies");
    }

    readyOrders.sort((a, b) =>
      priorityRank[a.priority] - priorityRank[b.priority] ||
      a.deadlineHours - b.deadlineHours
    );

    const order = readyOrders[0];

    const capacity = capacities.get(order.machineId);

    const maintenanceStatus = capacity.maintenanceStatus;

    const dependencyFinish = Math.max(
      input.currentTimeHours,
      ...order.dependencies.map(
        dependency => completed.get(dependency)
      )
    );

    const startTime = Math.max(
      dependencyFinish,
      machineAvailableAt.get(order.machineId)
    );

    const endTime =
      startTime + order.processingTimeHours;

    const capacityEnd =
      input.currentTimeHours + capacity.availableHours;

    const feasible =
      maintenanceStatus === "available" &&
      endTime <= capacityEnd &&
      endTime <= input.planningHorizonHours &&
      endTime <= order.deadlineHours;

    scheduled.push({
      orderId: order.orderId,
      machineId: order.machineId,
      startTime,
      endTime,
      deadlineHours: order.deadlineHours,
      feasible,
      reason: feasible
        ? "Capacity, deadline and maintenance constraints satisfied"
        : maintenanceStatus !== "available"
          ? "Machine availability is constrained"
          : endTime > capacityEnd
            ? "Machine capacity exceeded"
            : endTime > order.deadlineHours
              ? "Deadline cannot be met"
              : "Planning horizon exceeded"
    });

    machineAvailableAt.set(
      order.machineId,
      endTime
    );

    completed.set(order.orderId, endTime);

    remaining.delete(order.orderId);
  }

  const feasibleCount = scheduled.filter(
    item => item.feasible
  ).length;

  return {
    schedule: scheduled,

    feasible: feasibleCount === scheduled.length,

    feasibleCount,

    totalOrders: scheduled.length,

    missedDeadlines: scheduled.filter(
      item => item.endTime > item.deadlineHours
    ).length,

    disruptedOrders: scheduled.filter(
      item => !item.feasible
    ).map(item => item.orderId)
  };
}
