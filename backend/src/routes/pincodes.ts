import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { deliveryWindow, isValidPincodeFormat } from "../lib/rules.js";

export const pincodesRouter = Router();

// GET /api/pincodes/:code/check: is this pincode served, and when would an order arrive?
pincodesRouter.get("/:code/check", async (req, res) => {
  const code = String(req.params.code).trim();
  if (!isValidPincodeFormat(code)) {
    return res.json({ serviceable: false, code, message: "Enter a valid 6-digit pincode." });
  }
  const pin = await prisma.pincode.findUnique({ where: { code } });
  if (!pin || !pin.active) {
    return res.json({
      serviceable: false,
      code,
      message: `Sorry, we don't deliver to ${code} yet. Try another pincode.`,
    });
  }
  const window = deliveryWindow();
  res.json({
    serviceable: true,
    code,
    city: pin.city,
    state: pin.state,
    deliveryFrom: window.from,
    deliveryTo: window.to,
    message: `Delivers to ${pin.city}`,
  });
});
