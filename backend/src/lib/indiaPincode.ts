// Is this a real Indian pincode, and roughly where is it?
// 1. Format: 6 digits, not starting with 0.
// 2. Region: the first two digits name the postal region (India Post's scheme). Codes whose first
//    two digits belong to no civilian region (for example 29, 35, 54, 9x army post) are rejected.
// 3. Lookup: India Post's public pincode API names the district and state. It is tried with a short
//    timeout and cached; if it can't be reached, the region from step 2 is used instead.

const REGION: Record<string, string> = {
  "11": "Delhi",
  "12": "Haryana", "13": "Haryana",
  "14": "Punjab", "15": "Punjab", "16": "Punjab / Chandigarh",
  "17": "Himachal Pradesh",
  "18": "Jammu & Kashmir", "19": "Jammu & Kashmir / Ladakh",
  "20": "Uttar Pradesh", "21": "Uttar Pradesh", "22": "Uttar Pradesh", "23": "Uttar Pradesh",
  "24": "Uttar Pradesh / Uttarakhand", "25": "Uttar Pradesh", "26": "Uttarakhand / Uttar Pradesh",
  "27": "Uttar Pradesh", "28": "Uttar Pradesh",
  "30": "Rajasthan", "31": "Rajasthan", "32": "Rajasthan", "33": "Rajasthan", "34": "Rajasthan",
  "36": "Gujarat", "37": "Gujarat", "38": "Gujarat", "39": "Gujarat",
  "40": "Maharashtra / Goa", "41": "Maharashtra", "42": "Maharashtra", "43": "Maharashtra", "44": "Maharashtra",
  "45": "Madhya Pradesh", "46": "Madhya Pradesh", "47": "Madhya Pradesh", "48": "Madhya Pradesh",
  "49": "Chhattisgarh",
  "50": "Telangana",
  "51": "Andhra Pradesh", "52": "Andhra Pradesh", "53": "Andhra Pradesh",
  "56": "Karnataka", "57": "Karnataka", "58": "Karnataka", "59": "Karnataka",
  "60": "Tamil Nadu / Puducherry", "61": "Tamil Nadu", "62": "Tamil Nadu", "63": "Tamil Nadu", "64": "Tamil Nadu",
  "67": "Kerala", "68": "Kerala", "69": "Kerala",
  "70": "West Bengal", "71": "West Bengal", "72": "West Bengal", "73": "West Bengal / Sikkim", "74": "West Bengal / Andaman & Nicobar",
  "75": "Odisha", "76": "Odisha", "77": "Odisha",
  "78": "Assam",
  "79": "North East India",
  "80": "Bihar", "81": "Bihar / Jharkhand", "82": "Bihar / Jharkhand", "83": "Jharkhand", "84": "Bihar", "85": "Bihar",
};

export type PincodeInfo = { valid: boolean; place?: string; source: "india-post" | "region" | "format" };

const cache = new Map<string, PincodeInfo>();

async function indiaPost(code: string): Promise<PincodeInfo | null> {
  try {
    const r = await fetch(`https://api.postalpincode.in/pincode/${code}`, { signal: AbortSignal.timeout(3000) });
    if (!r.ok) return null;
    const data = (await r.json()) as { Status?: string; PostOffice?: { District?: string; State?: string }[] | null }[];
    const first = data?.[0];
    if (!first) return null;
    if (first.Status === "Success" && first.PostOffice?.length) {
      const po = first.PostOffice[0];
      return { valid: true, place: [po.District, po.State].filter(Boolean).join(", "), source: "india-post" };
    }
    if (first.Status === "Error" || first.Status === "404") return { valid: false, source: "india-post" };
    return null;
  } catch {
    return null; // unreachable or slow: fall back to the region table
  }
}

export async function checkIndianPincode(code: string): Promise<PincodeInfo> {
  if (!/^[1-9][0-9]{5}$/.test(code)) return { valid: false, source: "format" };
  const region = REGION[code.slice(0, 2)];
  if (!region) return { valid: false, source: "region" };
  const hit = cache.get(code);
  if (hit) return hit;
  const looked = await indiaPost(code);
  const info = looked ?? { valid: true, place: region, source: "region" as const };
  if (cache.size > 2000) cache.clear();
  cache.set(code, info);
  return info;
}
