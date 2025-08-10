# Migração do OpenAI para Google Gemini

## Mudanças Realizadas

O arquivo `src/server/clients/openai.ts` foi modificado para usar a API do Google Gemini em vez da OpenAI.

## Variáveis de Ambiente Necessárias

Adicione as seguintes variáveis ao seu arquivo `.env`:

```bash
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL_NAMES=gemini-1.5-flash;gemini-1.5-pro
GEMINI_DEFAULT_MODEL_IDX=1

# DynamoDB Tables
CONVERSATIONS_TABLE=your_conversations_table_name
MESSAGES_TABLE=your_messages_table_name
```

## Principais Alterações

### 1. Dependência

- **Antes**: `openai` package
- **Depois**: `@google/generative-ai` package

### 2. Configuração

- **Antes**: `OPENAI_API_KEY`, `OPENAI_ASSISTANT_IDS`
- **Depois**: `GEMINI_API_KEY`, `GEMINI_MODEL_NAMES`

### 3. Funcionalidades

- **Threads**: Agora são IDs locais com armazenamento em memória
- **Mensagens**: Processamento em tempo real + armazenamento local + persistência no DynamoDB
- **Assistants**: Mapeados para modelos Gemini específicos
- **Histórico**: Mantido localmente E persistido no DynamoDB

### 4. Novas Funções

- `generateGeminiResponse()`: Função auxiliar para gerar respostas do Gemini
- `addAssistantMessageToThread()`: Salva respostas do assistente no histórico
- `dynamodbSaveMessage()`: Salva mensagens no DynamoDB
- `dynamodbGetMessages()`: Recupera mensagens do DynamoDB
- `syncMessagesFromDynamoDB()`: Sincroniza mensagens locais com o DynamoDB

## Sistema de Armazenamento Híbrido

### Como Funciona:

1. **Threads**: Criados localmente com IDs únicos
2. **Mensagens**: Armazenadas em memória E no DynamoDB
3. **Histórico**: Mantido durante a sessão do servidor E persistido permanentemente
4. **Persistência**: DynamoDB para metadados das conversas E mensagens

### Estrutura de Dados:

```typescript
// Armazenamento local em memória (cache)
const messageStore: Record<string, ChatMessage[]> = {};
const threadStore: Record<string, { userId: string; createdAt: number }> = {};

// Persistência no DynamoDB
const MESSAGES_TABLE = process.env.MESSAGES_TABLE;
```

## Fluxo de Processamento com Persistência

### 1. Criação de Conversa:

- Usuário envia mensagem inicial
- Thread é criado localmente
- Mensagem é salva no store local E no DynamoDB
- Run é iniciado em background

### 2. Processamento de Mensagens:

- `openAiProcessAssistantResponse()` inicia processamento assíncrono
- Mensagens são enviadas para o Gemini
- Resposta é gerada e salva automaticamente (local + DynamoDB)
- Status do run é atualizado para "completed"

### 3. Verificação de Status:

- `openAiGetRunStatus()` verifica se há resposta do assistente
- Retorna "running" até que a resposta seja salva
- Retorna "completed" quando a resposta está disponível

### 4. Recuperação de Mensagens:

- `openAiGetMessages()` sincroniza com o DynamoDB primeiro
- Retorna todas as mensagens do thread (local + persistidas)
- Histórico completo é mantido mesmo após reinicialização

## Persistência no DynamoDB

### Tabela de Mensagens:

- **MessageId**: Chave primária (ID único da mensagem)
- **ThreadId**: Índice secundário para consultas por thread
- **Role**: Tipo da mensagem (user/assistant)
- **Content**: Conteúdo da mensagem
- **AssistantId**: ID do assistente (para mensagens do assistente)
- **Timestamp**: Timestamp para ordenação cronológica

### Operações Implementadas:

✅ **Salvamento**: Todas as mensagens são salvas automaticamente
✅ **Recuperação**: Mensagens são carregadas do DynamoDB ao acessar
✅ **Sincronização**: Store local é sincronizado com o DynamoDB
✅ **Limpeza**: Mensagens são deletadas quando threads são removidos

## Modelos Disponíveis

- `gemini-1.5-flash`: Modelo rápido e eficiente
- `gemini-1.5-pro`: Modelo mais avançado
- `gemini-1.0-pro`: Modelo estável

## Como Usar

### Geração de Resposta Básica:

```typescript
import { generateGeminiResponse } from "@/server/clients/openai";

const response = await generateGeminiResponse("gemini-1.5-flash", [
	{ role: "user", content: "Olá, como você está?" },
]);
```

### Geração com Histórico:

```typescript
const response = await generateGeminiResponse(
	"gemini-1.5-flash",
	[
		{ role: "user", content: "Olá, como você está?" },
		{ role: "assistant", content: "Olá! Estou bem, obrigado!" },
		{ role: "user", content: "Que bom! Pode me ajudar?" },
	],
	"thread_123", // ID do thread
	"1" // ID do assistente
);
```

## Observações Importantes

1. **Histórico Persistente**: Mensagens são mantidas no DynamoDB permanentemente
2. **Processamento Síncrono**: Respostas são geradas imediatamente
3. **Compatibilidade**: As interfaces existentes foram mantidas
4. **Persistência**: DynamoDB armazena metadados das conversas E mensagens
5. **Sincronização**: Sistema híbrido local + persistente para melhor performance

## Configuração da Tabela de Mensagens

### 1. Criar Tabela no DynamoDB:

```bash
aws dynamodb create-table \
  --table-name MESSAGES_TABLE \
  --attribute-definitions \
    AttributeName=MessageId,AttributeType=S \
    AttributeName=ThreadId,AttributeType=S \
    AttributeName=Timestamp,AttributeType=N \
  --key-schema \
    AttributeName=MessageId,KeyType=HASH \
  --global-secondary-indexes \
    IndexName=ThreadIdIndex,KeySchema=[{AttributeName=ThreadId,KeyType=HASH},{AttributeName=Timestamp,KeyType=RANGE}],Projection={ProjectionType=ALL} \
  --billing-mode PAY_PER_REQUEST
```

### 2. Configurar Variável de Ambiente:

```bash
MESSAGES_TABLE=seu_nome_da_tabela_aqui
```

## Próximos Passos

1. Configure sua API key do Gemini
2. Crie a tabela de mensagens no DynamoDB
3. Configure a variável de ambiente `MESSAGES_TABLE`
4. Teste as funcionalidades básicas
5. Verifique a persistência das mensagens
6. Ajuste a UI conforme necessário

## Vantagens da Nova Implementação

✅ **Mais Rápido**: Processamento síncrono
✅ **Histórico Persistente**: Mensagens não são perdidas
✅ **Escalável**: DynamoDB gerencia crescimento automático
✅ **Confiável**: Backup automático e alta disponibilidade
✅ **Eficiente**: Cache local + persistência remota
✅ **Monitorável**: Métricas e logs detalhados

## Arquivos Modificados

- `src/server/clients/openai.ts`: Integração com DynamoDB
- `src/server/clients/dynamodb.ts`: Novas funções para mensagens
- `DYNAMODB_MESSAGES_SETUP.md`: Documentação de configuração
- `GEMINI_MIGRATION.md`: Este arquivo de migração

