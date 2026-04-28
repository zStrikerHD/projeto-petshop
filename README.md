# 🐾 PetShop Agenda

Site de agendamento para PetShop com integração ao Google Calendar API.

## ✨ Funcionalidades

- **Escolha de Pacotes**: Banho Simples, Tosa Higiênica, Banho + Tosa, Pacote VIP
- **Calendário Interativo**: Visualize e selecione datas disponíveis
- **Horários em Tempo Real**: Verifica disponibilidade via Google Calendar API
- **Formulário de Agendamento**: Dados do tutor e do pet
- **Confirmação Instantânea**: Evento criado automaticamente no Google Calendar
- **Modo Demo**: Funciona com dados mockados sem configurar a API

## 🚀 Deploy na Vercel

### 1. Configurar o Google Calendar API

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto (ou use um existente)
3. Ative a **Google Calendar API**:
   - Menu → APIs e Serviços → Biblioteca
   - Pesquise "Google Calendar API" → Ativar
4. Crie uma **Conta de Serviço**:
   - Menu → APIs e Serviços → Credenciais
   - Criar Credenciais → Conta de Serviço
   - Dê um nome e clique em "Criar"
   - Baixe o arquivo JSON das credenciais
5. Compartilhe seu Google Calendar com a conta de serviço:
   - Abra o Google Calendar
   - Configurações do calendário → Compartilhar com pessoas específicas
   - Adicione o e-mail da conta de serviço (ex: `minha-conta@meu-projeto.iam.gserviceaccount.com`)
   - Permissão: **Fazer alterações nos eventos**
6. Copie o **ID do Calendário**:
   - Configurações do calendário → Integrar agenda
   - Copie o "ID da agenda"

### 2. Deploy na Vercel

1. Faça push do projeto para o GitHub
2. Acesse [vercel.com](https://vercel.com) e importe o repositório
3. Configure as **Environment Variables**:
   - `GOOGLE_SERVICE_ACCOUNT_KEY`: Cole o conteúdo completo do JSON da conta de serviço (em uma única linha)
   - `GOOGLE_CALENDAR_ID`: Cole o ID do calendário
4. Clique em **Deploy**

### 3. Variáveis de Ambiente

| Variável | Descrição |
|----------|-----------|
| `GOOGLE_SERVICE_ACCOUNT_KEY` | JSON completo da conta de serviço (stringified) |
| `GOOGLE_CALENDAR_ID` | ID do Google Calendar (ex: `abc123@group.calendar.google.com`) |

## 🛠 Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento (usa dados mockados)
npm run dev

# Build para produção
npm run build
```

> **Nota**: Em modo desenvolvimento, o site usa dados mockados automaticamente pois as serverless functions da Vercel não rodam localmente. Para testar com a API real, use `vercel dev`.

## 📁 Estrutura do Projeto

```
├── api/                    # Serverless functions (Vercel)
│   ├── available-slots.ts  # GET: busca horários disponíveis
│   └── book.ts             # POST: cria agendamento
├── src/
│   ├── components/         # Componentes React
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── Packages.tsx
│   │   ├── BookingModal.tsx
│   │   └── Footer.tsx
│   ├── types/              # Tipos TypeScript
│   ├── utils/              # Utilitários e API client
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/                 # Assets estáticos
├── vercel.json             # Config Vercel
└── .env.example            # Exemplo de variáveis de ambiente
```

## 🎨 Tecnologias

- React 19 + TypeScript
- Vite 8
- Google Calendar API (googleapis)
- Vercel Serverless Functions
- CSS puro (sem frameworks CSS)
