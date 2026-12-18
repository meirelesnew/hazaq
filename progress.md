# Ordem de trabalho: site Oficina da Luta + HAZÁQ

Atualizado em 18/12/2026.

## Projeto

- **Objetivo:** site da academia que divulga a história de cada atleta e capta novos alunos.
- **Stack:** React 19 + TypeScript + Vite, Firebase (login Google + Firestore), GitHub Pages, GitHub Actions.
- **Endereço:** https://meirelesnew.github.io/hazaq/
- **Repositório:** https://github.com/meirelesnew/hazaq
- **Email da academia (recebe as matrículas):** academiaoficinadaluta@gmail.com

## Diagnóstico (18/12/2026)

- `npm ci`, `npm run lint` e `npm run build` passam sem erros.
- Regras do Firestore sólidas: negam tudo por padrão, separam dados públicos e privados, e o professor só vê a própria unidade.
- Deploy automático no GitHub Pages funcionando.
- Já existem: login Google, perfil de atleta, aprovação pelo professor, aula experimental via WhatsApp e pedidos de privacidade (LGPD).

## Já feito

- [x] Projeto Firebase criado e conectado ao site
- [x] Regras de segurança publicadas
- [x] Primeiro administrador criado
- [x] Carrossel e visual novo na home
- [x] Aula experimental com WhatsApp
- [x] Formulário de matrícula criado (`matricula.html`), ainda não publicado

## Ordem de execução (por prioridade)

### Fase 0: limpeza (30 min)

Deixa o repositório organizado antes de mexer em qualquer coisa.

- [ ] Apagar da raiz as cópias idênticas: `aluno.ts`, `athletes.ts`, `belts.ts`, `mockAlunos.ts`, `route.ts`, `training.ts`, `theme.css`
- [ ] Apagar `README-PARA-APLICAR.md` (resíduo de atualização antiga)
- [ ] Rodar `npm run lint` e `npm run build`
- **Pronto quando:** o build passa e a raiz só tem configuração e documentação.

### Fase 1: formulário de matrícula (prioridade máxima)

- [ ] Copiar `matricula.html` para `public/`
- [ ] Criar o botão "Matricule-se" na home e no menu, apontando para `matricula.html`
- [ ] Fazer commit e push; aguardar o deploy
- [ ] Enviar uma matrícula de teste
- [ ] No Gmail da academia, abrir o email do FormSubmit e clicar no link de ativação (só no primeiro envio)
- [ ] Enviar um segundo teste e confirmar que chega na caixa de entrada
- **Pronto quando:** uma matrícula preenchida no celular chega no Gmail da academia com todos os campos.

### Fase 2: vitrine de atletas (coração do projeto)

- [ ] Testar o fluxo completo: atleta entra com Google, preenche a história, o professor aprova, o perfil aparece na vitrine
- [ ] Cadastrar o primeiro atleta mirim como perfil real (com autorização do responsável)
- [ ] Revisar o texto do consentimento LGPD com o professor
- [ ] Botão "Compartilhar no WhatsApp" no perfil do atleta
- [ ] Definir quem aprova os perfis em cada unidade (Campos Elíseos e Jardim Primavera)
- **Pronto quando:** pelo menos 3 perfis reais aprovados e visíveis na home.

### Fase 3: visual

- [ ] Ajustar o formulário de matrícula às cores e à logo do site
- [ ] Revisar a home no celular (textos, espaçamentos, carrossel)
- [ ] Adicionar fotos reais da academia e dos eventos
- **Pronto quando:** o professor aprova o visual no celular.

### Fase 4: performance

- [ ] Dividir o bundle (hoje 872 kB): carregar admin e área do atleta só quando abertos
- [ ] Reduzir o peso da logo (213 kB) e das imagens
- **Pronto quando:** o build não mostra o aviso de chunk maior que 500 kB.

### Fase 5: qualidade e portfólio

- [ ] README com descrição, prints, stack e instruções de instalação
- [ ] Testes das regras do Firestore com o emulador do Firebase
- [ ] Organizar a pasta `docs/`
- **Pronto quando:** qualquer pessoa consegue clonar, rodar e entender o projeto.

### Fase 6: evolução futura

- [ ] Salvar a matrícula também no Firestore (só o admin lê), além do email
- [ ] Domínio próprio para o site
- [ ] Avisar o professor por email quando um atleta enviar o perfil para aprovação

## Riscos e cuidados

- A matrícula tem CPF e dados de saúde, inclusive de menores. Hoje passa por um serviço de terceiros (FormSubmit) até o Gmail. Aceitável para começar; a Fase 6 resolve de forma definitiva.
- Links de atletas usam `#/atleta/ID`. Funcionam, mas a prévia de imagem ao compartilhar no WhatsApp não aparece nesse formato.
- Nunca subir `.env` para o GitHub (já está no `.gitignore`).

## Perguntas em aberto

- Qual é a relação entre Oficina da Luta e HAZÁQ no site (parceria, mesma equipe, marcas separadas)?
- Os horários e valores da matrícula entram no formulário ou ficam só no site?
- Quem é o responsável por aprovar perfis na unidade Jardim Primavera?
