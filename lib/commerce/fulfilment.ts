export const stages = ["processing", "packed", "shipped", "delivered"] as const;
export type Stage = typeof stages[number];

export interface Shipment {
  fulfilment: Stage;
  courier: string | null;
  tracking: string | null;
}

export function nextStage(stage: Stage) {
  const transitions = { processing: "packed", packed: "shipped", shipped: "delivered", delivered: undefined } as const;
  return transitions[stage];
}

export function deliveryStatus(shipment: Shipment) {
  const label = {
    processing: "Preparing your order", packed: "Packed", shipped: "Dispatched", delivered: "Delivered",
  }[shipment.fulfilment];
  return [label, shipment.courier, shipment.tracking].filter(Boolean).join(" · ");
}
