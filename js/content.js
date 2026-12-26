/* Original portfolio content. Facts and requested assets for Zaion Araújo. */
(function (global) {
  'use strict';
  global.ZaionContent = {
  "site": {
    "name": "Zaion Araújo",
    "location": "Brasil · remoto",
    "city": "Brasil",
    "state": "Ceará",
    "country": "Brasil",
    "timezone": "America/Fortaleza",
    "email": "Zaion0301@gmail.com",
    "phone": "5588997173005",
    "phoneDisplay": "(88) 99717-3005",
    "githubUsername": "ZaionLuz",
    "github": "https://github.com/ZaionLuz",
    "repository": "https://github.com/ZaionLuz/Portifolio",
    "defaultLanguage": "pt",
    "logo": "assets/zaion-logo-transparente.png",
    "assets": {
      "logo": "assets/zaion-logo-transparente.png",
      "originalLogo": "assets/zaion-logo-original.png",
      "favicon": "assets/favicon.svg",
      "socialImage": "assets/og-zaion-card.jpg",
      "photo": "assets/zaion-portrait.png"
    },
    "education": {
      "pt": "Estudante de Ciência da Computação",
      "en": "Computer Science student"
    },
    "skills": [
      "Python",
      "Django",
      "FastAPI",
      "PostgreSQL",
      "TypeScript",
      "React",
      "Node.js",
      "JavaScript",
      "Java",
      "Git / GitHub"
    ],
    "photo": "assets/zaion-portrait.png"
  },
  "projects": [
    {
      "id": "libras",
      "kind": "web",
      "title": "Alfabeto manual de Libras",
      "titleEn": "Libras Fingerspelling",
      "image": "assets/libras.jpg",
      "imageAlt": {
        "pt": "Captura real do site: no computador, seis mãos desenhadas soletram LIBRAS; no celular, o guia mostra como fazer cada letra",
        "en": "Actual screenshot of the site: on desktop, six drawn hands spell LIBRAS; on the phone, the guide shows how to make each letter"
      },
      "statusCode": "website",
      "status": {
        "pt": "No ar",
        "en": "Live"
      },
      "summary": {
        "pt": "Site que lê o alfabeto manual de Libras e 28 sinais pela webcam, monta o texto e fala, tudo no navegador.",
        "en": "A website that reads Libras (Brazilian Sign Language) fingerspelling and 28 signs through the webcam, builds the text and speaks it, all in the browser."
      },
      "detail": {
        "pt": "Projeto pessoal de visão computacional e acessibilidade: a webcam lê a mão, o site reconhece a letra e o texto montado pode ser falado em voz alta. A imagem da câmera não sai do navegador. Ele lê as 27 letras, 13 com uma rede neural provisória e 14 com regras, e 28 sinais isolados, medidos em gravações e ainda não com a webcam.",
        "en": "A personal project on computer vision and accessibility: the webcam reads the hand, the site recognizes the letter and the text can be spoken aloud. The camera image never leaves the browser. It reads all 27 letters, 13 with a provisional neural network and 14 with rules, and 28 isolated signs, measured on recordings and not yet with the webcam."
      },
      "tags": {
        "pt": [
          "React",
          "TypeScript",
          "PyTorch",
          "Visão computacional"
        ],
        "en": [
          "React",
          "TypeScript",
          "PyTorch",
          "Computer vision"
        ]
      },
      "deliverables": {
        "pt": [
          "Duas redes neurais treinadas em PyTorch: uma para letras, outra para sinais",
          "Site que roda o modelo no navegador, sem servidor",
          "Guia desenhado de cada letra e exemplo animado de cada sinal"
        ],
        "en": [
          "Two neural networks trained in PyTorch: one for letters, one for signs",
          "Website that runs the model in the browser, with no server",
          "Drawn guide for each letter and an animated example of each sign"
        ]
      },
      "url": "https://github.com/ZaionLuz/TradutordeLibras",
      "card": {
        "pt": "A webcam lê a mão, o site reconhece as 27 letras do alfabeto manual de Libras e 28 sinais isolados, e o texto pode ser falado em voz alta. Treinei as redes neurais em PyTorch sobre os pontos das mãos e as levei para o navegador, então a imagem da câmera não é enviada a ninguém. O site também mostra como fazer cada letra e cada sinal.",
        "en": "The webcam reads the hand, the site recognizes the 27 letters of the Libras (Brazilian Sign Language) manual alphabet and 28 isolated signs, and the text can be spoken aloud. I trained the neural networks in PyTorch on hand points and took them to the browser, so the camera image is never sent anywhere. The site also shows how to make each letter and each sign."
      },
      "category": {
        "pt": "Inteligência artificial",
        "en": "Machine learning"
      },
      "links": {
        "site": "https://zaionluz.github.io/TradutordeLibras/",
        "repo": "https://github.com/ZaionLuz/TradutordeLibras"
      },
      "tech": [
        {
          "n": "React, TypeScript e Vite",
          "r": {
            "pt": "Interface, montagem das palavras e guia de letras desenhado em SVG.",
            "en": "Interface, word building and the letter guide drawn in SVG."
          }
        },
        {
          "n": "MediaPipe Hand Landmarker",
          "r": {
            "pt": "Acha os 21 pontos da mão em cada quadro da webcam.",
            "en": "Finds the 21 hand points in every webcam frame."
          }
        },
        {
          "n": "Python e PyTorch",
          "r": {
            "pt": "Treino das redes que transformam os pontos em letra ou sinal, com o acerto de cada um.",
            "en": "Training of the networks that turn the points into a letter or a sign, with the accuracy of each one."
          }
        },
        {
          "n": "ONNX Runtime Web",
          "r": {
            "pt": "Roda os modelos treinados dentro do navegador.",
            "en": "Runs the trained models inside the browser."
          }
        },
        {
          "n": "Web Speech API",
          "r": {
            "pt": "Fala o texto em português com a voz do próprio aparelho.",
            "en": "Speaks the text in Portuguese with the device’s own voice."
          }
        },
        {
          "n": "Vitest e pytest",
          "r": {
            "pt": "409 testes. Um grupo garante que TypeScript e Python preparam os pontos do mesmo jeito.",
            "en": "409 tests. One group ensures TypeScript and Python prepare the points the same way."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Projeto pessoal que junta visão computacional e acessibilidade: um site que lê o alfabeto manual de Libras e 28 sinais pela webcam e os transforma em texto e voz, sem enviar a imagem a ninguém.",
          "overview": [
            "A pessoa liga a câmera e faz a letra. Os pontos da mão aparecem sobre o vídeo, o site mostra a letra e a confiança e, depois de cerca de um segundo parada, ela entra no texto. Dá para pôr espaço, apagar, limpar e ouvir o que foi escrito. Com confiança baixa, o site diz que não reconheceu em vez de chutar."
          ],
          "context": [
            "A Libras tem um alfabeto manual, usado para soletrar nomes e palavras. Eu queria entender de ponta a ponta como um computador aprende a ler uma mão, sem deixar a parte difícil para um serviço pronto.",
            "O site não é um tradutor de Libras: a língua tem gramática própria e usa também o corpo e o rosto. Ele lê letras soltas e uma lista fechada de sinais, um de cada vez."
          ],
          "visual": [
            "Roxo, vinho e amarelo, com mãos brancas grandes que soletram LIBRAS na abertura. Cada sinal é desenhado em código com os mesmos 21 pontos que o detector usa: o desenho que ensina a letra e os pontos que aparecem sobre a câmera falam a mesma língua."
          ],
          "build": [
            "O MediaPipe acha 21 pontos na mão. Eles são normalizados (posição em relação ao pulso, tamanho da mão e mão esquerda espelhada), e uma rede pequena, treinada em PyTorch, escolhe a letra. O modelo é exportado em ONNX e roda no navegador, junto do detector. Não há servidor.",
            "A rede lê as 13 letras que têm fotos públicas válidas. As outras 14 saem de regras: nove pela posição dos dedos e cinco (Ç, H, J, K e Z) pelo caminho que a mão faz.",
            "Os sinais têm outra rede, que recebe o movimento inteiro das duas mãos. Ela aprendeu com 1.355 gravações do conjunto público LIBRAS-EQT-UECE e só responde quando tem confiança."
          ],
          "features": [
            "Reconhecimento ao vivo com a letra, a confiança e os pontos da mão na tela.",
            "Montagem de palavras: a letra entra quando fica estável e só se repete depois que a mão desfaz o sinal.",
            "Voz em português do próprio navegador.",
            "Modo Sinais: escreve o sinal quando as mãos param, e diz que não reconheceu quando não tem confiança.",
            "Guia com o desenho de cada letra, para a mão direita e a esquerda, e um exemplo animado de cada sinal.",
            "Tela de coleta que pede consentimento e guarda só os pontos, nunca foto ou vídeo.",
            "Uso por teclado, textos para leitor de tela e contraste alto."
          ],
          "challenges": [
            {
              "t": "O mesmo cálculo em duas linguagens",
              "d": "Se o Python do treino e o TypeScript do site prepararem os pontos de formas diferentes, o modelo erra sem avisar. Os dois leem os mesmos casos de teste e precisam chegar aos mesmos números."
            },
            {
              "t": "Mão em pé, mão inclinada",
              "d": "Nas fotos de treino, a mão quase sempre aparece inclinada para o mesmo lado. Girar cada mão ao acaso durante o treino levou o acerto com a mão em pé de 78% para 92%, e com a mão inclinada para o outro lado de 34% para 86%."
            },
            {
              "t": "Medir sem se enganar",
              "d": "As fotos do conjunto público são sequências quase iguais, e separar ao acaso daria um número bonito e falso. Cada bloco de fotos foi testado por um modelo que não o viu. Mesmo assim o número é otimista, e o site avisa que o modelo é provisório."
            },
            {
              "t": "Letras que só existem com movimento",
              "d": "O J começa com a mão do I, e o Z, com o indicador esticado. O site espera a mão parar, sair e parar de novo, e só então lê o caminho inteiro. Assim, abaixar a mão não vira letra."
            },
            {
              "t": "Descobrir quem é quem",
              "d": "No conjunto de sinais, a pasta \"Informante 1\" é uma pessoa diferente em cada dia de gravação. Separar por pasta poria a mesma pessoa no treino e no teste. Refiz a lista pelos números dos arquivos, conferi pelo formato do rosto e só então medi, sempre com alguém que a rede não viu."
            }
          ],
          "result": [
            "O site está no ar e lê as 27 letras e 28 sinais. Nas 13 da rede neural, a média por letra no conjunto público é de 95,4%, de 73,4% (O) a 100% (S). As outras 14 seguem regras, e o acerto delas com pessoas ainda não foi medido.",
            "Nos sinais, em gravações de pessoas que a rede não viu, o site escreve o sinal certo em 77% das vezes e fica sem resposta em 23%. De cada 100 sinais fora da lista, aceita 9 por engano. Falta medir com a webcam e com pessoas que usam Libras."
          ]
        },
        "en": {
          "intro": "A personal project that brings together computer vision and accessibility: a website that reads Libras (Brazilian Sign Language) fingerspelling and 28 signs through the webcam and turns them into text and speech, without sending the image anywhere.",
          "overview": [
            "You turn on the camera and make a letter. The hand points appear over the video, the site shows the letter and its confidence, and after about one second held still it enters the text. You can add a space, erase, clear and listen to what was written. When confidence is low, the site says it did not recognize the letter instead of guessing."
          ],
          "context": [
            "Libras has a manual alphabet, used to spell names and words. I wanted to understand from end to end how a computer learns to read a hand, without leaving the hard part to a ready-made service.",
            "The site is not a Libras translator: the language has its own grammar and also uses the body and the face. It reads single letters and a closed list of signs, one at a time."
          ],
          "visual": [
            "Purple, wine and yellow, with large white hands spelling LIBRAS in the opening. Every sign is drawn in code with the same 21 points the detector uses, so the drawing that teaches the letter and the points shown over the camera speak the same language."
          ],
          "build": [
            "MediaPipe finds 21 points on the hand. They are normalized (position relative to the wrist, hand size, left hand mirrored), and a small network trained in PyTorch picks the letter. The model is exported to ONNX and runs in the browser next to the detector. There is no server.",
            "The network reads the 13 letters that have valid public photos. The other 14 come from rules: nine from the position of the fingers and five (Ç, H, J, K and Z) from the path the hand takes.",
            "Signs have another network, which receives the whole movement of both hands. It learned from 1,355 recordings in the public LIBRAS-EQT-UECE dataset and only answers when it is confident."
          ],
          "features": [
            "Live recognition with the letter, its confidence and the hand points on screen.",
            "Word building: a letter enters once it is stable and only repeats after the hand releases the sign.",
            "Portuguese speech from the browser itself.",
            "Signs mode: it writes the sign when the hands stop, and says it did not recognize it when confidence is low.",
            "A guide with a drawing of each letter, for the right and the left hand, and an animated example of each sign.",
            "A collection screen that asks for consent and stores only the points, never photos or video.",
            "Keyboard use, screen reader text and high contrast."
          ],
          "challenges": [
            {
              "t": "The same math in two languages",
              "d": "If the training Python and the site’s TypeScript prepare the points differently, the model fails without warning. Both read the same test cases and must reach the same numbers."
            },
            {
              "t": "Upright hand, tilted hand",
              "d": "In the training photos the hand almost always tilts to the same side. Rotating each hand at random during training took accuracy with an upright hand from 78% to 92%, and with a hand tilted the other way from 34% to 86%."
            },
            {
              "t": "Measuring without fooling myself",
              "d": "The public photos are near-identical sequences, and a random split would give a pretty but false number. Each block of photos was tested by a model that had not seen it. The number is still optimistic, and the site says the model is provisional."
            },
            {
              "t": "Letters that only exist in motion",
              "d": "J starts with the hand of I, and Z with the index finger up. The site waits for the hand to stop, move and stop again, and only then reads the whole path. That way, lowering the hand is not read as a letter."
            },
            {
              "t": "Finding out who is who",
              "d": "In the signs dataset, the folder \"Informant 1\" is a different person in each recording session. Splitting by folder would put the same person in training and testing. I rebuilt the list from the file numbers, checked it against face shape and only then measured, always with someone the network had not seen."
            }
          ],
          "result": [
            "The site is live and reads all 27 letters and 28 signs. For the 13 read by the neural network, the per-letter average on the public dataset is 95.4%, from 73.4% (O) to 100% (S). The other 14 follow rules, and their accuracy with real people has not been measured yet.",
            "For signs, on recordings of people the network had not seen, the site writes the right sign 77% of the time and gives no answer 23% of the time. Out of 100 signs outside the list, it wrongly accepts 9. It still has to be measured with the webcam and with people who use Libras."
          ]
        }
      }
    },
    {
      "id": "leitorlabial",
      "kind": "web",
      "title": "LeitorLabial",
      "titleEn": "LeitorLabial",
      "image": "assets/leitorlabial.jpg",
      "imageAlt": {
        "pt": "Captura real do site: a frase Fale sem voz e uma boca desenhada com os pontos que a câmera acompanha",
        "en": "Actual screenshot of the site: the words Fale sem voz and a drawn mouth with the points the camera tracks"
      },
      "statusCode": "website",
      "status": {
        "pt": "No ar",
        "en": "Live"
      },
      "summary": {
        "pt": "Projeto de TCC: a webcam acompanha os lábios, e o site aprende cinco palavras com a própria pessoa e lê essas palavras sem som.",
        "en": "A final-year project: the webcam tracks the lips, and the site learns five words from the person and reads them without sound."
      },
      "detail": {
        "pt": "Feito para quem perdeu a voz mas ainda articula as palavras. A webcam acompanha 40 pontos dos lábios no navegador; a pessoa ensina cinco palavras, e o site as lê sem som.",
        "en": "Built for people who lost their voice but can still mouth words. The webcam tracks 40 points on the lips in the browser; the person teaches it five words, and the site reads them without sound."
      },
      "tags": {
        "pt": [
          "React",
          "TypeScript",
          "Python",
          "Visão computacional"
        ],
        "en": [
          "React",
          "TypeScript",
          "Python",
          "Computer vision"
        ]
      },
      "deliverables": {
        "pt": [
          "Site que acompanha os lábios no navegador, sem servidor",
          "Leitura de cinco palavras ensinadas pela própria pessoa",
          "Gravação guiada, com consentimento, e exportação dos exemplos",
          "Código em Python para treinar e medir os modelos, ainda sem gravações"
        ],
        "en": [
          "Website that tracks the lips in the browser, with no server",
          "Reading of five words taught by the person",
          "Guided recording with consent, and export of the examples",
          "Python code to train and measure the models, with no recordings yet"
        ]
      },
      "url": "https://github.com/ZaionLuz/LeitorLabial",
      "card": {
        "pt": "Feito para quem perdeu a voz mas ainda articula as palavras. A webcam acompanha 40 pontos dos lábios no navegador; a pessoa ensina cinco palavras, e o site as lê sem som.",
        "en": "Built for people who lost their voice but can still mouth words. The webcam tracks 40 points on the lips in the browser; the person teaches it five words, and the site reads them without sound."
      },
      "category": {
        "pt": "Inteligência artificial",
        "en": "Machine learning"
      },
      "links": {
        "site": "https://zaionluz.github.io/LeitorLabial/",
        "repo": "https://github.com/ZaionLuz/LeitorLabial"
      },
      "tech": [
        {
          "n": "React, TypeScript e Vite",
          "r": {
            "pt": "Abertura, câmera ao vivo e gravação guiada.",
            "en": "Opening screen, live camera and guided recording."
          }
        },
        {
          "n": "MediaPipe Face Landmarker",
          "r": {
            "pt": "Acha os pontos do rosto; o site usa os 40 dos lábios.",
            "en": "Finds the face points; the site uses the 40 on the lips."
          }
        },
        {
          "n": "IndexedDB",
          "r": {
            "pt": "Guarda as gravações no próprio aparelho até serem exportadas.",
            "en": "Keeps the recordings on the device until they are exported."
          }
        },
        {
          "n": "Python, scikit-learn e PyTorch",
          "r": {
            "pt": "Importam as gravações e vão treinar e comparar dois modelos.",
            "en": "Import the recordings and will train and compare two models."
          }
        },
        {
          "n": "Vitest e pytest",
          "r": {
            "pt": "Testes nas duas linguagens, inclusive um que prende as contas de TypeScript às de Python.",
            "en": "Tests in both languages, including one that ties the TypeScript math to the Python math."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Projeto de TCC em Ciência da Computação: ler pela webcam o movimento da boca de quem articula sem som e transformar em texto e voz. Hoje lê cinco palavras ensinadas pela própria pessoa.",
          "context": [
            "Há quem perdeu a voz mas ainda consegue articular as palavras. A ideia é usar esse movimento, só pela imagem, com um conjunto fechado de palavras e frases curtas.",
            "Não é um leitor de conversa livre, e palavras como “pato”, “bato” e “mato” têm quase o mesmo movimento nos lábios."
          ],
          "overview": [
            "Hoje o site mostra a boca ao vivo, avisa quando falta luz ou o rosto sai do quadro e conduz a gravação dos exemplos de cada palavra. A pessoa ensina cinco palavras, e o site compara o movimento novo com esses exemplos."
          ],
          "build": [
            "O MediaPipe acha os pontos do rosto. Os dos lábios são medidos a partir do nariz e da distância entre os olhos, para que chegar perto ou inclinar a cabeça não mude a boca. A mesma conta existe em TypeScript e em Python."
          ],
          "features": [
            "Boca ao vivo com os 40 pontos e a boca normalizada ao lado.",
            "Avisos de pouca luz, câmera lenta e rosto fora do quadro.",
            "Aprende cinco palavras e só libera a leitura se acertar pelo menos 60% dos próprios exemplos.",
            "Gravação guiada, com consentimento, revisão e exportação.",
            "A imagem é analisada no aparelho e não é enviada a ninguém."
          ],
          "challenges": [
            {
              "t": "Não se enganar no teste",
              "d": "O modelo vai treinar numa sessão e ser testado em outra, gravada pelo menos 30 minutos depois. A leitura que está no site ainda não passou por essa medida."
            },
            {
              "t": "Caber no tempo de um quadro",
              "d": "No computador de desenvolvimento, cada quadro leva 13 ms na placa de vídeo e 28 ms no processador, e a 30 quadros por segundo só há 33."
            }
          ],
          "visual": [
            "Vinho, marfim e âmbar, com uma boca grande desenhada por pontos que articula as palavras na abertura. O desenho é ilustração, e o site diz isso."
          ],
          "result": [
            "No ar. A leitura das cinco palavras funcionou no uso de uma pessoa; o acerto ainda não foi medido em outra sessão nem com outras pessoas."
          ]
        },
        "en": {
          "intro": "A Computer Science final-year project: reading, through the webcam, the mouth movement of someone who mouths words without sound, and turning it into text and voice. Today it reads five words taught by the person.",
          "context": [
            "Some people lost their voice but can still mouth words. The idea is to use that movement, from the image only, with a closed set of words and short phrases.",
            "It is not a free-conversation reader, and Portuguese words such as “pato”, “bato” and “mato” look almost the same on the lips."
          ],
          "overview": [
            "Today the site shows the mouth live, warns when light is low or the face leaves the frame, and guides the recording of examples of each word. The person teaches five words, and the site compares each new movement with those examples."
          ],
          "build": [
            "MediaPipe finds the face points. The lip points are measured from the nose and the distance between the eyes, so that coming closer or tilting the head does not change the mouth. The same math exists in TypeScript and Python."
          ],
          "features": [
            "Live mouth with the 40 points and the normalized mouth beside it.",
            "Warnings for low light, slow camera and face out of frame.",
            "Learns five words and only unlocks reading if it gets at least 60% of those examples right.",
            "Guided recording with consent, review and export.",
            "The image is analyzed on the device and is not sent to anyone."
          ],
          "challenges": [
            {
              "t": "Not fooling myself in the test",
              "d": "The model will train on one session and be tested on another, recorded at least 30 minutes later. The reading now in the site has not been through that measurement yet."
            },
            {
              "t": "Fitting in one frame",
              "d": "On the development computer, each frame takes 13 ms on the graphics card and 28 ms on the processor, and at 30 frames per second there are only 33."
            }
          ],
          "visual": [
            "Wine, ivory and amber, with a large mouth drawn with points that mouths words on the opening screen. The drawing is an illustration, and the site says so."
          ],
          "result": [
            "Online. Reading the five words worked for one person; accuracy has not been measured in another session or with other people."
          ]
        }
      }
    },
    {
      "id": "fantasy",
      "kind": "web",
      "title": "Fantasy Basquete",
      "image": "assets/fantasy-basquete.jpg",
      "imageAlt": {
        "pt": "Captura real do simulador de basquete no desktop, com quadra e placar ao vivo, e do app de fantasy no celular",
        "en": "Actual screenshot of the desktop basketball simulator, with a live court and scoreboard, and the mobile fantasy app"
      },
      "statusCode": "website",
      "status": {
        "pt": "Projeto completo",
        "en": "Full project"
      },
      "summary": {
        "pt": "Fantasy de basquete estilo Cartola com simulador de partidas, app mobile, app desktop e API.",
        "en": "A fantasy basketball game with a match simulator, mobile app, desktop app and API."
      },
      "detail": {
        "pt": "Projeto pessoal que começou como trabalho de Programação Orientada a Objetos e virou um produto: um simulador de basquete jogada a jogada, calibrado com médias reais da NBA, alimenta um fantasy no estilo Cartola com mercado, rodadas, ligas e ranking. Times e jogadores são fictícios.",
        "en": "A personal project that started as an Object-Oriented Programming assignment and grew into a product: a play-by-play basketball simulator, calibrated against real NBA averages, powers a fantasy game with a market, rounds, leagues and a ranking. Teams and players are fictional."
      },
      "tags": {
        "pt": [
          "Python",
          "FastAPI",
          "PySide6",
          "PWA"
        ],
        "en": [
          "Python",
          "FastAPI",
          "PySide6",
          "PWA"
        ]
      },
      "deliverables": {
        "pt": [
          "Motor de simulação jogada a jogada",
          "Fantasy com mercado, rodadas e ligas",
          "App mobile (PWA), app desktop e API com testes"
        ],
        "en": [
          "Play-by-play simulation engine",
          "Fantasy game with market, rounds and leagues",
          "Mobile app (PWA), desktop app and tested API"
        ]
      },
      "url": "https://github.com/ZaionLuz/ProjetoCartolaNBA",
      "card": {
        "pt": "Fantasy de basquete no estilo Cartola: você monta o time com C$ 100, escala titulares e capitão, e cada jogador pontua pelo que fez na partida simulada. Os jogos saem de um simulador jogada a jogada calibrado com médias da NBA. Tem app mobile instalável, app desktop com jogo ao vivo animado, API em FastAPI e 86 testes automatizados.",
        "en": "A fantasy basketball game: you build a team with C$ 100, pick starters and a captain, and every player scores for what they did in the simulated game. Games come from a play-by-play simulator calibrated against NBA averages. It has an installable mobile app, a desktop app with an animated live game, a FastAPI API and 86 automated tests."
      },
      "category": {
        "pt": "Aplicativo",
        "en": "Application"
      },
      "links": {
        "site": "https://fantasy-basquete.onrender.com/app/",
        "repo": "https://github.com/ZaionLuz/ProjetoCartolaNBA"
      },
      "tech": [
        {
          "n": "Python e SQLAlchemy",
          "r": {
            "pt": "Motor de simulação, regras do fantasy e banco SQLite ou PostgreSQL.",
            "en": "Simulation engine, fantasy rules and SQLite or PostgreSQL database."
          }
        },
        {
          "n": "FastAPI",
          "r": {
            "pt": "API do fantasy, autenticação, rodadas automáticas e notificações.",
            "en": "Fantasy API, authentication, automatic rounds and notifications."
          }
        },
        {
          "n": "PySide6 (Qt)",
          "r": {
            "pt": "App desktop com quadra animada, gráficos, temporada e playoffs.",
            "en": "Desktop app with an animated court, charts, seasons and playoffs."
          }
        },
        {
          "n": "HTML, CSS e JavaScript",
          "r": {
            "pt": "App mobile instalável (PWA), com modo offline e Web Push.",
            "en": "Installable mobile app (PWA) with offline mode and Web Push."
          }
        },
        {
          "n": "pytest, Playwright e GitHub Actions",
          "r": {
            "pt": "86 testes rodando a cada push, e capturas geradas automaticamente.",
            "en": "86 tests on every push, plus automatically generated screenshots."
          }
        },
        {
          "n": "Docker e Capacitor",
          "r": {
            "pt": "Deploy do servidor e empacotamento para Android e iOS.",
            "en": "Server deployment and packaging for Android and iOS."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Projeto pessoal que nasceu como trabalho de Programação Orientada a Objetos no IFCE e cresceu até virar um fantasy de basquete completo, com app mobile, app desktop e backend.",
          "overview": [
            "O usuário cria uma conta, recebe C$ 100 e escala cinco titulares, até três reservas e um capitão, que pontua 1,5×. A rodada é simulada, cada jogador pontua pelo que fez em quadra (pontos, rebotes, assistências, roubos, tocos) e os preços sobem ou caem conforme o desempenho. Dá para disputar o ranking geral ou criar ligas privadas com código de convite."
          ],
          "context": [
            "Queria um projeto que fosse além do exercício de sala: algo que eu mesmo usasse com amigos. O desafio era fazer partidas simuladas parecerem jogos reais, porque é delas que sai toda a pontuação do fantasy."
          ],
          "visual": [
            "Tema escuro com laranja de bola de basquete, tipografia Space Grotesk nos números e Inter no texto. No celular, a escalação aparece sobre uma quadra, com cartões de jogador e folhas que sobem da parte de baixo da tela; no desktop, o jogo ao vivo tem placar estilo TV e meia-quadra animada."
          ],
          "build": [
            "O motor decide cada posse pelos atributos dos jogadores: quem arremessa, de onde, a chance de converter, rebotes, faltas, rotação e lesões. Ele foi calibrado até as médias por time ficarem perto da NBA (cerca de 111 pontos, 47% nos arremessos e 35% nas bolas de 3). Sobre ele roda a API em FastAPI, com banco via SQLAlchemy, e as interfaces consomem a mesma base."
          ],
          "features": [
            "Mercado com busca, filtros por posição e histórico de pontuação de cada jogador.",
            "Escalação com teto de cartoletas, capitão e reservas que entram se um titular não jogar.",
            "Rodadas fechadas automaticamente pelo servidor, com notificação push para quem ativou.",
            "Ligas privadas com código de convite e ranking geral.",
            "Login com senha protegida por PBKDF2, bloqueio após tentativas erradas e recuperação por e-mail.",
            "App desktop com jogo ao vivo, box score, shot chart, temporada e playoffs."
          ],
          "challenges": [
            {
              "t": "Simulação realista",
              "d": "As primeiras versões geravam cestinhas com 40 a 50 pontos por jogo. Ajustei uso, rotação e chance de arremesso até estatísticas e minutos ficarem próximos de um jogo real."
            },
            {
              "t": "Notificações sem biblioteca pronta",
              "d": "A biblioteca usual de Web Push não instalava no ambiente, então implementei a criptografia do protocolo (VAPID e aes128gcm) e um teste que decifra a mensagem como o navegador faria."
            }
          ],
          "result": [
            "Projeto funcional, com 86 testes automatizados rodando no GitHub Actions a cada push e documentação de deploy com Docker. Ainda não está publicado nas lojas de aplicativos."
          ]
        },
        "en": {
          "intro": "A personal project that started as an Object-Oriented Programming assignment at IFCE and grew into a full fantasy basketball game, with a mobile app, a desktop app and a backend.",
          "overview": [
            "Users sign up, get C$ 100 and pick five starters, up to three bench players and a captain, who scores 1.5×. The round is simulated, every player scores for what they did on the court (points, rebounds, assists, steals, blocks) and prices rise or fall with performance. Players can compete in the global ranking or create private leagues with an invite code."
          ],
          "context": [
            "I wanted a project beyond a class exercise: something I would actually use with friends. The challenge was making simulated games feel like real ones, since all fantasy scoring comes from them."
          ],
          "visual": [
            "A dark theme with basketball orange, Space Grotesk for numbers and Inter for text. On mobile, the lineup sits on a court with player cards and bottom sheets; on desktop, the live game has a TV-style scoreboard and an animated half court."
          ],
          "build": [
            "The engine decides every possession from player attributes: who shoots, from where, the chance to score, rebounds, fouls, rotation and injuries. It was calibrated until team averages came close to the NBA (about 111 points, 47% field goals and 35% from three). A FastAPI API with a SQLAlchemy database runs on top of it, and every interface uses the same data."
          ],
          "features": [
            "A market with search, position filters and each player’s scoring history.",
            "Lineups with a budget cap, a captain and bench players who come in if a starter does not play.",
            "Rounds closed automatically by the server, with a push notification for subscribed users.",
            "Private leagues with invite codes and a global ranking.",
            "Login with PBKDF2-hashed passwords, lockout after failed attempts and email password recovery.",
            "A desktop app with a live game, box score, shot chart, seasons and playoffs."
          ],
          "challenges": [
            {
              "t": "Realistic simulation",
              "d": "Early versions produced scorers averaging 40 to 50 points a game. I tuned usage, rotation and shot chances until stats and minutes looked like a real game."
            },
            {
              "t": "Notifications without a ready-made library",
              "d": "The usual Web Push library would not install in the environment, so I implemented the protocol’s encryption (VAPID and aes128gcm) with a test that decrypts the message the way a browser would."
            }
          ],
          "result": [
            "A working project with 86 automated tests running on GitHub Actions on every push, plus Docker deployment docs. It is not yet published in the app stores."
          ]
        }
      }
    },
    {
      "id": "rota304",
      "kind": "web",
      "title": "Rota 304 · Sistema de Mesas",
      "titleEn": "Rota 304 · Table & Order System",
      "image": "assets/rota304-sistema.jpg",
      "imageAlt": {
        "pt": "Captura real do sistema Rota 304 rodando: mapa de mesas no computador e no celular, com mesas livres e ocupadas",
        "en": "Actual screenshot of the Rota 304 system running: table map on desktop and phone, with free and occupied tables"
      },
      "gallery": [
        {
          "src": "assets/rota304-mesas.webp",
          "alt": {
            "pt": "Mapa de mesas em tempo real",
            "en": "Real-time table map"
          }
        },
        {
          "src": "assets/rota304-com.webp",
          "alt": {
            "pt": "Comanda da mesa com itens e observações",
            "en": "Table order with items and notes"
          }
        },
        {
          "src": "assets/rota304-kds.webp",
          "alt": {
            "pt": "Tela da cozinha e bar (KDS)",
            "en": "Kitchen and bar screen (KDS)"
          }
        },
        {
          "src": "assets/rota304-caixa.webp",
          "alt": {
            "pt": "Fechamento da conta com divisão e PIX",
            "en": "Bill closing with split and PIX"
          }
        },
        {
          "src": "assets/rota304-rel.webp",
          "alt": {
            "pt": "Relatórios de vendas",
            "en": "Sales reports"
          }
        }
      ],
      "statusCode": "website",
      "status": {
        "pt": "Sistema completo",
        "en": "Complete system"
      },
      "summary": {
        "pt": "Sistema de mesas e comandas para restaurante: garçom no celular, cozinha em tempo real, caixa e relatórios.",
        "en": "A table and order system for a restaurant: waiter on the phone, real-time kitchen, cash register and reports."
      },
      "detail": {
        "pt": "Sistema completo de gestão de mesas e comandas feito para o restaurante Rota 304, com a identidade visual do site da casa. O garçom abre a mesa e lança pedidos pelo celular, os itens chegam na hora na tela da cozinha e do bar, e o caixa fecha a conta com divisão, taxa de serviço e PIX.",
        "en": "A complete table and order management system built for the Rota 304 restaurant, using the visual identity of its website. The waiter opens a table and places orders from the phone, items reach the kitchen and bar screens instantly, and the cashier closes the bill with splitting, service fee and PIX."
      },
      "tags": {
        "pt": [
          "React",
          "Node.js",
          "TypeScript",
          "Tempo real"
        ],
        "en": [
          "React",
          "Node.js",
          "TypeScript",
          "Real time"
        ]
      },
      "deliverables": {
        "pt": [
          "Mapa de mesas e comandas em tempo real (Socket.IO)",
          "Tela de cozinha/bar com alertas de atraso",
          "Fechamento de conta com divisão, troco e PIX",
          "Caixa, reservas, relatórios com gráficos e auditoria",
          "App instalável (PWA) que funciona offline"
        ],
        "en": [
          "Real-time table map and orders (Socket.IO)",
          "Kitchen/bar screen with delay alerts",
          "Bill closing with splitting, change and PIX",
          "Cash register, reservations, chart reports and audit log",
          "Installable app (PWA) that works offline"
        ]
      },
      "url": "https://github.com/ZaionLuz/Rota304-Sistema",
      "card": {
        "pt": "Sistema de mesas e comandas feito para o restaurante Rota 304. O garçom lança os pedidos pelo celular com PIN, a cozinha e o bar recebem tudo na hora, e o caixa fecha a conta com divisão, taxa de serviço e PIX. Tem reservas, relatórios com gráficos, perfis de acesso e registro de auditoria.",
        "en": "A table and order system built for the Rota 304 restaurant. Waiters place orders from their phone with a PIN, the kitchen and bar get everything instantly, and the cashier closes the bill with splitting, service fee and PIX. It includes reservations, chart reports, access profiles and an audit log."
      },
      "category": {
        "pt": "Sistema web",
        "en": "Web system"
      },
      "links": {
        "site": "https://zaionluz.github.io/Portifolio/demos/rota304/",
        "repo": "https://github.com/ZaionLuz/Rota304-Sistema"
      },
      "tech": [
        {
          "n": "React + TypeScript + Tailwind",
          "r": {
            "pt": "Interface responsiva no celular, tablet e computador, com tema escuro e claro.",
            "en": "Responsive interface on phone, tablet and desktop, with dark and light themes."
          }
        },
        {
          "n": "Node.js + Express + Prisma",
          "r": {
            "pt": "API com login por perfil, regras de negócio e banco SQLite ou PostgreSQL.",
            "en": "API with role-based login, business rules and a SQLite or PostgreSQL database."
          }
        },
        {
          "n": "Socket.IO",
          "r": {
            "pt": "Mesas, pedidos e cozinha atualizados ao vivo em todas as telas.",
            "en": "Tables, orders and kitchen updated live on every screen."
          }
        },
        {
          "n": "Vitest",
          "r": {
            "pt": "Testes automáticos dos cálculos de conta, divisão, troco, PIX e dos fluxos da API.",
            "en": "Automated tests for bill totals, splitting, change, PIX and API flows."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Sistema real pensado para o dia a dia de um restaurante: rápido no celular do garçom, claro na cozinha e seguro no caixa.",
          "overview": [
            "O sistema cobre todo o ciclo do atendimento: abrir a mesa, lançar pedidos, preparar na cozinha, fechar a conta e acompanhar o faturamento."
          ],
          "context": [
            "O restaurante precisava trocar comandas de papel por algo que o garçom usasse no celular e que avisasse a cozinha na hora, sem perder pedidos."
          ],
          "visual": [
            "Usei a mesma identidade do site do Rota 304: tons de asfalto e laranja, tipografia de estrada e cores de status em cada mesa (livre, ocupada, pedido pronto, pedindo a conta)."
          ],
          "build": [
            "Monorepo com React no front e Node.js no back, cálculos de conta compartilhados entre os dois e eventos em tempo real com Socket.IO. Pronto para publicar no Render com PostgreSQL."
          ],
          "features": [
            "Mapa de mesas com juntar, separar e transferir.",
            "Pedidos com variações, adicionais e observações.",
            "Tela de cozinha/bar com tempo de preparo e alerta de atraso.",
            "Fechamento com divisão por pessoa ou por item, troco e QR Code PIX.",
            "Abertura e fechamento de caixa, sangria e suprimento.",
            "Reservas, relatórios com gráficos, exportação CSV/PDF e auditoria.",
            "Ações sensíveis exigem senha do gerente."
          ],
          "challenges": [
            {
              "t": "Tudo ao vivo sem confusão",
              "d": "Cada mudança gera um evento, e as telas atualizam só o que mudou, então garçom, cozinha e caixa sempre veem a mesma informação."
            },
            {
              "t": "Conta sempre certa",
              "d": "Valores guardados em centavos e cálculos de taxa, desconto e divisão testados automaticamente."
            }
          ],
          "result": [
            "Sistema completo com 39 testes automáticos, pronto para uso no restaurante e para publicar na nuvem."
          ]
        },
        "en": {
          "intro": "A real system built for a restaurant's daily routine: fast on the waiter's phone, clear in the kitchen and safe at the register.",
          "overview": [
            "The system covers the whole service cycle: opening a table, placing orders, preparing in the kitchen, closing the bill and tracking revenue."
          ],
          "context": [
            "The restaurant needed to replace paper order slips with something waiters could use on their phones that would alert the kitchen instantly, without losing orders."
          ],
          "visual": [
            "I used the same identity as the Rota 304 website: asphalt and orange tones, road-style typography and status colors on each table (free, occupied, order ready, asking for the bill)."
          ],
          "build": [
            "A monorepo with React on the front end and Node.js on the back end, bill calculations shared between both and real-time events with Socket.IO. Ready to publish on Render with PostgreSQL."
          ],
          "features": [
            "Table map with merge, split and transfer.",
            "Orders with variations, add-ons and notes.",
            "Kitchen/bar screen with prep time and delay alerts.",
            "Bill closing split per person or per item, change and PIX QR code.",
            "Cash register opening and closing, withdrawals and deposits.",
            "Reservations, chart reports, CSV/PDF export and audit log.",
            "Sensitive actions require the manager's password."
          ],
          "challenges": [
            {
              "t": "Everything live without confusion",
              "d": "Every change emits an event and screens update only what changed, so waiters, kitchen and cashier always see the same information."
            },
            {
              "t": "Always the right bill",
              "d": "Amounts stored in cents, with fee, discount and split calculations covered by automated tests."
            }
          ],
          "result": [
            "A complete system with 39 automated tests, ready for use in the restaurant and for cloud deployment."
          ]
        }
      }
    },
    {
      "id": "barbermanager",
      "kind": "web",
      "title": "BarberManager · Agenda para Barbearias",
      "titleEn": "BarberManager · Barbershop Booking",
      "image": "assets/barbermanager.jpg",
      "imageAlt": {
        "pt": "Captura real do BarberManager: agenda do dia no painel do computador e página de agendamento no celular",
        "en": "Actual screenshot of BarberManager: the day's schedule on the desktop dashboard and the booking page on a phone"
      },
      "gallery": [
        {
          "src": "assets/barbermanager-inicio.webp",
          "alt": {
            "pt": "Página inicial",
            "en": "Home page"
          }
        },
        {
          "src": "assets/barbermanager-agenda.webp",
          "alt": {
            "pt": "Agenda do dia no painel",
            "en": "Day schedule on the dashboard"
          }
        },
        {
          "src": "assets/barbermanager-relatorio.webp",
          "alt": {
            "pt": "Relatório de faturamento",
            "en": "Revenue report"
          }
        },
        {
          "src": "assets/barbermanager-celular.webp",
          "alt": {
            "pt": "Cliente marcando horário pelo celular",
            "en": "Customer booking from a phone"
          }
        },
        {
          "src": "assets/barbermanager-assinatura.webp",
          "alt": {
            "pt": "Assinatura pelo Mercado Pago",
            "en": "Mercado Pago subscription"
          }
        }
      ],
      "statusCode": "website",
      "status": {
        "pt": "SaaS completo",
        "en": "Complete SaaS"
      },
      "summary": {
        "pt": "Agenda online para barbearias no modelo SaaS: cada barbearia tem seu endereço e os clientes marcam pelo celular.",
        "en": "Online booking for barbershops as a SaaS: each shop gets its own address and customers book from their phone."
      },
      "detail": {
        "pt": "Sistema SaaS de agendamento para barbearias. Cada barbearia cria a conta, cadastra barbeiros e serviços e ganha um subdomínio próprio onde os clientes marcam horário pelo celular, sem instalar nada e sem criar conta. Tem painel com agenda, clientes, relatório de faturamento e cobrança recorrente pelo Mercado Pago.",
        "en": "A booking SaaS for barbershops. Each shop signs up, adds barbers and services and gets its own subdomain where customers book from their phone, with no app and no account. It has a dashboard with schedule, clients, revenue report and recurring billing through Mercado Pago."
      },
      "tags": {
        "pt": [
          "Python",
          "Django",
          "PostgreSQL",
          "SaaS"
        ],
        "en": [
          "Python",
          "Django",
          "PostgreSQL",
          "SaaS"
        ]
      },
      "deliverables": {
        "pt": [
          "Várias barbearias no mesmo sistema, cada uma vendo só os próprios dados",
          "Subdomínio por barbearia com HTTPS automático",
          "Agendamento sem horário duplicado, travado no banco",
          "Assinatura mensal por Pix ou cartão via Mercado Pago",
          "Deploy na Oracle Cloud com backup diário"
        ],
        "en": [
          "Many barbershops on one system, each seeing only its own data",
          "A subdomain per shop with automatic HTTPS",
          "Booking with no double slots, locked in the database",
          "Monthly subscription by Pix or card through Mercado Pago",
          "Deployment on Oracle Cloud with daily backups"
        ]
      },
      "url": "https://github.com/ZaionLuz/barbermanager-web",
      "demoGuide": {
        "title": { "pt": "Como testar a demo", "en": "How to try the demo" },
        "steps": {
          "pt": [
            "Abra o painel e entre com o e-mail barber@gmail.com e a senha barber123.",
            "Veja a agenda do dia, o relatório de faturamento e os clientes da Barbearia do Zé (dados fictícios).",
            "Para ver o lado do cliente, abra a página de agendamento no celular ou no computador."
          ],
          "en": [
            "Open the dashboard and sign in with the email barber@gmail.com and the password barber123.",
            "Browse the day's schedule, the revenue report and the clients of Barbearia do Zé (fictional data).",
            "To see the customer side, open the booking page on your phone or computer."
          ]
        },
        "note": { "pt": "A hospedagem é gratuita: a primeira abertura pode levar até 1 minuto.", "en": "The hosting is free: the first visit may take up to a minute." },
        "booking": { "href": "https://barbermanager-yk8b.onrender.com/b/barbearia-do-ze/", "label": { "pt": "Abrir a página de agendamento", "en": "Open the booking page" } }
      },
      "card": {
        "pt": "Agenda online para barbearias no modelo SaaS. Cada barbearia ganha um endereço próprio onde o cliente escolhe serviço, barbeiro e horário pelo celular, sem criar conta. O painel tem agenda do dia, clientes, relatório de faturamento e assinatura mensal pelo Mercado Pago.",
        "en": "Online booking for barbershops as a SaaS. Each shop gets its own address where customers pick a service, barber and time from their phone, with no account. The dashboard has the day's schedule, clients, revenue report and a monthly Mercado Pago subscription."
      },
      "category": {
        "pt": "Sistema web",
        "en": "Web system"
      },
      "links": {
        "site": "https://barbermanager-yk8b.onrender.com/entrar/",
        "repo": "https://github.com/ZaionLuz/barbermanager-web"
      },
      "tech": [
        {
          "n": "Python + Django",
          "r": {
            "pt": "Painel, página pública de agendamento e regras de negócio.",
            "en": "Dashboard, public booking page and business rules."
          }
        },
        {
          "n": "PostgreSQL",
          "r": {
            "pt": "Banco com trava por barbeiro para nunca gravar dois horários iguais.",
            "en": "Database with a per-barber lock so two bookings never take the same slot."
          }
        },
        {
          "n": "Mercado Pago",
          "r": {
            "pt": "Assinatura recorrente com 14 dias grátis e webhook verificado por HMAC.",
            "en": "Recurring subscription with a 14-day trial and an HMAC-verified webhook."
          }
        },
        {
          "n": "Caddy + Gunicorn + GitHub Actions",
          "r": {
            "pt": "HTTPS por subdomínio sob demanda e testes a cada push em SQLite e PostgreSQL.",
            "en": "On-demand HTTPS per subdomain and tests on every push in SQLite and PostgreSQL."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Um produto SaaS de verdade: várias barbearias no mesmo sistema, cada uma com sua página, sua agenda e sua assinatura.",
          "overview": [
            "O BarberManager cobre o ciclo inteiro de uma barbearia: o cliente marca pelo celular, o barbeiro acompanha a agenda do dia e o dono vê o faturamento."
          ],
          "context": [
            "Muitas barbearias ainda marcam horário por mensagem e caderno, o que gera horários duplicados e clientes esquecidos. A ideia foi um sistema que qualquer barbearia pudesse assinar e começar a usar no mesmo dia."
          ],
          "build": [
            "Django com PostgreSQL, separação de dados por barbearia (multi-tenant) e subdomínio próprio para cada uma, com HTTPS emitido automaticamente na primeira visita. A cobrança usa o Mercado Pago com webhook verificado."
          ],
          "features": [
            "Página pública: serviço, barbeiro, dia e horário livre de verdade.",
            "Agenda do dia com concluir, cancelar e WhatsApp do cliente.",
            "Clientes com histórico e total gasto.",
            "Relatório de faturamento por período, barbeiro e serviço.",
            "Assinatura com 14 dias grátis, Pix ou cartão.",
            "Tema claro e escuro e recuperação de senha por e-mail."
          ],
          "challenges": [
            {
              "t": "Nunca dois clientes no mesmo horário",
              "d": "A gravação trava o barbeiro no banco, então dois clientes marcando no mesmo segundo nunca pegam o mesmo horário."
            },
            {
              "t": "Cada barbearia só vê o que é dela",
              "d": "Todas as consultas passam pela barbearia da conta logada, e o preço fica registrado no agendamento para reajustes não mudarem o passado."
            }
          ],
          "result": [
            "SaaS completo com 53 testes automáticos rodando no GitHub Actions em SQLite e PostgreSQL, e deploy documentado na Oracle Cloud e no Render (plano grátis)."
          ]
        },
        "en": {
          "intro": "A real SaaS product: many barbershops on one system, each with its own page, schedule and subscription.",
          "overview": [
            "BarberManager covers a barbershop's whole cycle: the customer books from their phone, the barber follows the day's schedule and the owner sees revenue."
          ],
          "context": [
            "Many barbershops still book by text message and notebook, which leads to double bookings and forgotten clients. The goal was a system any shop could subscribe to and start using the same day."
          ],
          "build": [
            "Django with PostgreSQL, data separated per shop (multi-tenant) and a subdomain for each one, with HTTPS issued automatically on the first visit. Billing uses Mercado Pago with a verified webhook."
          ],
          "features": [
            "Public page: service, barber, day and a truly free slot.",
            "Day schedule with complete, cancel and the client's WhatsApp.",
            "Clients with history and total spent.",
            "Revenue report by period, barber and service.",
            "Subscription with a 14-day trial, Pix or card.",
            "Light and dark themes and password recovery by email."
          ],
          "challenges": [
            {
              "t": "Never two customers in one slot",
              "d": "Saving a booking locks the barber in the database, so two customers booking in the same second never get the same time."
            },
            {
              "t": "Each shop sees only its own data",
              "d": "Every query goes through the logged-in shop, and the price is stored on the booking so later price changes don't alter the past."
            }
          ],
          "result": [
            "A complete SaaS with 53 automated tests running on GitHub Actions in SQLite and PostgreSQL, and documented deployment on Oracle Cloud and Render (free tier)."
          ]
        }
      }
    },
    {
      "id": "palheta",
      "kind": "web",
      "title": "Palheta Solar",
      "image": "assets/palheta-solar.webp",
      "imageAlt": {
        "pt": "Captura do Palheta Solar: cinco botões redondos coloridos e a pista de notas diante de um pôr do sol",
        "en": "A Palheta Solar screenshot: five round coloured buttons and the note highway in front of a sunset"
      },
      "statusCode": "website",
      "status": {
        "pt": "No ar",
        "en": "Live"
      },
      "summary": {
        "pt": "Jogo de ritmo no navegador, com cinco botões, palhetada, especial e as suas próprias músicas.",
        "en": "A rhythm game in the browser, with five buttons, strumming, a special and your own songs."
      },
      "detail": {
        "pt": "Começou na página 404 do portfólio e virou um projeto próprio. Canvas e Web Audio, sem biblioteca.",
        "en": "It started on the portfolio’s 404 page and became its own project. Canvas and Web Audio, no library."
      },
      "tags": {
        "pt": [
          "JavaScript",
          "Canvas",
          "Web Audio",
          "PWA"
        ],
        "en": [
          "JavaScript",
          "Canvas",
          "Web Audio",
          "PWA"
        ]
      },
      "deliverables": {
        "pt": [
          "Jogo no teclado e no toque",
          "Importação das músicas de quem joga",
          "Funcionamento sem internet"
        ],
        "en": [
          "Keyboard and touch play",
          "Import of the player’s own songs",
          "Works offline"
        ]
      },
      "url": "https://zaionluz.github.io/MeuGH3/",
      "card": {
        "pt": "Jogo de ritmo que nasceu na página 404 deste portfólio: cinco botões, palhetada, notas longas com distorção e um especial que dobra os pontos. Traz cinco músicas de licença livre, toca as suas sem enviar nada e funciona sem internet. JavaScript puro, com Canvas e Web Audio.",
        "en": "A rhythm game born on this portfolio’s 404 page: five buttons, strumming, long notes with a pitch wobble and a special that doubles the points. It ships five freely licensed songs, plays yours without uploading anything and works offline. Plain JavaScript with Canvas and Web Audio."
      },
      "category": {
        "pt": "Jogo",
        "en": "Game"
      },
      "links": {
        "site": "https://zaionluz.github.io/MeuGH3/",
        "repo": "https://github.com/ZaionLuz/MeuGH3"
      },
      "tech": [
        {
          "n": "JavaScript",
          "r": {
            "pt": "Regras do jogo e leitura de arquivos de música, sem biblioteca.",
            "en": "Game rules and song file parsing, with no library."
          }
        },
        {
          "n": "Canvas",
          "r": {
            "pt": "Pista em perspectiva, notas e efeitos.",
            "en": "The perspective highway, notes and effects."
          }
        },
        {
          "n": "Web Audio",
          "r": {
            "pt": "Sincronia com a música e a distorção das notas longas.",
            "en": "Sync with the music and the wobble on long notes."
          }
        },
        {
          "n": "Service worker e IndexedDB",
          "r": {
            "pt": "Jogo sem internet e músicas guardadas no aparelho.",
            "en": "Offline play and songs stored on the device."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Um jogo de ritmo feito para o navegador, com identidade própria: o pôr do sol do portfólio, cinco botões e as músicas de quem joga.",
          "context": [
            "A página de erro do portfólio podia ser mais do que um beco sem saída. Virou um jogo, e o jogo cresceu até merecer endereço próprio."
          ],
          "overview": [
            "As notas descem por cinco pistas. Joga-se no teclado ou tocando na tela, com nota aberta, palhetada, notas longas, especial e placar."
          ],
          "build": [
            "Cada parte fica em um módulo pequeno: leitura do chart e do MIDI, regras da partida, som e desenho. As regras não dependem da tela e são testadas sozinhas."
          ],
          "features": [
            "Cinco músicas de licença livre",
            "Importa pastas ou arquivos .sng, sem enviar nada",
            "Funciona sem internet depois da primeira visita",
            "Recorde por música e ajuste de atraso do som"
          ],
          "challenges": [
            {
              "t": "Sincronia",
              "d": "O relógio do áudio anda aos saltos. Entre um salto e outro o jogo usa o relógio da tela e corrige a diferença aos poucos."
            },
            {
              "t": "Músicas do jogador",
              "d": "Uma biblioteca grande não cabe em uma gravação só: o jogo guarda uma música por vez e mostra o andamento."
            }
          ],
          "visual": [
            "Cores e tipografia do portfólio, botões redondos, um formato para cada pista e um neon de pôr do sol quando o especial é ativado."
          ],
          "result": [
            "Publicado no GitHub Pages, com o código aberto."
          ]
        },
        "en": {
          "intro": "A rhythm game built for the browser, with a look of its own: the portfolio’s sunset, five buttons and the player’s songs.",
          "context": [
            "The portfolio’s error page could be more than a dead end. It became a game, and the game grew until it deserved its own address."
          ],
          "overview": [
            "Notes fall down five lanes. You play on the keyboard or by touching the screen, with an open note, strumming, long notes, a special and a score."
          ],
          "build": [
            "Each part lives in a small module: chart and MIDI parsing, match rules, sound and drawing. The rules don’t depend on the screen and are tested on their own."
          ],
          "features": [
            "Five freely licensed songs",
            "Imports folders or .sng files without uploading anything",
            "Works offline after the first visit",
            "Best score per song and audio delay setting"
          ],
          "challenges": [
            {
              "t": "Sync",
              "d": "The audio clock moves in jumps. Between jumps the game follows the screen clock and corrects the difference gradually."
            },
            {
              "t": "The player’s songs",
              "d": "A large library doesn’t fit in a single write: the game stores one song at a time and shows its progress."
            }
          ],
          "visual": [
            "The portfolio’s colours and type, round buttons, a shape for each lane and a neon sunset when the special is on."
          ],
          "result": [
            "Published on GitHub Pages, with the code open."
          ]
        }
      }
    },
    {
      "id": "helly",
      "kind": "design",
      "title": "Helly Viagens",
      "image": "assets/helly-viagens-sem-fundo.png",
      "imageAlt": {
        "pt": "Logo final da Helly Viagens: emblema circular preto e dourado com um carro",
        "en": "Final Helly Viagens logo: a black and gold circular emblem featuring a car"
      },
      "statusCode": "final",
      "status": {
        "pt": "Logo final",
        "en": "Final logo"
      },
      "summary": {
        "pt": "Uma identidade em preto e dourado para um serviço de transporte.",
        "en": "A black and gold identity for a transport service."
      },
      "detail": {
        "pt": "Identidade visual desenvolvida para a Helly Viagens. O emblema circular combina um carro, elementos de viagem e uma composição em preto e dourado. A imagem apresentada é a versão final da logo disponibilizada no portfólio.",
        "en": "Visual identity developed for Helly Viagens. The circular emblem combines a car, travel elements and a black and gold composition. The image shown is the final logo version featured in this portfolio."
      },
      "tags": {
        "pt": [
          "Identidade visual",
          "Logo",
          "Preto e dourado"
        ],
        "en": [
          "Visual identity",
          "Logo",
          "Black and gold"
        ]
      },
      "deliverables": {
        "pt": [
          "Logo com emblema circular",
          "Composição em preto e dourado",
          "Versão com fundo transparente"
        ],
        "en": [
          "Circular emblem logo",
          "Black and gold composition",
          "Transparent-background version"
        ]
      },
      "card": {
        "pt": "Identidade visual para um serviço de transporte e viagens: um emblema circular em preto e dourado, com a frente de um carro sobre uma estrada em perspectiva e o nome da marca em maiúsculas serifadas. A logo conta com versão sem fundo para uso sobre outras superfícies.",
        "en": "Visual identity for a transport and travel service: a circular black-and-gold emblem with the front of a car on a road in perspective and the brand name in serif capitals. The logo has a transparent-background version for use on other surfaces."
      },
      "category": {
        "pt": "Identidade visual",
        "en": "Visual identity"
      },
      "links": {},
      "tech": [],
      "study": {
        "pt": {
          "intro": "Emblema final da marca Helly Viagens, serviço de transporte e viagens, desenvolvido para um cliente real. Este é um trabalho de identidade visual, e não um site ou sistema.",
          "overview": [
            "Um selo circular em preto e dourado que reúne o nome da marca, a frente de um carro e uma estrada em perspectiva. O emblema existe em duas versões: sobre fundo preto e sem fundo, esta última pensada para aplicação em outras superfícies."
          ],
          "visual": [
            "A composição se organiza em anéis concêntricos. O nome HELLY acompanha a curva superior e VIAGENS a inferior, em maiúsculas serifadas. No centro, o carro visto de frente, desenhado com linhas finas e brilhos dourados, aparece sobre uma estrada que converge para um ponto de fuga, sugerindo trajeto e destino. Limitar a paleta a preto e dourado metálico dá aparência de selo e mantém a marca reconhecível com poucos elementos. O número de contato fica na base, entre duas linhas."
          ],
          "result": [
            "Logo final em duas versões: sobre fundo preto e sem fundo, esta para aplicar em outras superfícies."
          ]
        },
        "en": {
          "intro": "The final emblem for Helly Viagens, a transport and travel service, created for a real client. This is a visual identity piece, not a website or software system.",
          "overview": [
            "A circular black-and-gold seal that brings together the brand name, the front of a car and a road in perspective. The emblem exists in two versions: on a black background and with a transparent background, the latter meant for use on other surfaces."
          ],
          "visual": [
            "The composition is built on concentric rings. HELLY follows the upper curve and VIAGENS the lower one, in serif capitals. At the center, the car seen from the front, drawn with thin lines and gold highlights, sits on a road that converges to a vanishing point, suggesting a route and a destination. Limiting the palette to black and metallic gold gives the look of a seal and keeps the brand recognizable with few elements. The contact number sits at the base, between two lines."
          ],
          "result": [
            "Final logo in two versions: on a black background and transparent, the latter for use on other surfaces."
          ]
        }
      }
    },
    {
      "id": "marta",
      "kind": "web",
      "title": "Dra. Maria Marta Andrade",
      "image": "assets/marta-andrade-site.webp",
      "imageAlt": {
        "pt": "Site da Dra. Maria Marta Andrade: abertura em vinho, com a logo em um medalhão dourado e fitas rosadas na base",
        "en": "Dr. Maria Marta Andrade's website: a wine-colored opening with the logo in a gold medallion and rose ribbons along the bottom"
      },
      "statusCode": "website",
      "status": {
        "pt": "Site publicado",
        "en": "Published website"
      },
      "summary": {
        "pt": "Um site para apresentar o consultório odontológico, os tratamentos e os caminhos de contato.",
        "en": "A website introducing the dental practice, treatments and ways to get in touch."
      },
      "detail": {
        "pt": "Site do consultório odontológico da Dra. Maria Marta Andrade, em Aracati–CE. A página reúne apresentação, tratamentos, localização e acesso ao WhatsApp para conversar sobre agendamentos. A imagem mostra o próprio site, com o vinho, o dourado e as fitas da logo.",
        "en": "Website for Dr. Maria Marta Andrade's dental practice in Aracati, Ceará. The page brings together an introduction, treatments, location and a WhatsApp link for appointment enquiries. The image shows the website itself, with the wine, gold and ribbons of the logo."
      },
      "tags": {
        "pt": [
          "React",
          "TypeScript",
          "Vite",
          "Tailwind CSS"
        ],
        "en": [
          "React",
          "TypeScript",
          "Vite",
          "Tailwind CSS"
        ]
      },
      "deliverables": {
        "pt": [
          "Apresentação do consultório e tratamentos",
          "Localização e informações de atendimento",
          "Acesso ao WhatsApp para contato"
        ],
        "en": [
          "Practice and treatment presentation",
          "Location and opening information",
          "WhatsApp contact access"
        ]
      },
      "url": "https://consultorio-odontologico-marta-andrade.pages.dev/",
      "card": {
        "pt": "Site de uma cirurgiã-dentista, cliente real, feito em React e TypeScript. Apresenta o consultório, seis tratamentos descritos sem promessas, dúvidas frequentes, endereço com rota e WhatsApp. As fitas e o dourado da logo viraram o visual da página e se desenham quando aparecem na tela.",
        "en": "Website for a dentist, a real client, built with React and TypeScript. It presents the practice, six treatments described without promises, an FAQ, the address with directions and WhatsApp. The ribbons and gold of the logo became the look of the page and draw themselves as they come into view."
      },
      "category": {
        "pt": "Site institucional",
        "en": "Institutional website"
      },
      "links": {
        "site": "https://consultorio-odontologico-marta-andrade.pages.dev/",
        "repo": "https://github.com/ZaionLuz/landing-marta-andrade"
      },
      "tech": [
        {
          "n": "React 19",
          "r": {
            "pt": "Interface em componentes, com estado para o menu, a janela de telefones, o cabeçalho e o início de cada animação.",
            "en": "Component-based interface, with state for the menu, the phone dialog, the header and the start of each animation."
          }
        },
        {
          "n": "TypeScript",
          "r": {
            "pt": "Tipagem do código e dos dados do consultório.",
            "en": "Typing for the code and the practice data."
          }
        },
        {
          "n": "Vite 6",
          "r": {
            "pt": "Servidor de desenvolvimento e build da aplicação estática.",
            "en": "Development server and build for the static app."
          }
        },
        {
          "n": "CSS e Tailwind CSS 4",
          "r": {
            "pt": "Estilos próprios em CSS; o Tailwind está instalado e importado na folha de estilos.",
            "en": "Custom CSS styles; Tailwind is installed and imported in the stylesheet."
          }
        },
        {
          "n": "SVG",
          "r": {
            "pt": "Fitas, linha das etapas e um desenho para cada tratamento, escritos no código.",
            "en": "Ribbons, the line joining the steps and one drawing per treatment, written in the code."
          }
        },
        {
          "n": "Lucide",
          "r": {
            "pt": "Ícones da interface.",
            "en": "Interface icons."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Site de uma página desenvolvido para o consultório da Dra. Maria Marta Andrade, em Aracati (CE), como trabalho para uma cliente real. Está publicado em pages.dev e o repositório registra evolução entre 27 de outubro e 22 de dezembro de 2026.",
          "overview": [
            "É uma aplicação estática, sem backend, formulário, analytics ou cookies de rastreamento. O visitante encontra o consultório, os tratamentos, o endereço, os horários e dois telefones, e pode chamar o consultório pelo WhatsApp com uma mensagem já preenchida."
          ],
          "context": [
            "O objetivo é apresentar o consultório e levar o visitante ao contato, usando só informações que podem ser comprovadas. Os tratamentos são descritos sem promessas, com a indicação sempre condicionada à avaliação individual, e a página não usa depoimentos, fotos de pacientes, números de atendimentos nem apelos de urgência. O público é quem procura atendimento odontológico em Aracati e quer saber o que é oferecido, onde fica e como marcar."
          ],
          "visual": [
            "O visual sai inteiro da logo do consultório: o vinho (#4b1c29 e #69313e), o rosé (#8d4350), o dourado (#ce8e6b) e as fitas que passam por ela. Na abertura, a logo aparece em um medalhão e as fitas se desenrolam na base da tela; elas voltam no cartão do consultório e na chamada final. Os títulos usam a serifa Cormorant Garamond e o texto corrido usa Inter, ambas embutidas no próprio site, sem carregar fontes de servidores externos. A hierarquia é direta: uma ação principal (agendar pelo WhatsApp), uma secundária (ligar) e seções sem numeração decorativa; só a sequência de atendimento é numerada, porque é uma sequência de fato, e uma linha dourada liga as três etapas. Cada tratamento tem um desenho próprio em linha dourada."
          ],
          "build": [
            "Construído com React 19, TypeScript e Vite, com estilos em CSS próprio, ícones da biblioteca Lucide e as fontes Cormorant Garamond e Inter embutidas no site. Os dados do consultório (nome, endereço, horários, telefones, logo e WhatsApp) ficam em um único arquivo, clinic.ts, e os seis tratamentos em uma lista. Assim, atualizar uma informação não exige mexer nos componentes. As animações são feitas em CSS e iniciadas por um hook próprio, sem biblioteca de animação."
          ],
          "features": [
            "Menu responsivo com link para pular ao conteúdo, fechamento por Escape e atributos ARIA.",
            "Botão de agendamento que abre o WhatsApp com mensagem pré-preenchida; se o canal não estiver confirmado, abre uma janela com o telefone.",
            "Seis tratamentos em lista, cada um com um desenho que se traça ao aparecer na tela e um link que abre o WhatsApp já perguntando sobre aquele tratamento, e um FAQ de cinco perguntas com o elemento nativo details.",
            "Seção de localização com endereço, horários, dois telefones e link para o Google Maps, aberto apenas quando o visitante clica.",
            "Seção “Como é o atendimento” em três etapas: contato, avaliação individual e plano de cuidado.",
            "Animações de entrada que rodam uma única vez, quando o trecho aparece na tela. Com prefers-reduced-motion, a página já nasce pronta.",
            "Layout ajustado em três pontos de quebra (1020, 820 e 680 px), com o menu recolhido em um botão no celular."
          ],
          "challenges": [
            {
              "t": "Mostrar só o que foi confirmado",
              "d": "O código só exibe o que foi confirmado: o registro profissional (CRO) só aparece quando preenchido, os dados estruturados (Schema.org) só são ativados com um endereço final definido e o botão de WhatsApp muda de comportamento conforme o canal esteja confirmado."
            },
            {
              "t": "Persuadir sem exagerar",
              "d": "A página tem uma ação principal, repete o contato depois das informações e não usa prova social, número ou urgência inventados."
            },
            {
              "t": "Ganhar movimento e ficar mais leve",
              "d": "A logo original, de 1,3 MB, era baixada inteira. Com versões no tamanho em que ela aparece, a primeira visita no celular caiu de 1.476 KB para 224 KB, já com as animações novas."
            }
          ],
          "result": [
            "Site publicado em consultorio-odontologico-marta-andrade.pages.dev, com o código aberto no GitHub."
          ]
        },
        "en": {
          "intro": "A one-page website built for Dr. Maria Marta Andrade’s dental practice in Aracati, Ceará, as work for a real client. It is published on pages.dev, and the repository shows work between 27 October and 22 December 2026.",
          "overview": [
            "It is a static application with no backend, form, analytics or tracking cookies. Visitors find the practice, its treatments, address, opening hours and two phone numbers, and can message the practice on WhatsApp with a pre-filled text."
          ],
          "context": [
            "The goal is to introduce the practice and lead visitors to get in touch, using only information that can be verified. Treatments are described without promises and always subject to an individual assessment, and the page uses no testimonials, patient photos, appointment numbers or urgency tactics. The audience is anyone in Aracati looking for dental care who wants to know what is offered, where the practice is and how to book."
          ],
          "visual": [
            "The whole look comes from the practice’s logo: the wine (#4b1c29 and #69313e), the rosé (#8d4350), the gold (#ce8e6b) and the ribbons that run through it. The opening shows the logo as a medallion while the ribbons unroll along the bottom of the screen; they return on the practice card and in the closing call. Headings use the Cormorant Garamond serif and body text uses Inter, both bundled with the site itself, so no fonts load from external servers. The hierarchy is plain: one main action (book on WhatsApp), a secondary one (call) and sections without decorative numbering; only the care sequence is numbered, because it really is a sequence, and a gold line joins the three steps. Each treatment has its own gold line drawing."
          ],
          "build": [
            "Built with React 19, TypeScript and Vite, with custom CSS, icons from the Lucide library and the Cormorant Garamond and Inter fonts bundled with the site. The practice data (name, address, hours, phones, logo and WhatsApp) lives in a single file, clinic.ts, and the six treatments in one list, so updating information does not require touching the components. The animations are written in CSS and started by a small custom hook, with no animation library."
          ],
          "features": [
            "Responsive menu with a skip-to-content link, Escape to close and ARIA attributes.",
            "A booking button that opens WhatsApp with a pre-filled message; if the channel is not confirmed it opens a dialog with the phone number.",
            "Six treatments in a list, each with a drawing that traces itself as it comes into view and a link that opens WhatsApp already asking about that treatment, and a five-question FAQ built on the native details element.",
            "A location section with address, hours, two phone numbers and a Google Maps link that only opens when the visitor clicks.",
            "A “How care works” section in three steps: contact, individual assessment and care plan.",
            "Entrance animations that run only once, when their part of the page comes into view. Under prefers-reduced-motion the page loads already finished.",
            "Layout adjusted at three breakpoints (1020, 820 and 680 px), with the menu behind a button on mobile."
          ],
          "challenges": [
            {
              "t": "Showing only what is confirmed",
              "d": "The code only shows what is confirmed: the professional registration (CRO) only appears once filled in, structured data (Schema.org) is only enabled when a final address is set, and the WhatsApp button changes behavior depending on whether the channel is confirmed."
            },
            {
              "t": "Persuading without overselling",
              "d": "The page has one main action, repeats the contact options after the information and uses no invented social proof, numbers or urgency."
            },
            {
              "t": "More motion, less weight",
              "d": "The original 1.3 MB logo was downloaded in full. With versions sized for where it appears, the first visit on a phone dropped from 1,476 KB to 224 KB, new animations included."
            }
          ],
          "result": [
            "The site is published at consultorio-odontologico-marta-andrade.pages.dev, with the code open on GitHub."
          ]
        }
      }
    },
    {
      "id": "seudente",
      "kind": "web",
      "title": "Corte & Navalha",
      "image": "assets/corte-navalha-demo.jpg",
      "imageAlt": {
        "pt": "Landing page Corte & Navalha no tema escuro: azul-marinho de um lado, vermelho do outro e um poste de barbearia dourado na emenda",
        "en": "The Corte & Navalha landing page in its dark theme: navy on one side, red on the other and a brass barber pole at the seam"
      },
      "statusCode": "demo",
      "status": {
        "pt": "Demo interativa",
        "en": "Interactive demo"
      },
      "summary": {
        "pt": "Landing page de uma barbearia fictícia, com as cores do poste de barbeiro, temas escuro e claro e uma comanda que se preenche na hora.",
        "en": "Landing page for a fictional barbershop, with the colors of the barber pole, dark and light themes and a ticket that fills in as you choose."
      },
      "detail": {
        "pt": "Projeto demonstrativo para a marca conceitual Corte & Navalha. Reúne ilustrações SVG originais, menu de serviços, barbeiros fictícios e simulação de reserva sem coleta de dados. As cores saem do poste de barbearia: azul-marinho, vermelho, creme e latão. Sem vínculo com uma barbearia real.",
        "en": "A demonstration project for the conceptual Corte & Navalha brand. Includes original SVG artwork, a service menu, fictional barbers and a booking simulation without data collection. The colors come from the barber pole: navy, red, cream and brass. Not affiliated with a real barbershop."
      },
      "tags": {
        "pt": [
          "HTML",
          "CSS",
          "JavaScript",
          "Playwright"
        ],
        "en": [
          "HTML",
          "CSS",
          "JavaScript",
          "Playwright"
        ]
      },
      "deliverables": {
        "pt": [
          "Layout responsivo e ilustrações SVG originais",
          "Temas persistentes e acessibilidade",
          "Serviços, barbeiros e fluxo de reserva demo"
        ],
        "en": [
          "Responsive layout and original SVG illustrations",
          "Persistent themes and accessibility",
          "Services, barbers and demo booking flow"
        ]
      },
      "url": "https://zaionluz.github.io/Landing_Demo/",
      "card": {
        "pt": "Landing page de uma barbearia fictícia, com as cores do poste de barbeiro e temas escuro e claro. O poste gira, cada barbeiro tem a sua ferramenta animada e a reserva simulada preenche uma comanda na hora, sem enviar dados. HTML, CSS e JavaScript puros, com 19 testes no navegador.",
        "en": "Landing page for a fictional barbershop, with the colors of the barber pole and dark and light themes. The pole turns, each barber has an animated tool and the simulated booking fills in a ticket as you choose, sending no data. Plain HTML, CSS and JavaScript, with 19 browser tests."
      },
      "category": {
        "pt": "Landing page",
        "en": "Landing page"
      },
      "links": {
        "site": "https://zaionluz.github.io/Landing_Demo/",
        "repo": "https://github.com/ZaionLuz/Landing_Demo"
      },
      "tech": [
        {
          "n": "HTML, CSS e JavaScript",
          "r": {
            "pt": "Toda a página, sem framework e sem etapa de build.",
            "en": "The whole page, with no framework and no build step."
          }
        },
        {
          "n": "SVG",
          "r": {
            "pt": "Poste de barbearia, ferramentas dos barbeiros, ícones e favicon, desenhados para o projeto.",
            "en": "Barber pole, barbers' tools, icons and favicon, drawn for the project."
          }
        },
        {
          "n": "Playwright",
          "r": {
            "pt": "19 testes automatizados em navegador real.",
            "en": "19 automated tests in a real browser."
          }
        },
        {
          "n": "GitHub Actions e Pages",
          "r": {
            "pt": "Execução dos testes a cada push e publicação da demo.",
            "en": "Runs the tests on every push and publishes the demo."
          }
        },
        {
          "n": "Bodoni Moda e Archivo",
          "r": {
            "pt": "Tipografia, com fontes alternativas locais.",
            "en": "Typography, with local fallback fonts."
          }
        }
      ],
      "study": {
        "pt": {
          "intro": "Landing page demonstrativa para uma barbearia fictícia, criada para exercitar direção de arte, movimento, acessibilidade e testes em um site sem framework. Marca, serviços, preços e barbeiros são fictícios.",
          "overview": [
            "A Corte & Navalha é uma página única com abertura, menu de serviços com preços, apresentação dos barbeiros, um trecho sobre a experiência e uma reserva simulada que preenche uma comanda, publicada como demonstração no GitHub Pages."
          ],
          "context": [
            "O projeto mostra como estruturar a presença digital de uma barbearia: transmitir estilo e confiança e levar o visitante até a reserva. Os preços e profissionais são claramente identificados como fictícios."
          ],
          "visual": [
            "As cores saem do poste de barbearia: azul-marinho (#0d1628), vermelho (#b51f33), creme (#f4ede1) e latão (#e5b662). O poste fica na emenda entre dois campos de cor e gira enquanto está na tela. O cardápio lembra um menu impresso, com linha pontilhada até o preço, e cada barbeiro aparece com sua ferramenta: navalha, máquina, tesoura ou espelho. Os títulos usam Bodoni Moda e o texto usa Archivo."
          ],
          "build": [
            "HTML, CSS e JavaScript sem framework e sem build. O config.js reúne nome, WhatsApp e mensagem, além de um indicador de demonstração que mantém a reserva simulada. O JavaScript cuida de tema, menu, janela de detalhes, comanda e início das animações. A comanda lê preço e tempo do próprio cardápio, então existe um só lugar para atualizar."
          ],
          "features": [
            "Alternância de tema com preferência salva no navegador e um corte diagonal na troca, pela View Transitions API quando disponível.",
            "Menu móvel que fecha com Escape.",
            "Serviços que abrem uma janela de detalhes (dialog) e já selecionam o serviço na reserva; o link de cada barbeiro já o deixa escolhido.",
            "Comanda que mostra serviço, barbeiro, tempo e valor a cada escolha e recebe um carimbo na reserva simulada.",
            "Reserva simulada, que não envia dados. Com a demo desativada e um número válido, abre um rascunho no WhatsApp.",
            "Animações de entrada iniciadas por IntersectionObserver e desligadas para quem prefere menos movimento."
          ],
          "challenges": [
            {
              "t": "Paleta ousada nos dois temas",
              "d": "No escuro, o vermelho preenche os blocos e o latão destaca. No claro, os blocos passam a azul-marinho e o vermelho fica para os destaques, o que mantém o contraste e a personalidade."
            },
            {
              "t": "Parecer real sem coletar nada",
              "d": "O formulário mostra o fluxo de reserva, mas na demonstração só abre uma janela explicativa. Um teste garante que nada é enviado."
            },
            {
              "t": "Layout estável em várias larguras",
              "d": "Os testes verificam a ausência de rolagem horizontal entre 320 e 1440 px nos dois temas."
            },
            {
              "t": "Um poste que gira sem pesar",
              "d": "As faixas são um SVG que desliza só com transform, sem redesenhar a página a cada quadro, e param quando o poste sai da tela."
            }
          ],
          "result": [
            "Demonstração publicada e funcional em zaionluz.github.io/Landing_Demo, com 19 testes de navegador executados a cada push. Marca, barbeiros e preços são fictícios."
          ]
        },
        "en": {
          "intro": "A demonstration landing page for a fictional barbershop, made to practice art direction, motion, accessibility and testing on a site with no framework. Brand, services, prices and barbers are fictional.",
          "overview": [
            "Corte & Navalha is a single page with an opening section, a priced service menu, the barbers, a short experience section and a simulated booking that fills in a ticket, published as a demo on GitHub Pages."
          ],
          "context": [
            "The project shows how to structure a barbershop's digital presence: conveying style and trust and leading visitors to a booking. Prices and staff are clearly labelled as fictional."
          ],
          "visual": [
            "The colors come from the barber pole: navy (#0d1628), red (#b51f33), cream (#f4ede1) and brass (#e5b662). The pole stands at the seam between two fields of color and turns while it is on screen. The service list reads like a printed menu, with a dotted line leading to each price, and each barber appears with a tool: razor, clipper, scissors or mirror. Headings use Bodoni Moda and body text uses Archivo."
          ],
          "build": [
            "Plain HTML, CSS and JavaScript with no framework or build. A config.js file holds the name, WhatsApp and message, plus a demo flag that keeps booking simulated. JavaScript handles the theme, menu, detail dialog, ticket and the start of each animation. The ticket reads price and duration from the menu itself, so there is only one place to update."
          ],
          "features": [
            "Theme switch saved in the browser, with a diagonal cut between themes through the View Transitions API when available.",
            "Mobile menu that closes with Escape.",
            "Services open a detail dialog and preselect the service in the booking form; each barber's link does the same for the barber.",
            "A ticket that shows service, barber, duration and price with every choice and gets a stamp on the simulated booking.",
            "Simulated booking that sends no data. With the demo flag off and a valid number, it opens a WhatsApp draft.",
            "Entrance animations started by IntersectionObserver and turned off for reduced motion."
          ],
          "challenges": [
            {
              "t": "A bold palette in both themes",
              "d": "In dark mode red fills the blocks and brass highlights. In light mode the blocks turn navy and red moves to the highlights, which keeps contrast and personality."
            },
            {
              "t": "Feeling real without collecting anything",
              "d": "The form shows the booking flow but in demo mode only opens an explanatory window. A test ensures nothing is sent."
            },
            {
              "t": "A stable layout across widths",
              "d": "Tests check there is no horizontal scrolling between 320 and 1440 px in both themes."
            },
            {
              "t": "A pole that turns without the weight",
              "d": "The stripes are an SVG that slides with transform alone, without repainting the page on every frame, and they stop when the pole leaves the screen."
            }
          ],
          "result": [
            "A published, working demo at zaionluz.github.io/Landing_Demo, with 19 browser tests run on every push. The brand, barbers and prices are fictional."
          ]
        }
      }
    }
  ],
  "copy": {
    "pt": {
      "nav.home": "Início",
      "nav.about": "Sobre",
      "nav.projects": "Projetos",
      "nav.stack": "Stack",
      "nav.github": "GitHub",
      "nav.contact": "Contato",
      "nav.aria": "Navegação principal",
      "nav.openMenu": "Abrir menu",
      "nav.closeMenu": "Fechar menu",
      "nav.skip": "Ir para o conteúdo",
      "nav.backTop": "Voltar ao início",
      "hero.eyebrow": "BUSCO ESTÁGIO EM DESENVOLVIMENTO · REMOTO",
      "hero.title1": "Zaion",
      "hero.title2": "Araújo",
      "hero.description": "Estudante de Ciência da Computação no IFCE. Construo sistemas completos, com banco de dados, testes e deploy, em Python, Java e web. Busco meu primeiro estágio em desenvolvimento de software, de forma remota.",
      "hero.ctaProjects": "Conhecer meus projetos",
      "hero.proof1": "178 testes automatizados",
      "hero.proof2": "Sistemas com banco de dados",
      "hero.proof3": "Demos no navegador",
      "hero.ctaContact": "Entrar em contato",
      "hero.location": "Brasil · Disponível para trabalho remoto",
      "hero.clock": "horário de Brasília",
      "hero.flip": "Voltar à foto",
      "hero.flipAria": "Girar o retrato e descobrir minhas ferramentas",
      "hero.profile": "Ferramentas",
      "hero.profileName": "Nome",
      "hero.profileWork": "Áreas",
      "hero.profileWorkValue": "Desenvolvimento de software",
      "hero.profileEducation": "Formação",
      "hero.profileEducationValue": "Ciência da Computação · IFCE",
      "hero.profileLocation": "Localização",
      "hero.profileBrand": "Marca",
      "hero.photoAlt": "Foto de Zaion Araújo",
      "hero.cv": "Baixar currículo",
      "hero.rotating": [
        "Backend, banco de dados e web.",
        "Sistemas completos, com testes.",
        "Em busca do primeiro estágio."
      ],
      "focus.label": "Foco",
      "focus.aria": "Escolha o foco do portfólio",
      "focus.all": "Geral",
      "focus.dev": "Desenvolvimento",
      "focus.design": "Design",
      "about.label": "QUEM ESTÁ POR TRÁS",
      "about.title": "Aprendendo ao construir.",
      "about.description": "Sou Zaion Araújo, estudante de Ciência da Computação no IFCE, em busca do primeiro estágio em desenvolvimento.",
      "about.road.start": "Entrada no IFCE",
      "about.road.now": "6º período",
      "about.road.nowText": "Onde estou agora",
      "about.road.end": "Formatura prevista",
      "about.body1": "Estou no 6º período e aprendo construindo: sistemas completos com banco de dados, testes automatizados e deploy, em Python, Java e web. Gosto de backend e de entender como as partes se conectam.",
      "about.body2": "Trabalho bem com autonomia e comunicação direta, e já entreguei projetos para clientes reais. Procuro um time onde eu possa contribuir e aprender com quem tem mais experiência.",
      "about.educationLabel": "Formação",
      "about.education": "Ciência da Computação no IFCE",
      "about.locationLabel": "Onde estou",
      "about.location": "Brasil · Disponível para trabalho remoto",
      "about.roleLabel": "Atuação",
      "about.role": "Estudante e desenvolvedor",
      "about.cta": "Vamos conversar sobre uma vaga",
      "about.nowLabel": "Em construção",
      "about.now": "Em constante aprendizado e evolução.",
      "process.label": "COMO EU DESENVOLVO",
      "process.title": "Do problema à entrega.",
      "process.description": "Um fluxo simples, com testes e comunicação em cada etapa.",
      "process.step1.title": "Entender o problema",
      "process.step1.description": "Levanto o que precisa ser resolvido, para quem e quais são as regras do projeto.",
      "process.step2.title": "Construir e testar",
      "process.step2.description": "Modelo os dados, escrevo o código e cubro as partes importantes com testes automatizados.",
      "process.step3.title": "Entregar e melhorar",
      "process.step3.description": "Publico, recebo feedback e refino os detalhes até a solução fazer sentido para quem usa.",
      "projects.label": "TRABALHOS EM DESTAQUE",
      "projects.title": "Projetos que construí.",
      "projects.description": "Sistemas completos e sites publicados. Cada projeto traz seu contexto, sua stack e seus resultados.",
      "projects.filterAll": "Todos",
      "projects.filterDev": "Sites e conceitos",
      "projects.filterDesign": "Marcas e design",
      "projects.filterAria": "Filtrar projetos",
      "projects.open": "Ler estudo de caso",
      "projects.live": "Ver ao vivo",
      "projects.site": "Ver site",
      "projects.close": "Fechar projeto",
      "projects.details": "Sobre o projeto",
      "projects.deliverables": "O que foi explorado",
      "projects.context": "Contexto",
      "projects.status": "Tipo de trabalho",
      "projects.cta": "Quero conversar sobre algo assim",
      "projects.note": "Trabalhos identificados como proposta ou demonstração são estudos criativos. Não representam, por si só, contratação ou publicação comercial.",
      "projects.empty": "Nenhum projeto nesta seleção.",
      "stack.label": "FERRAMENTAS & ÁREAS",
      "stack.title": "Tecnologias que uso.",
      "stack.description": "Linguagens, frameworks e ferramentas dos meus projetos.",
      "stack.hint": "Toque em uma tecnologia para ver onde eu usei.",
      "stack.development": "Desenvolvimento",
      "stack.design": "Design digital",
      "stack.workflow": "Organização e colaboração",
      "stack.viewProof": "Ver projetos relacionados",
      "stack.onGithub": "Meus repositórios",
      "stack.designDigital": "Design Digital",
      "github.label": "CÓDIGO EM PERSPECTIVA",
      "github.title": "O que está no meu GitHub.",
      "github.description": "Uma visão dos meus repositórios públicos e das linguagens presentes no código. Explore os dados ou abra os projetos na fonte.",
      "github.source": "Fonte: API pública do GitHub. A distribuição considera bytes de código, não nível de domínio de uma linguagem.",
      "github.queryTitle": "consulta.sql",
      "github.queryHelp": "Uma representação visual da organização dos dados. Os resultados vêm da API pública do GitHub.",
      "github.run": "Executar consulta",
      "github.running": "Consultando…",
      "github.refresh": "Atualizar dados",
      "github.loading": "Carregando dados…",
      "github.live": "Atualizado via GitHub",
      "github.cached": "Dados salvos",
      "github.fallback": "Referência disponível",
      "github.unavailable": "Dados indisponíveis no momento",
      "github.error": "Não foi possível atualizar agora. Você ainda pode abrir meus repositórios no GitHub.",
      "github.rateLimit": "O GitHub limitou as consultas por enquanto. Tente novamente mais tarde.",
      "github.noData": "Ainda não há dados de linguagens para apresentar.",
      "github.repos": "Repositórios",
      "github.languages": "Linguagens",
      "github.mainLanguage": "Principal no código",
      "github.chart": "Gráfico",
      "github.table": "Tabela",
      "github.total": "Distribuição de linguagens",
      "github.byRepo": "Código por repositório",
      "github.language": "Linguagem",
      "github.percentage": "% do código",
      "github.presence": "Repositórios",
      "github.others": "Outras",
      "github.open": "Abrir GitHub",
      "github.openRepo": "Abrir repositório",
      "github.updatedAt": "Atualizado em",
      "contact.label": "CONTATO",
      "contact.title": "Vamos conversar?",
      "contact.description": "Procuro estágio em desenvolvimento. Se você tem uma vaga ou quer falar sobre os meus projetos, mande uma mensagem.",
      "contact.whatsapp": "WhatsApp",
      "contact.email": "E-mail",
      "contact.github": "GitHub",
      "contact.copyEmail": "Copiar e-mail",
      "contact.emailCopied": "E-mail copiado.",
      "contact.copyUnavailable": "Copie o endereço de e-mail abaixo.",
      "contact.location": "Brasil · Disponível para trabalho remoto",
      "contact.formTitle": "Envie uma mensagem",
      "form.name.label": "Seu nome",
      "form.name.placeholder": "Como posso te chamar?",
      "form.service.label": "Assunto",
      "form.service.placeholder": "Selecione o assunto",
      "form.service.other": "Outro assunto",
      "form.service.internship": "Vaga de estágio ou oportunidade",
      "form.message.label": "Escreva sua mensagem",
      "form.message.placeholder": "Conte sobre a vaga.",
      "form.submit": "Preparar mensagem no WhatsApp",
      "form.privacy": "O formulário prepara uma mensagem para o WhatsApp. Nenhuma mensagem é enviada ou armazenada neste site.",
      "form.hint": "Você revisa e conclui o envio no WhatsApp.",
      "form.error.name": "Informe seu nome.",
      "form.error.service": "Escolha o assunto.",
      "form.error.message": "Escreva uma mensagem com pelo menos 10 caracteres.",
      "form.error.required": "Confira os campos destacados.",
      "form.error.open": "Se o WhatsApp não abrir, use o link para continuar.",
      "form.ready": "Sua mensagem está pronta. Conclua o envio no WhatsApp.",
      "form.openWhatsApp": "Continuar no WhatsApp",
      "form.newMessage": "Preparar outra mensagem",
      "form.counter": "{count}/900 caracteres",
      "form.whatsapp.template": "Olá, Zaion! Vi seu portfólio e gostaria de conversar.\n\nNome: {name}\nAssunto: {service}\nMensagem: {message}",
      "palette.title": "Para onde vamos?",
      "palette.placeholder": "Busque uma seção, projeto ou ação…",
      "palette.open": "Abrir busca e atalhos",
      "palette.close": "Fechar busca",
      "palette.navigation": "Navegar",
      "palette.projects": "Projetos",
      "palette.actions": "Ações",
      "palette.links": "Links",
      "palette.focus": "Foco do portfólio",
      "palette.empty": "Nenhum resultado. Tente outro termo.",
      "palette.navigate": "navegar",
      "palette.select": "selecionar",
      "palette.openAction": "abrir",
      "palette.closeHint": "fechar",
      "palette.toggleTheme": "Alternar tema",
      "palette.switchLanguage": "Switch to English",
      "palette.cv": "Baixar currículo (PDF)",
      "palette.copyEmail": "Copiar e-mail",
      "palette.openWhatsApp": "Abrir conversa no WhatsApp",
      "palette.openGitHub": "Abrir perfil no GitHub",
      "palette.focusAll": "Foco: Geral",
      "palette.focusDev": "Foco: Desenvolvimento",
      "palette.focusDesign": "Foco: Design",
      "theme.light": "Tema claro",
      "theme.dark": "Tema escuro",
      "theme.toggle": "Alternar tema claro e escuro",
      "theme.toLight": "Ativar tema claro",
      "theme.toDark": "Ativar tema escuro",
      "language.pt": "Português",
      "language.en": "English",
      "language.group": "Idioma",
      "common.close": "Fechar",
      "common.back": "Voltar",
      "common.previous": "Anterior",
      "common.next": "Próximo",
      "common.open": "Abrir",
      "common.view": "Ver detalhes",
      "common.cancel": "Cancelar",
      "common.loading": "Carregando…",
      "common.retry": "Tentar novamente",
      "common.external": "Abrir em nova aba",
      "common.readMore": "Conhecer melhor",
      "common.backTop": "Voltar ao topo",
      "common.updated": "Atualizado",
      "cv.title": "Zaion Araújo",
      "cv.subtitle": "Estágio em desenvolvimento de software · Remoto",
      "cv.summary": "Estudante de Ciência da Computação no IFCE. Construo sistemas completos, com banco de dados, testes e deploy, em Python, Java e web. Busco meu primeiro estágio em desenvolvimento, de forma remota.",
      "cv.educationHeading": "Formação",
      "cv.education": "Ciência da Computação no IFCE",
      "cv.skillsHeading": "Conhecimentos",
      "cv.skills": "Python · Java · TypeScript · JavaScript · Django · FastAPI · React · Node.js · PostgreSQL · Git / GitHub · Testes",
      "cv.projectsHeading": "Trabalhos selecionados",
      "cv.contactHeading": "Contato",
      "cv.email": "Zaion0301@gmail.com",
      "cv.phone": "(88) 99717-3005",
      "cv.location": "Brasil · Disponível para trabalho remoto",
      "cv.github": "github.com/ZaionLuz",
      "cv.portfolio": "Portfólio",
      "cv.print": "Imprimir / salvar como PDF",
      "footer.tagline": "Ideias em soluções reais.",
      "footer.location": "Brasil · Disponível para trabalho remoto",
      "footer.rights": "Zaion",
      "footer.madeBy": "Criado por Zaion Araújo",
      "footer.colophon": "Design e desenvolvimento com identidade própria.",
      "header.github": "GitHub",
      "header.githubAria": "Abrir perfil de Zaion no GitHub",
      "language.toEnglish": "EN, ver todo o site em inglês",
      "language.toPortuguese": "PT, ver todo o site em português",
      "language.switch": "Trocar o idioma do site",
      "orb.tools": "FERRAMENTAS QUE USO",
      "orb.title": "Do visual ao código.",
      "orb.learning": "CURSANDO",
      "orb.course": "Ciência da Computação · IFCE",
      "orb.hint": "Retrato de um lado. Ideias do outro.",
      "orb.manual": "Toque no círculo para explorar."
    },
    "en": {
      "nav.home": "Home",
      "nav.about": "About",
      "nav.projects": "Projects",
      "nav.stack": "Stack",
      "nav.github": "GitHub",
      "nav.contact": "Contact",
      "nav.aria": "Main navigation",
      "nav.openMenu": "Open menu",
      "nav.closeMenu": "Close menu",
      "nav.skip": "Skip to content",
      "nav.backTop": "Back to home",
      "hero.eyebrow": "LOOKING FOR AN INTERNSHIP · REMOTE",
      "hero.title1": "Zaion",
      "hero.title2": "Araújo",
      "hero.description": "Computer Science student at IFCE. I build complete systems with databases, tests and deployment in Python, Java and the web. I am looking for my first software development internship, working remotely.",
      "hero.ctaProjects": "Explore my projects",
      "hero.proof1": "178 automated tests",
      "hero.proof2": "Systems with a database",
      "hero.proof3": "Browser demos",
      "hero.ctaContact": "Get in touch",
      "hero.location": "Brazil · Open to remote work",
      "hero.clock": "Brasília time",
      "hero.flip": "Back to photo",
      "hero.flipAria": "Rotate the portrait to explore my tools",
      "hero.profile": "Tools",
      "hero.profileName": "Name",
      "hero.profileWork": "Areas",
      "hero.profileWorkValue": "Software development",
      "hero.profileEducation": "Education",
      "hero.profileEducationValue": "Computer Science · IFCE",
      "hero.profileLocation": "Location",
      "hero.profileBrand": "Brand",
      "hero.photoAlt": "Portrait of Zaion Araújo",
      "hero.cv": "Download résumé",
      "hero.rotating": [
        "Backend, databases and web.",
        "Complete systems, with tests.",
        "Looking for a first internship."
      ],
      "focus.label": "Focus",
      "focus.aria": "Choose the portfolio focus",
      "focus.all": "All",
      "focus.dev": "Development",
      "focus.design": "Design",
      "about.label": "BEHIND THE WORK",
      "about.title": "Learning by building.",
      "about.description": "I am Zaion Araújo, a Computer Science student at IFCE looking for a first software development internship.",
      "about.road.start": "Started at IFCE",
      "about.road.now": "6th semester",
      "about.road.nowText": "Where I am now",
      "about.road.end": "Expected graduation",
      "about.body1": "I am in my 6th semester and I learn by building: complete systems with databases, automated tests and deployment, in Python, Java and the web. I like backend work and understanding how the parts connect.",
      "about.body2": "I work well on my own and with direct communication, and I have already delivered projects for real clients. I am looking for a team where I can contribute and learn from more experienced people.",
      "about.educationLabel": "Education",
      "about.education": "Computer Science at IFCE",
      "about.locationLabel": "Where I am",
      "about.location": "Brazil · Open to remote work",
      "about.roleLabel": "Role",
      "about.role": "Student and developer",
      "about.cta": "Let us talk about an opening",
      "about.nowLabel": "In progress",
      "about.now": "Always learning and evolving.",
      "process.label": "HOW I BUILD",
      "process.title": "From problem to delivery.",
      "process.description": "A simple workflow with tests and communication at every stage.",
      "process.step1.title": "Understand the problem",
      "process.step1.description": "I work out what needs solving, for whom and what the rules of the project are.",
      "process.step2.title": "Build and test",
      "process.step2.description": "I model the data, write the code and cover the important parts with automated tests.",
      "process.step3.title": "Deliver and improve",
      "process.step3.description": "I publish, collect feedback and refine the details until the solution makes sense to the people using it.",
      "projects.label": "SELECTED WORK",
      "projects.title": "Projects I built.",
      "projects.description": "Complete systems and published websites. Every project shows its context, stack and results.",
      "projects.filterAll": "All",
      "projects.filterDev": "Websites and concepts",
      "projects.filterDesign": "Brands and design",
      "projects.filterAria": "Filter projects",
      "projects.open": "Read case study",
      "projects.live": "View live",
      "projects.site": "Visit site",
      "projects.close": "Close project",
      "projects.details": "About the project",
      "projects.deliverables": "What was explored",
      "projects.context": "Context",
      "projects.status": "Type of work",
      "projects.cta": "Let us talk about something like this",
      "projects.note": "Work identified as a proposal or demonstration is a creative study. That label does not imply commercial commissioning or publication.",
      "projects.empty": "No projects in this selection.",
      "stack.label": "TOOLS & AREAS",
      "stack.title": "Technologies I use.",
      "stack.description": "Languages, frameworks and tools from my projects.",
      "stack.hint": "Tap a technology to see where I used it.",
      "stack.development": "Development",
      "stack.design": "Digital design",
      "stack.workflow": "Organization and collaboration",
      "stack.viewProof": "Explore related projects",
      "stack.onGithub": "My repositories",
      "stack.designDigital": "Digital Design",
      "github.label": "CODE IN PERSPECTIVE",
      "github.title": "What is on my GitHub.",
      "github.description": "A view of my public repositories and the languages present in their code. Explore the data or open the projects at the source.",
      "github.source": "Source: the public GitHub API. The distribution measures code bytes, not proficiency in a language.",
      "github.queryTitle": "query.sql",
      "github.queryHelp": "A visual representation of how the data is organized. Results come from the public GitHub API.",
      "github.run": "Run query",
      "github.running": "Querying…",
      "github.refresh": "Refresh data",
      "github.loading": "Loading data…",
      "github.live": "Updated from GitHub",
      "github.cached": "Saved data",
      "github.fallback": "Available reference",
      "github.unavailable": "Data is currently unavailable",
      "github.error": "Could not refresh right now. You can still explore my repositories on GitHub.",
      "github.rateLimit": "GitHub has temporarily limited requests. Please try again later.",
      "github.noData": "There is no language data to display yet.",
      "github.repos": "Repositories",
      "github.languages": "Languages",
      "github.mainLanguage": "Main in the code",
      "github.chart": "Chart",
      "github.table": "Table",
      "github.total": "Language distribution",
      "github.byRepo": "Code by repository",
      "github.language": "Language",
      "github.percentage": "% of code",
      "github.presence": "Repositories",
      "github.others": "Other",
      "github.open": "Open GitHub",
      "github.openRepo": "Open repository",
      "github.updatedAt": "Updated",
      "contact.label": "CONTACT",
      "contact.title": "Let’s talk?",
      "contact.description": "I am looking for a development internship. If you have an opening or want to talk about my projects, send me a message.",
      "contact.whatsapp": "WhatsApp",
      "contact.email": "Email",
      "contact.github": "GitHub",
      "contact.copyEmail": "Copy email",
      "contact.emailCopied": "Email copied.",
      "contact.copyUnavailable": "Copy the email address below.",
      "contact.location": "Brazil · Open to remote work",
      "contact.formTitle": "Send a message",
      "form.name.label": "Your name",
      "form.name.placeholder": "What should I call you?",
      "form.service.label": "Subject",
      "form.service.placeholder": "Select a subject",
      "form.service.other": "Something else",
      "form.service.internship": "Internship or job opportunity",
      "form.message.label": "Write your message",
      "form.message.placeholder": "Tell me about the role.",
      "form.submit": "Prepare a WhatsApp message",
      "form.privacy": "This form prepares a WhatsApp message. No message is sent or stored on this website.",
      "form.hint": "You review and complete the sending in WhatsApp.",
      "form.error.name": "Please enter your name.",
      "form.error.service": "Please choose a subject.",
      "form.error.message": "Please write a message with at least 10 characters.",
      "form.error.required": "Check the highlighted fields.",
      "form.error.open": "If WhatsApp does not open, use the link to continue.",
      "form.ready": "Your message is ready. Complete the sending in WhatsApp.",
      "form.openWhatsApp": "Continue in WhatsApp",
      "form.newMessage": "Prepare another message",
      "form.counter": "{count}/900 characters",
      "form.whatsapp.template": "Hi, Zaion! I saw your portfolio and would like to talk.\n\nName: {name}\nSubject: {service}\nMessage: {message}",
      "palette.title": "Where shall we go?",
      "palette.placeholder": "Find a section, project or action…",
      "palette.open": "Open search and shortcuts",
      "palette.close": "Close search",
      "palette.navigation": "Navigate",
      "palette.projects": "Projects",
      "palette.actions": "Actions",
      "palette.links": "Links",
      "palette.focus": "Portfolio focus",
      "palette.empty": "No results. Try another term.",
      "palette.navigate": "navigate",
      "palette.select": "select",
      "palette.openAction": "open",
      "palette.closeHint": "close",
      "palette.toggleTheme": "Toggle theme",
      "palette.switchLanguage": "Mudar para português",
      "palette.cv": "Download résumé (PDF)",
      "palette.copyEmail": "Copy email",
      "palette.openWhatsApp": "Open a WhatsApp conversation",
      "palette.openGitHub": "Open GitHub profile",
      "palette.focusAll": "Focus: All",
      "palette.focusDev": "Focus: Development",
      "palette.focusDesign": "Focus: Design",
      "theme.light": "Light theme",
      "theme.dark": "Dark theme",
      "theme.toggle": "Toggle light and dark theme",
      "theme.toLight": "Enable light theme",
      "theme.toDark": "Enable dark theme",
      "language.pt": "Português",
      "language.en": "English",
      "language.group": "Language",
      "common.close": "Close",
      "common.back": "Back",
      "common.previous": "Previous",
      "common.next": "Next",
      "common.open": "Open",
      "common.view": "View details",
      "common.cancel": "Cancel",
      "common.loading": "Loading…",
      "common.retry": "Try again",
      "common.external": "Open in a new tab",
      "common.readMore": "Learn more",
      "common.backTop": "Back to top",
      "common.updated": "Updated",
      "cv.title": "Zaion Araújo",
      "cv.subtitle": "Software development internship · Remote",
      "cv.summary": "Computer Science student at IFCE. I build complete systems with databases, tests and deployment in Python, Java and web. I'm looking for my first software development internship, remotely.",
      "cv.educationHeading": "Education",
      "cv.education": "Computer Science at IFCE",
      "cv.skillsHeading": "Knowledge",
      "cv.skills": "Python · Java · TypeScript · JavaScript · Django · FastAPI · React · Node.js · PostgreSQL · Git / GitHub · Testing",
      "cv.projectsHeading": "Selected work",
      "cv.contactHeading": "Contact",
      "cv.email": "Zaion0301@gmail.com",
      "cv.phone": "(88) 99717-3005",
      "cv.location": "Brazil · Open to remote work",
      "cv.github": "github.com/ZaionLuz",
      "cv.portfolio": "Portfolio",
      "cv.print": "Print / save as PDF",
      "footer.tagline": "Ideas into real solutions.",
      "footer.location": "Brazil · Open to remote work",
      "footer.rights": "Zaion",
      "footer.madeBy": "Created by Zaion Araújo",
      "footer.colophon": "Design and development with an identity of their own.",
      "header.github": "GitHub",
      "header.githubAria": "Open Zaion's GitHub profile",
      "language.toEnglish": "EN, view the entire website in English",
      "language.toPortuguese": "PT, view the entire website in Portuguese",
      "language.switch": "Switch the website language",
      "orb.tools": "TOOLS I USE",
      "orb.title": "From visuals to code.",
      "orb.learning": "STUDYING",
      "orb.course": "Computer Science · IFCE",
      "orb.hint": "My portrait on one side. Ideas on the other.",
      "orb.manual": "Tap the circle to explore."
    }
  }
};
})(window);

/* Dados extras dos estudos de caso: números contados no código, passo a passo dos sistemas e antes/depois dos dois sites. */
(function (global) {
  'use strict';
  var extras = {
    rota304: {
      metrics: [
        ["16", { pt: "tabelas no banco de dados", en: "database tables" }],
        ["72", { pt: "rotas de API", en: "API routes" }],
        ["9", { pt: "telas no sistema", en: "app screens" }],
        ["39", { pt: "testes automatizados", en: "automated tests" }]
      ],
      flow: [
        ["assets/rota304-mesas.webp", { pt: "19h02 · Mesa aberta", en: "7:02 pm · Table opened" }, { pt: "O garçom toca na mesa livre no mapa do salão e entra com o PIN dele.", en: "The waiter taps a free table on the floor map and signs in with their PIN." }],
        ["assets/rota304-com.webp", { pt: "19h04 · Pedido lançado", en: "7:04 pm · Order placed" }, { pt: "Os itens vão para a comanda pelo celular, com observações por item.", en: "Items go onto the order from the phone, with notes per item." }],
        ["assets/rota304-kds.webp", { pt: "19h04 · Cozinha recebe", en: "7:04 pm · Kitchen receives it" }, { pt: "No mesmo segundo o pedido aparece na tela da cozinha e do bar, em tempo real.", en: "In the same second the order shows up on the kitchen and bar screens, in real time." }],
        ["assets/rota304-caixa.webp", { pt: "20h10 · Conta fechada", en: "8:10 pm · Bill closed" }, { pt: "O caixa divide a conta, aplica a taxa de serviço e recebe no PIX.", en: "The cashier splits the bill, adds the service charge and takes payment by PIX." }],
        ["assets/rota304-rel.webp", { pt: "23h30 · Dia fechado", en: "11:30 pm · Day closed" }, { pt: "O dono vê faturamento, itens mais vendidos e horários de pico nos relatórios.", en: "The owner sees revenue, best sellers and peak hours in the reports." }]
      ],
      flowTitle: { pt: "Uma noite no restaurante", en: "One night at the restaurant" }
    },
    barbermanager: {
      flowTitle: { pt: "Um dia na barbearia", en: "A day at the barbershop" },
      flow: [
        ["assets/barbermanager-inicio.webp", { pt: "A barbearia cria a conta", en: "The shop signs up" }, { pt: "Pela página do produto, a barbearia se cadastra e ganha um link de agendamento só dela.", en: "From the product page, the shop signs up and gets its own booking link." }, 1280, 804],
        ["assets/barbermanager-celular.webp", { pt: "O cliente marca pelo celular", en: "The client books on their phone" }, { pt: "Escolhe o serviço, o barbeiro e o horário e confirma com nome e WhatsApp, sem criar conta.", en: "They pick the service, barber and time and confirm with name and WhatsApp, no account needed." }, 1210, 764],
        ["assets/barbermanager-agenda.webp", { pt: "O barbeiro vê o dia", en: "The barber sees the day" }, { pt: "Cada atendimento com serviço, valor e WhatsApp do cliente, quem marcou online e o total previsto.", en: "Each appointment with service, price and the client's WhatsApp, who booked online and the expected total." }, 1280, 804],
        ["assets/barbermanager-relatorio.webp", { pt: "O dono vê quanto entrou", en: "The owner sees what came in" }, { pt: "Faturamento e ticket médio do período, com o total por barbeiro e por serviço.", en: "Revenue and average ticket for the period, with totals by barber and by service." }, 1280, 804]
      ],
      metrics: [
        ["53", { pt: "testes automatizados", en: "automated tests" }],
        ["36", { pt: "rotas no sistema", en: "app routes" }],
        ["6", { pt: "tabelas no banco de dados", en: "database tables" }],
        ["14", { pt: "dias grátis na assinatura", en: "free trial days" }]
      ]
    },
    fantasy: {
      metrics: [
        ["98", { pt: "rotas de API", en: "API routes" }],
        ["140", { pt: "jogadores simulados", en: "simulated players" }],
        ["16", { pt: "rodadas na demo", en: "rounds in the demo" }],
        ["3", { pt: "interfaces: celular, desktop e terminal", en: "interfaces: mobile, desktop and terminal" }]
      ],
      flowTitle: { pt: "Uma rodada do começo ao fim", en: "A round from start to finish" },
      flow: [
        ["assets/fantasy-mercado.webp", { pt: "Contrata no mercado", en: "Sign players on the market" }, { pt: "Cada jogador mostra preço, média e última atuação, e o preço sobe ou cai conforme o desempenho.", en: "Each player shows price, average and last game, and the price goes up or down with performance." }, 1280, 819],
        ["assets/fantasy-quadra.webp", { pt: "Escala na quadra", en: "Set the lineup on the court" }, { pt: "Cinco titulares com orçamento de C$ 100. A barra mostra quanto já foi gasto e o capitão ganha a coroa.", en: "Five starters on a C$ 100 budget. The bar shows what has been spent and the captain gets the crown." }, 1280, 819],
        ["assets/fantasy-rodada.webp", { pt: "A rodada é simulada", en: "The round is simulated" }, { pt: "O simulador joga as partidas e cada um pontua pelo que fez em quadra. O capitão vale 1,5 vez.", en: "The simulator plays the games and everyone scores for what they did on the court. The captain counts 1.5 times." }, 1280, 819],
        ["assets/fantasy-ranking.webp", { pt: "Disputa o ranking", en: "Climb the ranking" }, { pt: "O time aparece entre os melhores da rodada, e dá para criar ligas privadas com os amigos.", en: "The team shows up among the best of the round, and you can create private leagues with friends." }, 1280, 819]
      ]
    },
    libras: {
      metrics: [
        ["27", { pt: "letras reconhecidas", en: "letters recognized" }],
        ["28", { pt: "sinais isolados", en: "isolated signs" }],
        ["409", { pt: "testes automatizados", en: "automated tests" }],
        ["21", { pt: "pontos lidos em cada mão", en: "points read on each hand" }]
      ]
    },
    marta: {
      compare: {
        now: "assets/marta-andrade-site.webp",
        before: "assets/marta-antes.webp",
        width: 2160,
        height: 1350
      }
    },
    seudente: {
      compare: {
        now: "assets/corte-navalha-demo.webp",
        before: "assets/corte-navalha-antes.webp",
        width: 2160,
        height: 1350
      }
    }
  };
  global.ZaionContent.projects.forEach(function (p) {
    var e = extras[p.id];
    if (e) Object.keys(e).forEach(function (k) { p[k] = e[k]; });
  });
})(window);
