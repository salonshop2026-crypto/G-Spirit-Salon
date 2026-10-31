import { defineConfig, loadEnv } from "vite";
import apiHandler from './server-api/handler';
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: true, // Listen on all network interfaces
    port: 3000,
    strictPort: true, // Don't try to find another port if 5173 is in use
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  plugins: [react(), {
    name: 'salon-local-api',
    configureServer(server) {
      const env=loadEnv(server.config.mode,server.config.root,'');
      for(const key of ['SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','VITE_SUPABASE_URL','VITE_SUPABASE_ANON_KEY','CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET','API_ALLOWED_ORIGINS']) {
        if(process.env[key]===undefined&&env[key])process.env[key]=env[key];
      }
      server.middlewares.use((req,res,next)=>{
        const path=(req.url||'').split('?')[0];
        if(path==='/api/auth/me'||path==='/api/cloudinary/upload'||path==='/api/admin/crm-account')void apiHandler(req,res);
        else next();
      });
    },
  }],
  build: { manifest: true },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
