# Configuração da Tabela de Mensagens no DynamoDB

## Visão Geral

Para manter o histórico completo das mensagens das conversas, é necessário criar uma nova tabela no DynamoDB que armazenará todas as mensagens de forma persistente.

## Estrutura da Tabela

### Nome da Tabela

```
MESSAGES_TABLE
```

### Schema da Tabela

| Atributo    | Tipo                       | Descrição                                              |
| ----------- | -------------------------- | ------------------------------------------------------ |
| MessageId   | String (Partition Key)     | ID único da mensagem                                   |
| ThreadId    | String (GSI Partition Key) | ID do thread/conversa                                  |
| Role        | String                     | Tipo da mensagem: "user" ou "assistant"                |
| Content     | String                     | Conteúdo da mensagem                                   |
| AssistantId | String                     | ID do assistente (apenas para mensagens do assistente) |
| Timestamp   | Number                     | Timestamp da mensagem em milissegundos                 |

## Configuração no AWS Console

### 1. Criar a Tabela

1. Acesse o AWS Console → DynamoDB
2. Clique em "Create table"
3. Configure:
    - **Table name**: `MESSAGES_TABLE` (ou o nome que preferir)
    - **Partition key**: `MessageId` (String)
    - **Sort key**: Deixe vazio
    - **Table settings**: Use as configurações padrão

### 2. Criar Índice Secundário Global (GSI)

1. Na tabela criada, vá para a aba "Indexes"
2. Clique em "Create index"
3. Configure:
    - **Partition key**: `ThreadId` (String)
    - **Sort key**: `Timestamp` (Number)
    - **Index name**: `ThreadIdIndex`
    - **Projection type**: `ALL`

### 3. Configurar Variável de Ambiente

Adicione ao seu arquivo `.env`:

```bash
MESSAGES_TABLE=seu_nome_da_tabela_aqui
```

## Configuração via AWS CLI

### Criar Tabela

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

## Configuração via Terraform

```hcl
resource "aws_dynamodb_table" "messages" {
  name           = "MESSAGES_TABLE"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "MessageId"

  attribute {
    name = "MessageId"
    type = "S"
  }

  attribute {
    name = "ThreadId"
    type = "S"
  }

  attribute {
    name = "Timestamp"
    type = "N"
  }

  global_secondary_index {
    name            = "ThreadIdIndex"
    hash_key        = "ThreadId"
    range_key       = "Timestamp"
    projection_type = "ALL"
  }
}
```

## Configuração via CloudFormation

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Description: "DynamoDB Messages Table"

Resources:
    MessagesTable:
        Type: AWS::DynamoDB::Table
        Properties:
            TableName: MESSAGES_TABLE
            BillingMode: PAY_PER_REQUEST
            AttributeDefinitions:
                - AttributeName: MessageId
                  AttributeType: S
                - AttributeName: ThreadId
                  AttributeType: S
                - AttributeName: Timestamp
                  AttributeType: N
            KeySchema:
                - AttributeName: MessageId
                  KeyType: HASH
            GlobalSecondaryIndexes:
                - IndexName: ThreadIdIndex
                  KeySchema:
                      - AttributeName: ThreadId
                        KeyType: HASH
                      - AttributeName: Timestamp
                        KeyType: RANGE
                  Projection:
                      ProjectionType: ALL
```

## Funcionalidades Implementadas

### 1. Salvamento Automático

- Todas as mensagens são salvas automaticamente no DynamoDB
- Mensagens de usuário e assistente são persistidas
- Timestamps são mantidos para ordenação cronológica

### 2. Sincronização

- Ao recuperar mensagens, o sistema sincroniza com o DynamoDB
- Histórico completo é mantido mesmo após reinicialização do servidor
- Fallback para store local em caso de erro no DynamoDB

### 3. Limpeza

- Mensagens são deletadas quando um thread é removido
- Operações de limpeza são feitas tanto no local quanto no DynamoDB

## Benefícios

✅ **Persistência**: Histórico completo é mantido
✅ **Escalabilidade**: DynamoDB gerencia o crescimento automático
✅ **Confiabilidade**: Dados não são perdidos com reinicializações
✅ **Performance**: Índices otimizados para consultas por thread
✅ **Backup**: Backup automático do AWS

## Monitoramento

### CloudWatch Metrics

- `ConsumedReadCapacityUnits`
- `ConsumedWriteCapacityUnits`
- `ThrottledRequests`
- `UserErrors`

### Logs

- Todas as operações são logadas com prefixos específicos
- Erros são capturados e logados para debugging

## Custos

- **PAY_PER_REQUEST**: Paga apenas pelo que usar
- **Custo por request**: ~$0.25 por milhão de requests
- **Armazenamento**: ~$0.25 por GB/mês
- **Índices**: Custo adicional para operações de leitura/escrita

## Próximos Passos

1. Criar a tabela no DynamoDB
2. Configurar a variável de ambiente `MESSAGES_TABLE`
3. Testar o salvamento e recuperação de mensagens
4. Monitorar o uso e custos
5. Considerar implementar backup automático se necessário

