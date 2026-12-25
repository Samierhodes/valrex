import {useState} from 'react';
import {useNavigate} from '@tanstack/react-router';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {supabase} from '@/integrations/supabase/client';
import {lovable} from '@/integrations/lovable';
import {useAuth} from '@/hooks/use-auth';
import {LoaderCircle,Mail,ArrowRight} from 'lucide-react';
import {z} from 'zod';

export function AuthForm(){
  const [mode,setMode]=
    useState<'login'|'signup'|'forgot'>('login');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const auth=useAuth();
  const nav=useNavigate();

  async function social(provider:'google'){
    setBusy(true);
    setError('');
    try{
      const result=await lovable.auth.signInWithOAuth(
        provider,
        {redirect_uri:window.location.origin}
      );
      if(result.error)throw result.error;
      if(!result.redirected){
        auth.closeAuth();
        void nav({to:'/dashboard'});
      }
    }catch{
      setError('Sign-in couldn’t finish. Please try again.');
    }finally{
      setBusy(false);
    }
  }

  async function submit(e:React.FormEvent){
    e.preventDefault();
    setError('');
    setMessage('');
    const parsed=z.object({
      email:z.email(),
      password:mode==='forgot'
        ?z.string()
        :z.string().min(8,'Use at least 8 characters')
    }).safeParse({email,password});
    if(!parsed.success){
      setError(
        parsed.error.issues[0]?.message??'Check your details.'
      );
      return;
    }
    setBusy(true);
    try{
      if(mode==='forgot'){
        const {error:e}=
          await supabase.auth.resetPasswordForEmail(email,{
            redirectTo:
              `${window.location.origin}/reset-password`
          });
        if(e)throw e;
        setMessage('Check your email for a password-reset link.');
      }else if(mode==='signup'){
        const {data,error:e}=await supabase.auth.signUp({
          email,
          password,
          options:{emailRedirectTo:window.location.origin}
        });
        if(e)throw e;
        if(!data.session){
          setMessage(
            'Check your email and confirm your account before signing in.'
          );
        }else{
          auth.closeAuth();
          void nav({to:'/dashboard'});
        }
      }else{
        const {error:e}=
          await supabase.auth.signInWithPassword({email,password});
        if(e)throw e;
        auth.closeAuth();
        void nav({to:'/dashboard'});
      }
    }catch(e){
      setError(
        e instanceof Error?e.message:'Please try again.'
      );
    }finally{
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex rounded-full border border-border p-1">
        {(['login','signup'] as const).map(v=>
          <button type="button" key={v}
            onClick={()=>{setMode(v);setError('');setMessage('');}}
            className={`flex-1 rounded-full py-2 text-sm ${
              mode===v
                ?'bg-primary text-primary-foreground'
                :'text-muted-foreground hover:bg-accent'
            }`}>
            {v==='login'?'Sign in':'Create account'}
          </button>
        )}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm">
          Email address
          <input className="field mt-2" type="email"
            autoComplete="email" required value={email}
            onChange={e=>setEmail(e.target.value)}
            placeholder="you@example.com"/>
        </label>
        {mode!=='forgot'&&
          <label className="block text-sm">
            Password
            <input className="field mt-2" type="password"
              autoComplete={
                mode==='signup'?'new-password':'current-password'
              }
              required minLength={8} value={password}
              onChange={e=>setPassword(e.target.value)}
              placeholder="At least 8 characters"/>
          </label>}
        {mode==='login'&&
          <button type="button"
            className="rounded-full px-2 py-1 text-xs text-primary hover:bg-accent"
            onClick={()=>setMode('forgot')}>
            Forgot password?
          </button>}
        {error&&
          <p role="alert" className="text-sm text-primary">
            {error}
          </p>}
        {message&&
          <p role="status"
            className="rounded-xl bg-accent p-3 text-sm text-primary">
            {message}
          </p>}
        <Button disabled={busy} className="h-11 w-full" type="submit">
          {busy?<LoaderCircle className="animate-spin"/>:<Mail/>}
          {mode==='forgot'
            ?'Send reset link'
            :mode==='signup'?'Create your account':'Sign in'}
          <ArrowRight/>
        </Button>
      </form>
      {mode!=='forgot'&&<>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border"/>
          or continue with
          <span className="h-px flex-1 bg-border"/>
        </div>
        <div className="grid gap-3">
          <Button className="google-button h-11 w-full"
            variant="outline" disabled={busy}
            onClick={()=>social('google')}>
            <svg aria-hidden="true" className="size-[18px]"
              viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            Continue with Google
          </Button>
        </div>
      </>}
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Your next customer could be right around the corner.
      </p>
    </div>
  );
}

export function AuthDialog(){
  const auth=useAuth();
  return (
    <Dialog open={auth.authOpen}
      onOpenChange={v=>{if(!v)auth.closeAuth();}}>
      <DialogContent className="rounded-2xl border-primary/20">
        <DialogTitle className="text-2xl">
          Your business belongs here.
        </DialogTitle>
        <DialogDescription>
          Join the community. Discover, connect, and grow with Valrex.
        </DialogDescription>
        <AuthForm/>
      </DialogContent>
    </Dialog>
  );
}
