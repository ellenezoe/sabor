const formProduto = document.getElementById("formProduto");

formProduto.addEventListener("submit", async (Event) => {
    Event.preventDefault();

    const dados = new FormData(formProduto);

    try {
        const response = await fetch("/api/produto/cadastrar", {
            method: "POST",
            body: dados
        });

        const resultado = await response.json();
        
        if(!response.ok){
            throw new Error(resultado.mensagem);
        }

        console.log(resultado);
        //mostra um alerta com uma mensagem
        alert(resultado.mensagem);
        formProduto.reset(); //zera todos os campos do formulario HTML
    } catch (error) {
        console.error(error);
        alert(error.message || "Não foi possível cadastrar o produto.");
    }
});