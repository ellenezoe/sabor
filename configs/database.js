require('dotenv').config();

const knex = require('knex')({
    client: 'pg',
    connection: {
        host: process.env.DB_HOST_SERVER || 'localhost',
            port: process.env.DB_PORT_SERVER,
            user: process.env.DB_USER_SERVER,
            password: process.env.DB_PASS_SERVER,
            database: process.env.DB_NAME_SERVER
    }
});

module.exports = knex;