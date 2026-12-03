import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useBranding } from '../../context/BrandingContext';
import { patientsService } from '../../services/patients.service';
import { PatientSurveyView } from './PatientSurveyView';

type Props = {
  children: ReactNode;
};

/**
 * Paciente sin encuesta: bloquea la app hasta completarla.
 * Profesionales y pacientes que ya la diligenciaron pasan de largo.
 */
export function PatientSurveyGate({ children }: Props) {
  const { user } = useAuth();
  const branding = useBranding();
  const [status, setStatus] = useState<'loading' | 'needed' | 'ok'>('loading');

  const checkSurvey = useCallback(async () => {
    if (!user || user.role !== 'patient') {
      setStatus('ok');
      return;
    }
    setStatus('loading');
    try {
      const survey = await patientsService.getMySurvey();
      setStatus(survey.surveyCompletedAt ? 'ok' : 'needed');
    } catch {
      // Sin ficha de paciente o error de red: no bloquear el resto de la app.
      setStatus('ok');
    }
  }, [user]);

  useEffect(() => {
    void checkSurvey();
  }, [checkSurvey]);

  if (status === 'loading') {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0B0A12',
        }}
      >
        <ActivityIndicator size="large" color={branding.colors.primary} />
      </View>
    );
  }

  if (status === 'needed') {
    return (
      <PatientSurveyView
        onCompleted={() => {
          setStatus('ok');
        }}
      />
    );
  }

  return children;
}
