// 1 - Importa o Express - ele CRIA e GERENCIA o nosso SERVIDOR
const express = require("express");

// 2 - Importa o CORS - permite que o navegador "converse com o servidor"
const cors = require("cors");

//2.1 - Importa a conexão com o banco de dados
const db = require("./db.js");

// 2.2 - Importar o session que permite gerenciar sessões de usuário
const session = require("express-session");

//2.3 - Importa o bcryptsjs - para criptografar e comparar senhas
const bcrypt = require("bcryptjs");

// 3 - Cria o SERVIDOR  (como ligar um PC)
const app = express();

// 3.1 - Cria uma lista de instâncias de conexões com FRONT-END
const listOrigin = [
    "http://localhost:5500", // ambiente local Live Server
    "http://127.0.0.1:5500", // ambiente local Live Server
    "http://localhost:5501", // ambiente local Live Server
    "https://larasoares09.github.io" // domínio do frontend em produção
]

// 4 - Ativa o CORS  - libera a comunicação 
//      entre front-end e back-end
app.use(cors({
    origin:listOrigin, // só aceita requisições dessas origens
    credentials: true, // permite o envio de cookies entre domínios
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], // métodos HTTP permitidos no site
    allowedHeaders: ["Content-type","Authorization"] // Cabeçalhos aceitos
}));

// 5 - Ativa o leitor de JSON 
//   - permite entender os dados recebidos
// sem isso, o servidor não consegue ler o que o form envia
app.use(express.json());

// 5.1 - Configuração de sessão (do navegador)
const sessionConfig = {
    secret: process.env.SESSION_SECRET,
    resave: false, // não salva as sessões se não houver mudanças
    name: "edutech.sid", // nome personalizado do cookie da sessão
    saveUninitialized: false, // não cria sessão para usuários não logados
    cookie: {
        httpOnly: true, // bloqueia o acesso via JavaScript
        maxAge: 1000 * 60 * 60 // sessão expira em 1hora
    }
}

// 5.2 - Configura a sessão do servidor
app.use(session(sessionConfig))

// 6 - Define a rota do tipo POST "/contato"
// Quando o form enviar dados para /contato, 
// essa função executa 
app.post("/contato", async(req,res) => {
     try{
        const {nome,email,mensagem} = req.body;
        // Valida os campos e evita textos apenas com espaços
        if(typeof nome !== "string" || typeof email !== "string" ||
           typeof mensagem !== "string" || !nome.trim() ||
           !email.trim() || !mensagem.trim()){
            return res.status(400).json({erro: "Preencha todos os campos!"});
        }
        // Insere os dados no banco de dados
        await db.execute(
            "INSERT INTO tb_contatos(nome,email,mensagem) VALUES(?,?,?)",
            [nome,email,mensagem]
        );
        res.status(201).json({mensagem: "Mensagem enviada com sucesso!"});
    } catch(erro){
        console.error(erro);
        res.status(500).json({erro: "Erro ao enviar mensagem!"});
    }
}); 

app.post ("/cadastro", async (req,res)=>{
    try{
        //const nome = req.body.nome
        //const email = req.body.email
        //const senha = req.body.senha

        const {nome,email,senha} = req.body
        if(!nome || !email || !senha){
            return res.status(400).json({erro:"Preencha todos os campos!"})
        }
        // Crio um array[rows] e guardo dentro do resultado da seleção
        const [rows] = await db.execute("SELECT id FROM tb_usuarios WHERE email=?", [email])
         // busca se o email existe no banco e retorna o id
         if(rows.length > 0){
            return res.status(409).json({erro:"Email já cadastrado!"})
        }
        // Criptografa a senha e guarda dentro da variável
        const senhaHash = await bcrypt.hash(senha,10);
            // gera o hash da senha com custo 10(mais seguro)

        await db.execute("INSERT INTO tb_usuarios(nome,email,senha)VALUES(?,?,?)",[nome,email,senhaHash])
        // substitui os ? pelos valores reais vindos do form
        res.status(201).json({mensagem:"Cadastro realizado com sucesso!"})
            // retorna 201(criado com sucesso)    

    } catch(erro){
        // Retorna 500 se o servidor não conseguir cadastrar
        console.error(erro); // aparece no terminal pro dev
        res.status(500).json({erro: "Erro ao cadastar usuário!"})
    }
})

app.post("/login", async (req,res)=>{
     try{
        const email = req.body.email
        const senha = req.body.senha      

        if(!email || !senha){
            return res.status(400)
               .json({mensagem: "Preencha todos os campos"})
        }

        //Cria um array[rows] e 
        //  guardo dentro o resultado do select 
    
        const [rows] = await db.execute("SELECT id,nome,email,senha FROM tb_usuarios WHERE email=?",[email])
        // Busca se o email existe no banco e retorna o ID

        if(rows.length == 0){
            // retorna 401 se não achar usuário com esse email
            return res.status(401).
                json({erro: "Usuário não encontrado"});
        };

        const usuario = rows[0] 
            // pega primeiro(e único) resultado da consulta SQL

        // descriptografar a senha e guarda dentro de uma variável
        const senhaCorreta = await bcrypt.compare(senha,usuario.senha)
        // compara a senha digitada no form com a senha hash salva no banco (true/false)

        if(!senhaCorreta){
            // senha hash for diferente da senha digitada = false
            return res.status(401).json({erro: "Senha inválida!"})
        }

        req.session.usuario = {
            // Cria a sessão do servidor
            //   com os dados do usuário no navegador
            id : usuario.id, //ID interno do usuário
            nome: usuario.nome, // nome para exibir na interface
            email: usuario.email //email para referencia futura
        }
        res.status(200).json({mensagem: "Login realizado com sucesso!"})
        // status 200 -> sucesso!

    } catch(erro){
        console.error(erro); // aparece no terminal
        res.status(500).json({erro: "Erro ao fazer login"});
    }
})  
  

    // 9 - Inicia o servidor na porta 3000
    // Depois disso, o servidor fica "ouvindo" por novas mensagens
    app.listen(3000, ()=>{
        console.log("Sevidor rodando em http://localhost:3000");
    });