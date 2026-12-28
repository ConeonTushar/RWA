import { NativeModules, Vibration } from 'react-native';

interface SosSoundNativeModule {
  playMedicalAlert?: () => void;
  stopAlert?: () => void;
}

const SosSound: SosSoundNativeModule | undefined = NativeModules.SosSound;
let isVibrating = false;

/**
 * Plays the looping medical emergency alert sound and vibration.
 */
export const playMedicalAlertSound = (): void => {
  try {
    SosSound?.playMedicalAlert?.();
    Vibration.vibrate([0, 450, 250, 450], true);
    isVibrating = true;
  } catch (error) {
    console.warn('[Sound] Failed to play medical alert:', error);
  }
};

/**
 * Stops any active emergency alert sound and vibration.
 */
export const stopAlertSound = (): void => {
  try {
    SosSound?.stopAlert?.();
    if (isVibrating) {
      Vibration.cancel();
      isVibrating = false;
    }
  } catch (error) {
    console.warn('[Sound] Failed to stop alert:', error);
  }
};
