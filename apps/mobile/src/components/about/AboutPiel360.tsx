import { useMemo } from 'react';
import {
  Image,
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
import { Icons } from '../icons';
import { useBranding } from '../../context/BrandingContext';

/** Flyer oficial: logo sin fondo + copy «Lo que no se mide no se mejora». */
const ABOUT_ART = require('../../../assets/Acerca-de-nosotros.png');
const ABOUT_ART_RATIO = 1616 / 1062;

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

/** Contenido de «Acerca de» a partir del flyer oficial. */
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
  const artHeight = contentWidth * ABOUT_ART_RATIO;
  const styles = useMemo(
    () => createStyles(primary, primaryDark),
    [primary, primaryDark],
  );

  return (
    <View style={styles.inner}>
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

      <Image
        source={ABOUT_ART}
        style={{
          width: contentWidth,
          height: artHeight,
          alignSelf: 'center',
        }}
        resizeMode="contain"
        accessibilityLabel="Piel 360. Lo que no se mide no se mejora. Tecnología, análisis inteligente y cuidado personalizado. Análisis dermatológico, estético y de fototipo."
        accessibilityIgnoresInvertColors
      />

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
      gap: 12,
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
    disclaimer: {
      fontSize: 12,
      lineHeight: 18,
      color: '#4A6A8A',
      textAlign: 'center',
      paddingHorizontal: 8,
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
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
