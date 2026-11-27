export const APIS_OVERVIEW = {
  title: 'Portfólio das APIs',
  subtitle: 'Fatec São José dos Campos · 2024–2026',
  description:
    'Os seis projetos integrados (API) da graduação em Banco de Dados na Fatec São José dos Campos: o que fiz em cada um, o que deu errado e o que eu faria diferente.',
  facts: [
    { label: 'Curso', value: 'Banco de Dados · Fatec São José dos Campos – Prof. Jessen Vidal' },
    { label: 'Período', value: '1/2024 a 2/2026' },
    { label: 'Parceiros', value: 'Fatec SJC (CADI), Altave, Prefeitura de São José dos Campos, SIATT e Akaer' },
    { label: 'Papéis', value: 'Desenvolvedor em quatro semestres, Product Owner em dois' },
  ],
  concept: [
    'A API (Aprendizagem por Projeto Integrado) é a metodologia da Fatec São José dos Campos em que, a cada semestre, a turma se organiza em equipes para resolver um problema real de um parceiro: uma empresa, um órgão público ou a própria faculdade.',
    'O projeto integra o conteúdo das disciplinas do semestre e é conduzido em sprints, com backlog, entregas periódicas e validação junto ao cliente. Ao fim do curso, são seis projetos, cada um com o seu parceiro, a sua stack e um papel diferente dentro da equipe.',
  ],
  about: [
    'Estudante de Banco de Dados na Fatec São José dos Campos – Prof. Jessen Vidal e desenvolvedor de software na IACIT, em São José dos Campos, onde me especializo em DevOps e em backend com Spring.',
    'Ao longo da graduação transitei entre desenvolvedor e Product Owner conforme a necessidade de cada projeto, o que me deu uma visão do ciclo inteiro: levantamento de requisitos e priorização de backlog de um lado, arquitetura de API, modelagem de banco e entrega em produção do outro. Os seis projetos integrados a seguir estão organizados nessa chave — o que fiz com as próprias mãos em cada um, o que deu errado e o que eu faria diferente. Todas as reflexões estão escritas do ponto de vista de agora, no encerramento do sexto semestre, e não do que eu pensava ao fim de cada projeto.',
    'Atuo também com projetos freelance. O aprendizado acumulado no período da Fatec é o que me permite hoje conduzir, com confiança e de forma independente, todo o percurso de um projeto: da coleta de requisitos com o cliente ao deploy em uma VM.',
  ],
  thread: [
    'O mesmo problema atravessa os quatro primeiros: como lidar com falta de comprometimento em equipe acadêmica. No 1º semestre eu entregava pela pessoa. No 2º, insisti em manter no grupo, por afinidade, justamente quem estava ausente — e absorvi o vácuo técnico dela. No 3º, apliquei o critério de permanência e conduzi o desligamento, dez meses depois do primeiro sintoma. No 4º, mudei de ambiente e descobri que trocar de grupo não substitui pactuar regra na entrada. No 5º, esse arco se fecha: entramos com critério de permanência pactuado desde o primeiro dia, não mais construído em resposta a um problema já instalado. E no 6º ele deixa de ser arco e vira método: o critério foi acordado na entrada e sustentado por uma ferramenta que eu mesmo havia construído para isso, num semestre que terminou antes do prazo e com o menor atrito de equipe de toda a graduação.',
    'No eixo técnico o caminho é inverso e mais linear: comecei em lógica e módulos isolados, passei por dois semestres em que a técnica veio como desvio de função, e voltei ao papel de desenvolvedor com a camada de segurança, o banco em nuvem e a infraestrutura do time — agora no lugar certo. No 5º semestre esse eixo ganha uma dobra nova: entrei numa stack (Django) e num domínio (deploy on-premise, provisionamento de imagem) onde eu tinha menos base do que em qualquer semestre anterior, e ainda assim acabei como peça central da entrega — o que mostra que a atuação técnica deixou de depender de terreno conhecido. O 6º leva isso ao limite, com o treino de uma rede neural de classificação, território em que eu não tinha base nenhuma. E acrescenta um movimento que os anteriores não tinham: a decisão técnica central do projeto — trocar a API externa por modelo rodando localmente — foi tomada por uma razão de negócio, o sigilo exigido pelo cliente, e não por preferência de arquitetura.',
    'O último eixo usa o vocabulário do [CliftonStrengths](https://www.gallup.com/cliftonstrengths/pt/253724/34-temas-cliftonstrengths.aspx), modelo da Gallup que descreve 34 temas de talento distribuídos em quatro domínios: Execução, Influência, Construção de relacionamento e Pensamento estratégico. Os temas a seguir foram atribuídos a partir das situações narradas nas soft skills de cada semestre, e servem para nomear o que se repete entre elas.',
    'Nesse eixo, o percurso começa pelo apetite de aprendizado, com Estudioso no 1º semestre e Input no 2º, ao lado da Disciplina de organização que já aparece no primeiro projeto. O que falta no 2º é o Foco, quando a energia se dispersa entre o papel de PO e um backend que não era meu. A Restauração chega no 3º, com a disposição de agir dirigida, enfim, ao problema certo. A Adaptabilidade aparece duas vezes em contextos diferentes — dependência de cliente no 3º, requisito técnico imposto no 4º —, sinal de que deixou de ser reação pontual para virar padrão. O Comando que faltava ao fim do 4º semestre aparece exercido no 5º, com o critério de permanência pactuado desde o início. O tema que demora mais a chegar é a Prudência: faltou ao interpretar requisito no 3º, apareceu só de forma indireta como Analítico no 4º, voltou a faltar no 5º com a demora em validar a estratégia de deploy, e só se firma no 6º, quando quase tudo que importou foi decidido antes de o projeto começar. A Restauração reaparece ali no mesmo movimento — a crítica do cliente ao sigilo não virou defesa do atalho, virou reescrita da solução.',
  ],
  strengthsTitle: 'Evolução dos temas CliftonStrengths',
  strengths: [
    { domain: 'Execução', theme: 'Disciplina', marks: ['yes', '', '', '', '', ''] },
    { domain: 'Execução', theme: 'Foco', marks: ['', 'no', '', '', '', ''] },
    { domain: 'Execução', theme: 'Restauração', marks: ['', '', 'yes', '', '', 'yes'] },
    { domain: 'Execução', theme: 'Prudência', marks: ['', '', 'no', '', 'no', 'yes'] },
    { domain: 'Pensamento estratégico', theme: 'Estudioso', marks: ['yes', '', '', '', '', 'yes*'] },
    { domain: 'Pensamento estratégico', theme: 'Input', marks: ['', 'yes', '', '', '', ''] },
    { domain: 'Pensamento estratégico', theme: 'Analítico', marks: ['', '', '', 'yes', '', ''] },
    { domain: 'Construção de relacionamento', theme: 'Adaptabilidade', marks: ['', '', 'yes', 'yes', '', ''] },
    { domain: 'Influência', theme: 'Comando', marks: ['', '', '', 'no', 'yes', ''] },
  ] as { domain: string; theme: string; marks: ('' | 'yes' | 'no' | 'yes*')[] }[],
  strengthsNotes: [
    '*Exercido* significa que o tema sustentou a atuação naquele semestre; *Ausente*, que a situação o exigia e ele não apareceu. Célula vazia indica que o tema não foi determinante no semestre.',
    '\\* No 6º semestre, Estudioso aparece exercido no aprendizado de uma técnica inteiramente nova, mas acompanhado da resistência em pedir ajuda aos professores — o mesmo padrão do 5º semestre, quando demorei a validar a estratégia de deploy com o orientador.',
  ],
  thanks: [
    'Ao longo dos seis semestres, dois colegas estiveram comigo em todos os projetos: Tiago Reis e Augusto Piatto. Boa parte do que descrevo aqui como decisão minha foi, na prática, decisão tomada com eles — da saída do grupo no 4º semestre ao critério de permanência pactuado no 5º. Os papéis formais variaram a cada semestre, mas o núcleo de confiança não, e isso é o que tornou possível sustentar posição em grupos onde eu não tinha autoridade formal para cobrar ninguém.',
  ],
};

export const SKILL_LEVELS = {
  help: { label: 'Sei fazer com ajuda', description: 'Uso prático em entregas reais, com apoio de colega ou documentação em pontos-chave.' },
  autonomy: { label: 'Sei fazer com autonomia', description: 'Implemento, decido e corrijo sozinho, incluindo depuração e ajuste de arquitetura.' },
} as const;

export const EVIDENCE_NOTE =
  'Cada habilidade vem acompanhada do artefato que a sustenta — arquivo, configuração ou documento do repositório do semestre —, de modo que o nível declarado possa ser verificado no código.';
