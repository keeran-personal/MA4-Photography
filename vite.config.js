import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handle } from './server/logic.js';
export default defineConfig(({mode})=>({
  plugins:[react(),{name:'ma4-local-cloud-api',configureServer(server){
    const env=loadEnv(mode,process.cwd(),'');for(const k of ['B2_KEY_ID','B2_APPLICATION_KEY','B2_BUCKET','B2_BUCKET_ID','B2_ENDPOINT','ADMIN_PASSKEY','SESSION_SECRET'])if(env[k]&&!process.env[k])process.env[k]=env[k];
    server.middlewares.use(async(req,res,next)=>{if(!req.url?.startsWith('/api/cloud?'))return next();
      try { let body='';for await(const chunk of req){body+=chunk;if(body.length>100000)throw Error('Request too large');}req.body=body?JSON.parse(body):{};
        res.status=code=>{res.statusCode=code;return res;};res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));};await handle(req,res);
      }catch{res.statusCode=400;res.end('Invalid API request');}
    });
  }}],server:{port:5173,strictPort:true}
}));
