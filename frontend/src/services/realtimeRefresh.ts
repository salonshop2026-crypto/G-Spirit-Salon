import {supabase,isSupabaseConfigured} from '@/lib/supabase';
/** Coalesce row bursts, resync after reconnect, and never overlap refreshes. */
export function subscribeTableRefresh(tables:string[],refresh:()=>unknown):()=>void {
  if(!isSupabaseConfigured)return()=>{};
  let active=true,running=false,dirty=false,timer:ReturnType<typeof setTimeout>|undefined;
  const run=async()=>{timer=undefined;if(!active)return;if(running){dirty=true;return;}running=true;try{await refresh();}catch(error){console.warn('Realtime refresh failed; retry on reconnect or focus.',error);}finally{running=false;if(active&&dirty){dirty=false;schedule();}}};
  const schedule=()=>{if(!active)return;if(timer)clearTimeout(timer);timer=setTimeout(run,150);};
  let channel=supabase.channel('refresh-'+tables.join('-')+'-'+Math.random().toString(36).slice(2));
  for(const table of tables)channel=channel.on('postgres_changes',{event:'*',schema:'public',table},schedule);
  channel.subscribe(status=>{if(status==='SUBSCRIBED')schedule();});
  if(typeof window!=='undefined'){window.addEventListener('focus',schedule);window.addEventListener('online',schedule);}
  return()=>{active=false;if(timer)clearTimeout(timer);if(typeof window!=='undefined'){window.removeEventListener('focus',schedule);window.removeEventListener('online',schedule);}void supabase.removeChannel(channel);};
}
