const rota_docker = "10.20.4.62";
const rota_local = "localhost";

const dev = true;

const rota = (dev) ? rota_local: rota_docker;

module.exports = rota;