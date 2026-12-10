'use client';

import { getUrlParams, validators } from '@repo/utils';
import { AUTH_ROUTE, URL_PARAM_NAME } from '@repo/constants';
import { useState } from 'react';
import { useForm } from '@mantine/form';
import { useRouter } from 'next/navigation';
import { supabaseClient } from '@repo/cloudbase';

export const useFormAuth = () => {
  const router = useRouter();

  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [display, setDisplay] = useState<{ error?: string; message?: string } | null>(null);

  const [submitted, setSubmitted] = useState(false);

  const form = useForm({ initialValues: { email: '', token: '' } });

  // oauth: google
  const handleGoogleLogin = async () => {
    if (submitted) return;

    if (form.values.email.trim().length) {
      // clear email field if not empty
      form.setFieldValue('email', '');
    }

    setSubmitted(true);

    const redirect = getUrlParams(URL_PARAM_NAME.REDIRECT) as string | null;

    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'google',
      options: {
        // Points back to your static app's callback route
        redirectTo: window.location.origin + AUTH_ROUTE.SIGN_IN_CALLBACK + (redirect || ''),
      },
    });

    if (error) {
      setDisplay({ error: error.message });
      setSubmitted(false);
      return;
    }
  };

  // Step 1: Request Email OTP (Auto-creates account if new)
  const handleRequestOtp = async (e: React.FormEvent, options?: { resend?: boolean }) => {
    e.preventDefault();
    if (submitted) return;
    setSubmitted(true);

    const formValues = form.getValues();

    if (step != 'request') setStep('request');

    if (options?.resend) {
      if (formValues.token.trim().length > 0) form.setFieldValue('token', '');
    }

    // manual validate
    if (!!validators.email(formValues.email.trim())) {
      form.setFieldError('email', true);
      // setDisplay({ error: 'Invalid email format.' });
      setSubmitted(false);
      return;
    }

    setDisplay(null);

    const { error } = await supabaseClient.auth.signInWithOtp({
      email: formValues.email,
      options: {
        // If enable_confirmations is false in config.toml, this logs them in immediately.
        // If true, it sends a 6-digit token to their email.
        shouldCreateUser: true,

        data: {
          user_name: formValues.email.split('@')[0],
        },
      },
    });

    if (error) {
      setDisplay({ error: error.message });
      if (options?.resend) setStep('verify');
    } else {
      setDisplay({
        message: `An OTP has been sent. Remember to check junk/spam folder.`,
      });
      setStep('verify');
    }

    setSubmitted(false);
  };

  // Step 2: Verify the 6-digit OTP token
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitted) return;
    setSubmitted(true);

    const formValues = form.getValues();

    // manual validate
    if (formValues.token.length != 6) {
      form.setFieldError('token', true);
      // setDisplay({ error: 'OTP must be exactly 6 characters long.' });
      setSubmitted(false);
      return;
    }

    setDisplay(null);

    const { error } = await supabaseClient.auth.verifyOtp({
      email: formValues.email,
      token: formValues.token,
      type: 'email',
    });

    if (error) {
      setDisplay({ error: error.message });
    } else {
      const redirect = getUrlParams(URL_PARAM_NAME.REDIRECT) as string | null;
      const redirectUrl = redirect ? decodeURIComponent(redirect) : AUTH_ROUTE.REDIRECT;

      // router.replace(redirectUrl);
      window.location.replace(redirectUrl);
    }

    setSubmitted(false);
  };

  return {
    form,
    submitted,
    step,
    setStep,
    display,
    setDisplay,
    handleGoogleLogin,
    handleRequestOtp,
    handleVerifyOtp,
  };
};
