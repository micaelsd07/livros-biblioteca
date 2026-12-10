# Respostas — Recuperação de Frameworks Front-End

- **Nome:** Micael Silva Domiciano
- **RA:** 26180663
- **Tema:** Livros da biblioteca
- **Repositório (GitHub):** COLE AQUI O LINK DO REPOSITÓRIO
- **Site (Vercel):** https://livros-biblioteca.vercel.app

---

## Parte 1 — Teórica

### Questão 1 — computed
**Explicação:** Um `computed` é um valor calculado a partir de outros dados reativos. O Vue descobre sozinho de quais dados ele depende e só recalcula quando algum deles muda; enquanto nada muda, devolve o resultado guardado. Se eu guardasse o filtro em outra `ref`, teria que lembrar de atualizá-la toda vez que a lista ou o gênero escolhido mudasse (inclusive ao marcar um livro como emprestado ou cadastrar um novo). Se eu esquecesse um desses pontos, a tela mostraria dados velhos. Com `computed`, a lista filtrada nunca fica fora de sincronia.

**No meu projeto:** `src/views/ListaView.vue`

```vue
const filtrados = computed(() =>
  generoSelecionado.value === 'Todos'
    ? store.livros
    : store.livros.filter((l) => l.genero === generoSelecionado.value),
)
```

Esse trecho devolve todos os livros quando o select está em "Todos"; caso contrário, só os livros do gênero escolhido. Ele depende de `generoSelecionado` e de `store.livros`, então se atualiza sozinho. O `v-for` e o texto "Mostrando X de Y itens" usam `filtrados`.

### Questão 2 — props e eventos
**Explicação:** "Props descem, eventos sobem" significa que o pai passa dados para o filho por props, e o filho avisa o pai de que algo aconteceu emitindo um evento. O filho não deve alterar a prop porque ela pertence ao pai: se o card mudasse o item diretamente, o dado seria modificado em um lugar sem o pai saber, o fluxo de dados ficaria confuso e o Vue ainda mostraria aviso. Por isso o `CardItem` só emite `alternar` com o id, e quem realmente muda o dado é a store, chamada pelo pai.

**No meu projeto:** `src/components/CardItem.vue`

```vue
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['alternar'])
```

```vue
<button type="button" class="botao" @click="emit('alternar', props.item.id)">
```

E em `src/views/ListaView.vue`, o pai escuta o evento:

```vue
<CardItem
  v-for="livro in filtrados"
  :key="livro.id"
  :item="livro"
  @alternar="store.alternar"
/>
```

O card recebe o livro pela prop `item` e, ao clicar no botão, emite `alternar` com o id. O pai trata o evento chamando a ação `alternar` da store.

### Questão 3 — Pinia
**Explicação:** Pinia é uma biblioteca de estado global do Vue. Uma store guarda dados que várias partes do app precisam ver e alterar, e todas enxergam o mesmo estado. Uma `ref` dentro de uma página só existe nela e é perdida quando a página é desmontada. Com a store, a lista é carregada uma vez e fica compartilhada, sem refazer o fetch a cada troca de rota.

**No meu projeto:** a lista de livros fica na store `src/stores/livros.js`, e três páginas usam essa mesma store:

- `ListaView.vue`: mostra, filtra e alterna os livros;
- `NovoView.vue`: chama `adicionar` para incluir um livro novo;
- `DetalheView.vue`: procura o livro pelo id na lista da store.

O problema resolvido: um livro cadastrado em `/novo` aparece na lista em `/`, e um livro marcado como emprestado na lista aparece como emprestado no detalhe. Com uma `ref` local em cada página, cada uma teria sua própria cópia e os dados não bateriam.

```js
const store = useLivrosStore()
```

Uma `ref` local é suficiente para dados que só importam a uma tela, como o gênero escolhido no filtro, que só a `ListaView` usa (`src/views/ListaView.vue`):

```js
const generoSelecionado = ref('Todos')
```

### Questão 4 — rotas e publicação
**Explicação:** O Vue Router faz o app ser uma página só (SPA): o navegador carrega o `index.html` uma vez e o JavaScript decide qual componente mostrar de acordo com o endereço. Para `/item/2`, o router entra na rota `/item/:id` e entrega o `2` em `route.params.id`. Para `/item/999`, a mesma rota abre, mas nenhum livro tem esse id e aparece "Item não encontrado". Para `/abc`, nenhuma rota combina e a rota curinga mostra a página 404. O `vercel.json` é necessário porque, ao digitar `/item/2` direto, o navegador pede esse caminho ao servidor, que não tem um arquivo com esse nome e responderia 404. A regra de rewrite manda todo caminho para o `index.html`, e aí o router assume.

**No meu projeto:** `src/router/index.js`

```js
{ path: '/item/:id', name: 'detalhe', component: DetalheView },
{ path: '/parte3', name: 'parte3', component: MuralAdocao },
{ path: '/:pathMatch(.*)*', name: 'nao-encontrado', component: NaoEncontradoView },
```

`src/views/DetalheView.vue` encontra o item a partir do endereço:

```js
const livro = computed(() => store.livros.find((l) => l.id === Number(route.params.id)))
```

e mostra "Item não encontrado" quando `livro` é `undefined`:

```vue
<p v-else>Item não encontrado</p>
```

`vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Resultado: `/item/2` mostra "O Hobbit", `/item/999` mostra "Item não encontrado" e `/abc` mostra a página 404.

### Questão 5 — fetch e estados da tela
**Explicação:** `fetch` devolve uma Promise, e `await` faz a função esperar essa Promise terminar antes de seguir para a próxima linha. `resposta.json()` também devolve uma Promise, porque ler o corpo da resposta leva tempo. Sem o `await` nele, `livros.value` receberia a Promise e não o array de livros; a lista ficaria quebrada (o `filter` e o `v-for` não funcionam em uma Promise). Para o carregamento, uso `carregando`, que fica `true` durante a busca. Para o erro, uso `try/catch` e a ref `erro`, que guarda a mensagem mostrada na tela.

**No meu projeto:** `src/stores/livros.js`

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

E em `src/views/ListaView.vue` a tela reage a esses estados:

```vue
<p v-if="store.carregando">Carregando...</p>
<p v-else-if="store.erro" class="erro" role="alert">{{ store.erro }}</p>
```

Enquanto busca aparece "Carregando..."; se o fetch falhar (rede ou status diferente de 200), cai no `catch` e aparece a mensagem de erro. O `finally` desliga o carregamento nos dois casos.

---

## Parte 3 — Código pronto

Corrigi um problema por vez, rodando o projeto e olhando a tela e o console (F12) depois de cada correção. As linhas abaixo são as do arquivo original. O arquivo corrigido está em `src/views/MuralAdocao.vue`.

### Problema 1
- **Linha:** 42
- **O que observei** (tela e console): a tela ficou em branco. Console: `Property "animal" was accessed during render but is not defined on instance` e `Uncaught TypeError: Cannot read properties of undefined (reading 'disponivel')`.
- **Causa:** `v-if` e `v-for` no mesmo elemento. No Vue 3 o `v-if` é avaliado antes do `v-for`, então `animal` ainda não existe quando `animal.disponivel` é lido.
- **Correção:** tirei o `v-if` do `<li>` e passei o filtro de disponíveis para o `computed`.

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
- **Linha:** 11
- **O que observei** (tela e console): a tela ficou presa em "Carregando..." e o console mostrou `Uncaught TypeError: animais.value.filter is not a function`.
- **Causa:** `resposta.json()` devolve uma Promise e faltou o `await`. `animais.value` recebeu a Promise em vez do array.
- **Correção:**

```js
const dados = await resposta.json()
```

### Problema 3
- **Linha:** 22
- **O que observei** (tela e console): a lista apareceu, mas o texto ficou "Mostrando 3 de animais", sem o total. Não houve erro no console.
- **Causa:** `animais` é uma `ref`, então dentro do script o array está em `animais.value`. `animais.length` é `undefined`.
- **Correção:**

```js
const total = computed(() => animais.value.length)
```

### Problema 4
- **Linha:** 29
- **O que observei** (tela e console): digitar "mia" no campo de busca não mudava a lista, que continuava com 3 animais. Sem erro no console.
- **Causa:** `:value="busca"` só leva o valor da ref para o input (um sentido). O que o usuário digita nunca volta para `busca`.
- **Correção:**

```vue
<input id="busca" v-model="busca" />
```

### Problema 5
- **Linha:** 18
- **O que observei** (tela e console): ao escolher "Gato" no select, a lista mostrava `Thor (Gato)`, e ao escolher "Cachorro", `Mia (Cachorro)`. Os dados originais eram alterados e o filtro não filtrava. Sem erro no console.
- **Causa:** `(a.especie = especie.value)` usa `=` (atribuição) em vez de `===` (comparação). A atribuição sobrescreve a espécie de cada animal e devolve um valor verdadeiro, então todos passam no filtro.
- **Correção:**

```js
.filter(a => especie.value === 'Todas' || a.especie === especie.value)
```

---

## Declaração de uso de IA

- **Ferramentas usadas:** Claude (Claude Code, da Anthropic).
- **Para quê:** montar a estrutura do projeto (Vue 3, Vite, Router e Pinia), escrever os componentes, a store, o CSS, o `vercel.json`, a documentação, e ajudar a investigar e corrigir os 5 problemas da Parte 3.
- **O que eu conferi ou mudei no que a IA gerou:** PREENCHA COM SUAS PALAVRAS o que você leu, testou e alterou. Exemplo: rodei o projeto, testei o cadastro com título vazio, abri /item/2, /item/999 e /abc, e entendi cada trecho colado acima.
