-- Avisos diários às 8h (horário de Brasília = 11h UTC).
-- Troque SEU-PROJETO e SUA_CHAVE_ANON antes de rodar.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('avisos-diarios', '0 11 * * *', $$
  select net.http_post(
    url := 'https://SEU-PROJETO.supabase.co/functions/v1/avisos',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer SUA_CHAVE_ANON')
  );
$$);
