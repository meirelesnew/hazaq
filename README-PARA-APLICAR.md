# Atualização Oficina da Luta + HAZÁQ

Pacote para copiar na raiz do projeto Hazaq. Ele não contém `node_modules`, `.env`, credenciais Firebase nem dados privados do Firestore.

**Importante:** o repositório GitHub recebeu alterações parciais nesta tentativa. Antes de publicar, aplique este pacote localmente e confira que todos os arquivos citados aparecem no `git status`; só então faça commit/push. Não deixe o deploy parcial atual ativo se o build estiver falhando.

## Aplicar com PowerShell

1. Faça backup da pasta do projeto.
2. Extraia o conteúdo de `hazaq-package` na raiz do repositório local, mantendo as pastas `src`, `public` e `docs`.
3. Antes de subir, rode:

```powershell
git status --short
npm run build
npm run lint
```

Se build e lint passarem, rode:

```powershell
git add src public index.html docs
git status --short
git commit -m "feat: horarios, marcas parceiras e WhatsApp"
git push
```

Depois aguarde o workflow do GitHub Actions ficar verde. Não publique regras do Firestore para esta atualização: ela não altera as regras nem os dados do banco.

## Incluído

- Marca Oficina da Luta em destaque, HAZÁQ apresentada como parceira.
- Horários e modalidades conforme cartazes enviados; preços incluídos apenas em Jardim Primavera, onde aparecem no cartaz.
- Formulário de aula experimental: grava no Firestore quando configurado e abre WhatsApp com mensagem preenchida para o número informado. O usuário ainda precisa tocar em Enviar dentro do WhatsApp; não há disparo silencioso.
- Rascunho de portfólio de Arthur em `docs/`; não é inserido no site nem no Firestore. Arthur é menor: não publicar perfil ou imagem antes da autorização do responsável e conferência da equipe.
- Logo Oficina da Luta extraída provisoriamente do cartaz enviado (278×278). Substitua `public/oficina-da-luta.png` pelo arquivo PNG/SVG original quando estiver disponível.

## Revisão dos dados

Você confirmou em 10/12/2026 que horários e preços estão atualizados. Confirme novamente com a equipe se houver alterações futuras. Endereço detalhado só é exibido para Jardim Primavera conforme o cartaz. O telefone do WhatsApp no fluxo de aula é `(21) 97925-0406` (as duas unidades), definido em `src/lib/whatsapp.ts`.
