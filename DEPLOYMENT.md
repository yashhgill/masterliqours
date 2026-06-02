
# Master Liqours Deployment

Recommended setup:

1. Frontend: Netlify
   - Connect GitHub repo: yashhgill/masterliqours
   - Build base: frontend
   - Build command: npm run build
   - Publish directory: frontend/dist
   - Environment variables:
     - VITE_SUPABASE_URL
     - VITE_SUPABASE_ANON_KEY
     - VITE_API_URL=https://<your-backend-host>

2. Backend: Render
   - Connect the same GitHub repo
   - Use render.yaml or create a Web Service manually
   - Root directory: backend
   - Build command: npm install
   - Start command: npm start
   - Health check: /health
   - Environment variables:
     - FRONTEND_URL=https://masterliqours.my
     - SUPABASE_URL
     - SUPABASE_SERVICE_KEY
     - GROQ_API_KEY
     - GROQ_MODEL=llama-3.3-70b-versatile
     - RESEND_API_KEY
     - WHATSAPP_TOKEN

3. Domain: masterliqours.my
   - Point the apex/root domain to Netlify using Netlify DNS, or add Netlify's required A/CNAME records at your registrar.
   - Add www.masterliqours.my as an alias and redirect it to masterliqours.my.
   - In Supabase Auth settings, add:
     - Site URL: https://masterliqours.my
     - Redirect URL: https://masterliqours.my/auth/callback
   - Enable Google provider in Supabase Auth and add the Google OAuth client credentials.

4. After backend deploy:
   - Update Netlify VITE_API_URL to the Render backend URL.
   - Update backend FRONTEND_URL to https://masterliqours.my.
   - Redeploy both services.
