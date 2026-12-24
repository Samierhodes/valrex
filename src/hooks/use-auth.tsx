import { createContext,useContext,useEffect,useState,type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
const AuthContext=createContext<{user:User|null;ready:boolean;openAuth:()=>void;closeAuth:()=>void;authOpen:boolean}>({user:null,ready:false,openAuth:()=>{},closeAuth:()=>{},authOpen:false});
export function AuthProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const [authOpen,setOpen]=useState(false);const qc=useQueryClient();
 useEffect(()=>{let active=true;const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(active){setUser(session?.user??null);setReady(true);qc.removeQueries({queryKey:['dashboard']});qc.removeQueries({queryKey:['favourites']});}});supabase.auth.getUser().then(({data})=>{if(active){setUser(data.user);setReady(true);}}).catch(()=>{if(active)setReady(true);});return()=>{active=false;subscription.unsubscribe();};},[qc]);
 return <AuthContext.Provider value={{user,ready,openAuth:()=>setOpen(true),closeAuth:()=>setOpen(false),authOpen}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
