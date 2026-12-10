<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useLivrosStore } from '../stores/livros'

const route = useRoute()
const store = useLivrosStore()

onMounted(() => store.carregar())

const livro = computed(() => store.livros.find((l) => l.id === Number(route.params.id)))
</script>

<template>
  <section>
    <p v-if="store.carregando">Carregando...</p>
    <p v-else-if="store.erro" class="erro" role="alert">{{ store.erro }}</p>

    <article v-else-if="livro" class="card">
      <h2>{{ livro.titulo }}</h2>
      <p>Autor: {{ livro.autor }}</p>
      <p>Gênero: {{ livro.genero }}</p>
      <p>Situação: {{ livro.emprestado ? 'Emprestado' : 'Disponível' }}</p>
    </article>

    <p v-else>Item não encontrado</p>

    <p><RouterLink to="/">← Voltar para a lista</RouterLink></p>
  </section>
</template>
