# Painel de Contas: nuvem e avisos

## 1. Criar o projeto
1. Crie uma conta em supabase.com e um projeto novo (plano gratuito).
2. Em **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication > URL Configuration**, coloque em **Site URL** o endereço onde o app está publicado (https) e adicione o mesmo em **Redirect URLs**.
4. Em **Project Settings > API**, copie a **Project URL** e a **anon public key** para o `config.js`.

## 2. Publicar o app
Envie a pasta inteira para um serviço com HTTPS (GitHub Pages, Netlify ou Vercel). Sem HTTPS, o login e os avisos não funcionam.

## 3. Avisos no celular (opcional)
1. No computador, rode `npx web-push generate-vapid-keys` e guarde as duas chaves. Coloque a **pública** no `config.js` (vapidPublicKey).
2. Instale a CLI do Supabase e, dentro da pasta do projeto:
   - `supabase login`
   - `supabase link --project-ref SEU_REF`
   - `supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:seu@email.com`
   - `supabase functions deploy avisos`
3. Em **SQL Editor**, cole `supabase/cron.sql`, troque `SEU-PROJETO` e `SUA_CHAVE_ANON` e clique em **Run**. Os avisos saem todo dia às 8h (Brasília).

## 4. Usar
Abra o app publicado, toque em **Enviar link de acesso** e confirme pelo link que chega no e-mail. Depois toque em **Ativar** em "Avisos no celular".
No iPhone, o app precisa estar instalado na Tela de Início (iOS 16.4 ou mais novo).

## Como a sincronização funciona
- O app sempre funciona sem internet. O que você muda é enviado quando a conexão volta.
- Atualiza sozinho a cada 60 segundos e ao voltar para o app. Não é em tempo real.
- Se a mesma conta for editada em dois aparelhos ao mesmo tempo, vale a última alteração enviada.
- Ao sair da conta, os dados somem do aparelho, mas continuam na nuvem.
