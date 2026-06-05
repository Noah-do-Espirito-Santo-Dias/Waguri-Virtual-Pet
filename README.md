# Waguri Virtual Pet

Um pet virtual que vive na sua página web baseado na personagem Kaoruko Waguri do 
anime "Kaoru Hana wa Rin to Saku".

## O que ela faz

- **Anda e dança** sozinho na página.
- **Interage com você** quando arrasta e joga.
- **Fecha os olhos** quando você digita a senha.
- **Come pipoca** enquanto você assiste vídeos.
- **Cai e volta** se arremessado com força.
- **Desaparece** por clique direito (pode reativar pelo ícone da extensão).

## Como funciona

A extensão funciona em qualquer página web. Ela fica por padrão no canto inferior esquerdo.

### Controles

- **Clique esquerdo e arraste**: Pegue e jogue o pet.
- **Clique direito**: Ocultar/mostrar o pet.
- **Ícone da extensão**: Toggle on/off do pet.

### Estrutura do código

```
├── config.js              # Configurações globais (física, timing, assets)
├── manifest.json          # Metadados da extensão
├── background/
│   └── service-worker.js  # Controla o ícone e storage
└── content/
    ├── content.js         # Inicialização
    ├── EventBus.js        # Sistema de eventos
    ├── PetState.js        # Lógica de estado e física
    ├── PetUI.js           # Renderização e DOM
    ├── PageObserver.js    # Monitora eventos da página
    └── content.css        # Estilos
```

## Instalação

1. Abra `chrome://extensions/`.
2. Ative "Modo de desenvolvedor" (canto superior direito).
3. Clique em "Carregar extensão sem empacotar".
4. Selecione a pasta do projeto.

## Customização

Edite `config.js` para:

- Mudar física.
- Ajustar timing de comportamentos.
- Trocar assets.
- Alterar posição inicial.

## Como foi feito

Isso é um projeto feito originalmente com ajuda de IA com a finalidade de aprender melhor como fazer extensões para o Google Chrome.

## Designs
- Os designs foram baseados no "Chibi Dance" da personagem Kaoruko Waguri. Os designs foram modificados com IA para certas situações pela falta de designer no projeto. 
- O ícone do projeto foi pego de um pin do pinterest: https://br.pinterest.com/pin/584131014213662780/