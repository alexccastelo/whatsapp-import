# Aplicativo de Leitura de Histórico do WhatsApp

Este projeto visa desenvolver uma aplicação web completa para importar, analisar e visualizar históricos de conversas do WhatsApp a partir de arquivos `.ZIP`.

## Visão Geral da Solução

O usuário poderá fazer o upload do arquivo `.ZIP` exportado do WhatsApp. O sistema extrairá o conteúdo, analisará o arquivo de texto para reconstruir a linha do tempo da conversa e fará a ligação com as mídias (imagens, vídeos, áudios) no local correto. Tudo será salvo em um banco de dados SQLite local, permitindo pesquisas rápidas por texto e filtros por data.

A aplicação terá um design estético muito rico (Aesthetics-first), utilizando "glassmorphism", dark mode suave e animações modernas, garantindo que o visual seja de ponta.

## User Review Required

> [!IMPORTANT]  
> **Framework:** Pretendo usar **Next.js (App Router)** com **React**. Isso permite ter o backend (para lidar com o arquivo zip e o banco de dados) e o frontend (visual) no mesmo projeto, facilitando a execução local.
> 
> **Armazenamento:** O banco de dados sugerido será o **SQLite** e as mídias extraídas do `.ZIP` serão salvas localmente em uma pasta `public/uploads` para serem exibidas na web.
> 
> **Design:** Conforme as diretrizes, usaremos **Vanilla CSS** (sem Tailwind, a menos que você prefira) focado em um design premium, animado e responsivo.

## Open Questions

> [!QUESTION]
> 1. Você tem preferência pelo uso do **TailwindCSS** ou posso seguir usando apenas **Vanilla CSS** moderno para ter controle total sobre os estilos "glassmorphism" e animações?
> 2. O histórico do WhatsApp pode ser exportado de **iOS** ou **Android** (eles têm formatos de texto ligeiramente diferentes). O sistema será construído para tentar identificar e processar ambos. Você usa iOS ou Android na sua exportação principal?
> 3. Você gostaria de focar apenas em uma visualização estilo "desktop" (tela cheia) ou prefere que a visualização mimetize a tela de um celular no centro do monitor?

## Proposed Changes

### 1. Inicialização do Projeto
#### [NEW] `package.json` e estrutura base do Next.js
- Criar o projeto usando `npx create-next-app`
- Instalar dependências necessárias: `sqlite3`, `sqlite`, `adm-zip` (para ler o zip) e `date-fns` (para manipulação de datas).

### 2. Backend (Next.js API Routes)
#### [NEW] `app/api/upload/route.js`
- Rota para receber o upload do `.ZIP`.
- Descompactar o arquivo usando `adm-zip`.
- Ler o arquivo de texto principal (`_chat.txt` ou `WhatsApp Chat.txt`).
- Expressões regulares para mapear datas, remetentes, mensagens e menções a arquivos anexados.
- Salvar arquivos de mídia na pasta `public/uploads/`.
- Inserir dados no SQLite.

#### [NEW] `app/api/messages/route.js`
- Rota para buscar as mensagens no banco SQLite.
- Aceitar parâmetros de busca (`query` para texto) e (`date` para filtragem de data).

#### [NEW] `lib/db.js`
- Conexão e inicialização do banco SQLite.
- Criação das tabelas `chats` e `messages`.

### 3. Frontend (React Components + Vanilla CSS)
#### [NEW] `app/page.js`
- Tela principal contendo a lógica de estado (mensagens, filtros, barra de busca).

#### [NEW] `components/Uploader.js`
- Área de "drag and drop" muito bonita para importar o arquivo `.ZIP`.

#### [NEW] `components/ChatViewer.js`
- Área principal de visualização da conversa.
- Renderização condicional para texto ou mídia (imagens, áudios, vídeos).

#### [NEW] `components/Filters.js`
- Barra lateral ou superior elegante com busca textual e calendário para filtro de datas.

#### [NEW] `app/globals.css` / `app/page.module.css`
- Estilos focados em Dark Mode, Glassmorphism (fundos translúcidos), gradientes e tipografia moderna (ex: fonte Inter).

## Verification Plan

### Testes Manuais
- Executar `npm run dev`.
- Fazer o upload de um `.ZIP` válido de exportação do WhatsApp contendo texto e imagens.
- Verificar se as imagens carregam no fluxo correto da conversa.
- Testar a barra de pesquisa procurando uma palavra específica e ver se a lista de mensagens é filtrada em tempo real.
- Testar o filtro de data para exibir mensagens apenas de um dia específico.
- Inspecionar a pasta local para verificar se o banco de dados `database.sqlite` foi gerado e populado corretamente.
