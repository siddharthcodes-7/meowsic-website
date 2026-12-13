export const SUPPORT_CONFIG = {
  creatorName: "Surya Siddharth - DEV",
  website: "https://getmeowsic.vercel.app",
  appName: "Meowsic",
  // TODO: Replace with your active UPI ID (recommended: use a secondary/merchant UPI ID for public links)
  upiId: "surya.siddharth.ps.22.2@okhdfcbank",
  payeeName: "Surya Siddharth",
  currency: "INR",
  // Optional: Add a Buy Me a Coffee or GitHub Sponsors URL later to auto-enable an international card option
  internationalSupportUrl: "",
  tiers: [
    { id: "coffee-1", coffees: 1, amount: 49, label: "1 Coffee", subtitle: "Late-night bug fix" },
    { id: "coffee-3", coffees: 3, amount: 149, label: "3 Coffees", subtitle: "Fuel the next update", popular: true },
    { id: "coffee-5", coffees: 5, amount: 299, label: "5 Coffees", subtitle: "Backstage supporter" },
  ],
} as const;
