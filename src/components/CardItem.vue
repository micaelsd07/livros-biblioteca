<script setup>
import { RouterLink } from 'vue-router'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['alternar'])
</script>

<template>
  <article class="card">
    <h2 class="card-titulo">
      <RouterLink :to="`/item/${props.item.id}`">{{ props.item.titulo }}</RouterLink>
    </h2>
    <p>Autor: {{ props.item.autor }}</p>
    <p>Gênero: {{ props.item.genero }}</p>
    <p>
      <span :class="['selo', props.item.emprestado ? 'selo-emprestado' : 'selo-livre']">
        {{ props.item.emprestado ? 'Emprestado' : 'Disponível' }}
      </span>
    </p>
    <button type="button" class="botao" @click="emit('alternar', props.item.id)">
      {{ props.item.emprestado ? 'Marcar como devolvido' : 'Marcar como emprestado' }}
    </button>
  </article>
</template>
