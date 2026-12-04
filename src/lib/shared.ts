// Used by both the server-rendered pages and the browser.
export const money = (n: number | null | undefined) =>
  n == null ? 'Price on request' : 'K' + n.toLocaleString('en-ZM', { maximumFractionDigits: 2 });

// With no number saved, WhatsApp opens and asks who to send the message to.
export const waLink = (number: string, text: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
