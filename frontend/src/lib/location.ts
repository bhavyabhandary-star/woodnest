// "Use my location": the browser asks the shopper for permission, then we turn the
// coordinates into a city and pincode with BigDataCloud's free client-side endpoint (no key).
// Coordinates go only to BigDataCloud, only after the shopper clicks the button, and are not stored.
export type FoundLocation = { pincode: string | null; city: string | null; state: string | null };

export function findMyLocation(): Promise<FoundLocation> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("Your browser can't share its location. Type your pincode instead."));
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.latitude.toFixed(5)}&longitude=${coords.longitude.toFixed(5)}&localityLanguage=en`;
          const r = await fetch(url);
          if (!r.ok) throw new Error();
          const d = (await r.json()) as { postcode?: string; city?: string; locality?: string; principalSubdivision?: string };
          const pin = (d.postcode ?? "").replace(/\D/g, "");
          resolve({ pincode: /^\d{6}$/.test(pin) ? pin : null, city: d.city || d.locality || null, state: d.principalSubdivision || null });
        } catch {
          reject(new Error("We couldn't look up your address. Type your pincode instead."));
        }
      },
      (err) =>
        reject(new Error(err.code === err.PERMISSION_DENIED ? "Location permission was declined. Type your pincode instead." : "We couldn't get your location. Type your pincode instead.")),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  });
}
