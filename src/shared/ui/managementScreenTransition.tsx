import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, StyleSheet } from 'react-native';

export type ManagementTransitionDirection = 'forward' | 'back';

type ManagementScreenTransitionProps = {
  children: ReactNode;
  direction: ManagementTransitionDirection;
  screenKey: string;
};

const TRANSITION_DISTANCE = 18;
const TRANSITION_DURATION_MS = 180;

export function ManagementScreenTransition({
  children,
  direction,
  screenKey,
}: ManagementScreenTransitionProps) {
  const [progress] = useState(() => new Animated.Value(1));
  const previousScreenKey = useRef(screenKey);

  useEffect(() => {
    if (previousScreenKey.current === screenKey) {
      return;
    }

    previousScreenKey.current = screenKey;
    progress.setValue(0);
    Animated.timing(progress, {
      duration: TRANSITION_DURATION_MS,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [direction, progress, screenKey]);

  const initialOffset = direction === 'forward' ? TRANSITION_DISTANCE : -TRANSITION_DISTANCE;

  return (
    <Animated.View
      key={screenKey}
      style={[
        styles.container,
        {
          opacity: progress,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [initialOffset, 0],
              }),
            },
          ],
        },
      ]}
      testID="management-screen-transition"
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
