<script setup>
import { ref, computed, onMounted } from 'vue'

const animais = ref([])
const busca = ref('')
const especie = ref('Todas')
const carregando = ref(true)

onMounted(async () => {
  const resposta = await fetch('/animais.json')
  const dados = await resposta.json()
  animais.value = dados
  carregando.value = false
})

const filtrados = computed(() =>
  animais.value
    .filter(a => a.disponivel)
    .filter(a => especie.value === 'Todas' || a.especie === especie.value)
    .filter(a => a.nome.toLowerCase().includes(busca.value.toLowerCase()))
)

const total = computed(() => animais.value.length)
</script>

<template>
  <h1>Mural de Adoção</h1>

  <label for="busca">Buscar por nome</label>
  <input id="busca" v-model="busca" />

  <label for="especie">Espécie</label>
  <select id="especie" v-model="especie">
    <option>Todas</option>
    <option>Cachorro</option>
    <option>Gato</option>
  </select>

  <p v-if="carregando">Carregando...</p>
  <p v-else>Mostrando {{ filtrados.length }} de {{ total }} animais</p>

  <ul>
    <li v-for="animal in filtrados" :key="animal.id">
      {{ animal.nome }} ({{ animal.especie }})
    </li>
  </ul>
</template>
