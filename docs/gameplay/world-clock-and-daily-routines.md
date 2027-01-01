# Relógio mundial e ciclo de dia/noite

O mundo usa um único relógio persistente, compartilhado entre regiões e cenas. O tempo não reinicia ao trocar de área nem ao recarregar a página.

## Ritmo

- Um segundo real avança 0,2 minuto no mundo (12 minutos de jogo por hora real).
- Um dia completo dura 2 horas reais, mantendo o ciclo suficientemente lento para explorar e acompanhar as rotinas.
- O relógio inicial de uma instalação nova começa às 08:00.
- O progresso é salvo no armazenamento local periodicamente e ao sair da página.

## Fases e ambiente

| Fase | Horário | Comportamento ambiental |
| --- | --- | --- |
| Amanhecer | 05:00–07:00 | Luz gradual e tonalidade quente |
| Dia | 07:00–17:30 | Luz ambiente clara |
| Crepúsculo | 17:30–20:00 | Luz quente em transição |
| Noite | 20:00–05:00 | Tonalidade azul escura e maior intensidade das tochas |

O HUD mostra a fase e o horário. A camada noturna é aplicada ao mundo renderizado, não aos controles da interface, e as luzes de tochas e do personagem recebem intensidade variável.

## Rotinas do Bastião

O relógio expõe agendas diárias para os NPCs:
- Saelen: patrulha durante o dia; retorna ao acampamento à noite.
- Ilyria: guarda ativa durante o período de vigília; repouso durante a madrugada.
- Celene: atendimento aos feridos durante o dia e à noite até o encerramento do turno.
- Camile: estudo arcano durante o dia e repouso à noite.

Os estados de atividade são refletidos nos rótulos e nas posições dos NPCs; Saelen, Ilyria, Celene e Camile caminham entre pontos de rotina, com cadência de animação ajustada ao deslocamento. Abertura/fechamento de serviços e eventos específicos por horário ainda precisam ser integrados ao comportamento completo.

## Próximas integrações

- Alterar posições e animações dos NPCs de acordo com a rotina, incluindo turnos e exceções.
- Definir horários de funcionamento de comerciantes, forja, estábulo e hospedaria.
- Ligar fauna diurna/noturna e padrões de criaturas à fase do relógio.
- Reutilizar o mesmo relógio em masmorra, Bastião e mundo aberto, mantendo o estado ao atravessar portais.
- Validar consumo de bateria e desempenho em aparelhos Android de entrada.
