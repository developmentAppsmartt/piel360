import { Image, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

type Styles = {
  activityAvatar: StyleProp<ViewStyle>;
  activityAvatarImage: StyleProp<ViewStyle>;
  activityAvatarText: StyleProp<TextStyle>;
};

type Props = {
  styles: Styles;
  name: string;
  initials: string;
  avatarUri?: string | null;
};

/** Avatar de paciente en Actividad reciente (foto o iniciales). */
export function ActivityPatientAvatar({
  styles,
  name,
  initials,
  avatarUri,
}: Props) {
  return (
    <View style={styles.activityAvatar}>
      {avatarUri ? (
        <Image
          source={{ uri: avatarUri }}
          style={styles.activityAvatarImage}
          accessibilityLabel={`Foto de ${name}`}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Text style={styles.activityAvatarText}>{initials || 'P'}</Text>
      )}
    </View>
  );
}
