import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { deliveryWindow } from "../lib/rules.js";
import { checkIndianPincode } from "../lib/indiaPincode.js";

export const pincodesRouter = Router();

/** Cities we deliver to, for the "not yet" message. */
async function servedCities() {
  const rows = await prisma.pincode.findMany({ where: { active: true }, select: { city: true }, distinct: ["city"], orderBy: { city: "asc" } });
  return rows.map((r) => r.city);
}

// GET /api/pincodes/:code/check: is this a real Indian pincode, do we serve it, and when would an order arrive?
pincodesRouter.get("/:code/check", async (req, res) => {
  const code = String(req.params.code).trim();
  if (!/^[0-9]{6}$/.test(code)) {
    return res.json({ serviceable: false, valid: false, code, message: "Enter a 6-digit Indian pincode." });
  }
  const pin = await prisma.pincode.findUnique({ where: { code } });
  if (pin?.active) {
    const window = deliveryWindow();
    return res.json({
      serviceable: true,
      valid: true,
      code,
      city: pin.city,
      state: pin.state,
      deliveryFrom: window.from,
      deliveryTo: window.to,
      message: `Delivers to ${pin.city}`,
    });
  }
  const india = await checkIndianPincode(code);
  if (!india.valid) {
    return res.json({ serviceable: false, valid: false, code, message: `${code} isn't a valid Indian pincode. Please check the number.` });
  }
  const cities = await servedCities();
  res.json({
    serviceable: false,
    valid: true,
    code,
    place: india.place,
    message: `${code} is a valid pincode${india.place ? ` in ${india.place}` : ""}, but we don't deliver there yet. We deliver to ${cities.join(", ")}.`,
  });
});
