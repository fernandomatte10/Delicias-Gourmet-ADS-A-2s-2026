// Importa os schemas do projeto
import {adicionalType} from './adicionalType'
import {produtoType} from './produtoType'
import {categoriaType} from './categoriaType'

// Registra os schemas utilizados pelo Sanity Studio
export const schemaTypes = [
  produtoType,
  adicionalType,
  categoriaType,
]