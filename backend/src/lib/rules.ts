// WoodNest business rules, kept in one place so they are easy to find and explain.

export const ASSEMBLY_FEE_PER_UNIT = 499; // rupees, per unit, only when assembly is selected
export const DELIVERY_MIN_DAYS = 5;
export const DELIVERY_MAX_DAYS = 10;
export const MAX_QTY_PER_ITEM = 10;

export function deliveryWindow(from: Date = new Date()) {
  const add = (days: number) => {
    const d = new Date(from);
    d.setDate(d.getDate() + days);
    return d;
  };
  return { from: add(DELIVERY_MIN_DAYS), to: add(DELIVERY_MAX_DAYS) };
}

type Line = { price: number; quantity: number; assembly: boolean };

// Prices always come from the database, never from the browser.
export function priceLine(line: Line) {
  const itemTotal = line.price * line.quantity;
  const assemblyFee = line.assembly ? ASSEMBLY_FEE_PER_UNIT * line.quantity : 0;
  return { itemTotal, assemblyFee, lineTotal: itemTotal + assemblyFee };
}

export function priceCart(lines: Line[]) {
  let subtotal = 0;
  let assemblyFee = 0;
  for (const l of lines) {
    const p = priceLine(l);
    subtotal += p.itemTotal;
    assemblyFee += p.assemblyFee;
  }
  return { subtotal, assemblyFee, total: subtotal + assemblyFee };
}

export function isValidPincodeFormat(code: string) {
  return /^[1-9][0-9]{5}$/.test(code);
}

/** ₹ with Indian digit grouping, e.g. ₹1,12,496. */
export function formatInr(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}
