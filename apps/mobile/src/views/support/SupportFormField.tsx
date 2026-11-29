import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { AppIcon } from '../../components/AppIcon';
import type { AppIconName } from '../../components/icons';
import type { createSupportRequestFormStyles } from './supportRequestForm.styles';

type Styles = ReturnType<typeof createSupportRequestFormStyles>;

export function SupportFormField({
  styles,
  label,
  icon,
  iconColor,
  children,
}: {
  styles: Styles;
  label: string;
  icon: AppIconName;
  iconColor: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.field}>
      <View style={styles.fieldLabelRow}>
        <AppIcon icon={icon} size={16} color={iconColor} />
        <Text style={styles.fieldLabel}>
          {label} <Text style={styles.required}>*</Text>
        </Text>
      </View>
      {children}
    </View>
  );
}
