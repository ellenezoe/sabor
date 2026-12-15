const express = require("express");
const router = express.Router();
const path = require("path");
const multer = require("multer"); // 1. chamar o multer para o codigo
const fs = require('fs'); //2. chamar o file stream(leitor de arquivo)
const VendedorController = require("../controllers/vendedor.controller");

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads'); // 3. definir pasta 
//4. verifica se a pasta de de arquivos não existe no servidor
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true }); //5... se não existir ele cria ela
}
//6.configura as informações de arquivos para upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const unique = Date.now() + '_' + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    }
});
//7. configura o filtro de arquivos e a pasta de armazenamento
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ok = ['image/jpg', 'image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);

        cb(ok ? null : new Error('Apenas JPG, JPEG, PNG e WEBP'), ok);
    }
});

//ROTAS PARA USO DO CONTROLADOR DE VENDEDORES
router.post("/vendedor/entrar", VendedorController.entrar);
router.post("/vendedor/cadastrar", upload.single("imagem_vendedor"), VendedorController.cadastrar);
router.get("/vendedor/listar", VendedorController.listar);
router.post("/vendedor/atualizar/:id_vendedor", upload.single("imagem_vendedor"), VendedorController.atualizar);
router.post("/vendedor/apagar/:id_vendedor", VendedorController.apagar);

module.exports = router;