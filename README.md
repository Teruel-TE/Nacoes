## Site público

Acesse o site pelo [Arquivo de JK](https://teruel-te.github.io/Nacoes/html/).

O site é publicado pelo GitHub Pages a partir da pasta `public`.

## 🚀 Como executar o projeto

Para executar a API localmente, siga os passos abaixo.

### 1. Instalação do Node.js

Antes de começar, certifique-se de que o **Node.js (LTS)** esteja instalado em sua máquina.

Abra o terminal **CMD** e execute:

```bash
winget install OpenJS.NodeJS.LTS
```

Após a instalação, reinicie o terminal e verifique se tudo foi instalado corretamente:

```bash
node -v
npm -v
```

### 2. Instalação das dependências

Com o Node.js instalado, abra o terminal na pasta raiz do projeto e execute:

```bash
npm install
```

Esse comando instalará todas as dependências necessárias para o funcionamento da API.

### 3. Inicialização da API

Com as dependências instaladas, você já pode iniciar o servidor.

Escolha um dos comandos disponíveis:

**Modo padrão:**
```bash
npm start
```

**Modo desenvolvimento:**
```bash
npm run dev
```

Com `npm start`, alterações nos arquivos dentro de `public` recarregam a página aberta automaticamente. Reinicie o servidor uma vez para ativar esse recurso se ele já estava rodando.

> 💡 **Dica:** O modo `dev` também reinicia o servidor quando `server.js` é alterado.

---

### ✅ Tudo pronto!

Após iniciar o servidor, a API estará pronta para receber requisições e executar suas funcionalidades.

**Bom desenvolvimento!** 💻