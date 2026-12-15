require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const { prepararBanco } = require("./setup.js");

const isProd = process.env.AMBIENTE === "prod";

// Pasta de uploads. No Render, aponte UPLOAD_DIR para o disco persistente (ex.: /app/uploads).
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, "uploads");
process.env.UPLOAD_DIR = uploadDir; // as rotas leem o mesmo valor
fs.mkdirSync(uploadDir, { recursive: true });

//Importa as rotas a serem usadas
const rotasVendedor = require("./routes/vendedor.route.js");
const rotasProduto = require("./routes/product.route.js");
const rotasCooperativa = require("./routes/cooperativa.route.js");
const rotasCooperativaVendedor = require("./routes/cooperativa_vendedor.route.js");

const app = express();//Inicializa o servidor express

// O Render coloca um proxy (HTTPS) na frente do container
app.set("trust proxy", 1);

//Protege o cabeçalho das request
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: [ "'self'" ],
                //As páginas usam CDNs (Materialize, Google Fonts, Unsplash) e scripts/estilos inline
                scriptSrc: [ "'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com" ],
                scriptSrcAttr: [ "'unsafe-inline'" ],
                styleSrc: [ "'self'", "'unsafe-inline'", "https:" ],
                fontSrc: [ "'self'", "data:", "https:" ],
                imgSrc: [ "'self'", "data:", "blob:", "https:" ],
                // O front chama a API na mesma origem (URLs relativas), então 'self' basta
                connectSrc: [ "'self'" ],
                baseUri: [ "'self'" ],
                formAction: [ "'self'" ],
                frameAncestors: [ "'self'" ],
                // Em produção (HTTPS no Render) força https; em dev/docker local (http) fica desligado
                upgradeInsecureRequests: isProd ? [] : null
            }
        },
        // Estes dois cabeçalhos só funcionam em origens confiáveis (HTTPS/localhost) e geravam
        // avisos no Chrome ao acessar por http://IP. O site não depende deles.
        crossOriginOpenerPolicy: false,
        originAgentCluster: false
    })
);

app.use(cors());
app.use(morgan(isProd ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check (usado pelo Render e pelo Docker) - não depende do banco
app.get("/status", (req, res) => {
    res.json({ mensagem: "Funcionando", status: 200 });
});

//Cria um ponto para uso das Rotas
app.use("/api", rotasVendedor);
app.use("/api", rotasProduto);
app.use("/api", rotasCooperativa);
app.use("/api", rotasCooperativaVendedor);

//Faz o express servir o diretório de uploads e os arquivos do site
app.use("/uploads", express.static(uploadDir));
app.use(express.static(path.join(__dirname, "public")));

// Tratamento de erros (ex.: arquivo inválido / grande demais no upload)
app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || (err.name === "MulterError" ? 400 : 500);
    res.status(status).json({ mensagem: err.message || "Erro no servidor" });
});

const PORT = Number(process.env.PORT) || 3000; // o Render define PORT automaticamente

async function iniciar() {
    await prepararBanco();
    app.listen(PORT, "0.0.0.0", () => console.log(`Servidor rodando na porta ${PORT} (${process.env.AMBIENTE || "dev"})`));
}

iniciar().catch((error) => {
    console.error("Falha ao iniciar:", error);
    process.exit(1);
});
