import {createFileRoute,Link} from '@tanstack/react-router';
import {meta} from '@/lib/valrex';
import {useAuth} from '@/hooks/use-auth';
import {useFavourites,PageHeading,SignInPrompt,Loading,Empty} from '@/components/valrex/shared';
import {BusinessCard} from '@/components/valrex/business-card';
import {Button} from '@/components/ui/button';
export const Route=createFileRoute('/favourites')({head:()=>meta('Your favourites','Keep your favourite Nigerian businesses together and find them again whenever you need them.'),component:Favourites});
function Favourites(){const {user,ready}=useAuth();const q=useFavourites();return <><PageHeading eyebrow="Your little black book" title="Keep the good ones close." text="The businesses you love, all in one place. Saved to your account, wherever you go."/>{!ready?<Loading/>:!user?<SignInPrompt title="Your favourites, wherever you go." text="Sign in to save businesses and keep your local favourites close."/>:q.isPending?<Loading/>:q.isError?<div className="panel p-6"><p>Couldn’t load your favourites.</p><Button onClick={()=>q.refetch()} className="mt-4">Try again</Button></div>:q.data?.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{q.data.map(b=><BusinessCard key={b.id} business={b} ad={null}/>)}</div>:<><Empty title="A good find deserves a save" text="Tap the heart on any business to add it to your favourites."/><Button asChild className="mt-5"><Link to="/">Discover businesses</Link></Button></>}</>;}
