require('dotenv').config();

/**
 * Seleção de ambiente:
 *  - AMBIENTE=prod -> PostgreSQL (Render). Usa DATABASE_URL (padrão do Render) ou DB_URL_SERVER.
 *  - qualquer outro -> MySQL (desenvolvimento / docker-compose).
 */
const isProd = process.env.AMBIENTE === "prod";

const db_dev = {
    client: 'mysql2',
    connection: {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME
    }
};

const db_prod = {
    client: 'pg',
    connection: {
        connectionString: process.env.DATABASE_URL || process.env.DB_URL_SERVER,
        // DB_SSL=false desliga o SSL (ex.: Postgres local). Por padrão fica ligado.
        ssl: process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false }
    },
    pool: { min: 0, max: 10 }
};

const knex = require('knex')(isProd ? db_prod : db_dev);

/**
 * Insere um registro e devolve o id gerado, em MySQL e em PostgreSQL.
 * (No PostgreSQL o knex só devolve o id com .returning(); no MySQL vem direto.)
 */
knex.inserir = async function (tabela, dados, chave) {
    if (isProd) {
        const [linha] = await knex(tabela).insert(dados).returning(chave);
        return (linha && typeof linha === "object") ? linha[chave] : linha;
    }
    const [id] = await knex(tabela).insert(dados);
    return id;
};

module.exports = knex;
