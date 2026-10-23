import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are missing. Running in local mock mode.'
  );
}

function createMockSupabaseClient(): any {
  const createQueryBuilder = () => {
    const defaultResult = { data: [], error: null };
    const builder: any = {
      then(onfulfilled?: any, onrejected?: any) {
        return Promise.resolve(defaultResult).then(onfulfilled, onrejected);
      },
      catch(onrejected?: any) {
        return Promise.resolve(defaultResult).catch(onrejected);
      },
      finally(onfinally?: any) {
        return Promise.resolve(defaultResult).finally(onfinally);
      },
    };

    const proxy: any = new Proxy(builder, {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (prop === 'then' || prop === 'catch' || prop === 'finally') {
          return target[prop];
        }
        return (..._args: any[]) => {
          if (prop === 'single' || prop === 'maybeSingle') {
            return Promise.resolve({ data: null, error: null });
          }
          return proxy;
        };
      },
    });

    return proxy;
  };

  const mockChannel = {
    on: function () { return this; },
    subscribe: function () { return this; },
    unsubscribe: () => {},
  };

  return {
    from: () => createQueryBuilder(),
    rpc: () => Promise.resolve({ data: null, error: null }),
    channel: () => mockChannel,
    removeChannel: () => Promise.resolve('ok'),
    auth: {
      signUp: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      signOut: () => Promise.resolve({ error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      resetPasswordForEmail: () => Promise.resolve({ data: null, error: null }),
      updateUser: () => Promise.resolve({ data: { user: null }, error: null }),
    },
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
        download: () => Promise.resolve({ data: null, error: null }),
        remove: () => Promise.resolve({ data: null, error: null }),
      }),
    },
  };
}

export const supabase: SupabaseClient<any, any, any> = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (createMockSupabaseClient() as any);
