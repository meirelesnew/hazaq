# Ordem de trabalho: site Oficina da Luta + HAZÁQ

Atualizado em 23/12/2026. Relatório completo: [`docs/RELATORIO_QUALIDADE.md`](docs/RELATORIO_QUALIDADE.md).

## Projeto

- **Objetivo:** site da academia que divulga a história de cada atleta e capta novos alunos.
- **Stack:** React 19 + TypeScript + Vite, Firebase (login Google + Firestore), GitHub Pages, GitHub Actions.
- **Site:** https://meirelesnew.github.io/hazaq/ · **Repositório:** https://github.com/meirelesnew/hazaq
- **E-mail da academia (recebe as matrículas):** academiaoficinadaluta@gmail.com
- **Unidades:** Campos Elíseos (Rua Natal, 23 - Vila Actura) e Jardim Primavera (Rua Agostinho de Oliveira, 609).

## Concluído

- [x] Limpeza do repositório (arquivos duplicados removidos)
- [x] Formulário de matrícula (e-mail da academia, campo Turno)
- [x] Aba Matrícula no menu
- [x] Foto de perfil opcional com autorização e moderação
- [x] Galeria de fotos de campeonato (fixa e enviada pelo atleta, com aprovação)
- [x] Carrossel só com fotos, gerenciado pelo administrador
- [x] Vídeos de treino (links do YouTube) gerenciados pelo administrador
- [x] SEO: título, descrição, prévia no WhatsApp, dados das duas unidades, sitemap
- [x] Search Console verificado e página inicial indexada
- [x] Google Analytics 4 com aviso de cookies
- [x] Chat etapa 1: cadastro, autorização do responsável e aprovação
- [x] Páginas de SEO por modalidade (Jiu-Jitsu, Grappling, Muay Thai), equipe e idades das turmas nas páginas
- [x] Páginas de SEO por unidade (Campos Elíseos e Jardim Primavera), geradas no build a partir de `src/data/horarios.ts` (`scripts/paginas-seo.ts`), com sitemap automático
- [x] Varredura geral: desempenho (922 kB para 67 kB de código inicial), pacotes sem vulnerabilidades, Dependabot, CodeQL e verificação automática

## Próximas estações (ordem de execução)

1. [ ] **Contas:** verificação em duas etapas (Google do admin, GitHub, Firebase); ligar Dependabot alerts e secret scanning
2. [ ] **Testes das regras do Firestore** (portar da branch `security/auditoria-firestore`) e rodar no CI
3. [ ] **Matrícula segura:** guardar no Firestore (só a equipe lê); e-mail só como aviso, sem dado de saúde
4. [ ] **Chat etapa 2:** sala de mensagens, filtro de palavras, interruptor de emergência
5. [ ] **Chat etapa 3:** denúncia, apagar, silenciar, bloquear, lista de palavras editável
6. [ ] **Chat etapa 4:** limpeza de 30 dias e abertura ao público (só com 2FA do admin ligado)
7. [ ] **App Check** (monitorar e depois ativar)
8. [ ] **Endereço final do site** (repositório novo, organização ou domínio próprio) e migração
9. [ ] Cadastrar o Arthur "Batatinha" (precisa da autorização escrita do responsável)
10. [ ] Perfil da Empresa no Google (Maps e busca local): um por unidade
10b. [ ] Pedir a indexação das 5 páginas de SEO no Search Console (2 unidades e 3 modalidades)
11. [ ] Refatorar `App.tsx` e `AthleteForm.tsx` em partes menores

## Gatilhos de escala (plano gratuito do Firebase)

- Painel de **Uso** acima de 60% das leituras por 3 dias seguidos.
- Mais de **60 atletas aprovados**: limitar e paginar a vitrine.
- Chat com muito uso: mover o chat para um **segundo projeto Firebase gratuito**.

## Riscos abertos

- Dados de saúde da matrícula passam por e-mail e serviço de terceiros (estação 3).
- Contas de administrador sem verificação em duas etapas (estação 1).
- Branch `security/auditoria-firestore` divergente da `main`: portar por partes.
