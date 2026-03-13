# 🌍 Good World

> *Every place has something beautiful.*

Um arquivo vivo de alegria, pertencimento e maravilha cotidiana — compartilhado por pessoas de todos os cantos do mundo. Contribuições são moderadas automaticamente por IA em 10 idiomas.

---

## 📋 O que você precisa criar (tudo gratuito)

| Conta | Link | Custo |
|-------|------|-------|
| **GitHub** | github.com | Gratuito |
| **Vercel** | vercel.com | Gratuito |
| **Anthropic** (API) | console.anthropic.com | Pay-as-you-go (~R$0,05/moderação) |

---

## 🚀 Deploy passo a passo

### PARTE 1 — Criar conta GitHub e subir o código

1. Acesse **github.com** e clique em **Sign up**
2. Crie sua conta (e-mail + senha)
3. Após entrar, clique no **+** (canto superior direito) → **New repository**
4. Nome do repositório: `good-world`
5. Deixe **Public** selecionado
6. Clique em **Create repository**

Agora você vai subir os arquivos. No terminal do seu computador:

```bash
# Instale o Node.js em nodejs.org se ainda não tiver

# Navegue até a pasta do projeto
cd caminho/para/goodworld

# Instale as dependências
npm install

# Inicie o Git
git init
git add .
git commit -m "Good World — primeiro deploy"

# Conecte ao GitHub (substitua SEU_USUARIO pelo seu usuário)
git remote add origin https://github.com/SEU_USUARIO/good-world.git
git branch -M main
git push -u origin main
```

---

### PARTE 2 — Criar sua chave de API da Anthropic

1. Acesse **console.anthropic.com**
2. Crie uma conta com seu e-mail
3. Vá em **API Keys** → **Create Key**
4. Dê um nome (ex: `good-world-prod`)
5. **Copie a chave** — ela começa com `sk-ant-...`
6. Guarde em lugar seguro (você não consegue ver novamente)

> 💡 Adicione crédito em **Billing** → **Add Credits** (USD 5 já dura bastante)

---

### PARTE 3 — Deploy no Vercel

1. Acesse **vercel.com** e clique em **Sign up with GitHub**
2. Autorize o Vercel a acessar seus repositórios
3. Clique em **Add New Project**
4. Encontre `good-world` na lista → clique em **Import**
5. Em **Framework Preset**, selecione **Vite**
6. Antes de clicar em Deploy, vá em **Environment Variables** e adicione:

   | Name | Value |
   |------|-------|
   | `ANTHROPIC_API_KEY` | `sk-ant-...` (sua chave) |

7. Clique em **Deploy** 🎉

Em 2-3 minutos seu site estará no ar em um endereço como:
`https://good-world-seuusuario.vercel.app`

---

### PARTE 4 — Domínio personalizado (opcional)

Para ter um endereço como `goodworld.com`:

1. Compre o domínio em **registro.br** (para .com.br) ou **namecheap.com** (para .com)
   - Custo: ~R$50–80/ano para .com
2. No painel do Vercel, vá em **Settings → Domains**
3. Adicione seu domínio
4. O Vercel mostrará os registros DNS para configurar no seu registrador
5. Aguarde até 24h para propagar

---

## 💰 Custos estimados

| Item | Custo |
|------|-------|
| Hospedagem Vercel | R$ 0/mês |
| API Anthropic (até 500 moderações/mês) | ~R$ 3–10/mês |
| Domínio .com | ~R$ 60/ano |
| **Total mensal** | **~R$ 5–15/mês** |

---

## 🛠 Estrutura do projeto

```
goodworld/
├── src/
│   ├── App.jsx          # Interface principal
│   ├── main.jsx         # Entrada React
│   └── index.css        # Estilos globais
├── api/
│   └── moderate.js      # Função serverless (protege a API key)
├── public/
│   └── globe.svg        # Ícone do site
├── index.html           # HTML base
├── vite.config.js       # Configuração Vite
├── vercel.json          # Configuração Vercel
└── package.json         # Dependências
```

---

## 🔒 Segurança

A chave da API da Anthropic **nunca fica exposta no browser**.
Ela vive apenas na variável de ambiente do Vercel e é chamada pela função serverless em `api/moderate.js`.

---

## 🌱 Próximos passos sugeridos

- [ ] Google Maps Places API para autocomplete de localização
- [ ] Painel de admin para revisar posts manualmente
- [ ] Filtro por continente / país
- [ ] Versão multilíngue da interface
- [ ] Compartilhamento em redes sociais com preview bonito
- [ ] Newsletter semanal com os melhores posts

---

*Feito com ❤️ para todo mundo, em todo lugar.*
