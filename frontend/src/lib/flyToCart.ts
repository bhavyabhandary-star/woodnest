// Add-to-cart animation: a copy of the product picture arcs from the page into the Cart link,
// the cart gives a little bounce, and "+₹X" floats up from it. Skipped for people who prefer less motion.

export function flyToCart(source: Element | null, imageSrc: string | null, amountLabel: string) {
  if (typeof window === "undefined") return;
  const cart = document.querySelector("[data-cart-icon]");
  if (!cart) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const to = cart.getBoundingClientRect();

  const bump = () => {
    cart.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.25) rotate(-6deg)" }, { transform: "scale(0.95)" }, { transform: "scale(1)" }],
      { duration: 450, easing: "ease-out" },
    );
    const tag = document.createElement("div");
    tag.textContent = amountLabel;
    Object.assign(tag.style, {
      position: "fixed",
      left: `${to.left + to.width / 2}px`,
      top: `${to.bottom}px`,
      transform: "translateX(-50%)",
      zIndex: "70",
      pointerEvents: "none",
      background: "var(--primary, #5b3a29)",
      color: "#fff",
      font: "600 12px/1 system-ui, sans-serif",
      padding: "5px 9px",
      borderRadius: "999px",
      boxShadow: "0 6px 18px rgba(0,0,0,.18)",
      whiteSpace: "nowrap",
    });
    document.body.appendChild(tag);
    tag
      .animate(
        [
          { opacity: 0, transform: "translate(-50%, -4px) scale(.9)" },
          { opacity: 1, transform: "translate(-50%, 8px) scale(1)", offset: 0.2 },
          { opacity: 1, transform: "translate(-50%, 10px) scale(1)", offset: 0.75 },
          { opacity: 0, transform: "translate(-50%, 2px) scale(.95)" },
        ],
        { duration: 1600, easing: "ease-out" },
      )
      .finished.then(() => tag.remove());
  };

  if (reduce || !source) {
    bump();
    return;
  }

  const from = source.getBoundingClientRect();
  const size = Math.min(from.width, from.height, 220);
  const ghost = document.createElement("div");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left + from.width / 2 - size / 2}px`,
    top: `${from.top + from.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "18px",
    zIndex: "70",
    pointerEvents: "none",
    boxShadow: "0 18px 40px rgba(60,35,20,.3)",
    background: imageSrc ? `center / cover no-repeat url("${imageSrc}")` : "#b07a4f",
    border: "3px solid #fff",
  });
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  // an arc: rise first, then sweep across and drop into the cart while shrinking
  const lift = Math.max(80, Math.abs(dy) * 0.35);
  ghost
    .animate(
      [
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, borderRadius: "18px" },
        { transform: `translate(${dx * 0.25}px, ${-lift}px) scale(.75) rotate(-8deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx * 0.7}px, ${dy * 0.6 - lift * 0.6}px) scale(.35) rotate(6deg)`, opacity: 1, borderRadius: "50%", offset: 0.7 },
        { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(0deg)`, opacity: 0.6, borderRadius: "50%" },
      ],
      { duration: 900, easing: "cubic-bezier(.45,.05,.35,1)" },
    )
    .finished.then(() => {
      ghost.remove();
      bump();
    });
}
