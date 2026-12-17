# Testes locais das regras do Firestore

Estes testes usam exclusivamente o Firebase Emulator Suite com o projeto fictício `demo-hazaq`. Não configure credenciais de produção e não execute os testes apontando para um projeto Firebase real.

## Pré-requisitos

- Node.js 24.12.0 ou superior compatível com o lockfile do projeto.
- Java instalado, caso seja solicitado pelo Firestore Emulator.
- Dependências de desenvolvimento instaladas:

```bash
npm install -D firebase-tools @firebase/rules-unit-testing
```

Esse comando atualiza `package.json` e `package-lock.json` no ambiente local.

## Executar

Na raiz do repositório:

```bash
npx firebase emulators:exec --only firestore --project demo-hazaq "node --test tests/firestore.rules.test.js"
```

O Firebase CLI baixa/inicia o emulador quando necessário, executa os testes e encerra o processo.

Opcionalmente, para abrir a interface visual do Emulator Suite:

```bash
npx firebase emulators:start --only firestore --project demo-hazaq
```

## Cobertura atual

- Leitura de pedidos de aula experimental por visitante, aluno, professor da própria unidade, professor de outra unidade e administrador.
- Leitura de solicitações LGPD com atleta da própria unidade, de outra unidade ou sem atleta correspondente.
- Leitura de dados privados pelo dono e bloqueio para outro aluno.
- Comportamento atual da leitura pública de perfil aprovado.

## Atenção: risco conhecido registrado pelo teste

O teste de perfil público verifica que um documento completo em `students` fica legível quando aprovado e com consentimento. O Firestore Rules protege documentos, não seleciona campos individuais. Portanto, esse teste PASSAR confirma o comportamento atual e evidencia a necessidade de separar a projeção pública dos dados completos; não significa que a exposição de todos os campos seja desejável ou que a auditoria de privacidade esteja concluída.

Os testes atuais cobrem leituras pontuais por documento. Ainda faltam testes de consultas, criação/alteração, moderação, menores, consentimento e cenários de falha. Não considerar a auditoria concluída apenas com esta primeira bateria.
