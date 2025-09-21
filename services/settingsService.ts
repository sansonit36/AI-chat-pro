import { AppSettings } from '../types';

const SETTINGS_KEY = 'ai_chart_pro_settings';

const defaultSettings: AppSettings = {
    stripePublicKey: '',
    stripeSecretKey: '',
    stripeMode: 'demo',
    demoPriceId: '',
    livePriceId: '',
};

export const getSettings = (): AppSettings => {
    const settingsJson = localStorage.getItem(SETTINGS_KEY);
    if (settingsJson) {
        // Combine defaults with saved settings to ensure all keys are present
        const savedSettings = JSON.parse(settingsJson);
        return { ...defaultSettings, ...savedSettings };
    }
    // Save defaults to localStorage on first load
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
    return defaultSettings;
};

export const saveSettings = (settings: AppSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};
