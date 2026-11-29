import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { AppIcon } from '../../components/AppIcon';
import { Icons } from '../../components/icons';
import { useBranding } from '../../context/BrandingContext';
import {
  SUPPORT_ATTACHMENT_MAX_BYTES,
  SUPPORT_REQUEST_TYPES,
  type SupportRequestType,
} from '../../data/support';
import {
  supportErrorMessage,
  supportService,
  type SupportAttachment,
} from '../../services/support.service';
import { SupportFormField } from './SupportFormField';
import { createSupportRequestFormStyles } from './supportRequestForm.styles';

type SupportRequestFormProps = {
  defaultEmail: string;
  defaultName: string;
};

export function SupportRequestForm({
  defaultEmail,
  defaultName,
}: SupportRequestFormProps) {
  const branding = useBranding();
  const styles = useMemo(
    () => createSupportRequestFormStyles(branding.colors),
    [branding.colors],
  );

  const [email, setEmail] = useState(defaultEmail);
  const [fullName, setFullName] = useState(defaultName);
  const [subject, setSubject] = useState('');
  const [type, setType] = useState<SupportRequestType>('platform');
  const [message, setMessage] = useState('');
  const [attachment, setAttachment] = useState<SupportAttachment | null>(null);
  const [typeOpen, setTypeOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const typeLabel =
    SUPPORT_REQUEST_TYPES.find((t) => t.value === type)?.label ?? type;

  function resetForm() {
    setSubject('');
    setType('platform');
    setMessage('');
    setAttachment(null);
    setTypeOpen(false);
    setError(null);
    setSent(false);
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const size = asset.fileSize ?? 0;
    if (size > SUPPORT_ATTACHMENT_MAX_BYTES) {
      setError('El adjunto no puede pasar de 5 MB.');
      return;
    }
    setError(null);
    setAttachment({
      uri: asset.uri,
      name:
        asset.fileName ||
        `imagen.${asset.mimeType?.includes('png') ? 'png' : 'jpg'}`,
      mimeType: asset.mimeType ?? 'image/jpeg',
      size,
    });
  }

  async function pickPdf() {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    if ((asset.size ?? 0) > SUPPORT_ATTACHMENT_MAX_BYTES) {
      setError('El adjunto no puede pasar de 5 MB.');
      return;
    }
    setError(null);
    setAttachment({
      uri: asset.uri,
      name: asset.name || 'documento.pdf',
      mimeType: asset.mimeType ?? 'application/pdf',
      size: asset.size,
    });
  }

  function openAttachMenu() {
    Alert.alert('Adjuntar archivo', 'Imagen o PDF, hasta 5 MB', [
      { text: 'Imagen', onPress: () => void pickImage() },
      { text: 'PDF', onPress: () => void pickPdf() },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  async function handleSubmit() {
    setError(null);
    if (
      !email.trim() ||
      !fullName.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      setError('Completa todos los campos obligatorios.');
      return;
    }
    setSending(true);
    try {
      await supportService.sendRequest({
        email,
        fullName,
        subject,
        type,
        message,
        attachment,
      });
      setSent(true);
      setAttachment(null);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(supportErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <View style={styles.sentCard}>
        <AppIcon icon={Icons.check} size={42} color="#059669" />
        <Text style={styles.sentTitle}>Recibimos tu solicitud</Text>
        <Text style={styles.sentBody}>
          Nuestro equipo te responderá al correo que dejaste lo antes posible.
        </Text>
        <Pressable
          style={styles.outlineBtn}
          onPress={resetForm}
          accessibilityRole="button"
        >
          <Text style={styles.outlineBtnText}>Enviar otra solicitud</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardIntro}>
        <Text style={styles.cardTitle}>Crear una solicitud de asistencia</Text>
        <Text style={styles.cardHint}>
          Por favor, completa el formulario para enviar tu solicitud.
        </Text>
      </View>

      <SupportFormField
        styles={styles}
        label="Correo electrónico"
        icon={Icons.mail}
        iconColor={branding.colors.icon}
      >
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="profesional@piel360.com"
          placeholderTextColor="#9CA3AF"
        />
      </SupportFormField>

      <SupportFormField
        styles={styles}
        label="Nombre completo"
        icon={Icons.account}
        iconColor={branding.colors.icon}
      >
        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Tu nombre completo"
          placeholderTextColor="#9CA3AF"
        />
      </SupportFormField>

      <SupportFormField
        styles={styles}
        label="Asunto"
        icon={Icons.file}
        iconColor={branding.colors.icon}
      >
        <TextInput
          style={styles.input}
          value={subject}
          onChangeText={setSubject}
          maxLength={200}
          placeholder="Escribe el asunto"
          placeholderTextColor="#9CA3AF"
        />
      </SupportFormField>

      <SupportFormField
        styles={styles}
        label="Tipo de solicitud"
        icon={Icons.clipboardList}
        iconColor={branding.colors.icon}
      >
        <Pressable
          style={styles.selectBtn}
          onPress={() => setTypeOpen((o) => !o)}
          accessibilityRole="button"
        >
          <Text style={styles.selectBtnText}>{typeLabel}</Text>
          <AppIcon
            icon={Icons.chevronRight}
            size={18}
            color={branding.colors.iconMuted}
          />
        </Pressable>
        {typeOpen ? (
          <View style={styles.selectList}>
            {SUPPORT_REQUEST_TYPES.map((opt) => {
              const active = opt.value === type;
              return (
                <Pressable
                  key={opt.value}
                  style={[styles.selectOption, active && styles.selectOptionOn]}
                  onPress={() => {
                    setType(opt.value);
                    setTypeOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.selectOptionText,
                      active && { color: branding.colors.primaryText },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </SupportFormField>

      <SupportFormField
        styles={styles}
        label="Mensaje"
        icon={Icons.chat}
        iconColor={branding.colors.icon}
      >
        <TextInput
          style={[styles.input, styles.textarea]}
          value={message}
          onChangeText={setMessage}
          multiline
          textAlignVertical="top"
          maxLength={5000}
          placeholder="Describe tu solicitud o pregunta…"
          placeholderTextColor="#9CA3AF"
        />
      </SupportFormField>

      <View style={styles.attachRow}>
        <Pressable
          style={styles.attachBtn}
          onPress={openAttachMenu}
          accessibilityRole="button"
        >
          <AppIcon
            icon={Icons.paperclip}
            size={18}
            color={branding.colors.primaryText}
          />
          <Text
            style={[
              styles.attachBtnText,
              { color: branding.colors.primaryText },
            ]}
          >
            Adjuntar archivo (opcional)
          </Text>
        </Pressable>
        {attachment ? (
          <View style={styles.attachChip}>
            <Text style={styles.attachChipText} numberOfLines={1}>
              {attachment.name}
            </Text>
            <Pressable
              onPress={() => setAttachment(null)}
              hitSlop={8}
              accessibilityLabel="Quitar adjunto"
            >
              <AppIcon icon={Icons.close} size={16} color="#6B7280" />
            </Pressable>
          </View>
        ) : (
          <Text style={styles.attachHint}>Imagen o PDF, hasta 5 MB</Text>
        )}
      </View>

      <View style={styles.privacyBox}>
        <AppIcon
          icon={Icons.lock}
          size={18}
          color={branding.colors.primaryText}
        />
        <Text style={styles.privacyText}>
          Al enviar tu solicitud, aceptas nuestra política de privacidad y el
          tratamiento de tus datos para brindarte soporte.
        </Text>
      </View>

      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      <Pressable
        style={[
          styles.submitBtn,
          {
            backgroundColor: branding.colors.button,
            opacity: sending ? 0.7 : 1,
          },
        ]}
        onPress={() => void handleSubmit()}
        disabled={sending}
        accessibilityRole="button"
      >
        {sending ? (
          <ActivityIndicator color={branding.colors.buttonText} />
        ) : (
          <>
            <AppIcon
              icon={Icons.send}
              size={18}
              color={branding.colors.buttonText}
            />
            <Text
              style={[
                styles.submitBtnText,
                { color: branding.colors.buttonText },
              ]}
            >
              Enviar solicitud
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}
