import {createFileRoute} from '@tanstack/react-router';
import {AuthForm} from '@/components/valrex/auth-form';
import {meta} from '@/lib/valrex';
export const Route=createFileRoute('/auth')({head:()=>meta('Join the community','Sign in or create a Valrex account to save businesses and grow your own.'),component:Auth});
function Auth(){return <div className="panel mx-auto max-w-md p-7"><h1 className="mb-2 text-2xl font-bold">Your business belongs here.</h1><p className="mb-6 text-sm text-muted-foreground">Discover, connect, and grow with Valrex.</p><AuthForm/></div>;}
