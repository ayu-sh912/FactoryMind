
export function analyzeStock(input) {
  const {
    machineId,
    requiredParts,
    inventory
  } = input;

  const inventoryMap = new Map(
    inventory.map(part => [part.partId, part])
  );

  const availableStock = new Map(
    inventory.map(part => [
      part.partId,
      part.stockQuantity - part.reservedQuantity
    ])
  );

  // Merge repeated requirements.
  const requirements = new Map();

  for (const requirement of requiredParts) {
    requirements.set(
      requirement.partId,
      (requirements.get(requirement.partId) ?? 0) +
        requirement.quantity
    );
  }

  const results = [];

  // Allocate original parts before alternatives.
  for (const [partId, requiredQuantity] of requirements) {
    const part = inventoryMap.get(partId);

    const compatible =
      part?.compatibleMachineIds.includes(machineId) ?? false;

    const availableQuantity = compatible
      ? availableStock.get(partId) ?? 0
      : 0;

    const allocatedQuantity = Math.min(
      requiredQuantity,
      availableQuantity
    );

    if (part) {
      availableStock.set(
        partId,
        (availableStock.get(partId) ?? 0) - allocatedQuantity
      );
    }

    results.push({
      partId,
      requiredQuantity,
      availableQuantity,
      allocatedQuantity,
      shortageQuantity: requiredQuantity - allocatedQuantity,
      alternatives: [],
      leadTimeHours: part?.leadTimeHours ?? null,
      status: !part
        ? "unknown"
        : !compatible
          ? "incompatible"
          : allocatedQuantity === requiredQuantity
            ? "available"
            : "shortage"
    });
  }

  // Evaluate explicitly approved alternative part IDs.
  for (const result of results) {
    if (result.status !== "shortage") {
      continue;
    }

    const part = inventoryMap.get(result.partId);

    const alternativeIds = new Set(
      part.alternativePartIds
    );

    for (const alternativeId of alternativeIds) {
      if (result.shortageQuantity === 0) break;

      if (alternativeId === result.partId) continue;

      const alternative = inventoryMap.get(alternativeId);

      if (!alternative) continue;

      if (
        !alternative.compatibleMachineIds.includes(machineId)
      ) {
        continue;
      }

      const available =
        availableStock.get(alternativeId) ?? 0;

      const allocated = Math.min(
        available,
        result.shortageQuantity
      );

      if (allocated === 0) continue;

      result.alternatives.push({
        partId: alternativeId,
        quantity: allocated
      });

      availableStock.set(
        alternativeId,
        available - allocated
      );

      result.shortageQuantity -= allocated;
    }

    if (result.shortageQuantity === 0) {
      result.status = "alternative_available";
    }
  }

  const unresolved = results.filter(
    result => result.shortageQuantity > 0
  );

  const hasUnknownData = results.some(
    result => result.status === "unknown"
  );

  const hasIncompatibleParts = results.some(
    result => result.status === "incompatible"
  );

  const hasAlternatives = results.some(
    result => result.alternatives.length > 0
  );

  const knownLeadTimes = unresolved
    .filter(result => result.status === "shortage")
    .map(result => result.leadTimeHours)
    .filter(value => value !== null);

  const estimatedLeadTimeHours =
    unresolved.length === 0
      ? 0
      : knownLeadTimes.length === unresolved.length
        ? Math.max(...knownLeadTimes)
        : null;

  return {
    results,
    allPartsAvailable: unresolved.length === 0,
    hasUnknownData,
    hasIncompatibleParts,
    hasAlternatives,
    estimatedLeadTimeHours
  };
}
