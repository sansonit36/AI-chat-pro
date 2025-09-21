import React, { useState } from 'react';
import { User } from '../types';
import * as settingsService from '../services/settingsService';

declare const Stripe: any; // Using global Stripe object from script tag

interface PricingPageProps {
  user: User;
  onSubscribeRedirect: () => void; // This is now a redirect handler
  onLogout: () => void;
  isManaging?: boolean;
}

const PricingPage: React.FC<PricingPageProps> = ({ user, onLogout, isManaging }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const settings = settingsService.getSettings();

  const handleSubscribe = async () => {
    setIsSubmitting(true);
    setError(null);
    
    const priceId = settings.stripeMode === 'demo' ? settings.demoPriceId : settings.livePriceId;

    if (!settings.stripePublicKey || !priceId) {
        setError('Stripe payments are not configured by the site administrator. Please visit the Admin Panel > Settings to add API keys.');
        setIsSubmitting(false);
        return;
    }
    
    try {
        const stripe = Stripe(settings.stripePublicKey);

        const { error } = await stripe.redirectToCheckout({
            lineItems: [{ price: priceId, quantity: 1 }],
            mode: 'subscription',
            successUrl: `${window.location.origin}${window.location.pathname}?payment=success`,
            cancelUrl: `${window.location.origin}${window.location.pathname}?payment=cancel`,
            customerEmail: user.email,
        });

        if (error) {
            setError(error.message);
            setIsSubmitting(false);
        }
    } catch (err: any) {
        setError(err.message || 'An unexpected error occurred.');
        setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-4">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
          AI Chart Pro
        </h1>
        <p className="mt-2 text-lg text-gray-300">
          {isManaging ? `Manage your subscription, ${user.email}` : `Welcome, ${user.email}!`}
        </p>
      </div>

      <div className="w-full max-w-md p-8 mt-8 space-y-6 bg-gray-800 rounded-lg shadow-lg border border-gray-700">
        {error && <p className="text-red-400 text-sm text-center mb-4 bg-red-900/30 p-3 rounded-md border border-red-700">{error}</p>}
        {user.subscriptionStatus === 'Pro' ? (
           <div className="text-center">
             <h2 className="text-2xl font-semibold text-white">You are a Pro member!</h2>
             <p className="mt-2 text-gray-400">You have full access to all features.</p>
             <div className="mt-6 p-4 bg-teal-900/50 rounded-lg text-teal-300">
                Current Plan: Pro Tier
             </div>
           </div>
        ) : (
            <>
              <div>
                <h2 className="text-2xl font-semibold text-center text-white">Unlock All Features</h2>
                <p className="text-center text-gray-400 mt-1">Choose the plan that's right for you.</p>
              </div>
              <div className="p-6 rounded-lg border-2 border-teal-500 bg-gray-900/50">
                <h3 className="text-xl font-bold text-teal-400">Pro Tier</h3>
                <p className="mt-2 text-4xl font-extrabold text-white">$39<span className="text-base font-medium text-gray-400">/month</span></p>
                <ul className="mt-4 space-y-2 text-gray-300">
                  <li className="flex items-center"><span className="text-teal-400 mr-2">✓</span> Unlimited Chart Analyses</li>
                  <li className="flex items-center"><span className="text-teal-400 mr-2">✓</span> Full Chat History</li>
                  <li className="flex items-center"><span className="text-teal-400 mr-2">✓</span> Priority Support</li>
                </ul>
                <button
                  onClick={handleSubscribe}
                  disabled={isSubmitting}
                  className="mt-6 w-full flex justify-center py-3 px-4 border border-transparent text-lg font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-teal-500 disabled:bg-gray-600"
                >
                  {isSubmitting ? 'Redirecting to Stripe...' : 'Subscribe with Stripe'}
                </button>
              </div>
            </>
        )}
      </div>

      {!isManaging && (
        <button onClick={onLogout} className="mt-6 text-sm text-gray-500 hover:text-gray-300">
          Logout
        </button>
      )}
    </div>
  );
};

export default PricingPage;