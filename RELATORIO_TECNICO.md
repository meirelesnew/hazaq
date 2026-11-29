# Relatório Técnico — HAZÁQ C.E/JP (Academia de Jiu-Jitsu)

## 1. Visão Geral do Projeto
Aplicação web desenvolvida em **React + TypeScript + Vite** para a **HAZÁQ C.E/JP — Academia de Jiu-Jitsu**, com foco nas unidades de **Campos Elíseos** e **Jardim Primavera**, equipe técnica (**Prof. Antônio César**, **Prof. César** e **Prof. Ezequiel**), identidade oficial (**ATITUDE | VONTADE | DISCIPLINA**) e canais associados (`@hazaq_jiujitsu` e `@hazaqc.e`).

### Objetivos principais
- Captar solicitações de aulas experimentais e contato com aceite LGPD explícito.
- Exibir vitrine pública de histórias e conquistas de alunos autorizados, com filtros e visão detalhada.
- Aplicar governança de dados conforme a LGPD, incluindo fluxo de responsáveis legais para menores de idade e moderação antes da publicação.

---

## 2. Arquitetura e Stack
- **Frontend:** React + TypeScript (`verbatimModuleSyntax` ativo, exigindo `import type` para tipos).
- **Bundler / Dev Server:** Vite (`tsc -b && vite build`).
- **Estilização:** CSS puro em `src/styles/theme.css` com variáveis CSS (`#0c0c0f`, `#141418`, `#b91c1c`, `#eab308`).

### Estrutura de arquivos relevantes
- `src/types/aluno.ts` — Definições de tipos (`StudentProfile`, `UserRole`, marcos de evolução, status de moderação e consentimento).
- `src/data/mockAlunos.ts` — Dados iniciais (`INITIAL_STUDENTS`) cobrindo perfis aprovados, menor de idade com responsável legal e item aguardando aprovação.
- `src/components/Header.tsx` — Navegação principal e alternância para Área do Aluno/Responsável e Painel de Moderação.
- `src/components/StudentCard.tsx` — Cartão resumido na vitrine (com suporte a avatar/iniciais quando `useAvatarInsteadOfPhoto` está ativo).
- `src/components/StudentProfileView.tsx` — Visualização completa da história, objetivos, linha do tempo autorizada e depoimentos.
- `src/components/ConsentCheckbox.tsx` — Componente de aceite LGPD (adaptado ao fluxo de responsável legal quando menor de idade).
- `src/components/ModerationQueue.tsx` — Fila de moderação por perfil (`professor` da turma ou `admin`), exigindo aprovação de 1 avaliador após consentimento válido.
- `src/App.tsx` — Roteamento por estado, filtros da vitrine, formulário de aula experimental/contato e solicitações de privacidade (ocultar/excluir).
- `src/styles/theme.css` — Tema visual escuro com detalhes em vermelho e dourado.

---

## 3. Governança de Dados, LGPD e Moderação
- **Separação público vs. privado:** Dados sensíveis (saúde, lesões, medidas/peso, idade exata, documentos e contatos privados) não são exibidos por padrão na vitrine pública.
- **Menores de idade:** Exigem identificação/aprovação do responsável legal antes da publicação.
- **Controle do titular/responsável:** Possibilidade de optar por apelido/avatar em vez de foto e solicitar ocultação ou remoção de registro.
- **Aprovação editorial:** Perfis só entram na vitrine pública quando possuem consentimento LGPD aceito e status `aprovado` por avaliador autorizado (professor da turma do aluno ou ADM).

---

## 4. Validação Realizada
- Verificação estática de tipos: `npx tsc --noEmit` sem erros.
- Build de produção: `npm run build` (`tsc -b && vite build`) concluído com sucesso gerando `dist/`.
- Testes manuais de navegação, filtragem, aceite LGPD, formulário de aula experimental, ocultação/exclusão e fila de moderação em ambiente local.

---

## 5. Pendências e Próximos Passos para Produção
1. **Persistência real (Backend / Banco de Dados):** Substituir o estado em memória (`INITIAL_STUDENTS`) por persistência real (ex.: Supabase/API) e autenticação real de professores, administradores, alunos e responsáveis.
2. **Conteúdo institucional e mídia:** Inserir horários reais por unidade, links oficiais, fotos/avatares devidamente autorizados e textos finais revisados.
3. **Observabilidade e Segurança:** Configurar variáveis de ambiente (`.env` fora do Git), políticas de acesso no banco, backups e revisão jurídica/LGPD final antes do lançamento público.
4. **CI/CD:** Configurar workflow de build (`npm ci && npx tsc --noEmit && npm run build`) no GitHub Actions.
