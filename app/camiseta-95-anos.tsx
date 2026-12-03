import { useMemo, useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

const PRICE = 32;
const WHATSAPP = "5567999132610";
const DEADLINE_LABEL = "20/12/2026";

type Color = "Azul" | "Branco";
type SizeGroup = "Infantil" | "Baby look" | "Camiseta";
type SizeOption = { group: SizeGroup; size: string; height: number; width: number };
type OrderLine = { id: string; color: Color; size: SizeOption; quantity: number };

const SIZE_OPTIONS: SizeOption[] = [
  ...[
    ["2", 46, 34], ["3", 50, 36], ["4", 54, 38], ["6", 55, 40], ["8", 56, 42], ["10", 58, 44], ["12", 62, 46], ["14", 64, 48],
  ].map(([size, height, width]) => ({ group: "Infantil" as const, size: String(size), height: Number(height), width: Number(width) })),
  ...[
    ["P", 59, 39], ["M", 62, 41], ["G", 65, 44], ["GG", 66, 46], ["XGG", 68, 48],
  ].map(([size, height, width]) => ({ group: "Baby look" as const, size: String(size), height: Number(height), width: Number(width) })),
  ...[
    ["PP", 70, 49], ["P", 72, 50], ["M", 73, 54], ["G", 74, 58], ["GG", 76, 60], ["XGG", 80, 63], ["EGG", 82, 64], ["G1", 84, 66], ["G2", 86, 68], ["G3", 88, 70],
  ].map(([size, height, width]) => ({ group: "Camiseta" as const, size: String(size), height: Number(height), width: Number(width) })),
];

function showMessage(title: string, message: string) {
  if (Platform.OS === "web") window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

function pixPayload(amount: number, orderId: string) {
  // Payload EMV Pix estático/dinâmico simplificado para a chave da Convenção.
  // O nome do comprador segue no pedido e no comprovante; o banco exibe o recebedor validado.
  const merchant = "CONVENCAO REGIONAL MS";
  const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`;
  const merchantAccount = field("00", "br.gov.bcb.pix") + field("01", "15760349000107");
  const additional = field("05", orderId.slice(-12));
  const body = field("00", "01") + field("26", merchantAccount) + field("52", "0000") + field("53", "986") + field("54", amount.toFixed(2)) + field("58", "BR") + field("59", merchant) + field("60", "CAMPO GRANDE") + field("62", additional);
  return `${body}6304${crc16(`${body}6304`)}`;
}

function crc16(value: string) {
  let crc = 0xffff;
  for (let i = 0; i < value.length; i += 1) {
    crc ^= value.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1;
  }
  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

export default function CommemorativeShirtScreen() {
  const colors = useColors();
  const router = useRouter();
  const [name, setName] = useState("");
  const [church, setChurch] = useState("");
  const [color, setColor] = useState<Color>("Azul");
  const [selectedSizeId, setSelectedSizeId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [pix, setPix] = useState<{ code: string; orderId: string } | null>(null);

  const totalQuantity = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines]);
  const total = totalQuantity * PRICE;
  const selectedSize = SIZE_OPTIONS.find((item) => `${item.group}-${item.size}` === selectedSizeId);
  const deadlinePassed = new Date() > new Date("2026-12-20T23:59:59-03:00");

  function addLine() {
    const parsedQuantity = Number.parseInt(quantity, 10);
    if (!selectedSize || !Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      showMessage("Complete o item", "Escolha um tamanho e informe uma quantidade maior que zero.");
      return;
    }
    setLines((current) => [...current, { id: `${Date.now()}-${Math.random()}`, color, size: selectedSize, quantity: parsedQuantity }]);
    setQuantity("1");
  }

  function removeLine(id: string) {
    setLines((current) => current.filter((line) => line.id !== id));
    setPix(null);
  }

  async function finalizeOrder() {
    if (deadlinePassed) return showMessage("Pedidos encerrados", `O prazo para pedidos terminou em ${DEADLINE_LABEL}.`);
    if (!name.trim() || !church.trim()) return showMessage("Complete seus dados", "Informe o nome do comprador e a igreja.");
    if (lines.length === 0) return showMessage("Adicione camisetas", "Escolha cor, tamanho e quantidade antes de finalizar.");
    const orderId = `95${Date.now().toString(36).toUpperCase()}`;
    const code = pixPayload(total, orderId);
    const order = { orderId, createdAt: new Date().toISOString(), name: name.trim(), church: church.trim(), lines, total, pix: code };
    if (Platform.OS === "web") {
      const previous = JSON.parse(window.localStorage.getItem("promessams-shirt-orders") || "[]");
      window.localStorage.setItem("promessams-shirt-orders", JSON.stringify([...previous, order]));
    }
    setPix({ code, orderId });
  }

  async function sendReceipt() {
    if (!pix) return;
    const message = [`Olá, gostaria de enviar o comprovante do pedido da camiseta dos 95 anos.`, `Pedido: ${pix.orderId}`, `Nome: ${name.trim()}`, `Igreja: ${church.trim()}`, `Total: R$ ${total.toFixed(2).replace(".", ",")}`].join("\n");
    await Linking.openURL(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`);
  }

  return (
    <ScreenContainer className="px-5" edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={[styles.backButton, { borderColor: colors.border, backgroundColor: colors.surface }]}><IconSymbol name="chevron.right" size={18} color={colors.primary} style={styles.backIcon} /><Text style={[styles.backText, { color: colors.primary }]}>Voltar</Text></Pressable>
            <Text style={[styles.kicker, { color: colors.primary }]}>EDIÇÃO COMEMORATIVA</Text>
            <Text style={[styles.title, { color: colors.foreground }]}>Pedido da camiseta dos 95 anos</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>Pedidos permitidos até {DEADLINE_LABEL}. Escolha o modelo, a cor, os tamanhos e as quantidades.</Text>
          </View>

          <View style={styles.modelsRow}>
            <View style={[styles.modelCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><Image source={require("@/assets/images/camiseta-95-anos-azul.jpg")} style={styles.modelImage} resizeMode="cover" /><Text style={[styles.modelLabel, { color: colors.foreground }]}>Modelo azul</Text></View>
            <View style={[styles.modelCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><Image source={require("@/assets/images/camiseta-95-anos-branca.jpg")} style={styles.modelImage} resizeMode="cover" /><Text style={[styles.modelLabel, { color: colors.foreground }]}>Modelo branco</Text></View>
          </View>

          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.foreground }]}>Dados do comprador</Text>
            <Text style={[styles.label, { color: colors.foreground }]}>Nome do comprador</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Digite o nome completo" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]} />
            <Text style={[styles.label, { color: colors.foreground }]}>Igreja a que pertence</Text>
            <TextInput value={church} onChangeText={setChurch} placeholder="Informe a igreja" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]} />

            <Text style={[styles.formTitle, styles.itemTitle, { color: colors.foreground }]}>Adicionar item ao pedido</Text>
            <Text style={[styles.label, { color: colors.foreground }]}>Cor</Text>
            <View style={styles.options}>{(["Azul", "Branco"] as Color[]).map((item) => <Pressable key={item} onPress={() => setColor(item)} style={[styles.option, { borderColor: color === item ? colors.primary : colors.border, backgroundColor: color === item ? colors.primary : colors.background }]}><Text style={{ color: color === item ? "#FFFFFF" : colors.foreground, fontWeight: "800" }}>{item}</Text></Pressable>)}</View>
            <Text style={[styles.label, { color: colors.foreground }]}>Tamanho e medidas</Text>
            {(["Infantil", "Baby look", "Camiseta"] as SizeGroup[]).map((group) => <View key={group} style={styles.sizeGroup}><Text style={[styles.groupTitle, { color: colors.muted }]}>{group}</Text><View style={styles.options}>{SIZE_OPTIONS.filter((item) => item.group === group).map((item) => { const id = `${item.group}-${item.size}`; return <Pressable key={id} onPress={() => setSelectedSizeId(id)} style={[styles.option, { borderColor: selectedSizeId === id ? colors.primary : colors.border, backgroundColor: selectedSizeId === id ? colors.primary : colors.background }]}><Text style={{ color: selectedSizeId === id ? "#FFFFFF" : colors.foreground, fontWeight: "800" }}>{item.size}</Text><Text style={{ color: selectedSizeId === id ? "#E8FAF2" : colors.muted, fontSize: 9 }}>{item.height}×{item.width}</Text></Pressable>; })}</View></View>)}
            <Text style={[styles.label, { color: colors.foreground }]}>Quantidade</Text>
            <TextInput value={quantity} onChangeText={(value) => setQuantity(value.replace(/[^0-9]/g, "").slice(0, 2))} keyboardType="number-pad" placeholder="1" placeholderTextColor={colors.muted} style={[styles.input, styles.quantity, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]} />
            <Pressable onPress={addLine} style={({ pressed }) => [styles.addButton, { borderColor: colors.primary, backgroundColor: colors.primary + "12" }, pressed && styles.pressed]}><IconSymbol name="plus.circle.fill" size={18} color={colors.primary} /><Text style={[styles.addText, { color: colors.primary }]}>Confirmar tamanho e quantidade</Text></Pressable>
          </View>

          <View style={[styles.orderCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.foreground }]}>Resumo do pedido</Text>
            {lines.length === 0 ? <Text style={[styles.empty, { color: colors.muted }]}>Os itens confirmados aparecerão aqui.</Text> : lines.map((line) => <View key={line.id} style={[styles.orderLine, { borderBottomColor: colors.border }]}><View style={styles.lineCopy}><Text style={[styles.lineTitle, { color: colors.foreground }]}>{line.quantity}× camiseta {line.color} — {line.size.size} ({line.size.height}×{line.size.width} cm)</Text><Text style={[styles.linePrice, { color: colors.muted }]}>R$ {(line.quantity * PRICE).toFixed(2).replace(".", ",")}</Text></View><Pressable onPress={() => removeLine(line.id)} style={styles.removeButton} accessibilityLabel="Remover item"><Text style={styles.removeText}>×</Text></Pressable></View>)}
            <View style={styles.totalRow}><Text style={[styles.totalLabel, { color: colors.foreground }]}>Total ({totalQuantity} camiseta(s))</Text><Text style={[styles.totalValue, { color: colors.primary }]}>R$ {total.toFixed(2).replace(".", ",")}</Text></View>
            <Pressable onPress={() => void finalizeOrder()} style={({ pressed }) => [styles.finishButton, { backgroundColor: colors.primary }, pressed && styles.pressed]}><Text style={styles.finishText}>Finalizar pedido</Text></Pressable>
          </View>

          {pix && <View style={[styles.pixCard, { backgroundColor: colors.surface, borderColor: colors.primary }]}><Text style={[styles.formTitle, { color: colors.foreground }]}>Pagamento PIX — Pedido {pix.orderId}</Text><Text style={[styles.pixHint, { color: colors.muted }]}>Confira o recebedor no aplicativo do seu banco antes de pagar. O nome e a igreja ficam vinculados ao pedido e devem acompanhar o comprovante.</Text><Image source={{ uri: `https://quickchart.io/qr?size=320&text=${encodeURIComponent(pix.code)}` }} style={styles.qr} accessibilityLabel="QR Code PIX do pedido" /><Text selectable style={[styles.pixCode, { color: colors.foreground, backgroundColor: colors.background, borderColor: colors.border }]}>{pix.code}</Text><Pressable onPress={() => void Clipboard.setStringAsync(pix.code).then(() => showMessage("PIX copiado", "A chave copia e cola foi copiada."))} style={[styles.copyButton, { borderColor: colors.primary }]}><Text style={[styles.copyText, { color: colors.primary }]}>Copiar chave PIX</Text></Pressable><Pressable onPress={() => void sendReceipt()} style={styles.whatsappButton}><IconSymbol name="whatsapp" size={20} color="#FFFFFF" /><Text style={styles.whatsappText}>Enviar comprovante pelo WhatsApp</Text></Pressable></View>}
          <Text style={[styles.footer, { color: colors.muted }]}>Valor unitário: R$ 32,00. O pedido somente será conferido após o envio do comprovante para a Convenção Regional: +55 67 9913-2610.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, content: { paddingTop: 16, paddingBottom: 42 }, header: { marginBottom: 16 }, backButton: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7, marginBottom: 20 }, backIcon: { transform: [{ rotate: "180deg" }], marginRight: 2 }, backText: { fontSize: 13, fontWeight: "800" }, kicker: { fontSize: 10, fontWeight: "800", letterSpacing: 1.3, marginBottom: 7 }, title: { fontSize: 29, lineHeight: 35, fontWeight: "800" }, subtitle: { fontSize: 14, lineHeight: 21, marginTop: 8 }, modelsRow: { flexDirection: "row", gap: 10, marginBottom: 16 }, modelCard: { flex: 1, borderWidth: 1, borderRadius: 16, overflow: "hidden" }, modelImage: { width: "100%", height: 130 }, modelLabel: { fontSize: 12, fontWeight: "800", padding: 10, textAlign: "center" }, formCard: { borderWidth: 1, borderRadius: 20, padding: 16 }, formTitle: { fontSize: 19, fontWeight: "800" }, itemTitle: { marginTop: 22 }, label: { fontSize: 12, fontWeight: "800", marginTop: 13, marginBottom: 6 }, input: { minHeight: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 }, quantity: { width: 100 }, options: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, option: { minWidth: 47, alignItems: "center", borderWidth: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10, gap: 2 }, sizeGroup: { marginBottom: 4 }, groupTitle: { fontSize: 11, fontWeight: "800", marginBottom: 5 }, addButton: { minHeight: 46, borderWidth: 1, borderRadius: 13, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 18 }, addText: { fontSize: 13, fontWeight: "800" }, orderCard: { borderWidth: 1, borderRadius: 20, padding: 16, marginTop: 16 }, empty: { fontSize: 13, marginTop: 10 }, orderLine: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, borderBottomWidth: 1 }, lineCopy: { flex: 1 }, lineTitle: { fontSize: 13, lineHeight: 18, fontWeight: "700" }, linePrice: { fontSize: 12, marginTop: 3 }, removeButton: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#FDE8E8", alignItems: "center", justifyContent: "center" }, removeText: { color: "#C33B3B", fontSize: 24, lineHeight: 26, fontWeight: "700" }, totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 15 }, totalLabel: { fontSize: 14, fontWeight: "800" }, totalValue: { fontSize: 20, fontWeight: "900" }, finishButton: { minHeight: 50, borderRadius: 14, marginTop: 16, alignItems: "center", justifyContent: "center" }, finishText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" }, pixCard: { borderWidth: 1.5, borderRadius: 20, padding: 16, marginTop: 16, alignItems: "center" }, pixHint: { fontSize: 12, lineHeight: 18, marginTop: 7, alignSelf: "stretch" }, qr: { width: 230, height: 230, marginVertical: 12 }, pixCode: { width: "100%", borderWidth: 1, borderRadius: 10, padding: 10, fontSize: 10, lineHeight: 14 }, copyButton: { minHeight: 44, width: "100%", borderWidth: 1, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 10 }, copyText: { fontSize: 13, fontWeight: "800" }, whatsappButton: { minHeight: 48, width: "100%", borderRadius: 13, backgroundColor: "#128C49", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10 }, whatsappText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" }, footer: { fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 14, paddingHorizontal: 8 }, pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
});
