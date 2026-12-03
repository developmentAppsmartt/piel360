import { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';
import { useBranding } from '../context/BrandingContext';
import type { LowCreditPlanInfo } from '../types/auth';

const PLANS_WEB_URL = 'https://piel360.com/doctor/planes';

/** Combinaciones ya cerradas en esta sesión de app. */
const dismissedKeys = new Set<string>();

function BatteryWarningIcon({ color, size = 18 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x={2.5}
        y={7}
        width={16}
        height={10}
        rx={2}
        stroke={color}
        strokeWidth={1.8}
      />
      <Line
        x1={21.5}
        y1={10.5}
        x2={21.5}
        y2={13.5}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Line
        x1={6}
        y1={10.5}
        x2={6}
        y2={13.5}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Line
        x1={9}
        y1={10.5}
        x2={9}
        y2={13.5}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/**
 * Aviso suave (1…10 análisis). Barra descartable; vuelve a salir si el cupo
 * baja tras otro consumo.
 */
export function LowCreditsBanner({
  userId,
  lowCreditPlans,
}: {
  userId: string;
  lowCreditPlans: LowCreditPlanInfo[];
}) {
  const branding = useBranding();
  const signature = useMemo(
    () =>
      lowCreditPlans
        .map((plan) => `${plan.subscriptionId}:${plan.remaining}`)
        .sort()
        .join(','),
    [lowCreditPlans],
  );
  const storageKey = `low-credit:${userId}:${signature}`;
  const [closedKey, setClosedKey] = useState<string | null>(null);

  if (
    lowCreditPlans.length === 0 ||
    !signature ||
    dismissedKeys.has(storageKey) ||
    closedKey === storageKey
  ) {
    return null;
  }

  const lowest = lowCreditPlans.reduce((a, b) =>
    a.remaining <= b.remaining ? a : b,
  );
  const remainingLabel =
    lowest.remaining === 1 ? '1 análisis' : `${lowest.remaining} análisis`;
  const plural = lowCreditPlans.length > 1;

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: '#FFFBEB',
          borderColor: '#FDE68A',
        },
      ]}
      accessibilityRole="summary"
    >
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <BatteryWarningIcon color="#92400E" />
        </View>
        <Text style={styles.copy} maxFontSizeMultiplier={1.2}>
          Te quedan <Text style={styles.strong}>{remainingLabel}</Text>
          {plural ? ' en al menos un plan' : ` en ${lowest.planName}`}. Compra o
          renueva tu plan para no quedarte sin cupo.
        </Text>
        <Pressable
          onPress={() => {
            dismissedKeys.add(storageKey);
            setClosedKey(storageKey);
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Cerrar aviso"
          style={styles.close}
        >
          <Text style={styles.closeLabel}>✕</Text>
        </Pressable>
      </View>
      <Pressable
        onPress={() => void Linking.openURL(PLANS_WEB_URL)}
        accessibilityRole="link"
        style={styles.linkRow}
      >
        <Text style={[styles.link, { color: branding.colors.primary }]}>
          Ver planes
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  iconWrap: {
    marginTop: 2,
  },
  copy: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#78350F',
  },
  strong: {
    fontWeight: '700',
  },
  close: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  closeLabel: {
    fontSize: 14,
    color: '#92400E',
    opacity: 0.7,
  },
  linkRow: {
    alignSelf: 'flex-start',
    marginLeft: 26,
  },
  link: {
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
