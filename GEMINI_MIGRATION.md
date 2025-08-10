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
- **Mensagens**: Processamento em tempo real + armazenamento local
- **Assistants**: Mapeados para modelos Gemini específicos
- **Histórico**: Mantido localmente (substitui a persistência do OpenAI)

### 4. Novas Funções

- `generateGeminiResponse()`: Função auxiliar para gerar respostas do Gemini
- `addAssistantMessageToThread()`: Salva respostas do assistente no histórico

## Sistema de Armazenamento Local

### Como Funciona:

1. **Threads**: Criados localmente com IDs únicos
2. **Mensagens**: Armazenadas em memória por thread
3. **Histórico**: Mantido durante a sessão do servidor
4. **Persistência**: Ainda usa DynamoDB para metadados das conversas

### Estrutura de Dados:

```typescript
// Armazenamento local em memória
const messageStore: Record<string, ChatMessage[]> = {};
const threadStore: Record<string, { userId: string; createdAt: number }> = {};
```

## Fluxo de Processamento

### 1. Criação de Conversa:

- Usuário envia mensagem inicial
- Thread é criado localmente
- Mensagem é salva no store local
- Run é iniciado em background

### 2. Processamento de Mensagens:

- `openAiProcessAssistantResponse()` inicia processamento assíncrono
- Mensagens são enviadas para o Gemini
- Resposta é gerada e salva automaticamente
- Status do run é atualizado para "completed"

### 3. Verificação de Status:

- `openAiGetRunStatus()` verifica se há resposta do assistente
- Retorna "running" até que a resposta seja salva
- Retorna "completed" quando a resposta está disponível

### 4. Recuperação de Mensagens:

- `openAiGetMessages()` retorna todas as mensagens do thread
- Inclui mensagens do usuário e respostas do assistente
- Histórico completo é mantido em memória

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

1. **Histórico Local**: Mensagens são mantidas em memória durante a sessão
2. **Processamento Síncrono**: Respostas são geradas imediatamente
3. **Compatibilidade**: As interfaces existentes foram mantidas
4. **Persistência**: DynamoDB ainda armazena metadados das conversas
5. **Limitação**: Histórico é perdido se o servidor reiniciar

## Próximos Passos

1. Configure sua API key do Gemini
2. Teste as funcionalidades básicas
3. Considere implementar persistência de mensagens no DynamoDB se necessário
4. Ajuste a UI conforme necessário

## Vantagens da Nova Implementação

✅ **Mais Rápido**: Processamento síncrono
✅ **Mais Barato**: Sem custos de armazenamento OpenAI
✅ **Controle Total**: Histórico gerenciado localmente
✅ **Compatibilidade**: Funciona com código existente

## Limitações

⚠️ **Histórico Volátil**: Perdido ao reiniciar servidor
⚠️ **Memória**: Consome RAM do servidor
⚠️ **Escalabilidade**: Não ideal para múltiplos servidores

## Troubleshooting

### Problema: Loop Infinito e Sem Resposta da Gemini

**Sintomas:**

- Front-end fica fazendo polling infinito
- Status sempre retorna "running"
- Nenhuma resposta da IA é gerada

**Causas Possíveis:**

1. **API Key não configurada**: `GEMINI_API_KEY` não está definida no arquivo `.env`
2. **API Key inválida**: A chave está truncada ou incorreta
3. **Modelos não configurados**: `GEMINI_MODEL_NAMES` não está definido
4. **Erro na inicialização**: Cliente Gemini não consegue se conectar

**Soluções:**

#### 1. Verificar Variáveis de Ambiente

```bash
# No arquivo .env, deve ter:
GEMINI_API_KEY=AIzaSyDRAwlu11iUE6jdpUj2eu60RIdDhZ7IY_k
GEMINI_MODEL_NAMES=gemini-1.5-flash;gemini-1.5-pro
GEMINI_DEFAULT_MODEL_IDX=1
```

#### 2. Verificar Logs do Servidor

Procure por estas mensagens no console:

- `🔍 [GEMINI] Verificando variáveis de ambiente...`
- `✅ [GEMINI] Cliente Gemini inicializado com sucesso`
- `🚀 [GEMINI] Inicializando assistentes...`

#### 3. Testar API Key

```bash
# Teste se a API key está funcionando
curl -H "Content-Type: application/json" \
     -d '{"contents":[{"parts":[{"text":"Hello"}]}]}' \
     "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=SUA_API_KEY"
```

#### 4. Verificar Conectividade

- Teste se consegue acessar `https://generativelanguage.googleapis.com`
- Verifique se a API key tem permissões corretas
- Confirme se o projeto está ativo no Google Cloud Console

### Logs de Debug

O sistema agora inclui logs detalhados para debug:

- `🔍 [GEMINI] Verificando status do run`
- `📋 [GEMINI] Total de mensagens no thread`
- `🤖 [GEMINI] Adicionando resposta do assistente`
- `📊 [GEMINI] Estado final do store`

### Fluxo de Debug

1. **Verificar inicialização**: Logs mostram se o cliente Gemini foi criado
2. **Verificar assistentes**: Logs mostram quais modelos foram carregados
3. **Verificar mensagens**: Logs mostram o estado do store de mensagens
4. **Verificar status**: Logs mostram a verificação de status do run

