import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import Svg, {
  Circle,
  Line,
  Polygon,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';
import { AppIcon } from '../../../components/AppIcon';
import { Icons } from '../../../components/icons';
import { useBranding } from '../../../context/BrandingContext';
import {
  rangosGenerales,
  resolveYoucamScoreRanges,
  type YoucamScoreConfig,
} from '../../../data/youcamScoreConfig';
import { useYoucamScorer } from '../../../lib/youcam-scoring';
import { cachedImageSource } from '../../../lib/image-cache';
import {
  YOUCAM_METRIC_LABELS,
  youcamMetricLabel,
  youcamSkinTypeLabel,
} from '../../../data/youcamMetricLabels';
import {
  chronologicalAgeYears,
  formatSignedYears,
  skinAgeDifference,
  skinAgeDifferenceMessage,
} from '../../../data/skinAge';
import { analysesService } from '../../../services/analyses.service';
import { ApiError } from '../../../services/api.client';
import { confirmAction } from '../../../utils/confirm';
import type {
  AnalysisDetail,
  YoucamRawResponse,
} from '../../../types/analysis';
import {
  parseYoucamMetrics,
  YOUCAM_MAIN_METRIC_TYPES,
  youcamMetricValue,
  youcamOverallScore,
  youcamScoreBandLabel,
  youcamScoresByType,
  youcamSkinAge,
  youcamSkinType,
} from '../../../types/analysis';
import { DoctorHeader } from '../patients/components/DoctorHeader';
import { createDoctorPatientsStyles } from '../patients/styles/patients.styles';
import { FitzpatrickResultsSection } from './components/FitzpatrickResultsSection';
import { exportYoucamReportPdf } from './exportYoucamReportPdf';
import { ScoreRangeBar } from './ScoreRangeBar';
import { createYoucamResultsStyles } from './styles/youcamResults.styles';

/** Las 15 condiciones, mismo orden que el CRM (horario desde arriba). */
const RADAR_TYPES = [
  'hd_wrinkle',
  'hd_age_spot',
  'hd_texture',
  'hd_pore',
  'hd_firmness',
  'hd_eye_bag',
  'hd_droopy_upper_eyelid',
  'hd_droopy_lower_eyelid',
  'hd_acne',
  'hd_dark_circle',
  'hd_redness',
  'hd_radiance',
  'hd_moisture',
  'hd_oiliness',
  'hd_tear_trough',
] as const;

const RADAR_RINGS = [0.2, 0.4, 0.6, 0.8, 1] as const;
const RADAR_SIZE = 460;
const RADAR_CENTER = RADAR_SIZE / 2;
const RADAR_RADIUS = 140;
const RADAR_LABEL_RADIUS = RADAR_RADIUS + 28;

const BAND_COLOR = {
  regular: '#E11D48',
  promedio: '#D97706',
  buena: '#059669',
} as const;

function formatStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}/${mm}/${dd} ${hh}:${min}`;
}

function buildSummary(
  scores: Record<string, number>,
  overall: number | null,
  skinTypeLabel: string | null,
  cortes: { regularMax: number; promedioMax: number },
  config: YoucamScoreConfig,
): string {
  const lows = Object.entries(scores)
    .filter(
      ([type, v]) => v < resolveYoucamScoreRanges(config, type).regularMax,
    )
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map(([type]) => YOUCAM_METRIC_LABELS[type] ?? type);

  const typeHint = skinTypeLabel
    ? ` Tu tipo de piel es ${skinTypeLabel.toLowerCase()}.`
    : '';

  if (overall != null && overall >= cortes.promedioMax) {
    return `Ya vas camino a una gran piel.${typeHint} Mantén tu rutina y protección solar diaria. Revisa el detalle de cada métrica abajo.`;
  }
  if (overall != null && overall >= cortes.regularMax) {
    return `Vas en el promedio.${typeHint}${
      lows.length
        ? ` Un poco más de cuidado en ${lows.join(', ')} puede marcar la diferencia.`
        : ''
    } Revisa el análisis completo abajo.`;
  }
  if (lows.length === 0) {
    return `Hay margen de mejora general.${typeHint} Prioriza hidratación, SPF y una rutina constante.`;
  }
  return `Prioriza mejorar: ${lows.join(', ')}.${typeHint} Considera hidratación, protección solar y seguimiento dermatológico si persisten las molestias.`;
}

function findMaskUrl(
  masks: AnalysisDetail['masks'],
  type: string,
  region: string | undefined,
): string | null {
  return (
    masks.find((m) => m.type === type && m.region === (region ?? 'whole'))
      ?.url ??
    masks.find((m) => m.type === type)?.url ??
    null
  );
}

type ReportMetricRow = {
  key: string;
  type: string;
  region?: string;
  title: string;
  score: number;
  maskUrl: string | null;
};

function radarPolar(angle: number, r: number) {
  return {
    x: RADAR_CENTER + Math.cos(angle) * r,
    y: RADAR_CENTER + Math.sin(angle) * r,
  };
}

function radarAngleOf(index: number) {
  return -Math.PI / 2 + (index * 2 * Math.PI) / RADAR_TYPES.length;
}

function radarLabelLines(label: string): string[] {
  if (label.length <= 16) return [label];
  const words = label.split(' ');
  const cut = Math.max(1, words.length - 1);
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

function radarTextAnchor(x: number): 'start' | 'middle' | 'end' {
  if (Math.abs(x - RADAR_CENTER) < RADAR_LABEL_RADIUS * 0.3) return 'middle';
  return x > RADAR_CENTER ? 'start' : 'end';
}

function RadarChart({
  scores,
  color,
}: {
  scores: Record<string, number>;
  color: string;
}) {
  const { width: windowWidth } = useWindowDimensions();
  if (!RADAR_TYPES.some((t) => scores[t] != null)) return null;

  const chartWidth = Math.min(windowWidth - 16, 400);

  const axes = RADAR_TYPES.map((type, i) => {
    const angle = radarAngleOf(i);
    const raw = scores[type];
    const value = raw == null ? null : Math.max(0, Math.min(100, raw));
    return {
      type,
      angle,
      value,
      point: radarPolar(angle, (RADAR_RADIUS * (value ?? 0)) / 100),
      tip: radarPolar(angle, RADAR_RADIUS),
      label: radarPolar(angle, RADAR_LABEL_RADIUS),
    };
  });

  const ringPoints = (ring: number) =>
    RADAR_TYPES.map((_, i) => {
      const p = radarPolar(radarAngleOf(i), RADAR_RADIUS * ring);
      return `${p.x},${p.y}`;
    }).join(' ');

  return (
    <Svg
      width={chartWidth}
      height={chartWidth}
      viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
      accessibilityLabel="Radar de las 15 condiciones de la piel"
    >
      {RADAR_RINGS.map((ring) => (
        <Polygon
          key={ring}
          points={ringPoints(ring)}
          fill="none"
          stroke="#D1D5DB"
          strokeWidth={1}
        />
      ))}
      {axes.map((a) => (
        <Line
          key={a.type}
          x1={RADAR_CENTER}
          y1={RADAR_CENTER}
          x2={a.tip.x}
          y2={a.tip.y}
          stroke="#D1D5DB"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
      ))}
      <Polygon
        points={axes.map((a) => `${a.point.x},${a.point.y}`).join(' ')}
        fill={color}
        fillOpacity={0.2}
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {axes.map((a) =>
        a.value == null ? null : (
          <Circle
            key={`p-${a.type}`}
            cx={a.point.x}
            cy={a.point.y}
            r={3.5}
            fill={color}
          />
        ),
      )}
      {axes.map((a) => {
        const lines = radarLabelLines(YOUCAM_METRIC_LABELS[a.type] ?? a.type);
        const anchor = radarTextAnchor(a.label.x);
        const lineHeight = 11;
        const blockHeight = lines.length * lineHeight + 18;
        const top =
          a.label.y > RADAR_CENTER + 10
            ? a.label.y
            : a.label.y - blockHeight + 14;
        return (
          <SvgText
            key={`t-${a.type}`}
            x={a.label.x}
            y={top}
            fill="#374151"
            textAnchor={anchor}
          >
            {lines.map((line, i) => (
              <TSpan
                key={`${a.type}-${line}`}
                x={a.label.x}
                dy={i === 0 ? 0 : lineHeight}
                fontSize="10"
                fontWeight="600"
              >
                {line}
              </TSpan>
            ))}
            <TSpan
              x={a.label.x}
              dy={18}
              fontSize="16"
              fontWeight="800"
            >
              {a.value == null ? '—' : Math.round(a.value)}
            </TSpan>
          </SvgText>
        );
      })}
    </Svg>
  );
}

type YoucamReportViewProps = {
  analysis: AnalysisDetail;
  patientName?: string;
  canShare?: boolean;
  onShared?: (updated: AnalysisDetail) => void;
  onBack: () => void;
  onOpenMenu: () => void;
  onOpenMessages?: () => void;
};

export function YoucamReportView({
  analysis,
  patientName,
  canShare,
  onShared,
  onBack,
  onOpenMenu,
  onOpenMessages,
}: YoucamReportViewProps) {
  const branding = useBranding();
  const headerStyles = useMemo(
    () => createDoctorPatientsStyles(branding.colors),
    [branding.colors],
  );
  const styles = useMemo(
    () => createYoucamResultsStyles(branding.colors),
    [branding.colors],
  );
  const [exporting, setExporting] = useState(false);

  const scorer = useYoucamScorer();
  const { reload: reloadScoreConfig } = scorer;
  useEffect(() => {
    reloadScoreConfig();
  }, [analysis.id, reloadScoreConfig]);
  const metrics = useMemo(
    () =>
      parseYoucamMetrics(analysis.aiRawResponse as YoucamRawResponse | null),
    [analysis.aiRawResponse],
  );
  const preferRaw = false;
  const scores = useMemo(
    () => youcamScoresByType(metrics, preferRaw),
    [metrics],
  );
  const overall = youcamOverallScore(metrics);
  const cortesGenerales = rangosGenerales(scorer.config);
  const skinAge = analysis.skinAgeYears ?? youcamSkinAge(metrics);
  const chronologicalAge =
    analysis.chronologicalAgeYears ??
    chronologicalAgeYears(analysis.patient?.birthDate, analysis.createdAt);
  const ageDiff =
    analysis.skinAgeDifference ??
    skinAgeDifference(skinAge, chronologicalAge);
  const skinType = youcamSkinType(metrics);
  const skinTypeLabel = skinType ? youcamSkinTypeLabel(skinType) : null;
  const band =
    overall == null
      ? null
      : overall < cortesGenerales.regularMax
        ? 'regular'
        : overall < cortesGenerales.promedioMax
          ? 'promedio'
          : 'buena';
  const name =
    patientName ??
    (analysis.patient
      ? `${analysis.patient.firstName} ${analysis.patient.lastName}`.trim()
      : 'Paciente');

  const reportRows = useMemo((): ReportMetricRow[] => {
    const rows: ReportMetricRow[] = [];
    const seen = new Set<string>();

    for (const type of YOUCAM_MAIN_METRIC_TYPES) {
      const candidates = metrics.filter((m) => m.type === type);
      const whole =
        candidates.find((m) => !m.region || m.region === 'whole') ??
        candidates[0];
      if (!whole) continue;
      const score = youcamMetricValue(whole, preferRaw);
      if (score == null) continue;
      const key = `${type}:${whole.region ?? 'whole'}`;
      seen.add(key);
      rows.push({
        key,
        type,
        region: whole.region,
        title: youcamMetricLabel(type, whole.region),
        score,
        maskUrl: findMaskUrl(analysis.masks, type, whole.region),
      });

      for (const m of candidates) {
        if (!m.region || m.region === 'whole') continue;
        const subScore = youcamMetricValue(m, preferRaw);
        if (subScore == null) continue;
        const subKey = `${type}:${m.region}`;
        if (seen.has(subKey)) continue;
        seen.add(subKey);
        rows.push({
          key: subKey,
          type,
          region: m.region,
          title: youcamMetricLabel(type, m.region),
          score: subScore,
          maskUrl: findMaskUrl(analysis.masks, type, m.region),
        });
      }
    }

    return rows;
  }, [metrics, preferRaw, analysis.masks]);

  async function handleShareToggle() {
    if (!canShare) return;
    if (analysis.sharedWithPatient) {
      const ok = await confirmAction({
        title: 'Dejar de compartir',
        message:
          'El paciente dejará de ver este análisis en su app. ¿Continuar?',
        confirmLabel: 'Dejar de compartir',
        destructive: true,
      });
      if (!ok) return;
      try {
        const updated = await analysesService.unshareWithPatient(analysis.id);
        onShared?.(updated);
      } catch (err) {
        Alert.alert(
          'No se pudo dejar de compartir',
          err instanceof ApiError
            ? err.message
            : 'Inténtalo de nuevo en unos segundos.',
        );
      }
      return;
    }
    try {
      const updated = await analysesService.shareWithPatient(analysis.id);
      onShared?.(updated);
      Alert.alert(
        'Análisis compartido',
        'El paciente ya puede verlo en el histórico de su inicio.',
      );
    } catch (err) {
      Alert.alert(
        'No se pudo compartir',
        err instanceof ApiError
          ? err.message
          : 'Inténtalo de nuevo en unos segundos.',
      );
    }
  }

  async function handleExportPdf() {
    if (exporting) return;
    setExporting(true);
    try {
      await exportYoucamReportPdf({
        patientName: name,
        createdAt: formatStamp(analysis.createdAt),
        skinType: skinTypeLabel ?? '—',
        fitzpatrick: analysis.patient?.fitzpatrickType
          ? String(analysis.patient.fitzpatrickType)
          : null,
        overall,
        skinAge,
        chronologicalAge,
        ageDiffLabel: ageDiff != null ? formatSignedYears(ageDiff) : null,
        ageDiffMessage:
          ageDiff != null ? skinAgeDifferenceMessage(ageDiff) : null,
        bandLabel: band ? youcamScoreBandLabel(band) : null,
        summary: buildSummary(
          scores,
          overall,
          skinTypeLabel,
          cortesGenerales,
          scorer.config,
        ),
        notes: analysis.doctorNotes?.trim() || null,
        metrics: reportRows.map((row) => {
          const itemBand = scorer.band(row.type, row.score, row.region);
          return {
            title: row.title,
            score: row.score,
            band: youcamScoreBandLabel(itemBand),
            advice: scorer.advice(row.type, itemBand, null, row.region),
          };
        }),
        branding,
      });
    } catch (err) {
      Alert.alert(
        'No se pudo exportar',
        err instanceof Error
          ? err.message
          : 'No se generó el PDF del reporte estético.',
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <View style={styles.progressScreen}>
      <StatusBar style="light" />
      <DoctorHeader
        styles={headerStyles}
        onOpenMenu={onOpenMenu}
        onOpenMessages={onOpenMessages}
      />
      <View style={styles.progressCard}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 4,
          }}
        >
          <Pressable onPress={onBack} hitSlop={8}>
            <AppIcon
              icon={Icons.back}
              size={24}
              color={branding.colors.iconMuted}
            />
          </Pressable>
          <View style={styles.reportActions}>
            <Pressable
              style={[styles.reportActionBtn, exporting && { opacity: 0.5 }]}
              disabled={exporting}
              onPress={() => void handleExportPdf()}
              accessibilityLabel="Descargar PDF"
            >
              <AppIcon
                icon={Icons.download}
                size={18}
                color={branding.colors.iconMuted}
              />
            </Pressable>
            {canShare ? (
              <Pressable
                style={styles.reportActionBtn}
                onPress={handleShareToggle}
                accessibilityLabel={
                  analysis.sharedWithPatient
                    ? 'Dejar de compartir'
                    : 'Compartir análisis'
                }
              >
                <AppIcon
                  icon={
                    analysis.sharedWithPatient ? Icons.eyeOff : Icons.share
                  }
                  size={18}
                  color={
                    analysis.sharedWithPatient
                      ? branding.colors.success
                      : branding.colors.iconMuted
                  }
                />
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.reportTitle}>Reporte Salud de la Piel</Text>

          <View style={styles.reportHeader}>
            <View style={styles.reportAvatar}>
              {analysis.hasOriginalPhoto && analysis.imageUrl ? (
                <Image
                  source={cachedImageSource(analysis.imageUrl)}
                  style={styles.reportAvatarImg}
                  contentFit="cover"
                />
              ) : (
                <AppIcon
                  icon={Icons.account}
                  size={32}
                  color={branding.colors.icon}
                />
              )}
            </View>
            <View style={styles.reportMeta}>
              <Text style={styles.reportMetaText}>Paciente: {name}</Text>
              <Text style={styles.reportMetaMuted}>
                {formatStamp(analysis.createdAt)}
              </Text>
            </View>
          </View>

          <View style={styles.reportStats}>
            <Text style={styles.reportMetaText}>
              Tipo de piel:{' '}
              {skinTypeLabel ?? '—'}
            </Text>
            {analysis.patient?.fitzpatrickType ? (
              <Text style={styles.reportMetaText}>
                Piel: Tipo {analysis.patient.fitzpatrickType}
              </Text>
            ) : null}
            <Text style={styles.reportMetaText}>
              Puntuación de la piel:{' '}
              {overall != null ? Math.round(overall) : '—'}
            </Text>
            <Text style={styles.reportMetaText}>
              Edad de tu piel:{' '}
              {skinAge != null ? `${Math.round(skinAge)} años` : '—'}
            </Text>
            <Text style={styles.reportMetaMuted}>
              Edad cronológica:{' '}
              {chronologicalAge != null ? `${chronologicalAge} años` : '—'}
            </Text>
            {ageDiff != null ? (
              <>
                <Text
                  style={[
                    styles.reportMetaText,
                    ageDiff < 0
                      ? styles.summaryPositive
                      : ageDiff > 0
                        ? styles.summaryAged
                        : styles.summaryNeutral,
                  ]}
                >
                  Diferencia: {formatSignedYears(ageDiff)}
                </Text>
                <Text
                  style={[
                    styles.summaryMessage,
                    ageDiff < 0
                      ? styles.summaryPositive
                      : ageDiff > 0
                        ? styles.summaryAged
                        : styles.summaryNeutral,
                  ]}
                >
                  {skinAgeDifferenceMessage(ageDiff)}
                </Text>
              </>
            ) : null}
            {band ? (
              <Text style={styles.bandLabel}>
                Su piel está en el {youcamScoreBandLabel(band).toLowerCase()}
              </Text>
            ) : null}
          </View>

          {analysis.patient?.fitzpatrickType ? (
            <FitzpatrickResultsSection analysis={analysis} silentIfEmpty compact />
          ) : null}

          {overall != null ? (
            <ScoreRangeBar score={overall} ranges={cortesGenerales} />
          ) : null}

          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>RESUMEN</Text>
            <Text style={styles.summaryBody}>
              {buildSummary(
                scores,
                overall,
                skinTypeLabel,
                cortesGenerales,
                scorer.config,
              )}
            </Text>
          </View>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>OBSERVACIONES DEL MÉDICO</Text>
            <Text style={styles.summaryBody}>
              {analysis.doctorNotes?.trim()
                ? analysis.doctorNotes
                : 'Sin observaciones del médico todavía.'}
            </Text>
          </View>

          <View style={styles.radarWrap}>
            <RadarChart scores={scores} color={branding.colors.primaryText} />
          </View>

          <Text style={styles.sectionHeading}>
            Tu piel en detalle: qué medimos y cómo cuidarla
          </Text>

          <View style={styles.metricList}>
            {reportRows.map((row) => {
              const itemBand = scorer.band(row.type, row.score, row.region);
              const color = BAND_COLOR[itemBand];
              const advice = scorer.advice(row.type, itemBand, null, row.region);

              return (
                <View key={row.key} style={styles.metricRowCard}>
                  <View style={styles.metricRowTop}>
                    <View style={styles.metricRowThumbWrap}>
                      {analysis.imageUrl ? (
                        <Image
                          source={cachedImageSource(analysis.imageUrl)}
                          style={styles.metricRowThumb}
                          contentFit="cover"
                        />
                      ) : (
                        <View style={styles.metricRowThumbEmpty}>
                          <AppIcon
                            icon={Icons.camera}
                            size={22}
                            color={branding.colors.iconMuted}
                          />
                        </View>
                      )}
                      {row.maskUrl ? (
                        <Image
                          source={cachedImageSource(row.maskUrl)}
                          style={[
                            styles.metricRowThumb,
                            StyleSheet.absoluteFill,
                          ]}
                          contentFit="cover"
                        />
                      ) : null}
                    </View>

                    <View style={styles.metricRowBody}>
                      <View style={styles.metricRowHeader}>
                        <Text style={styles.metricRowTitle} numberOfLines={2}>
                          {row.title}
                        </Text>
                        <Text style={[styles.metricRowBand, { color }]}>
                          {youcamScoreBandLabel(itemBand)}
                        </Text>
                      </View>

                      <ScoreRangeBar
                        compact
                        score={row.score}
                        ranges={resolveYoucamScoreRanges(
                          scorer.config,
                          row.type,
                          row.region,
                        )}
                      />
                    </View>
                  </View>

                  <View style={styles.metricAdviceBox}>
                    <Text style={styles.metricAdviceText}>{advice}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
