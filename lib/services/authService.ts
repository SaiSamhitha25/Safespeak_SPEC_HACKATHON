/**
 * Generates an anonymous identifier and display label.
 * Zero personal information (no email, phone, name) is collected or stored.
 */
export function generateAnonId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `Anonymous #${num}`;
}

export function generateAnonUid(): string {
  return 'usr_' + Math.random().toString(36).slice(2, 10);
}
