export const SHIRT_PRICE = 32;
export const SHIRT_ORDER_DEADLINE = "20/12/2026";
export const SHIRT_WHATSAPP = "556799132610";

export type ShirtColor = "Azul" | "Branco";
export type ShirtSizeGroup = "Infantil" | "Baby look" | "Camiseta";
export type ShirtSizeOption = { group: ShirtSizeGroup; size: string; height: number; width: number };
export type ShirtOrderLineInput = { color: ShirtColor; group: ShirtSizeGroup; size: string; height: string; width: string; quantity: number };

export function normalizeBrazilPhone(value: string) {
  return value.replace(/\D/g, "").slice(0, 11);
}

export function isValidBrazilPhone(value: string) {
  return /^\d{10,11}$/.test(normalizeBrazilPhone(value));
}

export function buildShirtOrderLine(line: { color: ShirtColor; size: ShirtSizeOption; quantity: number }): ShirtOrderLineInput {
  return { color: line.color, group: line.size.group, size: line.size.size, height: String(line.size.height), width: String(line.size.width), quantity: line.quantity };
}

export const SHIRT_SIZE_OPTIONS: ShirtSizeOption[] = [
  ...[["2", 46, 34], ["3", 50, 36], ["4", 54, 38], ["6", 55, 40], ["8", 56, 42], ["10", 58, 44], ["12", 62, 46], ["14", 64, 48]].map(([size, height, width]) => ({ group: "Infantil" as const, size: String(size), height: Number(height), width: Number(width) })),
  ...[["P", 59, 39], ["M", 62, 41], ["G", 65, 44], ["GG", 66, 46], ["XGG", 68, 48]].map(([size, height, width]) => ({ group: "Baby look" as const, size: String(size), height: Number(height), width: Number(width) })),
  ...[["PP", 70, 49], ["P", 72, 50], ["M", 73, 54], ["G", 74, 58], ["GG", 76, 60], ["XGG", 80, 63], ["EGG", 82, 64], ["G1", 84, 66], ["G2", 86, 68], ["G3", 88, 70]].map(([size, height, width]) => ({ group: "Camiseta" as const, size: String(size), height: Number(height), width: Number(width) })),
];

export function crc16(value: string) {
  let crc = 0xffff;
  for (let i = 0; i < value.length; i += 1) {
    crc ^= value.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1;
  }
  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

export function pixPayload(amount: number, orderId: string) {
  const merchant = "CONVENCAO REGIONAL MS";
  const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`;
  const merchantAccount = field("00", "br.gov.bcb.pix") + field("01", "15760349000107");
  const additional = field("05", orderId.slice(-12));
  const body = field("00", "01") + field("26", merchantAccount) + field("52", "0000") + field("53", "986") + field("54", amount.toFixed(2)) + field("58", "BR") + field("59", merchant) + field("60", "CAMPO GRANDE") + field("62", additional);
  return `${body}6304${crc16(`${body}6304`)}`;
}

export function buildShirtReceiptMessage(orderId: string, name: string, phone: string, church: string, total: number) {
  return [`Olá, estou te enviado o comprovante do pedido da camiseta dos 95 anos.`, `Pedido: ${orderId}`, `Nome: ${name}`, `Telefone: ${phone}`, `Igreja: ${church}`, `Total: R$ ${total.toFixed(2).replace(".", ",")}`].join("\n");
}
