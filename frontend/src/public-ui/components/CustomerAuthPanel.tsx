import { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, LockKeyhole, Mail, RefreshCw, ShieldCheck, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useCustomerAuth, type CustomerGender, type CustomerSignupDetails } from '@/contexts/CustomerAuthContext';

type Mode = 'login' | 'signup' | 'verify' | 'forgot';

interface CustomerAuthPanelProps {
  initialMode?: 'login' | 'signup';
  onAuthenticated?: (phone: string) => void;
  compact?: boolean;
}
const emptySignup: CustomerSignupDetails = {
  name: '', email: '', phone: '', gender: 'female', dob: '', password: '',
};

export function CustomerAuthPanel({ initialMode = 'login', onAuthenticated, compact = false }: CustomerAuthPanelProps) {
  const auth = useCustomerAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [signup, setSignup] = useState<CustomerSignupDetails>(emptySignup);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => setResendSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const setSignupField = <K extends keyof CustomerSignupDetails>(field: K, value: CustomerSignupDetails[K]) => {
    setSignup(current => ({ ...current, [field]: value }));
  };

  const validateSignup = (): string | null => {
    if (signup.name.trim().length < 2) return 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(signup.email.trim())) return 'Enter a valid email address.';
    if (!/^[6-9]\d{9}$/.test(signup.phone.replace(/\D/g, ''))) return 'Enter a valid 10-digit Indian mobile number.';
    if (!signup.dob) return 'Select your date of birth.';
    if (new Date(signup.dob) >= new Date()) return 'Date of birth must be in the past.';
    if (signup.password.length < 8 || !/[A-Za-z]/.test(signup.password) || !/\d/.test(signup.password)) {
      return 'Password must contain at least 8 characters, including a letter and number.';
    }
    if (signup.password !== confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const submitSignup = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateSignup();
    if (validation) return toast.error(validation);
    setBusy(true);
    const result = await auth.signUp({ ...signup, phone: signup.phone.replace(/\D/g, '') });
    setBusy(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
    if (result.success) {
      setMode('verify');
      setResendSeconds(60);
    }
  };

  const submitVerification = async (event: React.FormEvent) => {
    event.preventDefault();
    if (otp.length !== auth.otpLength) return toast.error(`Enter the complete ${auth.otpLength}-digit code.`);
    setBusy(true);
    const result = await auth.verifySignupOtp(signup.email, otp);
    setBusy(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
    if (result.success) onAuthenticated?.(signup.phone);
  };

  const submitLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email || !password) return toast.error('Enter your email and password.');
    setBusy(true);
    const result = await auth.signIn(email, password);
    setBusy(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
    if (result.success) {
      const profile = await auth.refreshProfile();
      if (profile?.phone) onAuthenticated?.(profile.phone);
    }
  };

  const submitForgot = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return toast.error('Enter a valid email address.');
    setBusy(true);
    const result = await auth.requestPasswordReset(email);
    setBusy(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
  };

  const resend = async () => {
    if (resendSeconds > 0 || busy) return;
    setBusy(true);
    const result = await auth.resendSignupOtp(signup.email);
    setBusy(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
    if (result.success) setResendSeconds(60);
  };

  const fieldClass = 'h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15';

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="flex rounded-xl bg-muted p-1" role="tablist" aria-label="Customer authentication">
        <button type="button" onClick={() => setMode('login')} className={`flex-1 rounded-lg py-2 text-xs font-bold ${mode === 'login' || mode === 'forgot' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>Sign in</button>
        <button type="button" onClick={() => setMode('signup')} className={`flex-1 rounded-lg py-2 text-xs font-bold ${mode === 'signup' || mode === 'verify' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>Create account</button>
      </div>

      {mode === 'login' && (
        <form onSubmit={submitLogin} className="space-y-3">
          <label className="block space-y-1"><span className="text-xs font-semibold">Email address</span><input className={fieldClass} type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label className="block space-y-1"><span className="text-xs font-semibold">Password</span><span className="relative block"><input className={`${fieldClass} pr-11`} type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /><button type="button" onClick={() => setShowPassword(value => !value)} className="absolute inset-y-0 right-0 px-3 text-muted-foreground" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></label>
          <button type="button" onClick={() => setMode('forgot')} className="text-xs font-semibold text-primary hover:underline">Forgot password?</button>
          <button disabled={busy} className="flex h-11 w-full items-center justify-center rounded-xl bg-maroon text-sm font-bold text-maroon-foreground disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign in securely'}</button>
        </form>
      )}

      {mode === 'signup' && (
        <form onSubmit={submitSignup} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 sm:col-span-2"><span className="text-xs font-semibold">Full name</span><input className={fieldClass} autoComplete="name" value={signup.name} onChange={e => setSignupField('name', e.target.value)} required /></label>
            <label className="block space-y-1 sm:col-span-2"><span className="text-xs font-semibold">Email address</span><input className={fieldClass} type="email" autoComplete="email" value={signup.email} onChange={e => setSignupField('email', e.target.value)} required /></label>
            <label className="block space-y-1"><span className="text-xs font-semibold">Indian mobile number</span><input className={fieldClass} type="tel" inputMode="numeric" maxLength={10} autoComplete="tel-national" value={signup.phone} onChange={e => setSignupField('phone', e.target.value.replace(/\D/g, ''))} required /></label>
            <label className="block space-y-1"><span className="text-xs font-semibold">Date of birth</span><input className={fieldClass} type="date" max={new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)} value={signup.dob} onChange={e => setSignupField('dob', e.target.value)} required /></label>
          </div>
          <fieldset className="space-y-1.5"><legend className="text-xs font-semibold">Gender</legend><div className="grid grid-cols-3 gap-2">{(['male', 'female', 'other'] as CustomerGender[]).map(gender => <button key={gender} type="button" onClick={() => setSignupField('gender', gender)} className={`rounded-full border px-3 py-2 text-xs font-bold capitalize ${signup.gender === gender ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background'}`}>{gender}</button>)}</div></fieldset>
          <label className="block space-y-1"><span className="text-xs font-semibold">Password</span><span className="relative block"><input className={`${fieldClass} pr-11`} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={signup.password} onChange={e => setSignupField('password', e.target.value)} required /><button type="button" onClick={() => setShowPassword(value => !value)} className="absolute inset-y-0 right-0 px-3 text-muted-foreground" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></label>
          <label className="block space-y-1"><span className="text-xs font-semibold">Confirm password</span><input className={fieldClass} type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required /></label>
          <p className="flex items-start gap-2 rounded-xl bg-primary/5 p-3 text-[11px] text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Credentials are secured by Supabase Auth. SALONIQ never stores your password.</p>
          <button disabled={busy} className="flex h-11 w-full items-center justify-center rounded-xl bg-maroon text-sm font-bold text-maroon-foreground disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send email verification'}</button>
        </form>
      )}

      {mode === 'verify' && (
        <form onSubmit={submitVerification} className="space-y-4 text-center">
          <div><Mail className="mx-auto h-8 w-8 text-primary" /><h2 className="mt-2 font-black">Verify your email</h2><p className="mt-1 text-xs text-muted-foreground">Enter the {auth.otpLength}-digit code sent to {signup.email}.</p></div>
          <InputOTP maxLength={auth.otpLength} value={otp} onChange={setOtp} inputMode="numeric"><InputOTPGroup className="mx-auto flex-wrap justify-center">{Array.from({ length: auth.otpLength }, (_, index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP>
          <button disabled={busy || otp.length !== auth.otpLength} className="flex h-11 w-full items-center justify-center rounded-xl bg-maroon text-sm font-bold text-maroon-foreground disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify and continue'}</button>
          <button type="button" disabled={resendSeconds > 0 || busy} onClick={resend} className="inline-flex items-center gap-1 text-xs font-bold text-primary disabled:text-muted-foreground"><RefreshCw className="h-3.5 w-3.5" />{resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Resend verification email'}</button>
        </form>
      )}

      {mode === 'forgot' && (
        <form onSubmit={submitForgot} className="space-y-3">
          <div className="text-center"><LockKeyhole className="mx-auto h-8 w-8 text-primary" /><h2 className="mt-2 font-black">Reset your password</h2><p className="mt-1 text-xs text-muted-foreground">Enter your email. For privacy, the response is the same whether or not an account exists.</p></div>
          <label className="block space-y-1"><span className="text-xs font-semibold">Email address</span><input className={fieldClass} type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <button disabled={busy} className="flex h-11 w-full items-center justify-center rounded-xl bg-maroon text-sm font-bold text-maroon-foreground disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send recovery email'}</button>
          <button type="button" onClick={() => setMode('login')} className="w-full text-xs font-semibold text-primary hover:underline">Back to sign in</button>
        </form>
      )}

      <p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-muted-foreground"><UserRound className="h-3 w-3" />Customer access is separate from team dashboard access.</p>
    </div>
  );
}
