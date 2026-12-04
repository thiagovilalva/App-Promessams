import { describe, expect, it } from "vitest";
import { SHIRT_ORDER_DEADLINE, SHIRT_PRICE, SHIRT_SIZE_OPTIONS, buildShirtOrderLine, buildShirtReceiptMessage, isValidBrazilPhone, normalizeBrazilPhone, pixPayload } from "../lib/shirt-order";

describe("shirt order rules", () => {
  it("keeps the published unit price and deadline", () => {
    expect(SHIRT_PRICE).toBe(32);
    expect(SHIRT_ORDER_DEADLINE).toBe("20/12/2026");
  });

  it("contains all sizes from the supplied list", () => {
    expect(SHIRT_SIZE_OPTIONS).toHaveLength(23);
    expect(SHIRT_SIZE_OPTIONS.find((item) => item.group === "Infantil" && item.size === "2")).toMatchObject({ height: 46, width: 34 });
    expect(SHIRT_SIZE_OPTIONS.find((item) => item.group === "Baby look" && item.size === "XGG")).toMatchObject({ height: 68, width: 48 });
    expect(SHIRT_SIZE_OPTIONS.find((item) => item.group === "Camiseta" && item.size === "G3")).toMatchObject({ height: 88, width: 70 });
  });

  it("prepares a complete line for administrative persistence", () => {
    const size = SHIRT_SIZE_OPTIONS.find((item) => item.group === "Camiseta" && item.size === "G2");
    expect(size).toBeDefined();
    expect(buildShirtOrderLine({ color: "Branco", size: size!, quantity: 3 })).toEqual({ color: "Branco", group: "Camiseta", size: "G2", height: "86", width: "68", quantity: 3 });
  });

  it("generates a PIX payload with amount, key and valid CRC", () => {
    const payload = pixPayload(96, "95TEST123");
    expect(payload).toContain("15760349000107");
    expect(payload).toContain("96.00");
    expect(payload).toMatch(/6304[A-F0-9]{4}$/);
  });

  it("uses the requested receipt message", () => {
    const message = buildShirtReceiptMessage("95TEST", "Ana", "67999998888", "Igreja Central", 32);
    expect(message).toContain("Olá, estou te enviado o comprovante do pedido da camiseta dos 95 anos.");
    expect(message).toContain("Telefone: 67999998888");
  });

  it("normalizes and requires a complete Brazilian phone with DDD", () => {
    expect(normalizeBrazilPhone("(67) 99999-8888")).toBe("67999998888");
    expect(isValidBrazilPhone("67999998888")).toBe(true);
    expect(isValidBrazilPhone("6799998888")).toBe(true);
    expect(isValidBrazilPhone("99999-8888")).toBe(false);
  });
});
