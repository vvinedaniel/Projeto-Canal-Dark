# Fotos originais

Coloque aqui as fotos reais da Dra. Ivony e do consultório, com estes nomes (.jpg, .png ou .webp):

| Arquivo | Onde aparece | O que fotografar |
|---|---|---|
| `retrato.jpg` | Topo, tela cheia | Retrato vertical dela, 1600 px de altura ou mais, com o rosto no terço de cima e espaço livre à esquerda ou embaixo para o título |
| `sobre.jpg` | Seção "Sobre" | Outro retrato vertical, diferente do primeiro (no consultório, por exemplo) |
| `consultorio.jpg` | Seção "Consultório" | Recepção, sala de atendimento ou porta da Sala 12, na horizontal |
| `detalhe.jpg` | Tratamentos | Mãos, aparelho ou bancada, na horizontal; nenhuma cliente identificável |
| `bem-estar.jpg` | Cuidados e bem-estar | Maca, pedras quentes ou o ambiente de relaxamento |

O mínimo é o retrato do topo; as outras são opcionais e cada espaço sem foto mostra uma composição de véus.

Não use: foto de banco de imagem, captura de tela com a interface do Instagram, foto de cliente, "antes e
depois". Só fotos com autorização dela (e de quem mais aparecer).

Legenda e enquadramento opcionais em `legendas.json`, aqui mesmo:

```json
{
  "retrato": { "alt": "Dra. Ivony Souza no consultório", "posicao": "50% 20%" },
  "consultorio": { "alt": "Recepção do consultório, no Treze de Julho" }
}
```

`posicao` é o ponto da foto que fica sempre visível quando a moldura corta as bordas ("50% 20%" = centro
na horizontal, perto do topo). Depois rode `python3 tools/preparar_fotos.py` (veja o README).
