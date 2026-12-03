require("dotenv").config();

const db_dev = {
    client: 'mysql2',
    connection: {
        host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME
    }
};

const db_prod= {
    client: 'pg',
    connection: {
       connectionString: process.env.DB_HOST_SERVER,
       ssl:{
        rejectUnauthorized: false 
       }

    }
};

const knex = require('knex')(
    (process.env.AMBIENTE == "prod") ? db_prod: db_dev
);

module.exports = knex;