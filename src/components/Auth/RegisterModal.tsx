import React, { useState, useEffect } from 'react';
import { User, CheckCircle, X, Loader2, User as UserIcon, Mail, Lock, Shield, Check, AlertCircle } from 'lucide-react';
import { api } from '../../services/apiService';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength | null>(null);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);

  useEffect(() => {
    if (isOpen) {
        setFormData({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
        setError('');
        setSuccess(false);
        setPasswordStrength(null);
        setPasswordErrors([]);
    }
  }, [isOpen]);

  // Check password strength in real-time
  useEffect(() => {
    if (formData.password) {
      checkPasswordStrength(formData.password);
    } else {
      setPasswordStrength(null);
      setPasswordErrors([]);
    }
  }, [formData.password]);

  const checkPasswordStrength = (password: string) => {
    const errors: string[] = [];
    let score = 0;

    // Length check
    if (password.length >= 8) score += 20;
    else errors.push('At least 8 characters');

    // Uppercase check
    if (/[A-Z]/.test(password)) score += 20;
    else errors.push('One uppercase letter (A-Z)');

    // Lowercase check
    if (/[a-z]/.test(password)) score += 20;
    else errors.push('One lowercase letter (a-z)');

    // Number check
    if (/\d/.test(password)) score += 20;
    else errors.push('One number (0-9)');

    // Special character check
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 20;
    else errors.push('One special character (!@#$%^&*)');

    // Determine strength
    let label = '';
    let color = '';
    if (score < 40) {
      label = 'Weak';
      color = 'red';
    } else if (score < 60) {
      label = 'Fair';
      color = 'orange';
    } else if (score < 80) {
      label = 'Good';
      color = 'yellow';
    } else {
      label = 'Strong';
      color = 'green';
    }

    setPasswordStrength({ score, label, color });
    setPasswordErrors(errors);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please make sure both passwords are identical.');
      setLoading(false);
      return;
    }

    // Check password meets requirements
    if (passwordErrors.length > 0) {
      setError('Password does not meet security requirements. Please check the requirements below.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:3000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          password: formData.password
        })
      });

      const result = await response.json();

      // Handle password validation errors from backend
      if (response.status === 400 && result.passwordErrors) {
        setError(result.passwordErrors.join('. '));
        setLoading(false);
        return;
      }

      if (response.status === 409) {
        setError('Email already registered. Please use a different email or login.');
        setLoading(false);
        return;
      }

      if (!response.ok) {
        setError(result.error || 'Registration failed. Please try again.');
        setLoading(false);
        return;
      }

      // Success
      if (result && (result.id || result.userId || result.email)) {
        setSuccess(true);
      } else {
        setError('Registration did not return a valid response from the server.');
      }
    } catch (err: any) {
        setError(err.message || 'Registration failed. Please try again.');
    } finally {
        setLoading(false);
    }
  };

  if (success) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
           <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300" onClick={onClose} />
           <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 p-8 text-center animate-in zoom-in-95 duration-200">
               <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                   <CheckCircle className="text-green-600" size={40} />
               </div>
               <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h2>
               <p className="text-gray-500 mb-8 leading-relaxed">
                   Your account has been created successfully. For security reasons, an administrator must approve your account before you can log in.
               </p>
               <button
                  onClick={onSwitchToLogin}
                  className="w-full bg-primary text-white py-3.5 rounded-xl font-bold hover:bg-green-700 transition-all shadow-md"
               >
                   Return to Login
               </button>
           </div>
        </div>
      );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
         <div className="absolute top-0 left-0 w-full h-2 bg-green-500"></div>
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-colors z-20"
        >
          <X size={20} />
        </button>

        <div className="p-8 pt-10 overflow-y-auto custom-scrollbar">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Join <span className="text-primary">MICACO</span></h2>
            <p className="text-gray-500">Start your journey towards cooperative success today.</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-6 text-sm flex items-start gap-3">
              <div className="mt-0.5"><X size={16} /></div>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
               <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-gray-700 ml-1">First Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                      <UserIcon size={20} />
                    </div>
                    <input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={e => setFormData({...formData, firstName: e.target.value})}
                        placeholder="Juan"
                        className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-primary transition-all outline-none bg-white text-gray-800"
                    />
                  </div>
               </div>
               <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-gray-700 ml-1">Last Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                      <UserIcon size={20} />
                    </div>
                    <input
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={e => setFormData({...formData, lastName: e.target.value})}
                        placeholder="Dela Cruz"
                        className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-primary transition-all outline-none bg-white text-gray-800"
                    />
                  </div>
               </div>
            </div>

            <div className="space-y-1.5">
               <label className="block text-sm font-semibold text-gray-700 ml-1">Email Address</label>
               <div className="relative group">
                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                   <Mail size={20} />
                 </div>
                 <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="juan@example.com"
                    className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-primary transition-all outline-none bg-white text-gray-800"
                 />
               </div>
            </div>

            <div className="space-y-1.5">
               <label className="block text-sm font-semibold text-gray-700 ml-1">Password</label>
               <div className="relative group">
                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                   <Lock size={20} />
                 </div>
                 <input
                    type="password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    onFocus={() => setShowPasswordRequirements(true)}
                    placeholder="Create a strong password"
                    className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-primary transition-all outline-none bg-white text-gray-800"
                 />
               </div>
               
               {/* Password Strength Indicator */}
               {formData.password && passwordStrength && (
                 <div className="mt-2">
                   <div className="flex items-center justify-between mb-1">
                     <span className="text-xs font-semibold text-gray-600">Password Strength:</span>
                     <span className={`text-xs font-bold ${
                       passwordStrength.color === 'green' ? 'text-green-600' :
                       passwordStrength.color === 'yellow' ? 'text-yellow-600' :
                       passwordStrength.color === 'orange' ? 'text-orange-600' :
                       'text-red-600'
                     }`}>
                       {passwordStrength.label}
                     </span>
                   </div>
                   <div className="w-full bg-gray-200 rounded-full h-2">
                     <div
                       className={`h-2 rounded-full transition-all duration-300 ${
                         passwordStrength.color === 'green' ? 'bg-green-500' :
                         passwordStrength.color === 'yellow' ? 'bg-yellow-500' :
                         passwordStrength.color === 'orange' ? 'bg-orange-500' :
                         'bg-red-500'
                       }`}
                       style={{ width: `${passwordStrength.score}%` }}
                     ></div>
                   </div>
                 </div>
               )}
               
               {/* Password Requirements */}
               {showPasswordRequirements && (
                 <div className="mt-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                   <div className="flex items-center gap-2 mb-2">
                     <Shield size={16} className="text-gray-600" />
                     <span className="text-xs font-semibold text-gray-700">Password Requirements:</span>
                   </div>
                   <ul className="space-y-1">
                     {['At least 8 characters', 'One uppercase letter (A-Z)', 'One lowercase letter (a-z)', 'One number (0-9)', 'One special character (!@#$%^&*)'].map((req, idx) => {
                       const isMet = !passwordErrors.includes(req);
                       return (
                         <li key={idx} className={`text-xs flex items-center gap-2 ${isMet ? 'text-green-600' : 'text-gray-500'}`}>
                           {isMet ? <Check size={14} /> : <AlertCircle size={14} />}
                           {req}
                         </li>
                       );
                     })}
                   </ul>
                 </div>
               )}
            </div>

            <div className="space-y-1.5">
               <label className="block text-sm font-semibold text-gray-700 ml-1">Confirm Password</label>
               <div className="relative group">
                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary transition-colors">
                   <Lock size={20} />
                 </div>
                 <input
                    type="password"
                    required
                    minLength={8}
                    value={formData.confirmPassword}
                    onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                    placeholder="Re-enter your password"
                    className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-primary transition-all outline-none bg-white text-gray-800"
                 />
               </div>
            </div>

            <div className="flex items-start ml-1 gap-2 pt-2">
               <input
                  id="terms"
                  type="checkbox"
                  required
                  className="mt-1 w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary cursor-pointer"
               />
               <label htmlFor="terms" className="block text-sm text-gray-600 cursor-pointer select-none">
                 I agree to MICACO's <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Terms of Service</a> and <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Privacy Policy</a>.
               </label>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-lg shadow-green-200 hover:shadow-green-300 transform active:scale-[0.98] mt-4 flex justify-center items-center gap-2"
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-gray-100 pt-6">
             <p className="text-gray-600">Already a member? <button onClick={onSwitchToLogin} className="text-primary font-bold hover:underline">Sign In</button></p>
          </div>
        </div>
      </div>
    </div>
  );
};
