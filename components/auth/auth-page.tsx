import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type AuthPageProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  scrollable?: boolean;
};

/* =========================
   INNER COMPONENT
========================= */

function AuthPageInner({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: Omit<AuthPageProps, "scrollable">) {
  const { width } = useWindowDimensions();
  const isCompact = width < 390;
  const isWide = width >= 768;
  const horizontalPadding = isWide ? 32 : 16;
  const verticalPadding = isWide ? 28 : 20;
  const cardPadding = isCompact ? 16 : 24;
  const titleSize = isCompact ? 26 : isWide ? 34 : 30;

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: horizontalPadding,
        paddingTop: verticalPadding,
        paddingBottom: verticalPadding + 4,
        width: "100%",
        maxWidth: 620,
        alignSelf: "center",
      }}
    >
      {(eyebrow || title || subtitle) && (
        <View
          style={{
            marginBottom: 16,
            borderRadius: 28,
            padding: cardPadding,
            backgroundColor: "#f8fafc",
            borderWidth: 1,
            borderColor: "#e5e7eb",
          }}
        >
          {eyebrow && (
            <View
              style={{
                alignSelf: "flex-start",
                marginBottom: 10,
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 6,
                backgroundColor: "#fff7ed",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  letterSpacing: 0.8,
                  textTransform: "uppercase",
                  color: "#c2410c",
                }}
              >
                {eyebrow}
              </Text>
            </View>
          )}

          {title && (
            <Text
              style={{
                fontSize: titleSize,
                lineHeight: titleSize + 8,
                fontWeight: "800",
                color: "#111827",
              }}
            >
              {title}
            </Text>
          )}

          {subtitle && (
            <Text
              style={{
                marginTop: 8,
                fontSize: isCompact ? 13 : 14,
                lineHeight: isCompact ? 19 : 22,
                color: "#4b5563",
              }}
            >
              {subtitle}
            </Text>
          )}
        </View>
      )}

      <View
        style={{
          borderRadius: 28,
          padding: cardPadding,
          backgroundColor: "#ffffff",
          marginBottom: 12,
          borderWidth: 1,
          borderColor: "#e5e7eb",
          shadowColor: "#000000",
          shadowOpacity: 0.06,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        }}
      >
        {children}
      </View>

      {footer && <View style={{ marginTop: 16 }}>{footer}</View>}
    </View>
  );
}

/* =========================
   MAIN COMPONENT
========================= */

export function AuthPage({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
  scrollable = true,
}: AuthPageProps) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      {scrollable ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthPageInner
            eyebrow={eyebrow}
            footer={footer}
            subtitle={subtitle}
            title={title}
          >
            {children}
          </AuthPageInner>
        </ScrollView>
      ) : (
        <AuthPageInner
          eyebrow={eyebrow}
          footer={footer}
          subtitle={subtitle}
          title={title}
        >
          {children}
        </AuthPageInner>
      )}
    </SafeAreaView>
  );
}
