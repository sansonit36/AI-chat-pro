import React, { useState, useEffect } from 'react';
import * as settingsService from '../../services/settingsService';
import { AppSettings } from '../../types';

const AdminSettings: React.FC = () => {
    const [settings, setSettings] = useState<AppSettings>(settingsService.getSettings());
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSaveStatus('saving');
        settingsService.saveSettings(settings);
        setTimeout(() => {
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }, 1000);
    };
    
    const InputField: React.FC<{ name: keyof AppSettings, label: string, type?: string, placeholder?: string, description?: string }> = ({ name, label, type='text', placeholder, description }) => (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-gray-300">{label}</label>
            <input
                type={type}
                name={name}
                id={name}
                value={settings[name]}
                onChange={handleChange}
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                placeholder={placeholder}
            />
            {description && <p className="mt-1 text-xs text-gray-400">{description}</p>}
        </div>
    );

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-6">Application Settings</h2>
            <form onSubmit={handleSubmit} className="max-w-2xl bg-gray-800 p-8 rounded-lg border border-gray-700 space-y-6">
                <h3 className="text-lg font-semibold text-teal-400 border-b border-gray-700 pb-2">Stripe Configuration</h3>
                
                <div>
                    <label htmlFor="stripeMode" className="block text-sm font-medium text-gray-300">Stripe Mode</label>
                    <select
                        id="stripeMode"
                        name="stripeMode"
                        value={settings.stripeMode}
                        onChange={handleChange}
                        className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                    >
                        <option value="demo">Demo</option>
                        <option value="live">Live</option>
                    </select>
                </div>
                
                <InputField name="stripePublicKey" label="Stripe Public Key" placeholder="pk_test_..." description="Found in your Stripe Dashboard under Developers > API keys." />
                <InputField name="stripeSecretKey" label="Stripe Secret Key" type="password" placeholder="sk_test_..." description="Also found in your Stripe Dashboard. Not used on the client-side but stored for completeness."/>
                <InputField name="demoPriceId" label="Stripe Demo Price ID" placeholder="price_..." description="Create a subscription product in your Stripe Dashboard (in test mode) to get this."/>
                <InputField name="livePriceId" label="Stripe Live Price ID" placeholder="price_..." description="Create a subscription product in your Stripe Dashboard (in live mode) to get this."/>
                
                <div className="pt-5">
                    <div className="flex justify-end items-center">
                        {saveStatus === 'saved' && <span className="text-green-400 mr-4">Settings saved!</span>}
                        <button
                            type="submit"
                            disabled={saveStatus === 'saving'}
                            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-teal-500 disabled:bg-gray-600"
                        >
                            {saveStatus === 'saving' ? 'Saving...' : 'Save Settings'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AdminSettings;
