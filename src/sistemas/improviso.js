// Tabelas originais para improvisar na mesa. Acrescente linhas à vontade.
const NOMES = ['Célio', 'Marlene', 'Otávio', 'Ivone', 'Dirceu', 'Neusa', 'Alaor', 'Zuleica', 'Rogério', 'Tânia', 'Wander', 'Lourdes', 'Edson', 'Clarice', 'Josué', 'Mirela', 'Amauri', 'Cíntia', 'Benedito', 'Raíssa', 'Valdir', 'Helena', 'Caio', 'Jussara'];
const SOBRENOMES = ['Prates', 'Fagundes', 'Bittencourt', 'Sampaio', 'Valadares', 'Coutinho', 'Meireles', 'Tavares', 'Quadros', 'Peçanha', 'Lacerda', 'Vilela', 'Brandão', 'Moura', 'Dornelles', 'Azevedo'];
const PAPEIS = ['zelador do turno da noite', 'dona de locadora', 'radialista de madrugada', 'coveiro', 'professora aposentada', 'motorista de ônibus intermunicipal', 'técnico de TV', 'enfermeira do posto', 'frentista', 'fotógrafo de casamento', 'delegado cansado', 'padre recém-chegado'];
const MOTIVACOES = ['quer que alguém confirme o que viu', 'precisa de dinheiro para ir embora da cidade', 'protege um parente envolvido', 'procura uma pessoa que ninguém lembra', 'só quer dormir uma noite inteira', 'acha que a culpa é sua'];
const SEGREDOS = ['guardou uma fita e nunca contou', 'já morreu uma vez, por quatro minutos', 'recebe cartas de alguém que não existe', 'assinou um papel sem ler', 'mentiu no depoimento de 1998', 'escuta o próprio nome no rádio'];
const FALAS = ['"Vocês também contaram as portas?"', '"Eu já expliquei isso pra vocês ontem."', '"Desliga a TV antes de falar comigo."', '"Ele sempre pergunta se tem alguém em casa."', '"Não era para a luz do corredor estar acesa."', '"Se ligarem, não digam que eu estou aqui."'];

const LISTAS = {
  Sangue: ['As paredes estão mornas e têm pulso.', 'Todos os espelhos estão cobertos por dentro.', 'Uma mesa posta com carne crua, ainda quente.', 'Marcas de unha do lado de fora da janela do segundo andar.', 'Um cão morde o ar, sempre no mesmo ponto.'],
  Morte: ['As flores do vaso murcham e voltam a abrir.', 'Os relógios andam, mas nunca passam das 3h07.', 'Há poeira de décadas sobre um café ainda quente.', 'A sombra de um agente chega um segundo depois dele.', 'Uma foto antiga mostra o grupo, de costas.'],
  Conhecimento: ['Alguém escreveu a próxima frase da conversa na parede.', 'Todos os livros abrem na mesma página em branco.', 'O bilhete está na letra de quem o encontrou.', 'Um número de telefone se repete em recibos de anos diferentes.', 'Os nomes na lista de presença foram riscados à unha.'],
  Energia: ['A TV desligada mostra o cômodo visto do teto.', 'O rádio repete a conversa de cinco minutos atrás.', 'As lâmpadas acendem em sequência, como passos.', 'O celular recebe uma foto tirada agora, de dentro do armário.', 'Os objetos caem para o lado, não para baixo.'],
  Medo: ['Ninguém consegue concordar sobre quantas pessoas entraram.', 'Existe uma porta que só aparece nas gravações.', 'O silêncio fica mais alto quando alguém se aproxima.', 'Todos lembram do mesmo pesadelo, com finais diferentes.', 'A casa é menor por fora hoje do que era ontem.'],
};
const FITAS = ['Festa de aniversário. Os convidados param de se mexer aos 4 minutos, a vela continua queimando.', 'Vídeo de treinamento de uma empresa. O instrutor passa a olhar para quem assiste, não para a câmera.', 'Telejornal local com data de amanhã.', 'Vinte minutos de um corredor vazio. No último segundo, a câmera é devolvida à prateleira.', 'Comercial de brinquedo. A criança não pisca e o telefone na tela é o da vítima.', 'Filmagem de batizado. O padre diz o nome de um dos agentes.'];
const COMPLICACOES = ['A polícia chega, chamada por alguém do grupo que nega ter ligado.', 'Uma testemunha some, mas o carro dela ainda está ligado.', 'A saída dá no cômodo de entrada.', 'Alguém publicou fotos do grupo, tiradas há minutos.', 'A evidência mais importante começa a se apagar.', 'Um NPC aliado liga e diz que está chegando. Ele já está na sala.', 'Falta luz em toda a rua, menos nesta casa.'];

const sortear = (l) => l[Math.floor(Math.random() * l.length)];
const frase = (t) => t[0].toUpperCase() + t.slice(1);

export const IMPROVISOS = [
  {
    id: 'npc', nome: 'NPC', gerar: () => {
      const npc = { papel: frase(sortear(PAPEIS)), motivacao: frase(sortear(MOTIVACOES)) + '.', segredo: frase(sortear(SEGREDOS)) + '.', falas: sortear(FALAS) };
      const nome = `${sortear(NOMES)} ${sortear(SOBRENOMES)}`;
      return { titulo: nome, texto: `${npc.papel}. ${npc.motivacao} Segredo: ${npc.segredo.toLowerCase()} ${npc.falas}`, criar: { tipo: 'npc', nome, npc } };
    },
  },
  { id: 'sinal', nome: 'Sinal do Outro Lado', gerar: () => { const el = sortear(Object.keys(LISTAS)); return { titulo: `Sinal de ${el}`, texto: sortear(LISTAS[el]) }; } },
  { id: 'fita', nome: 'Fita VHS', gerar: () => { const texto = sortear(FITAS); const nome = `Fita sem rótulo nº ${Math.floor(Math.random() * 90) + 10}`; return { titulo: nome, texto, criar: { tipo: 'evidencia', nome, descricao: texto } }; } },
  { id: 'complicacao', nome: 'Complicação', gerar: () => ({ titulo: 'Complicação', texto: sortear(COMPLICACOES) }) },
];
