import { useCssElement } from 'react-native-css';
import { View as RNView, type ViewProps } from 'react-native';

export type NativeWindViewProps = ViewProps & { className?: string };

export function NativeWindView(props: NativeWindViewProps) {
  return useCssElement(RNView, props, { className: 'style' });
}
