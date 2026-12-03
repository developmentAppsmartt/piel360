import { useEffect, useState } from 'react';
import {
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '../../components/AppIcon';
import { Icons } from '../../components/icons';
import { useAuth } from '../../context/AuthContext';
import { useBranding } from '../../context/BrandingContext';
import { SUPPORT_EMAIL } from '../../data/support';
import { SupportRequestForm } from './SupportRequestForm';
import { SupportTawkChat } from './SupportTawkChat';

const BANNER = require('../../../assets/banner-soporte.png');

function roleLabel(role: string | undefined): string {
  if (role === 'doctor') return 'Profesional';
  if (role === 'patient') return 'Paciente';
  if (role === 'empresa') return 'Empresa';
  if (role === 'superadmin') return 'Administrador';
  return role?.trim() || 'Usuario';
}

type SupportChatViewProps = {
  onClose: () => void;
};

type Mode = 'form' | 'chat';

/** Soporte: formulario de solicitud (como el CRM) + chat Tawk como complemento. */
export function SupportChatView({ onClose }: SupportChatViewProps) {
  const { user } = useAuth();
  const branding = useBranding();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>('form');

  const name = user?.name?.trim() || 'Usuario Piel 360';
  const email = user?.email?.trim() || '';
  const userId = user?.id?.trim() || '';
  const role = roleLabel(user?.role);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mode === 'chat') {
        setMode('form');
        return true;
      }
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose, mode]);

  function handleHeaderBack() {
    if (mode === 'chat') {
      setMode('form');
      return;
    }
    onClose();
  }

  return (
    <View style={{ flex: 1, backgroundColor: branding.colors.primary }}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <View
          style={{
            paddingTop: Math.max(insets.top, 10),
            paddingBottom: 10,
            paddingHorizontal: 12,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: branding.colors.primary,
          }}
        >
          <Pressable
            onPress={handleHeaderBack}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              mode === 'chat' ? 'Volver al formulario' : 'Cerrar soporte'
            }
          >
            <AppIcon
              icon={Icons.back}
              size={24}
              color={branding.colors.textOnDark}
            />
          </Pressable>
          <Text
            style={{
              flex: 1,
              color: branding.colors.textOnDark,
              fontSize: 17,
              fontWeight: '800',
            }}
          >
            Soporte
          </Text>
        </View>

        {mode === 'form' ? (
          <ScrollView
            style={{
              flex: 1,
              backgroundColor: branding.colors.screenBackground ?? '#F5F6FA',
            }}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: Math.max(insets.bottom, 24) + 16,
              gap: 16,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <Image
              source={BANNER}
              style={{ width: '100%', height: 140, borderRadius: 16 }}
              resizeMode="cover"
              accessibilityLabel="¿Necesitas ayuda? Estamos aquí para ayudarte"
            />

            <SupportRequestForm
              key={`${email}|${name}`}
              defaultEmail={email}
              defaultName={name}
            />

            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#EEF0F3',
                padding: 16,
                gap: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '800',
                  color: branding.colors.text,
                }}
              >
                ¿Necesitas ayuda inmediata?
              </Text>
              <Pressable
                onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                accessibilityRole="link"
              >
                <AppIcon
                  icon={Icons.mail}
                  size={18}
                  color={branding.colors.primaryText}
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: branding.colors.primaryText,
                  }}
                >
                  {SUPPORT_EMAIL}
                </Text>
              </Pressable>
              <View
                style={{
                  backgroundColor: '#EFF6FF',
                  borderRadius: 12,
                  padding: 12,
                  flexDirection: 'row',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <AppIcon
                  icon={Icons.clock}
                  size={28}
                  color={branding.colors.primaryText}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      color: branding.colors.secondaryText,
                    }}
                  >
                    Tiempo estimado de respuesta
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '800',
                      color: branding.colors.text,
                    }}
                  >
                    1–2 horas
                  </Text>
                </View>
              </View>
            </View>

            <Pressable
              onPress={() => setMode('chat')}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#EEF0F3',
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
              accessibilityRole="button"
              accessibilityLabel="Abrir chat de soporte"
            >
              <View style={{ flex: 1, gap: 4 }}>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '800',
                    color: branding.colors.text,
                  }}
                >
                  Nueva conversación
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: branding.colors.secondaryText,
                  }}
                >
                  Chat en vivo · normalmente respondemos en unos minutos
                </Text>
              </View>
              <AppIcon
                icon={Icons.send}
                size={22}
                color={branding.colors.primaryText}
              />
            </Pressable>
          </ScrollView>
        ) : (
          <SupportTawkChat
            name={name}
            email={email}
            userId={userId}
            role={role}
          />
        )}
      </KeyboardAvoidingView>
    </View>
  );
}
