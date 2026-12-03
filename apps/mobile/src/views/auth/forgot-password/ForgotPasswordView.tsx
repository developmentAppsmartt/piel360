import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../../../components/AppIcon';
import { Icons } from '../../../components/icons';
import { KeyboardAwareScrollView } from '../../../components/KeyboardAwareScrollView';
import { PhoneSplitInputs } from '../../../components/auth/PhoneSplitInputs';
import { BrandLogo } from '../../../components/BrandLogo';
import { useAuth } from '../../../context/AuthContext';
import { useBranding } from '../../../context/BrandingContext';
import { combinePhoneDigits, isValidE164Digits } from '../../../lib/phone';
import {
  isStrongPassword,
  PASSWORD_STRENGTH_HINT,
  PASSWORD_STRENGTH_MESSAGE,
} from '../../../lib/password';
import type { AuthStackParamList } from '../../../navigation/RootNavigator';
import { ApiError } from '../../../services/api.client';
import { authService } from '../../../services/auth.service';
import { AuthFeedbackModal } from '../components/AuthFeedbackModal';
import { OtpInput } from '../components/OtpInput';
import { AuthBackground } from '../login/components/AuthBackground';
import { AuthGradientButton } from '../login/components/AuthGradientButton';
import { createLoginStyles } from '../login/styles/login.styles';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

type Channel = 'email' | 'phone';
type Step = 'channel' | 'identity' | 'otp' | 'password';

type ChangePasswordFlowProps = {
  onBack: () => void;
  onSuccess: () => void;
  /** Prefill cuando el usuario ya está logueado. */
  initialEmail?: string;
  initialPhoneDigits?: string | null;
  title?: string;
  /**
   * `account`: sesión activa — OTP y reset van al usuario logueado
   * (y pueden actualizar el celular). `forgot`: recuperación pública.
   */
  mode?: 'forgot' | 'account';
};

export function ChangePasswordFlow({
  onBack,
  onSuccess,
  initialEmail = '',
  initialPhoneDigits = null,
  title = 'Recuperar contraseña',
  mode = 'forgot',
}: ChangePasswordFlowProps) {
  const branding = useBranding();
  const { logout } = useAuth();
  const styles = useMemo(
    () => createLoginStyles(branding.colors),
    [branding.colors],
  );

  const [step, setStep] = useState<Step>('channel');
  const [channel, setChannel] = useState<Channel>('email');
  const [email, setEmail] = useState(initialEmail);
  const [areaCode, setAreaCode] = useState('57');
  const [phone, setPhone] = useState(() => {
    if (!initialPhoneDigits) return '';
    const digits = initialPhoneDigits.replace(/\D/g, '');
    if (digits.startsWith('57') && digits.length >= 12) return digits.slice(2);
    return digits;
  });
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [phoneTicket, setPhoneTicket] = useState<string | null>(null);
  const isAccount = mode === 'account';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<'success' | 'error' | null>(null);

  const onDark = branding.colors.textOnDark;
  const text = branding.colors.text;
  const passwordUnlocked = Boolean(resetToken);

  // Prefill celular desde /auth/me si el padre no lo pasó (p. ej. Home paciente).
  useEffect(() => {
    if (!isAccount || initialPhoneDigits) return;
    let cancelled = false;
    void authService
      .meDetails()
      .then((me) => {
        if (cancelled || !me.phone) return;
        const digits = me.phone.replace(/\D/g, '');
        if (digits.startsWith('57') && digits.length >= 12) {
          setAreaCode('57');
          setPhone(digits.slice(2));
        } else if (digits.length >= 10) {
          setPhone(digits);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [isAccount, initialPhoneDigits]);

  function goBack() {
    setError(null);
    if (step === 'channel') {
      onBack();
      return;
    }
    if (step === 'identity') {
      setStep('channel');
      return;
    }
    if (step === 'otp') {
      setStep('identity');
      setOtp('');
      return;
    }
    setStep('otp');
    setPassword('');
    setConfirm('');
  }

  async function sendCode() {
    setError(null);
    if (channel === 'email') {
      if (!email.trim()) {
        setError('Introduce tu correo electrónico.');
        return;
      }
    } else {
      const fullPhone = combinePhoneDigits(areaCode, phone);
      if (!isValidE164Digits(fullPhone)) {
        setError('Revisa el prefijo y el número de celular.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isAccount) {
        await authService.sendChangePasswordOtp(
          channel,
          channel === 'phone'
            ? combinePhoneDigits(areaCode, phone)
            : undefined,
        );
      } else if (channel === 'email') {
        await authService.sendOtp(email.trim().toLowerCase(), 'reset');
      } else {
        await authService.sendPhoneOtp(
          combinePhoneDigits(areaCode, phone),
          'reset',
        );
      }
      setOtp('');
      setResetToken(null);
      setPhoneTicket(null);
      setPassword('');
      setConfirm('');
      setStep('otp');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'No se pudo enviar el código. Inténtalo de nuevo.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function verifyCode() {
    setError(null);
    if (otp.trim().length !== 5) {
      setError('Introduce el código de 5 dígitos.');
      return;
    }
    setSubmitting(true);
    try {
      let token: string | undefined;
      let nextPhoneTicket: string | undefined;
      if (isAccount) {
        const res = await authService.verifyChangePasswordOtp(
          channel,
          otp,
          channel === 'phone'
            ? combinePhoneDigits(areaCode, phone)
            : undefined,
        );
        token = res.token;
        nextPhoneTicket = res.phoneTicket;
      } else if (channel === 'email') {
        const res = await authService.verifyOtp(
          email.trim().toLowerCase(),
          'reset',
          otp,
        );
        token = res.token;
      } else {
        const res = await authService.verifyPhoneOtp(
          combinePhoneDigits(areaCode, phone),
          otp,
          'reset',
        );
        token = res.token;
      }
      if (!token) {
        throw new Error('Sin token de recuperación');
      }
      setResetToken(token);
      setPhoneTicket(nextPhoneTicket ?? null);
      setStep('password');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Código inválido. Inténtalo de nuevo.',
      );
      setResult('error');
    } finally {
      setSubmitting(false);
    }
  }

  async function changePassword() {
    setError(null);
    if (!resetToken) {
      setError('Valida el código OTP antes de cambiar la contraseña.');
      return;
    }
    if (!isStrongPassword(password)) {
      setError(PASSWORD_STRENGTH_MESSAGE);
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setSubmitting(true);
    try {
      await authService.resetPassword(resetToken, password);
      // La clave ya quedó; el celular se sincroniza después (CRM lee patients.*).
      if (isAccount && phoneTicket && channel === 'phone') {
        try {
          await authService.confirmPhoneVerification(
            combinePhoneDigits(areaCode, phone),
            phoneTicket,
          );
        } catch {
          // No tumbar el éxito del cambio de contraseña.
        }
      }
      setResult('success');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Algo salió mal. Inténtalo de nuevo.',
      );
      setResult('error');
    } finally {
      setSubmitting(false);
    }
  }

  const subtitle =
    step === 'channel'
      ? 'Elige cómo quieres recibir el código de verificación.'
      : step === 'identity'
        ? channel === 'email'
          ? 'Introduce tu correo y enviaremos un código OTP.'
          : 'Introduce tu celular y enviaremos un código OTP por SMS.'
        : step === 'otp'
          ? channel === 'email'
            ? 'Revisa tu correo. Tu código tiene 5 dígitos.'
            : 'Revisa tus SMS. Tu código tiene 5 dígitos.'
          : 'Crea y confirma una nueva contraseña de al menos 8 caracteres.';

  return (
    <AuthBackground>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Edge-to-edge en Android: el teclado no redimensiona la ventana.
            KeyboardAwareScrollView deja padding y desplaza el campo enfocado. */}
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.content,
            // flex:1 + flex-end pegaba el formulario bajo el teclado.
            { flex: undefined, flexGrow: 1, justifyContent: 'flex-end' },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          keyboardMargin={32}
        >
            <Pressable onPress={goBack}>
              <Text style={styles.backLink}>← Volver</Text>
            </Pressable>

            <BrandLogo variant="header" height={62} style={styles.logo} />
            <Text style={[styles.subtitle, { marginBottom: 8 }]}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>

            {step === 'channel' ? (
              <View style={{ gap: 12, marginTop: 8 }}>
                {(
                  [
                    {
                      id: 'email' as const,
                      icon: Icons.mail,
                      label: 'Enviar OTP al correo',
                    },
                    {
                      id: 'phone' as const,
                      icon: Icons.phone,
                      label: 'Enviar OTP al celular',
                    },
                  ] as const
                ).map((option) => {
                  const selected = channel === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => setChannel(option.id)}
                      style={({ pressed }) => [
                        styles.input,
                        {
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 12,
                          borderWidth: 2,
                          borderColor: selected
                            ? branding.colors.icon
                            : pressed
                              ? `${branding.colors.icon}66`
                              : '#E5E7EB',
                          backgroundColor: selected
                            ? '#E8F1FB'
                            : pressed
                              ? '#F8FAFC'
                              : '#FFFFFF',
                          transform: [{ scale: pressed ? 0.98 : 1 }],
                        },
                      ]}
                    >
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: selected
                            ? `${branding.colors.icon}33`
                            : `${branding.colors.icon}1A`,
                        }}
                      >
                        <AppIcon
                          icon={option.icon}
                          size={22}
                          color={branding.colors.icon}
                        />
                      </View>
                      <Text
                        style={{
                          color: '#0F172A',
                          fontWeight: '700',
                          flex: 1,
                          fontSize: 15,
                        }}
                      >
                        {option.label}
                      </Text>
                      <View
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 11,
                          borderWidth: 2,
                          borderColor: selected
                            ? branding.colors.icon
                            : '#CBD5E1',
                          alignItems: 'center',
                          justifyContent: 'center',
                          }}
                      >
                        {selected ? (
                          <View
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: 5,
                              backgroundColor: branding.colors.icon,
                            }}
                          />
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <AuthGradientButton
                  label="Continuar"
                  onPress={() => {
                    setError(null);
                    setStep('identity');
                  }}
                  styles={styles}
                />
              </View>
            ) : null}

            {step === 'identity' ? (
              <View>
                {channel === 'email' ? (
                  <View style={styles.field}>
                    <Text style={styles.label}>Correo electrónico</Text>
                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      autoComplete="email"
                      placeholder="tu@email.com"
                      placeholderTextColor="#9CA3AF"
                      editable={!submitting && !(isAccount && Boolean(initialEmail))}
                    />
                  </View>
                ) : (
                  <View style={styles.field}>
                    <Text style={styles.label}>
                      {isAccount
                        ? 'Celular (actual o nuevo)'
                        : 'Celular'}
                    </Text>
                    <PhoneSplitInputs
                      prefix={areaCode}
                      national={phone}
                      onPrefixChange={setAreaCode}
                      onNationalChange={setPhone}
                      disabled={submitting}
                    />
                  </View>
                )}
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <AuthGradientButton
                  label="Enviar código"
                  onPress={() => void sendCode()}
                  disabled={submitting}
                  loading={submitting}
                  styles={styles}
                />
              </View>
            ) : null}

            {step === 'otp' ? (
              <View>
                <OtpInput value={otp} onChange={setOtp} editable={!submitting} />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <AuthGradientButton
                  label="Validar código"
                  onPress={() => void verifyCode()}
                  disabled={submitting || otp.trim().length !== 5}
                  loading={submitting}
                  styles={styles}
                />
                <Text style={styles.footer}>
                  ¿No llegó?{' '}
                  <Text style={styles.link} onPress={() => void sendCode()}>
                    Reenviar código
                  </Text>
                </Text>
              </View>
            ) : null}

            {step === 'password' ? (
              <View>
                {!passwordUnlocked ? (
                  <Text style={styles.error}>
                    Primero debes validar el código OTP.
                  </Text>
                ) : null}
                <View style={styles.field}>
                  <Text style={styles.label}>Nueva contraseña</Text>
                  <View style={styles.inputWithIcon}>
                    <TextInput
                      style={styles.inputFlex}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      placeholder={PASSWORD_STRENGTH_HINT}
                      placeholderTextColor="#9CA3AF"
                      editable={!submitting && passwordUnlocked}
                      autoComplete="new-password"
                      textContentType="newPassword"
                    />
                    <Pressable onPress={() => setShowPassword((v) => !v)}>
                      <AppIcon
                        icon={showPassword ? Icons.eyeOff : Icons.eye}
                        size={22}
                        color={text}
                      />
                    </Pressable>
                  </View>
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Confirmar contraseña</Text>
                  <View style={styles.inputWithIcon}>
                    <TextInput
                      style={styles.inputFlex}
                      value={confirm}
                      onChangeText={setConfirm}
                      secureTextEntry={!showConfirm}
                      placeholder="Repite la contraseña"
                      placeholderTextColor="#9CA3AF"
                      editable={!submitting && passwordUnlocked}
                      autoComplete="new-password"
                      textContentType="newPassword"
                    />
                    <Pressable onPress={() => setShowConfirm((v) => !v)}>
                      <AppIcon
                        icon={showConfirm ? Icons.eyeOff : Icons.eye}
                        size={22}
                        color={text}
                      />
                    </Pressable>
                  </View>
                </View>
                {password.length > 0 &&
                confirm.length > 0 &&
                password !== confirm ? (
                  <Text style={styles.error}>Las contraseñas no coinciden.</Text>
                ) : null}
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <AuthGradientButton
                  label="Validar y cambiar contraseña"
                  onPress={() => void changePassword()}
                  disabled={
                    submitting ||
                    !passwordUnlocked ||
                    !isStrongPassword(password) ||
                    password !== confirm
                  }
                  loading={submitting}
                  styles={styles}
                />
              </View>
            ) : null}
        </KeyboardAwareScrollView>
      </SafeAreaView>

      <AuthFeedbackModal
        visible={result === 'success'}
        variant="success"
        title="Contraseña actualizada"
        message={
          isAccount && phoneTicket
            ? 'Contraseña y celular actualizados. Tu sesión se cerró; inicia sesión con la nueva contraseña.'
            : 'Tu sesión se cerró. Inicia sesión de nuevo con tu nueva contraseña.'
        }
        buttonLabel="Ir a iniciar sesión"
        colors={branding.colors}
        onAction={() => {
          setResult(null);
          void (async () => {
            await logout();
            onSuccess();
          })();
        }}
      />
      <AuthFeedbackModal
        visible={result === 'error'}
        variant="error"
        title="No se pudo cambiar la contraseña"
        message={error ?? 'Algo salió mal. Inténtalo de nuevo.'}
        buttonLabel="Intentar otra vez"
        colors={branding.colors}
        onAction={() => {
          setResult(null);
          setError(null);
          setStep('channel');
          setOtp('');
          setResetToken(null);
          setPhoneTicket(null);
          setPassword('');
          setConfirm('');
        }}
      />
    </AuthBackground>
  );
}

export function ForgotPasswordView({ navigation }: Props) {
  return (
    <ChangePasswordFlow
      title="Recuperar contraseña"
      onBack={() => navigation.navigate('Login')}
      onSuccess={() => navigation.navigate('Login')}
    />
  );
}

