export function Footer() {
  return (
    <footer className="relative mt-20 bg-surface">
      <div className="wn-hairline" />
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 text-sm md:grid-cols-4 md:px-6">
        <div>
          <p className="wn-gold-text font-display text-2xl font-semibold">WoodNest</p>
          <p className="mt-2 text-muted">Solid-wood furniture for Indian homes, delivered to your door.</p>
        </div>
        <div>
          <p className="font-display text-lg text-primary">Delivery</p>
          <p className="mt-2 text-muted">We deliver to selected pincodes in 5 to 10 days. Check yours on any product page.</p>
        </div>
        <div>
          <p className="font-display text-lg text-primary">Assembly</p>
          <p className="mt-2 text-muted">Add professional assembly for ₹499 per item at checkout.</p>
        </div>
        <div>
          <p className="font-display text-lg text-primary">30-day returns</p>
          <p className="mt-2 text-muted">Changed your mind? Request a return within 30 days of delivery.</p>
        </div>
      </div>
      <p className="pb-6 text-center text-xs text-muted">
        WoodNest is a student project for the LEAP AI Residency. Payments are in test mode: no real money is charged.
      </p>
    </footer>
  );
}
