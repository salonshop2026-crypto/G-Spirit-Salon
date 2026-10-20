import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Phone, RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (phone: string) => void;
  title?: string;
  description?: string;
}

export function CustomerAuthModal({
  isOpen,
  onClose,
  onSuccess,
  title = "Sign In to Save",
  description = "Verify your mobile number with a quick OTP to save and sync your favorite looks."
}: CustomerAuthModalProps) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('123456');
  const [resendTimer, setResendTimer] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  useEffect(() => {
    if (isOpen) {
      setStep('phone');
      setPhone('');
      setOtp('');
      setIsVerifying(false);
    }
  }, [isOpen]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    // Standard demo OTP 123456
    const code = '123456';
    setGeneratedOtp(code);
    setStep('otp');
    setResendTimer(30);

    toast.success(`Verification OTP sent to +91 ${cleanPhone}`, {
      description: `For demo verification: Your OTP is ${code}`,
      duration: 6000
    });
  };

  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    const cleanPhone = phone.replace(/\D/g, '');
    const code = '123456';
    setGeneratedOtp(code);
    setResendTimer(30);
    toast.success(`New OTP sent to +91 ${cleanPhone}`, {
      description: `Your OTP is ${code}`
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      toast.error('Please enter the complete 6-digit OTP.');
      return;
    }

    setIsVerifying(true);

    setTimeout(() => {
      if (otp === generatedOtp || otp === '123456') {
        const cleanPhone = phone.replace(/\D/g, '');
        localStorage.setItem('enrich_customer_phone', cleanPhone);
        window.dispatchEvent(new CustomEvent('saloniq_customer_auth', { detail: { phone: cleanPhone } }));
        toast.success(`Verified successfully! Welcome, +91 ${cleanPhone}`);
        onSuccess(cleanPhone);
        onClose();
      } else {
        toast.error('Invalid OTP. Please enter the correct 6-digit code or use 123456.');
      }
      setIsVerifying(false);
    }, 400);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[420px] rounded-3xl p-6 bg-card border border-border shadow-2xl">
        <DialogHeader className="text-center sm:text-left space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 p-0.5 shadow-md flex items-center justify-center font-black text-slate-950 text-xl mx-auto sm:mx-0">
            <Sparkles className="h-6 w-6 text-slate-950" />
          </div>
          <DialogTitle className="text-xl font-black tracking-tight text-foreground">
            {step === 'phone' ? title : 'Enter Verification Code'}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            {step === 'phone' 
              ? description 
              : `We sent a 6-digit verification code to +91 ${phone.replace(/\D/g, '')}. Enter it below.`}
          </DialogDescription>
        </DialogHeader>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Mobile Number</label>
              <div className="flex h-12 items-center gap-2 rounded-2xl bg-muted px-4 border border-border focus-within:border-primary transition-colors">
                <span className="text-sm font-bold text-muted-foreground">+91</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  maxLength={10}
                  autoFocus
                  required
                  className="w-full bg-transparent outline-none text-sm font-semibold tracking-wide placeholder:text-muted-foreground/60 text-foreground"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-primary/5 p-2.5 rounded-xl border border-primary/10">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>We'll send a 6-digit OTP for secure authentication.</span>
            </div>

            <Button
              type="submit"
              className="w-full h-11 rounded-2xl bg-primary text-primary-foreground font-bold shadow-md hover:opacity-95 text-sm"
            >
              Get Verification Code
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-4 space-y-5">
            <div className="flex flex-col items-center justify-center space-y-3">
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={(val) => setOtp(val)}
                autoFocus
              >
                <InputOTPGroup className="gap-2">
                  <InputOTPSlot index={0} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={1} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={2} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={3} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={4} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={5} className="rounded-xl border h-11 w-11 text-base font-bold" />
                </InputOTPGroup>
              </InputOTP>

              <div className="text-center text-xs">
                {resendTimer > 0 ? (
                  <span className="text-muted-foreground">
                    Resend code in <strong className="text-foreground">{resendTimer}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-primary hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <RefreshCw className="h-3 w-3" /> Resend OTP
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-muted-foreground hover:text-foreground font-medium underline"
              >
                Change mobile number
              </button>
              <span className="text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md font-mono">
                OTP: 123456
              </span>
            </div>

            <Button
              type="submit"
              disabled={otp.length < 6 || isVerifying}
              className="w-full h-11 rounded-2xl bg-primary text-primary-foreground font-bold shadow-md hover:opacity-95 text-sm"
            >
              {isVerifying ? 'Verifying...' : 'Verify & Continue'}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
export default CustomerAuthModal;
