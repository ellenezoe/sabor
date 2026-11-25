#definir uma imagem do node js para o projeto
FROM node:24.21.0-alpine

#definir uma pasta de trabalho do projeto 
WORKDIR /app

#copiar o arquivo com bibliotecas do Node.js
COPY package*.json ./

#instalar as dependencias do projeto
RUN npm install

#copiar o restante dos arquivos 
COPY . .

#expor a porta de acesso ao conteiner
EXPOSE 3000

#executar comando para iniciar a aplicação
CMD [ "npm","run","start"]