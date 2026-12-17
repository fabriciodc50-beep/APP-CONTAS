// Edge Function: envia avisos de contas que vencem hoje, amanhã ou estão atrasadas.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT")!,
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

// Brasília é UTC-3 o ano todo (sem horário de verão desde 2019).
const dia = (n: number) => new Date(Date.now() - 3 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const hoje = dia(0);
const amanha = dia(1);

Deno.serve(async () => {
  const { data: contas, error } = await sb.from("contas").select("user_id,data").eq("deleted", false);
  if (error) return new Response(error.message, { status: 500 });

  const porUsuario = new Map<string, any[]>();
  for (const r of contas ?? []) {
    const c = r.data;
    if (!c || c.pago || !c.d || c.d > amanha) continue;
    if (!porUsuario.has(r.user_id)) porUsuario.set(r.user_id, []);
    porUsuario.get(r.user_id)!.push(c);
  }

  const { data: subs } = await sb.from("push_subs").select("endpoint,user_id,sub");
  let enviados = 0;
  for (const s of subs ?? []) {
    const lista = porUsuario.get(s.user_id);
    if (!lista?.length) continue;
    const atrasadas = lista.filter((c) => c.d < hoje);
    const hojeL = lista.filter((c) => c.d === hoje);
    const amanhaL = lista.filter((c) => c.d === amanha);
    const partes: string[] = [];
    if (atrasadas.length) partes.push(`${atrasadas.length} atrasada(s)`);
    if (hojeL.length) partes.push(`vence hoje: ${hojeL.map((c) => c.t).join(", ")}`);
    if (amanhaL.length) partes.push(`vence amanhã: ${amanhaL.map((c) => c.t).join(", ")}`);
    try {
      await webpush.sendNotification(s.sub, JSON.stringify({ title: "Painel de Contas", body: partes.join(" · ") }));
      enviados++;
    } catch (e: any) {
      // assinatura expirada: remove para não tentar de novo
      if (e.statusCode === 404 || e.statusCode === 410) {
        await sb.from("push_subs").delete().eq("endpoint", s.endpoint);
      }
    }
  }
  return new Response(JSON.stringify({ enviados }), { headers: { "Content-Type": "application/json" } });
});
