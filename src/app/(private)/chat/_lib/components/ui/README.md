# Sistema de Loading Melhorado

## Visão Geral

Este sistema de loading foi implementado para melhorar significativamente a experiência do usuário durante o processo de criação de conversas com agentes de IA.

## Componentes

### LoadingIndicator

Um componente visual elegante que exibe:

- Barra de progresso com gradiente
- Indicadores de etapas
- Spinner animado
- Mensagens de status em tempo real
- Indicadores visuais de progresso

### useLoadingState Hook

Hook personalizado que gerencia:

- Estado de loading
- Transições entre etapas
- Atualizações de progresso
- Mensagens dinâmicas

## Funcionalidades

### Sistema de Etapas

1. **Iniciando conversa** (10%) - Preparação inicial
2. **Conectando com o agente** (25%) - Estabelecimento de conexão
3. **Processando mensagem** (40%) - Análise da entrada
4. **Gerando resposta** (60%) - Processamento da IA
5. **Finalizando processamento** (80%) - Conclusão
6. **Redirecionando** (100%) - Navegação para conversa

### Indicadores Visuais

- Barra de progresso principal com gradiente azul
- Pontos de progresso secundários
- Indicador de etapa atual
- Spinner duplo com efeitos visuais
- Badges de status com animações

### Tratamento de Erros

- Timeout configurável (30 segundos)
- Mensagens de erro específicas
- Fallback para erros inesperados
- Limpeza automática de estado

## Uso

```tsx
import { useLoadingState } from "@/app/(private)/chat/_lib/hooks/useLoadingState";

const {
	isLoading,
	message: loadingMessage,
	progress: loadingProgress,
	currentStep,
	startLoading,
	updateStep,
	updateProgress,
	updateMessage,
	stopLoading,
} = useLoadingState(loadingSteps);
```

## Benefícios

1. **Feedback Visual**: Usuário sempre sabe o que está acontecendo
2. **Transparência**: Processo dividido em etapas claras
3. **Profissionalismo**: Interface polida e moderna
4. **Acessibilidade**: Indicadores visuais claros
5. **Manutenibilidade**: Código organizado e reutilizável

## Personalização

O sistema é altamente personalizável:

- Mensagens de etapa configuráveis
- Cores e estilos via Tailwind CSS
- Animações e transições ajustáveis
- Estrutura de etapas flexível

