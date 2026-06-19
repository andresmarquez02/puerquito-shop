// Supabase Edge Function — limpia products_cache expirado.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const { error, count } = await supabase
    .from('products_cache')
    .delete({ count: 'exact' })
    .lt('expires_at', new Date().toISOString());
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  return Response.json({ ok: true, deleted: count });
});
