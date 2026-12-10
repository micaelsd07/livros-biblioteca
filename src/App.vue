<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header class="topo">
    <h1 class="titulo-site">📚 Livros da Biblioteca</h1>
    <nav class="menu" aria-label="Principal">
      <RouterLink to="/">Lista</RouterLink>
      <RouterLink to="/novo">Novo livro</RouterLink>
      <RouterLink to="/parte3">Parte 3</RouterLink>
    </nav>
  </header>
  <main class="conteudo">
    <RouterView />
  </main>
</template>
