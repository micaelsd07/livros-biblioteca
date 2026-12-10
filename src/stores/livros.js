import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useLivrosStore = defineStore('livros', () => {
  const livros = ref([])
  const carregando = ref(false)
  const erro = ref('')
  let promessa = null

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

  function carregar() {
    if (!promessa) promessa = buscar()
    return promessa
  }

  function adicionar(dados) {
    const proximoId = livros.value.reduce((maior, l) => Math.max(maior, l.id), 0) + 1
    livros.value.push({ id: proximoId, ...dados })
  }

  function alternar(id) {
    const livro = livros.value.find((l) => l.id === id)
    if (livro) livro.emprestado = !livro.emprestado
  }

  return { livros, carregando, erro, carregar, adicionar, alternar }
})
