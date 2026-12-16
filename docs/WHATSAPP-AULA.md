# Solicitação de aula experimental pelo WhatsApp

O formulário grava a solicitação no Firestore (quando Firebase está configurado) e então abre o WhatsApp da Oficina da Luta com uma mensagem pré-preenchida para o visitante enviar. O site não consegue disparar uma mensagem silenciosa/automática dentro do WhatsApp do usuário: a pessoa ainda precisa tocar em **Enviar** no aplicativo.

Número da Oficina da Luta (vale para as duas unidades): **(21) 97925-0406**. Link utilizado: `https://wa.me/5521979250406`.

O número fica em um único lugar, `src/lib/whatsapp.ts` (`WHATSAPP_NUMBER`). O link do `wa.me` usa só dígitos: 55 + DDD + celular (13 dígitos).

Como o fluxo funciona:
1. No clique em enviar, a aba do WhatsApp é aberta na hora (depois de uma espera por rede, o Safari/iPhone bloquearia).
2. A solicitação é gravada no Firestore. Se a gravação falhar, o WhatsApp abre mesmo assim e a tela avisa que o pedido não foi registrado no site.
3. A aba é enviada para o WhatsApp com a mensagem pronta. Se o navegador bloquear a aba, a tela de confirmação mostra o botão "Abrir WhatsApp da Oficina".
