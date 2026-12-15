const formEntrar = document.getElementById("formEntrar");

formEntrar.addEventListener("submit", async(Event) =>{
    Event.preventDefault();

    const dados = new FormData(formEntrar);
    const objeto = Object.fromEntries(dados);

        try {
        const response = await fetch("/api/vendedor/entrar", {
            method: "POST",
            headers:{ "Content-Type": "application/json"},
            body: JSON.stringify(objeto)
        });

        const resultado = await response.json();
        
        if(!response.ok){
            throw new Error(resultado.mensagem);
        }

        console.log(resultado);
        //mostra um alerta com uma mensagem
        alert(resultado.mensagem);
        formEntrar.reset(); //zera todos os campos do formulario HTML

        window.location.href=  'painel.html';
    } catch (error) {
        console.error(error);
        alert(error.message || "Não foi possível entrar.");
    }
});