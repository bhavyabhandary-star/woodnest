# Flow diagrams

How WoodNest works, drawn as diagrams. Each file shows one flow and explains it in plain words underneath.
The diagrams are written in [Mermaid](https://mermaid.js.org/), so GitHub and VS Code (with a Mermaid preview) draw them from the text.
They follow the code as it is on 17 Dec 2026; the file and function named under each diagram is where to check.

| # | File | What it shows |
|---|---|---|
| 1 | [01-system-request-flow.md](01-system-request-flow.md) | How one click in the browser reaches the database and back |
| 2 | [02-shopper-journey.md](02-shopper-journey.md) | The whole shopping path: browse, pincode, cart, checkout, pay, orders |
| 3 | [03-checkout-and-payment.md](03-checkout-and-payment.md) | What the server checks at checkout, Stripe test vs simulated payment |
| 4 | [04-order-lifecycle.md](04-order-lifecycle.md) | Every order status, who can move it, cancellations and returns |
| 5 | [05-auth-and-roles.md](05-auth-and-roles.md) | Sign-up, login cookie, and how shopper and admin routes are guarded |
| 6 | [06-ai-flows.md](06-ai-flows.md) | AI Room Helper and the "Customers say" review summary, with their non-AI fallbacks |
| 7 | [07-user-and-admin-flow.md](07-user-and-admin-flow.md) | The whole app on one page: shopper journey and admin workflow, and how they connect |
