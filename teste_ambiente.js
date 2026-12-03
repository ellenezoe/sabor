require("dotenv").config();

if(process.env.AMBIENTE == "prod"){
    console.info("Ambiente em produção");
    return;
}

if(process.env.AMBIENTE == "dev"){
    console.info("Ambiente em desenvolvimento");
    return;
}