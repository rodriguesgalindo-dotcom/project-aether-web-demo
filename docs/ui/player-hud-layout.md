# HUD do jogador — layout e comportamento

## Objetivo
Construir um HUD de RPG polido, legível e responsivo para a versão mobile horizontal do Project Aether, com prioridade de validação no Galaxy A15. A interface deve integrar-se ao cenário isométrico sem competir com a leitura do mundo.

## Composição principal
- **Topo esquerdo:** identidade do personagem (retrato, nome e nível) e barras compactas de vida/recursos. A hierarquia deve permitir leitura rápida sem cobrir a área central de exploração.
- **Topo direito:** informações contextuais e acesso discreto a menus; não duplicar informações já apresentadas.
- **Centro inferior:** barra de XP horizontal, centralizada no eixo da tela e posicionada acima da borda segura. Exibir nível atual e progresso de forma compacta, com animação curta ao ganhar XP e destaque ao subir de nível.
- **Acima da XP:** faixa de aproximadamente quatro indicadores circulares de progressão de Skills. São indicadores adaptativos, não quatro slots fixos nem botões obrigatórios. Devem refletir as Skills que estão efetivamente sendo usadas/treinadas no momento.
- **Controles de toque:** joystick à esquerda e ações à direita, em zonas próprias. A faixa de XP e os indicadores circulares devem respeitar o espaço dos controles e nunca ficar sob os dedos ou sobre os botões.
- **Objetivos/interações:** aparecem de forma contextual e temporária, sem ocupar permanentemente a região central ou encobrir personagem, NPCs e ameaças.

## Indicadores circulares de Skills
Cada círculo apresenta ícone da Skill, progresso de maestria e, quando necessário, um pequeno rótulo/tooltip. A atualização é dinâmica:
1. Skills usadas recentemente e com ganho válido de maestria entram na faixa.
2. O progresso circular representa o avanço até o próximo marco de maestria, não cooldown nem carga de ativação.
3. A ordenação prioriza atividade recente e progresso relevante; Skills sem uso saem gradualmente, sem apagar sua maestria persistida.
4. Se houver menos de quatro Skills relevantes, não preencher com espaços vazios decorativos.
5. Skills de arma, combate e magia podem aparecer conforme o estilo e as ações realmente executadas. Auras passivas ficam na aba Auras e não ocupam automaticamente estes indicadores só por estarem sintonizadas.
6. A faixa não impõe limite de quatro Skills ao sistema; mostra apenas um resumo visual das mais relevantes naquele momento.

## Regras de composição e acessibilidade
- Nenhum componente pode se sobrepor a outro em resoluções suportadas, inclusive com recortes/notches e safe areas.
- Usar áreas seguras (env(safe-area-inset-* )) e dimensionamento responsivo; não depender de coordenadas fixas frágeis.
- Manter contraste, tipografia legível e alvos de toque confortáveis.
- Em telas menores, reduzir decoração e espaçamento antes de reduzir a legibilidade.
- Menus abertos recolhem/ocultam apenas elementos que atrapalham a interação; ao fechar, restauram o HUD sem deslocamentos bruscos.
- O cenário e o personagem permanecem como foco. Evitar painéis permanentes no centro da tela, excesso de molduras, brilho e texto técnico.
- Validar em orientação horizontal no Galaxy A15, incluindo gameplay, combate, abertura de menus e mensagens temporárias.

## Critérios de aceite
- XP centralizada na parte inferior e indicadores circulares imediatamente acima.
- Indicadores mudam conforme o uso real de Skills e exibem maestria, sem criar limite sistêmico de Skills.
- Nenhum elemento do HUD cobre joystick, botões de ação, personagem ou informação crítica do cenário.
- Vida, XP e maestria atualizam a partir do estado real do jogo, sem valores demonstrativos desconectados.
- Layout permanece estável em diferentes proporções de tela e durante abertura/fechamento de painéis.

## Implementação em etapas
1. Separar os dados de progressão dos componentes visuais e definir os eventos de uso/maestria.
2. Reorganizar a composição do HUD e mover a XP para o centro inferior.
3. Implementar os indicadores circulares adaptativos conectados à maestria real.
4. Integrar os controles touch e os painéis para eliminar colisões de layout.
5. Rodar validações automatizadas e testes de viewport; depois validar no dispositivo físico.