import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { PATIENT_FITZ_OPTIONS } from '../../data/patientFormOptions';
import {
  FITZPATRICK_DESCRIPTIONS,
  SURVEY_QUESTIONS,
} from '../../data/surveyQuestions';
import { useBranding } from '../../context/BrandingContext';
import { ApiError } from '../../services/api.client';
import { patientsService } from '../../services/patients.service';
import { AuthBackground } from '../auth/login/components/AuthBackground';
import { AuthGradientButton } from '../auth/login/components/AuthGradientButton';
import { createLoginStyles } from '../auth/login/styles/login.styles';
import { SkinIntroStep } from '../auth/register/components/SkinIntroStep';
import { SurveyOptionList } from '../auth/register/components/SurveyOptionList';
import { SurveyProgressDots } from '../auth/register/components/SurveyProgressDots';
import { createRegisterStyles } from '../auth/register/styles/register.styles';

type Props = {
  onCompleted: () => void;
  /** Si true, permite salir sin enviar (p. ej. desde Perfil). */
  allowDismiss?: boolean;
  onDismiss?: () => void;
};

/**
 * Encuesta de salud del paciente (mismas 10 preguntas que el registro y
 * POST /me/survey). Obligatoria en el primer ingreso si aún no está hecha.
 */
export function PatientSurveyView({
  onCompleted,
  allowDismiss = false,
  onDismiss,
}: Props) {
  const branding = useBranding();
  const styles = useMemo(
    () => createRegisterStyles(branding.colors),
    [branding.colors],
  );
  const consentStyles = useMemo(
    () => createLoginStyles(branding.colors),
    [branding.colors],
  );

  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const current = SURVEY_QUESTIONS[index];
  const selected = answers[current?.key ?? ''];
  const isLast = index === SURVEY_QUESTIONS.length - 1;

  const fitzOptions =
    current?.key === 'fitzpatrick_type'
      ? current.options.map((opt) => {
          const fitz = PATIENT_FITZ_OPTIONS.find((f) => f.value === opt.value);
          return {
            value: opt.value,
            label: fitz ? `${opt.value}: ${fitz.hint}` : opt.label,
            color: fitz?.color,
          };
        })
      : (current?.options ?? []);

  function selectOption(value: string) {
    if (!current) return;
    setAnswers((prev) => ({ ...prev, [current.key]: value }));
    setError(null);
  }

  function goBack() {
    setError(null);
    if (index === 0) {
      setStarted(false);
      return;
    }
    setIndex((i) => i - 1);
  }

  async function goNext() {
    if (!current || !answers[current.key]) {
      setError('Selecciona una opción para continuar.');
      return;
    }
    if (!isLast) {
      setIndex((i) => i + 1);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await patientsService.submitSurvey({
        skinType: answers.skin_type,
        fitzpatrickType: answers.fitzpatrick_type,
        surveyResponses: answers,
      });
      onCompleted();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'No se pudo guardar la encuesta. Intenta de nuevo.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthBackground>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[styles.scrollContentCard, { flexGrow: 1 }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {allowDismiss && onDismiss ? (
              <Pressable
                onPress={onDismiss}
                style={{ alignSelf: 'flex-start', marginBottom: 8, padding: 4 }}
                disabled={submitting}
              >
                <Text style={{ color: branding.colors.textOnDark, fontWeight: '600' }}>
                  Cerrar
                </Text>
              </Pressable>
            ) : null}

            {!started ? (
              <SkinIntroStep
                styles={styles}
                onStart={() => {
                  setStarted(true);
                  setIndex(0);
                }}
              />
            ) : (
              <View>
                <SurveyProgressDots
                  total={SURVEY_QUESTIONS.length}
                  current={index}
                  styles={styles}
                />
                <View style={styles.card}>
                  <Text style={styles.surveyQuestion}>{current.question}</Text>
                  {current.key === 'fitzpatrick_type' ? (
                    <Text style={[styles.stepHintDark, { marginBottom: 8 }]}>
                      Selecciona la opción más cercana
                    </Text>
                  ) : null}

                  <SurveyOptionList
                    options={fitzOptions}
                    value={selected}
                    onChange={selectOption}
                    styles={styles}
                    disabled={submitting}
                  />

                  {current.key === 'fitzpatrick_type' && selected ? (
                    <Text style={styles.surveyHint}>
                      {FITZPATRICK_DESCRIPTIONS[selected]}
                    </Text>
                  ) : null}

                  {error ? <Text style={styles.errorDark}>{error}</Text> : null}

                  <View style={styles.buttonRow}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.buttonSecondaryCard,
                        pressed && { backgroundColor: branding.colors.buttonHover },
                      ]}
                      onPress={goBack}
                      disabled={submitting}
                    >
                      <Text style={styles.buttonText}>Atrás</Text>
                    </Pressable>
                    <AuthGradientButton
                      label={isLast ? 'Finalizar' : 'Siguiente'}
                      onPress={() => {
                        void goNext();
                      }}
                      disabled={!selected || submitting}
                      loading={submitting && isLast}
                      styles={consentStyles}
                      containerStyle={{ flex: 1, marginTop: 0 }}
                    />
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AuthBackground>
  );
}
