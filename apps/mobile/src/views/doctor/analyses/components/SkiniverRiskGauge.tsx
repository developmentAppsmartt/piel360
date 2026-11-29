import { useMemo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { useBranding } from '../../../../context/BrandingContext';
import { createAnalysisDetailStyles } from '../styles/analysisDetail.styles';

/** Misma geometría y numeración que el CRM (`risk-gauge.tsx`). */
const CENTER = { x: 60, y: 62 };
const RADIUS = 40;
const TICK_RADIUS = RADIUS + 9;

const ZONES = [
  { label: 'Riesgo bajo', color: '#22c55e', from: 0, to: 60 },
  { label: 'Riesgo medio', color: '#facc15', from: 60, to: 120 },
  { label: 'Riesgo alto', color: '#ef4444', from: 120, to: 180 },
] as const;

const TICKS = [25, 50, 75] as const;

function polarToCartesian(angleDeg: number, radius = RADIUS) {
  const rad = ((angleDeg - 180) * Math.PI) / 180;
  return {
    x: CENTER.x + radius * Math.cos(rad),
    y: CENTER.y + radius * Math.sin(rad),
  };
}

function arcPath(startAngle: number, endAngle: number) {
  const start = polarToCartesian(startAngle);
  const end = polarToCartesian(endAngle);
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}`;
}

type SkiniverRiskGaugeProps = {
  /** Porcentaje 0–100 de `high_risk_prob`. */
  percent: number;
  riskLabel: string;
};

function localizeRiskLabel(label: string): string {
  const key = label.trim().toLowerCase();
  if (key === 'low' || key === 'bajo') return 'Bajo';
  if (key === 'medium' || key === 'medio' || key === 'moderate') return 'Medio';
  if (key === 'high' || key === 'alto') return 'Alto';
  return label || '—';
}

export function SkiniverRiskGauge({
  percent,
  riskLabel,
}: SkiniverRiskGaugeProps) {
  const branding = useBranding();
  const styles = useMemo(
    () => createAnalysisDetailStyles(branding.colors),
    [branding.colors],
  );

  const clamped = Math.max(
    0,
    Math.min(100, Number.isFinite(percent) ? percent : 0),
  );
  const rotation = -90 + (clamped / 100) * 180;
  const tip = polarToCartesian(90 + rotation);
  const displayRisk = localizeRiskLabel(riskLabel);
  const muted = branding.colors.secondaryText ?? '#6B7280';

  return (
    <View style={styles.gaugeWrap}>
      <View style={styles.gaugeLegend}>
        {ZONES.map((zone) => (
          <View key={zone.label} style={styles.gaugeLegendItem}>
            <View
              style={[styles.gaugeLegendDot, { backgroundColor: zone.color }]}
            />
            <Text style={styles.gaugeLegendText}>{zone.label}</Text>
          </View>
        ))}
      </View>

      <Svg
        viewBox="0 0 120 74"
        width="100%"
        height={168}
        accessibilityLabel={`Riesgo ${displayRisk}: ${Math.round(clamped)} de 100`}
      >
        {ZONES.map((zone) => (
          <Path
            key={zone.label}
            d={arcPath(zone.from, zone.to)}
            stroke={zone.color}
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {TICKS.map((tick) => {
          const p = polarToCartesian((tick / 100) * 180, TICK_RADIUS);
          return (
            <SvgText
              key={tick}
              x={p.x}
              y={p.y}
              fill={muted}
              fontSize="5.5"
              textAnchor="middle"
              alignmentBaseline="middle"
            >
              {tick}
            </SvgText>
          );
        })}
        <SvgText
          x={CENTER.x - RADIUS}
          y={CENTER.y + 10}
          fill={muted}
          fontSize="6"
          fontWeight="700"
          textAnchor="middle"
        >
          Bajo
        </SvgText>
        <SvgText
          x={CENTER.x + RADIUS}
          y={CENTER.y + 10}
          fill={muted}
          fontSize="6"
          fontWeight="700"
          textAnchor="middle"
        >
          Alto
        </SvgText>
        <Line
          x1={CENTER.x}
          y1={CENTER.y}
          x2={tip.x}
          y2={tip.y}
          stroke={branding.colors.text}
          strokeWidth={2}
        />
        <Circle cx={CENTER.x} cy={CENTER.y} r={3} fill={branding.colors.text} />
      </Svg>

      <Text style={styles.gaugeRisk}>
        Riesgo: <Text style={styles.gaugeRiskStrong}>{displayRisk}</Text>
      </Text>
    </View>
  );
}
