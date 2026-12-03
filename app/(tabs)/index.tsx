import { useRouter } from "expo-router";
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useThemeContext } from "@/lib/theme-provider";
import { useRadio } from "@/lib/radio-provider";

const principles = [
  { icon: "auto-stories", title: "Pão Diário 365", text: "Quando mais próximos da Palavra ficamos, mais forte a prática missionária se torna." },
];

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { colorScheme, setColorScheme } = useThemeContext();
  const { playing: radioPlaying, isBuffering: radioBuffering, requested: radioRequested, error: radioError, toggle: toggleRadio } = useRadio();

  return (
    <ScreenContainer className="px-5" edges={["top", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.topline}>
          <Image source={require("@/assets/images/projeto-sementes-logo.png")} style={styles.brandMark} contentFit="contain" cachePolicy="memory-disk" accessibilityLabel="Símbolo do Projeto Sementes" />
          <View><Text style={[styles.brandName, { color: colors.foreground }]}>PromessaMS</Text><Text style={[styles.brandCaption, { color: colors.muted }]}>Igreja viva no Modo Missão</Text></View>
          <View style={styles.topActions}><Pressable onPress={() => setColorScheme(colorScheme === "light" ? "dark" : "light")} style={[styles.themeButton, { borderColor: colors.border, backgroundColor: colors.surface }]} accessibilityLabel="Alternar modo claro e escuro"><Text style={[styles.themeButtonText, { color: colors.foreground }]}>{colorScheme === "light" ? "Escuro" : "Claro"}</Text></Pressable><Pressable onPress={() => router.push("/acessibilidade")} style={[styles.accessibilityButton, { borderColor: colors.border, backgroundColor: colors.surface }]} accessibilityRole="button" accessibilityLabel="Abrir acessibilidade"><IconSymbol name="accessibility" size={16} color={colors.foreground} /></Pressable></View>
        </View>

        <View style={[styles.hero, { backgroundColor: "#167C55" }]}> 
          <View style={styles.heroGlow} />
          <Text style={styles.heroEyebrow}>MULTIPLICANDO VIDAS</Text>
          <View style={styles.heroMainRow}>
            <Text style={styles.heroTitle}>Uma fé que cria raízes e dá fruto.</Text>
            <Pressable onPress={() => router.push("/camiseta-95-anos")} style={({ pressed }) => [styles.heroShirtButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Abrir pedido da camiseta dos 95 anos da Promessa">
              <Image source={require("@/assets/images/camiseta-95-anos-icone-pedido.png")} style={styles.heroShirtImage} contentFit="contain" cachePolicy="memory-disk" accessibilityLabel="Camiseta branca comemorativa dos 95 anos" />
              <Text style={styles.heroShirtCaption}>Pedidos!</Text>
            </Pressable>
          </View>
          <Text style={styles.heroText}>Aprenda, reflita e encontre próximos passos para viver a missão de Jesus na igreja local.</Text>
        </View>

        <Pressable onPress={() => router.push({ pathname: "/chat", params: { topic: "seeds" } })} accessibilityRole="button" accessibilityLabel="Comece por aqui: conversar sobre Filosofia e Projeto Sementes" style={({ pressed }) => [styles.sectionHeader, pressed && styles.pressed]}><View><Text style={[styles.kicker, { color: colors.primary }]}>COMECE POR AQUI</Text><Text style={[styles.sectionTitle, { color: colors.foreground }]}>Uma jornada simples</Text></View><IconSymbol name="chevron.right" size={28} color={colors.primary} /></Pressable>
        <View style={styles.quickGrid}>
          <Pressable onPress={() => router.push("/biblia-livre")} style={({ pressed }) => [styles.quickCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Abrir Bíblia Livre">
            <View style={[styles.iconBox, { backgroundColor: "#E9F7F0" }]}><IconSymbol name="book.closed.fill" size={22} color="#167C55" /></View>
            <Text style={[styles.quickTitle, { color: colors.foreground }]}>Bíblia</Text><Text style={[styles.quickText, { color: colors.muted }]}>Acesse a palavra de Deus aqui</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/hinario")} style={({ pressed }) => [styles.quickCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Abrir Hinário Promessista">
            <View style={[styles.iconBox, { backgroundColor: "#EAF0FF" }]}><IconSymbol name="music-note" size={22} color="#4267A9" /></View>
            <Text style={[styles.quickTitle, { color: colors.foreground }]}>Hinário HBJ</Text><Text style={[styles.quickText, { color: colors.muted }]}>Brados de Júbilo.</Text>
          </Pressable>
        </View>
        <View style={[styles.quickGrid, styles.secondaryGrid]}>
          <Pressable onPress={() => router.push({ pathname: "/chat", params: { topic: "doctrinal" } })} style={({ pressed }) => [styles.quickCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Abrir O Doutrinal">
            <View style={[styles.iconBox, { backgroundColor: "#FFF4DD" }]}><IconSymbol name="book.open" size={22} color="#A76418" /></View>
            <Text style={[styles.quickTitle, { color: colors.foreground }]}>O Doutrinal</Text><Text style={[styles.quickText, { color: colors.muted }]}>Compreenda a Doutrina.</Text>
          </Pressable>
          <Pressable onPress={() => Platform.OS === "web" ? router.push("/igrejas") : router.push({ pathname: "/pagina-web", params: { page: "igrejas", returnTo: "home" } })} style={({ pressed }) => [styles.quickCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Abrir endereços das igrejas">
            <View style={[styles.iconBox, { backgroundColor: colors.primary + "18" }]}><IconSymbol name="building.2.crop.circle" size={24} color={colors.primary} /></View>
            <Text style={[styles.quickTitle, { color: colors.foreground }]}>Igrejas</Text><Text style={[styles.quickText, { color: colors.muted }]}>Endereços no MS</Text>
          </Pressable>
        </View>

        <Text style={[styles.kicker, { color: colors.primary, marginTop: 26 }]}>O QUE NOS GUIA</Text>
        <Pressable onPress={() => router.push("/plano-biblico")} style={({ pressed }) => [styles.principle, { borderBottomColor: colors.border }, pressed && styles.pressed]}><View style={[styles.smallIcon, { backgroundColor: colors.primary + "18" }]}><IconSymbol name="auto-stories" size={20} color={colors.primary} /></View><View style={styles.principleBody}><Text style={[styles.principleTitle, { color: colors.foreground }]}>Devocionais</Text><Text style={[styles.principleText, { color: colors.muted }]}>Textos, contexto e aplicações para viver a missão.</Text></View><IconSymbol name="chevron.right" size={18} color={colors.primary} /></Pressable>
        {principles.map((item) => (
          <Pressable key={item.title} onPress={item.title === "Pão Diário 365" ? () => router.push("/pao-diario") : undefined} style={({ pressed }) => [styles.principle, { borderBottomColor: colors.border }, pressed && item.title === "Pão Diário 365" && styles.pressed]}>
            <View style={[styles.smallIcon, { backgroundColor: colors.primary + "18" }]}><IconSymbol name={item.icon as any} size={20} color={colors.primary} /></View>
            <View style={styles.principleBody}><Text style={[styles.principleTitle, { color: colors.foreground }]}>{item.title}</Text><Text style={[styles.principleText, { color: colors.muted }]}>{item.text}</Text></View>{item.title === "Pão Diário 365" && <IconSymbol name="chevron.right" size={18} color={colors.primary} />}
          </Pressable>
        ))}

        <View style={[styles.radioCard, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityLabel="Rádio da Promessa">
          <Image source={require("@/assets/images/radio-da-promessa-correta.jpg")} style={styles.radioIcon} contentFit="cover" cachePolicy="memory-disk" accessibilityLabel="Ícone da Rádio da Promessa" />
          <View style={styles.radioCopy}>
            <Text style={[styles.radioTitle, { color: colors.foreground }]}>Rádio da Promessa</Text>
            <Text style={[styles.radioText, { color: colors.muted }]}>{radioError && !radioBuffering ? "Falha de conexão. Toque para tentar novamente." : radioBuffering ? "Conectando à transmissão..." : radioPlaying ? "Ao vivo agora" : "Toque para ouvir online"}</Text>
          </View>
          <Pressable onPress={toggleRadio} style={({ pressed }) => [styles.radioButton, { backgroundColor: colors.primary }, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={radioRequested ? "Parar Rádio da Promessa" : "Ouvir Rádio da Promessa"}>
            <IconSymbol name={radioRequested ? "stop.fill" : "play.fill"} size={18} color={colors.background} />
          </Pressable>
        </View>
        <Pressable onPress={() => router.push("/radio-promessa")} style={({ pressed }) => [styles.radioDetails, { borderColor: colors.primary, backgroundColor: colors.primary + "12" }, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Abrir recursos da Rádio da Promessa">
          <IconSymbol name="bubble.left.and.bubble.right.fill" size={22} color={colors.primary} /><Text style={[styles.radioDetailsText, { color: colors.primary }]}>Programas & Comunidade</Text><IconSymbol name="chevron.right" size={18} color={colors.primary} />
        </Pressable>
        <Pressable onPress={() => void Linking.openURL(`https://wa.me/5567999132610?text=${encodeURIComponent("Olá, Gostaria de conversar com a secretaria regional.")}`)} style={[styles.whatsappButton, { borderColor: "#25D366", backgroundColor: colors.surface }]} accessibilityRole="link" accessibilityLabel="Fale Com A Convenção pelo WhatsApp"><IconSymbol name="whatsapp" size={24} color="#128C49" /><Text style={[styles.whatsappText, { color: colors.foreground }]}>Fale Com A Convenção</Text></Pressable>
        <Pressable onPress={() => router.push("/conta")} accessibilityRole="button" style={[styles.accountLink, { borderColor: colors.border, backgroundColor: colors.surface }]}><Text style={[styles.accountLinkText, { color: colors.primary }]}>Entrar ou Criar Conta</Text></Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 18, paddingBottom: 36 },
  topline: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 18 },
  topActions: { marginLeft: "auto", flexDirection: "row", alignItems: "center", gap: 7 },
  themeButton: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7 },
  accessibilityButton: { width: 32, height: 32, borderWidth: 1, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  themeButtonText: { fontSize: 10, fontWeight: "800" },
  brandMark: { width: 38, height: 38, borderRadius: 13 },
  brandName: { fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
  brandCaption: { fontSize: 11, marginTop: 1 },
  hero: { padding: 20, borderRadius: 28, overflow: "hidden", marginBottom: 20 },
  heroGlow: { position: "absolute", width: 180, height: 180, borderRadius: 100, right: -65, top: -70, backgroundColor: "#FFFFFF20" },
  heroEyebrow: { color: "#D7F4E6", fontSize: 11, fontWeight: "800", letterSpacing: 1.2, marginBottom: 10 },
  heroMainRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  heroTitle: { flex: 1, color: "#FFFFFF", fontSize: 30, lineHeight: 35, fontWeight: "800", letterSpacing: -0.7 },
  heroText: { color: "#E8FAF2", fontSize: 14, lineHeight: 21, marginTop: 12, maxWidth: 315 },
  heroShirtButton: { flexShrink: 0, width: 84, height: 104, borderRadius: 16, backgroundColor: "#FFFFFF22", borderWidth: 1, borderColor: "#FFFFFF55", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  heroShirtImage: { width: 76, height: 78 },
  heroShirtCaption: { color: "#FFFFFF", fontSize: 11, lineHeight: 14, fontWeight: "900", marginTop: 1 },
  heroButton: { backgroundColor: "#FFFFFF", borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, maxWidth: 210 },
  heroButtonText: { fontWeight: "800", fontSize: 13 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 },
  kicker: { fontSize: 10, fontWeight: "800", letterSpacing: 1.3, marginBottom: 5 },
  sectionTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.4 },
  seeAll: { fontSize: 13, fontWeight: "700", marginBottom: 3 },
  quickGrid: { flexDirection: "row", gap: 12 },
  secondaryGrid: { marginTop: 12 },
  quickCard: { flex: 1, borderRadius: 18, borderWidth: 1, padding: 14, minHeight: 146 },
  iconBox: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 13 },
  quickTitle: { fontSize: 15, fontWeight: "800", marginBottom: 5 },
  quickText: { fontSize: 12, lineHeight: 17 },
  doctrineCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 18, borderWidth: 1, padding: 14, minHeight: 82, marginTop: 12 },
  doctrineCopy: { flex: 1 },
  principle: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 14, borderBottomWidth: 1 },
  smallIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  principleBody: { flex: 1 },
  principleTitle: { fontSize: 14, fontWeight: "800", marginBottom: 4 },
  principleText: { fontSize: 12, lineHeight: 18 },
  readingBanner: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderRadius: 16, padding: 13, marginBottom: 4 },
  offerBanner: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 18, padding: 14, marginTop: 22 },
  offerIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  offerCopy: { flex: 1 },
  offerTitle: { fontSize: 14, fontWeight: "800", marginBottom: 3 },
  offerText: { fontSize: 11, lineHeight: 16 },
  footer: { textAlign: "center", fontSize: 10, marginTop: 26, lineHeight: 15 },
  accountLink: { borderWidth: 1, borderRadius: 16, padding: 13, marginTop: 14, alignItems: "center" },
  accountLinkText: { fontSize: 16, fontWeight: "800" },
  accountLinkHint: { fontSize: 13, marginTop: 3 },
  teamLink: { alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 5, marginTop: 12, padding: 5 },
  teamLinkText: { fontSize: 10, fontWeight: "700" },
  whatsappButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderWidth: 1, borderRadius: 15, paddingVertical: 13, paddingHorizontal: 14, marginTop: 10 },
  whatsappText: { fontSize: 14, fontWeight: "800" },
  radioCard: { flexDirection: "row", alignItems: "center", gap: 11, borderWidth: 1, borderRadius: 18, padding: 13, marginTop: 16 },
  radioIcon: { width: 42, height: 42, borderRadius: 12 },
  radioCopy: { flex: 1 },
  radioTitle: { fontSize: 14, fontWeight: "800", marginBottom: 3 },
  radioText: { fontSize: 11, lineHeight: 16 },
  radioButton: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  radioDetails: { minHeight: 50, gap: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 9, marginTop: 8 },
  radioDetailsText: { flex: 1, fontSize: 15, lineHeight: 21, fontWeight: "800" },
  radioDetailsArrow: { fontSize: 22, lineHeight: 22 },
  privacyLink: { alignItems: "center", marginTop: 16, padding: 6 },
  privacyText: { fontSize: 12, fontWeight: "800" },
  privacyHint: { fontSize: 10, marginTop: 3 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
});
