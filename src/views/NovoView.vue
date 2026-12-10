<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useLivrosStore } from '../stores/livros'

const store = useLivrosStore()
const router = useRouter()

const titulo = ref('')
const autor = ref('')
const genero = ref('')
const emprestado = ref(false)
const erroTitulo = ref('')

async function salvar() {
  if (titulo.value.trim() === '') {
    erroTitulo.value = 'O título é obrigatório.'
    return
  }
  erroTitulo.value = ''
  await store.carregar()
  store.adicionar({
    titulo: titulo.value.trim(),
    autor: autor.value.trim(),
    genero: genero.value.trim(),
    emprestado: emprestado.value,
  })
  router.push('/')
}
</script>

<template>
  <section>
    <h2>Cadastrar livro</h2>
    <form class="formulario" @submit.prevent="salvar" novalidate>
      <div class="campo">
        <label for="titulo">Título</label>
        <input id="titulo" v-model="titulo" type="text" :aria-invalid="erroTitulo !== ''" />
        <p v-if="erroTitulo" class="erro" role="alert">{{ erroTitulo }}</p>
      </div>

      <div class="campo">
        <label for="autor">Autor</label>
        <input id="autor" v-model="autor" type="text" />
      </div>

      <div class="campo">
        <label for="genero">Gênero</label>
        <input id="genero" v-model="genero" type="text" />
      </div>

      <div class="campo campo-check">
        <input id="emprestado" v-model="emprestado" type="checkbox" />
        <label for="emprestado">Emprestado</label>
      </div>

      <button type="submit" class="botao">Salvar</button>
    </form>
  </section>
</template>
