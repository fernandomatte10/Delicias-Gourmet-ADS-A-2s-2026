# Adicionais no Sanity

O código da aplicação atual está em `Site`; `docs` mantém uma versão anterior e não foi atualizado nesta alteração.

1. Inicie o Studio em `admin` com `npm run dev` ou publique a nova versão do Studio pelo fluxo habitual.
2. Em **Adicional**, cadastre e publique nome, descrição opcional, valor e disponibilidade.
3. Edite cada produto, selecione **Adicionais disponíveis** e publique o produto.
4. Inicie ou reinicie o servidor de `Site`. Produtos sem vínculos não oferecem adicionais. Não existe mais uma lista fixa por categoria.

Para preservar as opções anteriores, cadastre Catupiry, Cheddar, Cream cheese, Calabresa e Bacon (antes R$ 5,00 cada) e vincule aos shawarmas desejados. Esta alteração não cria nem publica documentos automaticamente.

O valor aceita R$ 0,00 a R$ 999,99, com até duas casas decimais, equivalente ao intervalo não negativo de DECIMAL(5,2). O Sanity armazena um número; os cálculos dos adicionais usam centavos para somar os valores.

O `_id` é gerado pelo Sanity e é uma string. Ele não corresponde ao `SERIAL` do SQL. Sanity e PostgreSQL são bases separadas: esta alteração não cria a tabela SQL nem sincroniza registros. Uma futura integração deverá mapear os identificadores e definir qual base controla o catálogo.

O servidor valida os vínculos, a disponibilidade e os valores oficiais ao finalizar. Alterações nos adicionais pedem revisão do carrinho; nomes antigos salvos no navegador são convertidos para os identificadores dos adicionais ainda vinculados ao produto. O resumo do WhatsApp usa os valores confirmados pelo servidor.

Testes: em `Site`, execute `node --test test/*.test.cjs`. Em `admin`, execute `npm run build`.
