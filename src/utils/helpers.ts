export const getInitials = (name?: string | null): string => {
  if (!name) return 'A';
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('') || 'A'
  );
};

const inrFormatter = new Intl.NumberFormat('en-IN');

export const formatINR = (amount: number): string => `₹${inrFormatter.format(amount)}`;

export const compactINR = (amount: number): string => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}k`;
  return `₹${amount}`;
};
