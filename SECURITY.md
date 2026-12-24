# Política de segurança

Este é o site da **Oficina da Luta + HAZÁQ**. Ele guarda dados de alunos, inclusive de menores de idade, então tratamos segurança e privacidade com prioridade.

## Como avisar sobre um problema

Se você encontrou uma falha (por exemplo: ver dados de outra pessoa, conseguir editar algo sem permissão, ou um link que expõe dados), **não publique o problema**. Avise em particular:

- pelo e-mail da academia: academiaoficinadaluta@gmail.com, com o assunto "Segurança do site";
- ou pelo recurso "Report a vulnerability" na aba **Security** deste repositório.

Responderemos o quanto antes e corrigiremos o problema antes de divulgá-lo.

## O que já protege o site

- Regras do Firestore que negam tudo por padrão e separam dados públicos de privados.
- Perfis de atletas só aparecem depois de aprovados pelo professor ou administrador.
- Fotos e chat exigem autorização do responsável quando o participante é menor.
- Nenhuma chave secreta fica no repositório (o arquivo `.env` não é versionado).
- Dependabot e CodeQL acompanham as dependências e o código.
