# Configuração do Firebase — HAZÁQ C.E/JP

Guia prático para ligar **Authentication (Google)** + **Firestore** no projeto.

---

## 1. Registrar o app web (se ainda não fez)

1. Console do Firebase → projeto **hazaq-fb6be** → ⚙️ **Configurações do projeto** → **Seus apps**
2. Ícone `</>` (Web) → nome: `hazaq-web` → **Registrar app**
3. Copie o objeto `firebaseConfig` que aparece

## 2. Criar o `.env`

```powershell
copy .env.example .env
```

Preencha no `.env`:

| Variável | Origem |
|---|---|
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

> O `.gitignore` já ignora `.env` (o `.env.example` fica versionado, sem segredos).
> Depois de criar o `.env`, **reinicie** o `npm run dev` (variáveis do Vite só lêm no boot).

## 3. Criar o banco de dados

Console → **Bancos de dados** → **Criar banco** → modo **Produção** → região
`southamerica-east1 (São Paulo)`. Use sempre o modo **Produção** (o modo de teste deixa o banco aberto para qualquer pessoa).

## 4. Aplicar as regras de segurança

Console → **Firestore → Regras** → cole o conteúdo de [`firestore.rules`](./firestore.rules) → **Publicar**.

Resumo das regras:

| Coleção | Leitura | Escrita |
|---|---|---|
| `students` | público vê só `aprovado` **com consentimento LGPD**; professor/ADM vê tudo | criar/apagar: ADM; professor só altera a moderação da própria turma |
| `users` | dono ou ADM | criação só do próprio doc (role `student`); dono só troca nome/foto; `role` e `professorCode` só ADM |
| `trialRequests` | professor/ADM | qualquer pessoa, **com validação dos campos** |
| `privacyRequests` | professor/ADM | qualquer pessoa registra o pedido (com contato); a equipe aplica |

## 4.1 Variáveis no GitHub (para o site publicado usar o Firebase)

O `.env` só existe no seu computador. Para o site publicado no GitHub Pages também ler a
configuração, cadastre as 6 variáveis em **GitHub > repositório > Settings > Secrets and
variables > Actions > aba Variables > New repository variable**, com os mesmos nomes e valores do
`.env` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`,
`VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
Depois, rode o workflow de novo (Actions > Deploy no GitHub Pages > Run workflow).

## 5. Login

- Provedor **Google** já está ativo (Authentication → Método de login).
- No app: botão **"Entrar com Google"** no menu (topo) ou no painel de moderação.
- No **1º login** o app cria `users/{seuUID}` com `role: "student"` automaticamente.

## 6. Promover o primeiro administrador (uma vez só)

O cliente nunca se promove sozinho (regra de segurança). Faça pelo Console:

1. Entre uma vez com Google no site (cria `users/{seuUID}`)
2. Firestore → coleção **users** → abra o documento com o seu `uid`
3. Edite: `role` → **`admin`** → Salvar
4. Recarregue o site → menu → **Painel de professores e ADM**

Para liberar um professor: no documento dele, `role` → **`professor`** (e, se quiser,
`professorCode` → `prof-cesar` / `prof-antonio` para casar com `assignedProfessorId`
dos alunos).

## 7. Publicar os dados de exemplo (seed)

Com perfil professor/ADM logado, em **Painel de moderação** clique em
**"Publicar dados de exemplo no Firestore"** → cria 3 documentos na coleção `students`.
Sem isso, a vitrine continua mostrando o mock local com um aviso na tela.

## 8. Coleções do modelo

```
users/{uid}              → email, displayName, photoURL, role, professorCode?, createdAt
students/{id}            → StudentProfile (src/types/aluno.ts)
trialRequests/{id}       → nome, unidade, turma, menor?, responsável?, consentimento, createdAt
privacyRequests/{id}     → studentId, action, requesterUid, createdAt
```

Consultas usadas (sem índice composto necessário):
`students.where("moderationStatus" == "aprovado")` para o público,
coleção inteira apenas para professor/ADM.

## 9. Deploy (opcional)

```powershell
npm run build       # gera dist/
```

- **Firebase Hosting:** `npm i -g firebase-tools` → `firebase init hosting` →
  public dir `dist` → **regras de SPA: rewrite para index.html** → `firebase deploy`
- Qualquer outro host estático também serve; o Auth com Google exige
  adicionar o domínio em **Authentication → Configurações de domínios autorizados**.

---

## Checklist

- [ ] App web registrado e `.env` preenchido (reiniciou o dev server)
- [ ] Banco Firestore criado
- [ ] `firestore.rules` publicado
- [ ] Login Google funcionando no site
- [ ] Primeiro usuário promovido a `admin` no Console
- [ ] Dados de exemplo publicados pela fila de moderação
- [ ] Teste: aprovar `aluno-3` na fila → aparece na vitrine para visitantes
