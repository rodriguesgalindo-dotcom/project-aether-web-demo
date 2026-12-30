# Skins permanentes de NPCs
Cada NPC recebe sua skin na instanciação do HumanoidRig. Não há troca dinâmica de skin no motor.

Estrutura por personagem: `<skin_id>/sheet_locomotion_combat_<skin_id>_v<variant>_8x6.png`, `sheet_idle_rest_<skin_id>_v<variant>_8x6.png`, `portraits_<skin_id>_v<variant>_3x2.png` e `meta.json`.

`meta.json` declara `baseGender`, `variant`, `heightScale`, `tintColor` opcional, grades, FPS e offsets. Skins devem preservar o alinhamento de pés, quadris, ombros, cabeça e mão da arma da base escolhida.