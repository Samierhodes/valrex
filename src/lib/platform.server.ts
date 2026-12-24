import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { Business } from './valrex';
export function publicClient() {
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 return createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(headers.get('Authorization')===`Bearer ${key}`&&key.startsWith('sb_'))headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
}
export async function logo(client:SupabaseClient<Database>,business:Business):Promise<Business> {
 if(!business.logo_path) return business;
 const {data}=await client.storage.from('business-logos').createSignedUrl(business.logo_path,3600);
 return data ? {...business,logo_url:data.signedUrl}:business;
}
export function dbError(error:unknown) { if(error) throw new Error('We couldn’t save or load this information. Please try again.'); }
export async function ownedBusiness(client:SupabaseClient<Database>,userId:string) {
 const {data,error}=await client.from('businesses').select('*').eq('owner_id',userId).maybeSingle();dbError(error);if(!data)throw new Error('Register your business first.');return data;
}
