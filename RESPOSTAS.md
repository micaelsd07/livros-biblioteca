# Respostas: Recuperação de Frameworks Front-End

Nome: Micael Silva Domiciano

RA: 26180663

Tema: Livros da biblioteca

Repositório (GitHub): https://github.com/micaelsd07/livros-biblioteca

Site (Vercel): https://livros-biblioteca.vercel.app

---

## Parte 1: Teórica

### Questão 1: computed

**Explicação:** O computed é um valor que o Vue calcula a partir de outros dados. Ele sabe sozinho de quais dados depende e só calcula de novo quando um deles muda. Se eu guardasse o resultado do filtro em outra ref, eu ia ter que atualizar ela na mão toda vez que a lista ou o gênero mudasse, e se eu esquecesse de algum lugar a tela ficava com dado velho. Com o computed isso acontece sozinho.

**No meu projeto:** arquivo src/views/ListaView.vue

```vue
const filtrados = computed(() =>
  generoSelecionado.value === 'Todos'
    ? store.livros
    : store.livros.filter((l) => l.genero === generoSelecionado.value),
)
```

Esse código mostra todos os livros quando o select está em "Todos". Se escolher um gênero, mostra só os livros daquele gênero. O v-for e o texto "Mostrando X de Y itens" usam essa lista.

### Questão 2: props e eventos

**Explicação:** Props descem e eventos sobem quer dizer que o pai manda os dados para o filho pela prop, e o filho avisa o pai quando acontece algo emitindo um evento. O card não pode mudar a prop porque o dado é do pai. Se o filho mudasse, o pai nem ficaria sabendo e ia virar bagunça. Por isso o CardItem só emite o evento alternar com o id, e quem muda o dado de verdade é a store, chamada pelo pai.

**No meu projeto:** arquivo src/components/CardItem.vue

```vue
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['alternar'])
```

O botão que emite o evento, também no CardItem.vue:

```vue
<button type="button" class="botao" @click="emit('alternar', props.item.id)">
```

No arquivo src/views/ListaView.vue o pai escuta o evento:

```vue
<CardItem
  v-for="livro in filtrados"
  :key="livro.id"
  :item="livro"
  @alternar="store.alternar"
/>
```

O card recebe o livro na prop item. Quando clica no botão, ele emite alternar com o id e o pai chama a ação alternar da store.

### Questão 3: Pinia

**Explicação:** O Pinia guarda dados que várias páginas precisam usar. Todas as páginas enxergam o mesmo dado. Uma ref dentro de uma página só existe naquela página. Com a store a lista é carregada uma vez e as páginas dividem ela, sem precisar buscar de novo.

**No meu projeto:** a lista de livros fica na store src/stores/livros.js. Quem usa a store é a ListaView (mostra e filtra os livros), a NovoView (adiciona livro) e a DetalheView (procura o livro pelo id). O problema que isso resolve é que um livro cadastrado em /novo aparece na lista, e um livro marcado como emprestado na lista aparece emprestado no detalhe. Se cada página tivesse a sua própria ref, os dados não iam bater.

Em cada uma dessas páginas eu pego a store assim:

```js
const store = useLivrosStore()
```

Uma ref local já basta para um dado que só uma tela usa, como o gênero escolhido no filtro, que só a ListaView precisa (src/views/ListaView.vue):

```js
const generoSelecionado = ref('Todos')
```

### Questão 4: rotas e publicação

**Explicação:** O site é uma página só e o Vue Router decide qual tela mostrar de acordo com o endereço. Em /item/2 a rota /item/:id abre e o número 2 fica em route.params.id. Em /item/999 a mesma rota abre, mas não existe livro com esse id, então aparece "Item não encontrado". Em /abc nenhuma rota combina e cai na rota que pega tudo, que mostra a página 404. O vercel.json é preciso porque quando digito /item/2 direto no navegador, ele pede esse caminho para o servidor, e o servidor não tem arquivo com esse nome e daria erro 404. O vercel.json manda qualquer caminho para o index.html e aí o router resolve.

**No meu projeto:** arquivo src/router/index.js

```js
{ path: '/item/:id', name: 'detalhe', component: DetalheView },
{ path: '/parte3', name: 'parte3', component: MuralAdocao },
{ path: '/:pathMatch(.*)*', name: 'nao-encontrado', component: NaoEncontradoView },
```

No arquivo src/views/DetalheView.vue a página acha o livro pelo id do endereço:

```js
const livro = computed(() => store.livros.find((l) => l.id === Number(route.params.id)))
```

E quando não acha o livro mostra isso:

```vue
<p v-else>Item não encontrado</p>
```

Arquivo vercel.json:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Então /item/2 mostra o livro O Hobbit, /item/999 mostra "Item não encontrado" e /abc mostra a página 404.

### Questão 5: fetch e estados da tela

**Explicação:** O fetch devolve uma promessa, e o await faz o código esperar ela terminar antes de ir para a próxima linha. O resposta.json() também devolve uma promessa, porque ler o corpo leva um tempo. Se eu tirasse o await dele, o livros.value ia receber a promessa e não a lista de livros, e o filter e o v-for não iam funcionar. Para o carregamento eu uso a variável carregando, que fica true enquanto busca. Para o erro eu uso try e catch e guardo a mensagem na variável erro.

**No meu projeto:** arquivo src/stores/livros.js

```js
async function buscar() {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await fetch('/dados.json')
    if (!resposta.ok) throw new Error('Status ' + resposta.status)
    livros.value = await resposta.json()
  } catch (e) {
    erro.value = 'Não foi possível carregar os livros. Tente novamente.'
    promessa = null
  } finally {
    carregando.value = false
  }
}
```

No arquivo src/views/ListaView.vue a tela mostra cada estado:

```vue
<p v-if="store.carregando">Carregando...</p>
<p v-else-if="store.erro" class="erro" role="alert">{{ store.erro }}</p>
```

Enquanto busca aparece "Carregando...". Se o fetch der erro, cai no catch e aparece a mensagem de erro. O finally desliga o carregando nos dois casos.

---

## Parte 3: Código pronto

Corrigi um problema de cada vez, rodando o projeto e olhando a tela e o console depois de cada correção. As linhas são do arquivo original. O arquivo corrigido está em src/views/MuralAdocao.vue.

### Problema 1

Linha: 42

O que observei: a tela ficou em branco. No console deu "Property "animal" was accessed during render but is not defined on instance" e "Uncaught TypeError: Cannot read properties of undefined (reading 'disponivel')".

Causa: o v-if e o v-for estão no mesmo elemento. No Vue 3 o v-if roda primeiro, então o animal ainda não existe quando ele lê animal.disponivel.

Correção: tirei o v-if do li e coloquei o filtro dos disponíveis dentro do computed.

```vue
<li v-for="animal in filtrados" :key="animal.id">
```

```js
const filtrados = computed(() =>
  animais.value
    .filter(a => a.disponivel)
    .filter(a => especie.value === 'Todas' || a.especie === especie.value)
    .filter(a => a.nome.toLowerCase().includes(busca.value.toLowerCase()))
)
```

### Problema 2

Linha: 11

O que observei: a tela ficou parada em "Carregando..." e no console deu "Uncaught TypeError: animais.value.filter is not a function".

Causa: o resposta.json() devolve uma promessa e faltou o await. O animais.value recebeu a promessa em vez da lista.

Correção:

```js
const dados = await resposta.json()
```

### Problema 3

Linha: 22

O que observei: a lista apareceu mas o texto ficou "Mostrando 3 de animais", sem o total. Não deu erro no console.

Causa: animais é uma ref, então no script a lista fica em animais.value. O animais.length dá undefined.

Correção:

```js
const total = computed(() => animais.value.length)
```

### Problema 4

Linha: 29

O que observei: digitei "mia" no campo de busca e a lista não mudou, continuou com 3 animais. Não deu erro no console.

Causa: o :value="busca" só leva o valor da ref para o input. O que eu digito nunca volta para a variável busca.

Correção:

```vue
<input id="busca" v-model="busca" />
```

### Problema 5

Linha: 18

O que observei: quando escolhi "Gato" no select a lista mostrou Thor (Gato), e quando escolhi "Cachorro" mostrou Mia (Cachorro). Ou seja, o filtro não filtrava e ainda mudava os dados. Não deu erro no console.

Causa: o (a.especie = especie.value) usa um = só, que é atribuição, e não === que compara. A atribuição troca a espécie de cada animal e devolve um valor verdadeiro, então todo mundo passa no filtro.

Correção:

```js
.filter(a => especie.value === 'Todas' || a.especie === especie.value)
```

---

## Declaração de uso de IA

Ferramentas usadas: Claude (Claude Code, da Anthropic).

Para quê: montar a estrutura do projeto com Vue 3, Vite, Router e Pinia, escrever os componentes, a store, o CSS e o vercel.json, e ajudar a achar e corrigir os 5 problemas da Parte 3.

O que eu conferi ou mudei no que a IA gerou: Conferi os códigos junto com a IA e fui lendo cada parte para entender como funciona, principalmente a store, o CardItem, a listagem e as rotas. Depois rodei o projeto e testei a página inteira: os botões de marcar como emprestado e devolvido, o filtro por gênero, o cadastro com o título vazio e com o título preenchido, e as rotas /item/2, /item/999, /abc e /parte3. Também testei no modo celular, em 360 px, e em tela grande, em 1280 px, para ver se a lista muda de 1 coluna para mais colunas e se não aparece rolagem horizontal. Na Parte 3 corrigi os 5 problemas olhando o erro no console depois de cada correção.
