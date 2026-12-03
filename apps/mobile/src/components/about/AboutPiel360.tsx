import { useMemo } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { AppIcon } from '../AppIcon';
import { BrandLogo } from '../BrandLogo';
import { Icons, type AppIconName } from '../icons';
import { useBranding } from '../../context/BrandingContext';

const PILLARS: ReadonlyArray<{
  icon: AppIconName;
  label: string;
}> = [
  { icon: Icons.dermAnalysis, label: 'Dermatológico' },
  { icon: Icons.aesthetic, label: 'Estético' },
  { icon: Icons.fototipo, label: 'Fototipo' },
];

function appVersion(): string {
  return (
    Constants.expoConfig?.version ??
    Constants.nativeAppVersion ??
    '1.0.0'
  );
}

type AboutPiel360ContentProps = {
  onClose?: () => void;
  showClose?: boolean;
  contentMaxWidth?: number;
  compact?: boolean;
};

/** «Acerca de» con componentes propios (sin flyer raster). */
export function AboutPiel360Content({
  onClose,
  showClose = false,
  contentMaxWidth,
  compact = false,
}: AboutPiel360ContentProps) {
  const branding = useBranding();
  const { width } = useWindowDimensions();
  const primary = branding.colors.primary;
  const primaryDark = branding.colors.primaryDark;
  const contentWidth = Math.min(
    contentMaxWidth ?? width - 32,
    compact ? 420 : 560,
  );
  const styles = useMemo(
    () => createStyles(primary, primaryDark),
    [primary, primaryDark],
  );

  return (
    <View style={[styles.inner, { width: contentWidth, alignSelf: 'center' }]}>
      {showClose && onClose ? (
        <View style={styles.topBar}>
          <Text style={styles.screenTitle}>Acerca de</Text>
          <Pressable
            style={styles.closeBtn}
            onPress={onClose}
            accessibilityLabel="Cerrar"
            hitSlop={8}
          >
            <AppIcon icon={Icons.close} size={18} color={primaryDark} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.hero}>
        {/* Tint azul: el asset full es blanco y no se ve sobre el fondo claro. */}
        <BrandLogo
          variant="full"
          height={compact ? 72 : 88}
          tintColor={primary}
        />
        <Text style={styles.tagline}>
          Tecnología · Análisis inteligente · Cuidado personalizado
        </Text>
      </View>

      <View style={styles.sloganBlock}>
        <Text style={styles.sloganDark}>Lo que no se mide</Text>
        <Text style={[styles.sloganAccent, { color: primary }]}>
          no se mejora.
        </Text>
      </View>

      <Text style={styles.body}>
        Mide cada procedimiento, sigue a tus pacientes a distancia, reduce la
        incertidumbre clínica y demuestra resultados, con apoyo asistido por
        inteligencia artificial.
      </Text>

      <View style={styles.pillars}>
        {PILLARS.map((pillar) => (
          <View key={pillar.label} style={styles.pillarCard}>
            <View
              style={[styles.pillarIcon, { backgroundColor: `${primary}14` }]}
            >
              <AppIcon icon={pillar.icon} size={22} color={primary} />
            </View>
            <Text style={[styles.pillarLabel, { color: primaryDark }]}>
              {pillar.label}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.disclaimer}>
        Piel 360 AI — versión {appVersion()}. Esta app no sustituye una consulta
        médica presencial.
      </Text>
    </View>
  );
}

type AboutPiel360ModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function AboutPiel360Modal({ visible, onClose }: AboutPiel360ModalProps) {
  const branding = useBranding();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const primary = branding.colors.primary;
  const cardWidth = Math.min(width - 28, 440);
  const cardMaxHeight = Math.min(
    height - insets.top - insets.bottom - 24,
    height * 0.92,
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={[
          modalStyles.backdrop,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            modalStyles.card,
            { width: cardWidth, maxHeight: cardMaxHeight },
          ]}
        >
          <LinearGradient
            colors={['#F4FBFF', '#E3F2FC', '#D6ECFA']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={modalStyles.wave} pointerEvents="none">
            <View style={[modalStyles.waveBand, modalStyles.waveFar]} />
            <View style={[modalStyles.waveBand, modalStyles.waveMid]} />
            <View style={[modalStyles.waveBand, modalStyles.waveNear]} />
          </View>
          <ScrollView
            style={modalStyles.scroll}
            contentContainerStyle={modalStyles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <AboutPiel360Content
              onClose={onClose}
              showClose
              compact
              contentMaxWidth={cardWidth - 24}
            />
          </ScrollView>
          <Pressable
            style={[modalStyles.doneBtn, { backgroundColor: primary }]}
            onPress={onClose}
          >
            <Text style={modalStyles.doneBtnText}>Cerrar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(primary: string, primaryDark: string) {
  return StyleSheet.create({
    inner: {
      gap: 14,
      alignItems: 'stretch',
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    screenTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: primaryDark,
    },
    closeBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: `${primary}18`,
    },
    hero: {
      alignItems: 'center',
      gap: 10,
      paddingTop: 4,
    },
    tagline: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.4,
      textAlign: 'center',
      color: '#1E5A9E',
      textTransform: 'uppercase',
      paddingHorizontal: 8,
    },
    sloganBlock: {
      alignItems: 'center',
      gap: 2,
      paddingTop: 4,
    },
    sloganDark: {
      fontSize: 26,
      lineHeight: 30,
      fontWeight: '800',
      textAlign: 'center',
      color: '#0F3D73',
    },
    sloganAccent: {
      fontSize: 26,
      lineHeight: 30,
      fontWeight: '800',
      textAlign: 'center',
    },
    body: {
      fontSize: 14,
      lineHeight: 21,
      textAlign: 'center',
      color: '#1E4A73',
      paddingHorizontal: 6,
    },
    pillars: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 2,
    },
    pillarCard: {
      flex: 1,
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
      paddingHorizontal: 6,
      borderRadius: 14,
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: 'rgba(30, 90, 158, 0.12)',
    },
    pillarIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pillarLabel: {
      fontSize: 11,
      fontWeight: '800',
      textAlign: 'center',
      textTransform: 'uppercase',
      letterSpacing: 0.2,
    },
    disclaimer: {
      fontSize: 12,
      lineHeight: 18,
      color: '#4A6A8A',
      textAlign: 'center',
      paddingHorizontal: 8,
      paddingTop: 2,
    },
  });
}

const modalStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 61, 115, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  card: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(30, 90, 158, 0.16)',
    minHeight: 320,
    backgroundColor: '#EAF6FC',
  },
  wave: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 88,
  },
  waveBand: {
    position: 'absolute',
    left: -20,
    right: -20,
    borderTopLeftRadius: 120,
    borderTopRightRadius: 80,
  },
  waveFar: {
    bottom: 0,
    height: 88,
    backgroundColor: 'rgba(14, 72, 140, 0.18)',
  },
  waveMid: {
    bottom: 0,
    height: 62,
    backgroundColor: 'rgba(20, 110, 180, 0.22)',
  },
  waveNear: {
    bottom: 0,
    height: 36,
    backgroundColor: 'rgba(56, 180, 210, 0.28)',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
  },
  doneBtn: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 16,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    zIndex: 1,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
