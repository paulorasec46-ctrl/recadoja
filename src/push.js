import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

export async function registrarTokenFcm() {
  if (!Capacitor.isNativePlatform()) return null;

  try {
    let perm = await PushNotifications.checkPermissions();
    if (perm.receive === 'prompt') {
      perm = await PushNotifications.requestPermissions();
    }
    if (perm.receive !== 'granted') return null;

    return await new Promise((resolve) => {
      let resolvido = false;
      const finalizar = (val) => {
        if (!resolvido) {
          resolvido = true;
          resolve(val);
        }
      };

      PushNotifications.addListener('registration', (token) => {
        finalizar(token?.value || null);
      });

      PushNotifications.addListener('registrationError', () => {
        finalizar(null);
      });

      PushNotifications.register();
      setTimeout(() => finalizar(null), 8000);
    });
  } catch (e) {
    return null;
  }
}
