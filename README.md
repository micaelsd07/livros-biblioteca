# Livros da Biblioteca

Atividade de Recuperação, Frameworks Front-End (Vue.js) · 2º ADS · Prof. Wesley Fioreze

- **Nome:** Micael Silva Domiciano
- **RA:** 26180663
- **Tema:** Livros da biblioteca (titulo, autor, genero, emprestado; filtro por genero)
- **Repositório (GitHub):** https://github.com/micaelsd07/livros-biblioteca
- **Site (Vercel):** https://livros-biblioteca.vercel.app

## Tecnologias

Vue 3, Vite, Vue Router e Pinia.

## Rotas

| Rota | Página |
| --- | --- |
| `/` | Lista de livros com filtro por gênero |
| `/novo` | Cadastro de livro |
| `/item/:id` | Detalhe do livro |
| `/parte3` | Componente corrigido da Parte 3 |
| qualquer outra | Página 404 |

## Como rodar

```bash
npm install
npm run dev
```

Para gerar a versão de produção: `npm run build`.

O `vercel.json` redireciona todos os endereços para o `index.html`, o que permite abrir rotas como `/item/2` digitando o endereço direto.
