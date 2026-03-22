import type { StyleProp, ViewStyle } from 'react-native';

export interface ShareButtonProps {
    onPress: () => void;
    size?: number;
    style?: StyleProp<ViewStyle>;
    accessibilityLabel?: string;
}
