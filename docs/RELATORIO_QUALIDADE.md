# Relatório de qualidade: Oficina da Luta + HAZÁQ

Data: 23/12/2026 · Repositório: `meirelesnew/hazaq` · Site: https://meirelesnew.github.io/hazaq/

> "Qualidade significa fazer certo quando ninguém está olhando." (frase atribuída a Henry Ford)

Este relatório segue a lógica da linha de montagem de Ford: **cada peça deve sair certa da própria estação, sem depender de conserto no fim da linha**. Por isso olhamos o projeto como uma linha: entrada (cadastro), processamento (aprovação), saída (site) e controle (testes, avisos, relatórios).

---

## 1. Resumo para quem tem pouco tempo

| Medida | Antes da varredura | Depois |
|---|---|---|
| Código principal baixado na 1ª visita | 922 kB (272 kB comprimido) | **67 kB (20 kB comprimido)** |
| Logo carregada no carrossel | 213 kB | **20 kB** |
| Vulnerabilidades altas nos pacotes (`npm audit`) | 5 | **0** |
| Páginas de admin, vídeos, chat e fotos | no pacote da home | **carregam só quando abertas** |
| Vigilância automática (Dependabot, CodeQL, verificação em branches) | nenhuma | **configurada** |
| Lint e build | passam | passam |

**O que mais pesa e ainda depende de decisão:** (1) dados de saúde da matrícula passam por e-mail e serviço de terceiros; (2) as contas de administrador ainda precisam de verificação em duas etapas; (3) as regras do Firestore ainda não têm testes automáticos na `main`.

---

## 2. O que foi construído (a linha de montagem hoje)

1. **Matrícula online** (`public/matricula.html`), com envio por e-mail à academia.
2. **Vitrine de atletas** com aprovação do professor, login Google, LGPD e pedidos de privacidade.
3. **Foto de perfil** opcional, com autorização e moderação.
4. **Galeria de fotos de campeonato** enviada pelo atleta ou responsável, com aprovação.
5. **Carrossel** de fotos gerenciado pelo administrador.
6. **Vídeos de treino** (links do YouTube) gerenciados pelo administrador.
7. **SEO**: título, descrição, prévia no WhatsApp, dados das duas unidades, sitemap, Search Console (página inicial indexada).
8. **Google Analytics 4** com aviso de cookies (só mede quem aceita).
9. **Chat (etapa 1)**: cadastro de participantes com autorização do responsável e aprovação da equipe.

---

## 3. Achados da varredura (por prioridade, Pareto)

Legenda: **Corrigido** = já está no pacote desta entrega · **Pendente** = precisa de uma etapa própria.

| # | Achado | Gravidade | Situação |
|---|---|---|---|
| A | A matrícula envia **dados de saúde de menores** (condição, medicamento) por e-mail via FormSubmit, um serviço de terceiros. Dado de saúde é dado pessoal sensível na LGPD. | Alta | **Pendente.** Solução: guardar a matrícula no Firestore (só a equipe lê) e usar o e-mail só como aviso, sem dados sensíveis. |
| B | Contas de administrador sem verificação em duas etapas (Google, GitHub, Firebase). Quem invade essa conta controla o site e, no futuro, o chat. | Alta | **Pendente** (ação do dono, ~20 min). |
| C | Formulários públicos (aula experimental e pedidos de privacidade) sem App Check: um robô pode encher a caixa. | Média | **Pendente** (monitorar primeiro, depois ativar). |
| D | Regras do Firestore **sem testes automáticos na `main`**. A suíte de 441 linhas existe só na branch de auditoria. | Média | **Pendente.** Portar os testes e adaptar às regras atuais. |
| E | 5 vulnerabilidades altas em pacotes (`@grpc/grpc-js`, `websocket-driver`), herdadas do Firebase. | Média | **Corrigido** (`npm audit fix`, 0 restantes). Na prática, esses dois pacotes são de servidor e não vão no navegador. |
| F | Nenhum acompanhamento automático de dependências e de código. | Média | **Corrigido** (`dependabot.yml`, `codeql.yml`, `ci.yml`). |
| G | Pacote único de 922 kB: a 1ª visita baixava tudo, inclusive telas de admin. | Média | **Corrigido** (divisão em partes e carregamento sob demanda). |
| H | Perfil público mostra `ownerUid` e `approvedBy` (identificadores do Firebase). Baixo risco, mas desnecessário. | Baixa | **Pendente.** A branch de auditoria resolve com uma "projeção pública"; decidir se vale portar. |
| I | GitHub Pages não permite cabeçalhos de segurança (CSP, HSTS). | Baixa | **Pendente** (evolução: hospedagem com cabeçalhos, ver seção 7). |
| J | `App.tsx` com ~790 linhas e `AthleteForm.tsx` com ~680: difícil de manter. | Baixa | **Pendente** (refatorar em páginas menores). |
| K | A lista de atletas é lida inteira a cada visita, ao vivo. Passa a pesar por volta de 60 atletas com muitas visitas (ver seção 5). | Média no futuro | **Pendente** (limite e paginação quando chegar perto). |
| L | O deploy usa Node 22, e os pacotes do Firebase já pedem Node 24.12 ou mais. Funciona com aviso. | Baixa | **Pendente** (subir o deploy para Node 24 quando você quiser). |
| M | A branch `security/auditoria-firestore` tem 22 commits parados e divergentes da `main`. | Média | **Pendente** (decisão do dono: portar por partes). |

O que a varredura **não** achou: chaves ou segredos no histórico do Git, uso de `innerHTML`, `eval` ou `dangerouslySetInnerHTML`, links externos sem proteção, nem forma de um usuário se promover a administrador pelas regras de `users`.

---

## 4. Sitemap: o que sabemos e o que fazer

**O que está certo (verificado):** o arquivo abre em `https://meirelesnew.github.io/hazaq/sitemap.xml`, é um XML válido com 2 endereços, a propriedade está verificada e a página inicial **já está indexada** no Google.

**O que não consigo ver:** o motivo exato do "Não foi possível buscar" no Search Console, porque ele só aparece lá. **Nada indica erro seu.** Esse status é comum nos primeiros dias de um site novo, mesmo com o arquivo certo.

**Roteiro de conferência, em ordem:**
1. Espere 3 a 5 dias depois do envio e abra de novo o relatório **Sitemaps**.
2. Se persistir, no Search Console cole `https://meirelesnew.github.io/hazaq/sitemap.xml` em **Inspeção de URL** e use **Testar o URL publicado**. Ele diz se o Google consegue abrir o arquivo.
3. Abra `https://meirelesnew.github.io/robots.txt` (na raiz). Se der "404", está tudo bem. Se mostrar bloqueio, me avise.
4. Reenvie digitando o endereço completo do sitemap.
5. Peça a indexação de `matricula.html` (Inspeção de URL → Solicitar indexação).

**Importante:** o sitemap é um complemento. O Google já achou a página inicial e chega à matrícula pelo menu. Nesta entrega o `index.html` também passa a anunciar o sitemap.

---

## 5. Escala gratuita e segura (a pergunta do "tempo de conexão")

**O Firestore não cobra nem limita por tempo conectado.** O que ele conta são **operações**. No plano gratuito, por projeto: 1 GiB guardado, 50 mil leituras por dia, 20 mil gravações por dia e 20 mil exclusões por dia. A contagem zera por volta das 5h no horário de Brasília.

**Como o chat gasta:** cada mensagem enviada é **1 gravação** e **1 leitura para cada pessoa com o chat aberto**.

> leituras do dia ≈ mensagens × pessoas conectadas + (aberturas × 50 mensagens do histórico)

| Pessoas com o chat aberto | Mensagens por dia | Leituras do chat |
|---|---|---|
| 10 | 300 | ~3 mil + aberturas |
| 30 | 1.000 | ~30 mil + aberturas |
| 60 | 2.000 | ~120 mil, **estoura o limite** |

**O risco real:** o limite é **do projeto inteiro**. Se o chat gastar as 50 mil leituras, a vitrine e o carrossel também param até zerar. Por isso a regra de ouro é **o chat nunca pode gastar mais da metade do orçamento**.

**Como manter grátis e seguro (desenho do chat, etapas 2 a 4):**
1. **Uma única escuta** das últimas 50 mensagens, e não do histórico todo.
2. **Desligar a escuta** quando a aba fica escondida ou depois de 10 minutos sem mexer.
3. **Interruptor de emergência** (`chatSettings.aberto`): você ou o mestre fecham o chat com um toque, e as regras barram novas mensagens.
4. **Limite por mensagem** (tamanho máximo e intervalo mínimo entre mensagens).
5. **Sem apagamento automático grátis:** a exclusão automática (TTL) do Firestore exige faturamento ativado. A limpeza das mensagens com mais de 30 dias será feita por um botão da equipe.
6. **Se o uso crescer:** o chat vai para um **segundo projeto Firebase, também gratuito**. Assim ele nunca derruba o site, e as cotas ficam separadas.
7. **Sinais de alerta:** painel de **Uso** do Firebase acima de 60% das leituras por 3 dias seguidos, ou mais de 60 atletas aprovados.

**A vitrine também tem um gatilho:** hoje cada visita lê todos os atletas aprovados. Com 100 atletas e 500 visitas por dia, o limite de leituras acaba. Antes disso, limitar a lista e paginar.

---

## 6. Onde buscar mais "agentes" (ajudantes automáticos)

**Dentro do GitHub (grátis em repositório público):**
- **Dependabot** (alertas e atualizações de pacotes): configurado nesta entrega. Ative também **Settings → Code security → Dependabot alerts**.
- **CodeQL** (procura falhas no código): configurado nesta entrega.
- **Secret scanning** (avisa se alguma chave for enviada por engano): ligue em **Settings → Code security**.
- **GitHub Actions**: a verificação automática (`ci.yml`) já roda lint e build em todo pull request.
- **Marketplace de Actions** (https://github.com/marketplace?type=actions): procure "Lighthouse CI" (nota de desempenho, SEO e acessibilidade) e "Playwright" (teste do site como usuário). Entram na próxima fase.
- **Ferramentas do próprio Firebase**: Emulator Suite (testar regras sem risco) e o painel de Uso.

**Dentro do assistente (já usados nesta varredura):** revisão de segurança, revisão de código e cadeia de dependências. Estão disponíveis ainda: arquitetura de API, otimização de banco, especialista em React e guardião de código seguro.

---

## 7. Plano da linha de montagem (próximas estações)

Cada estação só termina quando o critério de "pronto" for atendido (nada de passar peça defeituosa adiante).

| Estação | O que fazer | Pronto quando |
|---|---|---|
| 1. Contas | Verificação em duas etapas no Google do admin, no GitHub e no Firebase; ligar Dependabot alerts e secret scanning | Os três logins pedem código ao entrar de um aparelho novo |
| 2. Testes das regras | Portar a suíte da branch de auditoria, adaptar às regras atuais (fotos, carrossel, vídeos, chat) e rodar com o Emulator | `npm test` passa e roda no `ci.yml` |
| 3. Matrícula segura | Guardar a matrícula no Firestore (só a equipe lê); e-mail só como aviso, sem dado de saúde | Nenhum dado de saúde sai do banco |
| 4. Chat, etapa 2 | Sala de mensagens, filtro de palavras, interruptor de emergência | Teste com 2 contas; escuta única e limite de tamanho |
| 5. Chat, etapa 3 | Denúncia, apagar, silenciar, bloquear e lista de palavras editável | Equipe resolve uma denúncia de ponta a ponta |
| 6. Chat, etapa 4 | Limpeza de 30 dias por botão e abertura ao público | 2FA do admin ligado e regras testadas |
| 7. App Check | Monitorar e depois ativar | Formulários públicos só aceitam pedidos do site |
| 8. Endereço | Escolher e migrar para o endereço final (repositório novo, organização ou domínio próprio) | Search Console e Analytics no endereço novo |
| 9. Hospedagem | Avaliar hospedagem com cabeçalhos de segurança (por exemplo, o Firebase Hosting, que costuma ter plano gratuito; confirmar os limites na hora) | CSP e HSTS ativos |
| 10. Código | Quebrar `App.tsx` e `AthleteForm.tsx` em partes menores | Nenhum arquivo acima de ~300 linhas |

---

## 8. Os princípios de Ford aplicados ao projeto

1. **Qualidade na origem.** Cada regra do Firestore valida o dado **no banco**, não só na tela. Se alguém burlar o site, o banco recusa.
2. **Dividir em tarefas pequenas.** Entregamos por etapas pequenas, cada uma testada antes da próxima (matrícula, SEO, vídeos, chat em quatro etapas).
3. **Padronizar.** Mesmo caminho para publicar: lint, build, regras, push. O `ci.yml` passa a conferir isso em toda mudança.
4. **Fluxo contínuo.** A publicação é automática (GitHub Actions). A divisão do pacote reduz o que o visitante baixa a cada atualização.
5. **Eliminar desperdício.** Arquivos duplicados removidos, logo de 213 kB para 20 kB, telas de admin fora da 1ª visita, logs fora do repositório.
6. **Servir o cliente.** O "cliente" é o aluno e a família: privacidade de menores, autorização do responsável e nada de dado sensível em lugar errado vêm antes de novidade.
7. **Melhoria contínua.** Este relatório vira rotina: a cada mês, rodar a varredura (lint, build, auditoria de pacotes, painel de uso) e atualizar a tabela da seção 3.

---

## 9. Decisões que dependem de você

1. Ligar a verificação em duas etapas nas três contas (estação 1).
2. Escolher o endereço final do site: renomear o repositório, criar uma organização ou comprar um domínio (`.com.br` custa cerca de R$ 40 por ano).
3. Portar ou não a "projeção pública" da branch de auditoria (achado H).
4. Subir o deploy para Node 24 (achado L).
5. Confirmar a ordem das estações acima.
