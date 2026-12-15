const db = require("./configs/database.js");

async function criar(nome, definicao) {
    if (!(await db.schema.hasTable(nome))) {
        await db.schema.createTable(nome, definicao);
        console.log(`Tabela criada: ${nome}`);
    }
}

/** Cria as tabelas que ainda não existem (seguro para rodar a cada inicialização). */
async function criarTabelas() {
    await criar('produtos', (table) => {
        table.increments('id_produto').primary();
        table.string('nome_produto').notNullable();
        table.text('imagem_produto');
        table.decimal('valor_produto', 10, 2).notNullable();
        table.text('descricao_produto');
        table.string('medida_produto');
    });

    await criar('cooperativas', (table) => {
        table.increments('id_cooperativa').primary();
        table.string('nome_cooperativa').notNullable();
        table.text('localidade_cooperativa');
        table.text('imagem_cooperativa');
        table.string('telefone_cooperativa');
        table.string('email_cooperativa');
    });

    await criar('vendedores', (table) => {
        table.increments('id_vendedor').primary();
        table.string('nome_vendedor').notNullable();
        table.string('telefone_vendedor');
        table.string('email_vendedor');
        table.string('senha_vendedor').notNullable();
        table.string('localidade_vendedor');
        table.text('imagem_vendedor');
    });

    await criar('cooperativas_vendedores', (table) => {
        table.increments('id_cooperativa_vendedor').primary();
        table.integer('id_cooperativa').unsigned().notNullable();
        table.foreign('id_cooperativa').references('id_cooperativa').inTable('cooperativas').onDelete('CASCADE');

        table.integer('id_vendedor').unsigned().notNullable();
        table.foreign('id_vendedor').references('id_vendedor').inTable('vendedores').onDelete('CASCADE');
    });

    await criar('products', (table) => {
        table.increments('id').primary();
        table.string('name').notNullable();
        table.string('category');
        table.string('categoryLabel');
        table.string('unit');
        table.decimal('price', 10, 2).notNullable();
        table.decimal('oldPrice', 10, 2).notNullable();
        table.string('badge');
        table.text('image');
    });
}

/** Tenta algumas vezes: o banco pode demorar alguns segundos para aceitar conexões. */
async function prepararBanco(tentativas = 10, esperaMs = 3000) {
    for (let i = 1; i <= tentativas; i++) {
        try {
            await criarTabelas();
            return;
        } catch (error) {
            console.error(`Banco indisponível (tentativa ${i}/${tentativas}): ${error.message}`);
            if (i === tentativas) throw error;
            await new Promise((r) => setTimeout(r, esperaMs));
        }
    }
}

module.exports = { criarTabelas, prepararBanco };

// `npm run setup` continua funcionando como script avulso
if (require.main === module) {
    prepararBanco()
        .then(() => db.destroy())
        .catch((error) => {
            console.error("erro ao criar tabelas", error);
            process.exit(1);
        });
}
