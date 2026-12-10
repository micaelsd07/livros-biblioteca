<script setup>
import { ref, computed, onMounted } from 'vue'
import CardItem from '../components/CardItem.vue'
import { useLivrosStore } from '../stores/livros'

const store = useLivrosStore()
const generoSelecionado = ref('Todos')

onMounted(() => store.carregar())

const generos = computed(() => [...new Set(store.livros.map((l) => l.genero))].sort())

const filtrados = computed(() =>
  generoSelecionado.value === 'Todos'
    ? store.livros
    : store.livros.filter((l) => l.genero === generoSelecionado.value),
)
</script>

<template>
  <section>
    <h2>Acervo</h2>

    <p v-if="store.carregando">Carregando...</p>
    <p v-else-if="store.erro" class="erro" role="alert">{{ store.erro }}</p>

    <template v-else>
      <div class="campo">
        <label for="genero">Filtrar por gênero</label>
        <select id="genero" v-model="generoSelecionado">
          <option>Todos</option>
          <option v-for="g in generos" :key="g">{{ g }}</option>
        </select>
      </div>

      <p>Mostrando {{ filtrados.length }} de {{ store.livros.length }} itens</p>

      <div class="grade">
        <CardItem
          v-for="livro in filtrados"
          :key="livro.id"
          :item="livro"
          @alternar="store.alternar"
        />
      </div>
    </template>
  </section>
</template>
