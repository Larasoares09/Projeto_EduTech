const formCadastro = document.getElementById("formCadastro");

// CRIA UMA VARIÁVEL PARA RECEBER A URL DA REQUISIÇÃO API
const API_URL = "http://localhost:3000" 

// use local host para desenvolvimento local; 
// use o link do render para produção quando publicar o site

if(formCadastro){
    formCadastro.addEventListener("submit", function(evento){
        evento.preventDefault() // evita que o form atualize a página

        const nome = document.getElementById("nomeCadastro").value;
        const email = document.getElementById("emailCadastro").value;
        const senha = document.getElementById("senhaCdastro").value;
        const confirmarSenha = document.getElementById("confirmarSenhaCadastro").value;
        const mensagem = document.getElementById("mensagemCadastro")

        // acessar o parágrafo e limpar
        mensagem.textContent = ""

        // VALIDAÇÃO - campo vazio > interrompe
        if(!nome || !email || !senha || !confirmarSenha){
            mensagem.textContent = "Preencha todos os campos!"
            return
        }
        // VALIDAÇÃO - senhas diferentes > interrompe
        if(senha !== confirmarSenha){
            mensagem.textContent = "As senhas não são iguais"
            return
        }
    })
    try{
        //Enviar os dados para o servidor
        const resposta = fetch(`${API_URL}/cadastro`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({nome,email,senha})           
        });

        // Lê a resposta como objeto JS
        const dados = resposta.json();

       // Exibe mensagem de sucesso JS
       mensagem.textContent = dados.mensagem || dados.erro

       // 200 - 299 = sucesso > limpa o form
       if(resposta.ok){
        formCadastro.resert()
       }

    } catch(erro){
        mensagem.textContent = erro
    }
}

const formLogin = document.getElementById("formLogin")

if(formLogin){
    // Escuta o envio do form
    formLogin.addEventListener("submit", function(event){
        event.preventDefault(); // Cancela o recarregamento

        // Lê o que o usuário digitou
        const email = document.getElementById("emailLogin").value;
        const senha = document.getElementById("senhaLogin").value;
        const mensagem = document.getElementById("mensagemLogin");
        mensagem.textContent = ""; // Apaga mensagem no parágrafo

        // VALIDAÇÃO DE CAMPOS OBRIGATÓRIOS
        if(!email || !senha){
            mensagem.textContent = "Preencha email e senha!"
            return
        }
    })
}