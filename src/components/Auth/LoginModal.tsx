import React, { useState, useEffect } from 'react';
import { Sprout, Users, CheckCircle, ShieldCheck, ShieldAlert, Mail, Lock, X, Eye, EyeOff, Loader2, AlertTriangle } from 'lucide-react';
import { api } from '../../services/apiService';
import { User } from '../../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (u: User) => void;
  onSwitchToRegister: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Security features
  const [showChallenge, setShowChallenge] = useState(false);
  const [challengeQuestion, setChallengeQuestion] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challengeExpected, setChallengeExpected] = useState('');
  const [accountLocked, setAccountLocked] = useState(false);
  const [lockMinutesRemaining, setLockMinutesRemaining] = useState(0);
  const [securityWarning, setSecurityWarning] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setPassword('');
      setError('');
      setShowPassword(false);
      setShowChallenge(false);
      setChallengeAnswer('');
      setSecurityWarning('');
      setAccountLocked(false);
      setAttemptCount(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loginData: any = { email, password };
      
      // Include challenge answer if required
      if (showChallenge && challengeAnswer) {
        loginData.challengeAnswer = challengeAnswer;
        loginData.challengeExpected = challengeExpected;
      }
      
      const response = await fetch('http://127.0.0.1:3000/api/login' , {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
        credentials: 'include'
      });
      
      const data = await response.json();
      
      // Handle challenge required
      if (response.status === 403 && data.challengeRequired) {
        setShowChallenge(true);
        setChallengeQuestion(data.challenge);
        setChallengeExpected(data.challengeAnswer);
        setSecurityWarning('Security verification required due to previous failed attempts');
        setLoading(false);
        return;
      }
      
      // Handle account locked
      if (response.status === 423 && data.accountLocked) {
        setAccountLocked(true);
        setLockMinutesRemaining(data.minutesRemaining);
        setError(`Account temporarily locked. Try again in ${data.minutesRemaining} minutes.`);
        setLoading(false);
        return;
      }
      
      // Handle rate limiting
      if (response.status === 429 && data.rateLimited) {
        setError('Too many login attempts from your location. Please try again later.');
        setLoading(false);
        return;
      }
      
      // Handle challenge failed
      if (response.status === 401 && data.challengeFailed) {
        setError('Security challenge answer incorrect. Please try again.');
        setChallengeAnswer('');
        setLoading(false);
        return;
      }
      
      // Handle invalid credentials
      if (response.status === 401 || response.status === 404) {
        setAttemptCount(prev => prev + 1);
        setError('Invalid email or password.');
        
        if (attemptCount >= 2) {
          setSecurityWarning('⚠️ Multiple failed attempts detected. Account may be locked after additional failures.');
        }
        
        setLoading(false);
        return;
      }
      
      // Handle account status issues
      if (response.status === 403) {
        if (data.statusPending) {
          setError('Your account is pending approval by an administrator.');
        } else if (data.statusInactive) {
          setError('Your account is inactive. Please contact support.');
        } else {
          setError(data.error || 'Access denied');
        }
        setLoading(false);
        return;
      }
      
      // Handle success
      if (response.ok && data.id) {
        // Show security alert if login from suspicious IP
        if (data.securityAlert) {
          setSecurityWarning(data.securityAlert);
          setTimeout(() => {
            onLogin(data);
            onClose();
          }, 2000);
        } else {
          onLogin(data);
          onClose();
        }
      } else {
        setError(data.error || 'Login failed. Please try again.');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError('Connection error. Please check your network and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="absolute top-0 left-0 w-full h-2 bg-green-500"></div>
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-colors z-20"
        >
          <X size={20} />
        </button>

        <div className="p-8 pt-10 overflow-y-auto">
          <div className="text-center mb-8">
            <div className="bg-green-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <Sprout className="text-primary w-10 h-10" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
            <p className="text-gray-500">Enter your details to access your account</p>
          </div>

          {/* Security Warning */}
          {securityWarning && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl mb-6 text-sm flex items-start gap-3">
              <ShieldAlert size={20} className="mt-0.5 flex-shrink-0" />
              <div>{securityWarning}</div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-6 text-sm flex items-start gap-3">
              <AlertTriangle size={20} className="mt-0.5 flex-shrink-0" />
              <div>{error}</div>
            </div>
          )}

          {/* Account Locked Message */}
          {accountLocked && (
            <div className="bg-red-100 border-2 border-red-300 text-red-800 p-5 rounded-xl mb-6 text-center">
              <Lock className="mx-auto mb-2 text-red-600" size={32} />
              <h3 className="font-bold text-lg mb-2">Account Temporarily Locked</h3>
              <p className="text-sm">Too many failed login attempts detected.</p>
              <p className="text-sm mt-2">Please try again in <strong>{lockMinutesRemaining} minutes</strong>.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700 ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                  <Mail size={20} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-primary transition-all outline-none bg-white text-gray-800 placeholder-gray-400"
                  placeholder="name@micaco.ph"
                  required
                  disabled={accountLocked}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-1">
                 <label className="block text-sm font-semibold text-gray-700">Password</label>
                 <button type="button" className="text-sm text-primary font-medium hover:text-green-700 hover:underline">Forgot?</button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                  <Lock size={20} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-primary transition-all outline-none bg-white text-gray-800 placeholder-gray-400"
                  placeholder="••••••••"
                  required
                  disabled={accountLocked}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                  disabled={accountLocked}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Security Challenge */}
            {showChallenge && (
              <div className="space-y-1.5 bg-blue-50 p-4 rounded-xl border-2 border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="text-blue-600" size={20} />
                  <label className="block text-sm font-semibold text-blue-900">Security Verification</label>
                </div>
                <p className="text-sm text-blue-800 mb-3">{challengeQuestion}</p>
                <input
                  type="text"
                  value={challengeAnswer}
                  onChange={e => setChallengeAnswer(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none bg-white text-gray-800"
                  placeholder="Enter your answer"
                  required
                  autoFocus
                />
              </div>
            )}

            <div className="flex items-center ml-1">
               <input
                  id="remember-me"
                  type="checkbox"
                  className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary cursor-pointer"
                  disabled={accountLocked}
               />
               <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-600 cursor-pointer select-none">Remember me for 30 days</label>
            </div>

            <button
              type="submit"
              disabled={loading || accountLocked}
              className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-lg shadow-green-200 hover:shadow-green-300 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 transform active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> Authenticating...
                </>
              ) : accountLocked ? (
                <>
                  <Lock size={20} /> Account Locked
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-600 mb-4">
              Don't have an account? <button onClick={onSwitchToRegister} className="text-primary font-bold hover:underline">Create Account</button>
            </p>
            
            {/* Security Info */}
            <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
              <ShieldCheck size={14} />
              <span>Protected by advanced security measures</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
