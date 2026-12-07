---
name: figma-to-angular
description: Replica protótipos e frames do Figma em componentes Angular modernos com fidelidade visual, extraindo tokens exatos e evitando código genérico de IA. Use sempre que o usuário enviar um link do Figma ou pedir para implementar uma tela a partir de um protótipo.
---

# Replicação de Protótipo Figma em Angular

1. Extraia os metadados, árvore de nós, estilos e imagem/screenshot do frame específico usando o servidor MCP do Figma.
2. Mapeie os Design Tokens exatos (cores hex/rgba, fontes, tamanhos, espaçamentos, bordas e sombras) e registre-os como variáveis semânticas no `styles.css` antes de criar componentes.
3. Converta frames com Auto Layout do Figma em Flexbox (`flex`, `gap-*`) ou CSS Grid, evitando `position: absolute` para fluxo estrutural.
4. Não substitua elementos customizados do protótipo por widgets genéricos do Angular Material; use Angular CDK apenas para comportamento acessível mantendo 100% do visual do Figma.
5. Estruture em Standalone Components pequenos usando Signals (`input()`, `output()`, `signal()`, `computed()`) e control flow nativo (`@if`, `@for`).
