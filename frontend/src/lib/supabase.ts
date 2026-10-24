import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are missing. Running in local mock mode.'
  );
}

function createMockSupabaseClient() {
  const mockBaseClient = createClient('http://localhost', 'mock-anon-key');
  const createQueryBuilder = () => {
    const defaultResult = { data: [], error: null };
    const builder = Promise.resolve(defaultResult);
    let proxy: Promise<typeof defaultResult>;
    proxy = new Proxy(builder, {
      get(target, prop) {
        if (prop in target) {
          const value: unknown = Reflect.get(target, prop, target);
          return typeof value === 'function' ? value.bind(target) : value;
        }
        return (..._args: unknown[]) => {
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

  const mockAuth = {
      signUp: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      verifyOtp: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      resend: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      signOut: () => Promise.resolve({ error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      resetPasswordForEmail: () => Promise.resolve({ data: null, error: null }),
      updateUser: () => Promise.resolve({ data: { user: null }, error: null }),
  };
  const mockStorage = {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
        download: () => Promise.resolve({ data: null, error: null }),
        remove: () => Promise.resolve({ data: null, error: null }),
      }),
  };

  return new Proxy(mockBaseClient, {
    get(target, prop, receiver) {
      if (prop === 'from') return () => createQueryBuilder();
      if (prop === 'rpc') return () => Promise.resolve({ data: null, error: null });
      if (prop === 'channel') return () => mockChannel;
      if (prop === 'removeChannel') return () => Promise.resolve('ok');
      if (prop === 'auth') return mockAuth;
      if (prop === 'storage') return mockStorage;
      return Reflect.get(target, prop, receiver);
    },
  });
}

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockSupabaseClient();
