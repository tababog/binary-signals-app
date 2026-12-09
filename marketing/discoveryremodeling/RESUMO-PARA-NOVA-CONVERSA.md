# Resumo para abrir uma conversa nova (09/12/2026)

Leia primeiro: `CLAUDE.md` (raiz) e `marketing/discoveryremodeling/REGRAS-DISCOVERY.md`. Este arquivo só traz o ESTADO ATUAL e as PENDÊNCIAS. Sem valores financeiros aqui.

## ATENÇÃO: não arquivar a conversa antiga antes de 25/12 (decisão do Alessandro em 09/12: deixar os agendamentos como estão até 25/12; os novos, depois disso, já em sessão nova)
Todas as publicações agendadas (09/12 a 22/12) e a comparação do selo azul (23/12) disparam DENTRO da conversa antiga (session_01GEqWFq3NTXN543RqEimKHj). Se ela for arquivada ou apagada, nada é publicado. Ela pode ficar parada, sem uso. Para ver a lista: `list_triggers`. Agenda completa em `fila-e-estoque-reels.md` e no painel.

## Links e ferramentas
- Painel de publicação: https://claude.ai/artifact/J39wU8iVxtmEvYAZ1XBHhW (publicar sempre com `url`; ler o artefato para obter o HTML atual; prévias em `v/<id>.mp4`; status na coleção `status`, doc `<dia>-<chave>`). Regras do painel em REGRAS-DISCOVERY.md.
- Instagram via Windsor: connector `instagram`, conta 17841475103023266. Timeout ao publicar: NÃO repetir, conferir com get_data.
- Edição dos Reels "lance ou fuga": `lance-ou-fuga/ep2.py` e `ep2b.py` (ep2b aceita 7º elemento no seg `[tsw, vf_from2]` para trocar a imagem de apoio no meio da fala). Config de exemplo: `lance-ou-fuga/c4.json`.
- Música padrão: "Upbeat Corporate" (Drive id 1SM5XVAdD0O02yn70EzJpxZysh9xJWIhm), volume 0,16 com ducking. Comando de mixagem em REGRAS-DISCOVERY.md.
- Brutos ficam no Drive: baixar só o necessário, um arquivo por vez. O scratchpad da conversa antiga NÃO passa para a nova.

## Estado em 09/12
- Selo azul apareceu em 08/12 (decisão dele). Comparação antes/depois em 23/12.
- Máximo 2 Reels por dia (12h e 18h Connecticut). Hashtags em toda legenda.
- Casa 4 reeditada e aprovada em 09/12 (sai 09/12 12h). Casa 5 já saiu em 02/12.
- Seguidores 57→93 na quinzena; média de views por Reel 446→850; recorde: Albany (06/12), 5.895.
- Roteiros novos para gravar: `roteiros-alertas-e-imprevistos.md`.

## Pendências (respondidas pelo Alessandro em 09/12)
- Depois de cada publicação: conferir no Instagram se saiu. Saiu = marcar "publicado" no painel e trocar o link em LINKS. Não saiu = NÃO republicar; perguntar ao Alessandro na próxima conversa (regra em REGRAS-DISCOVERY.md).
- Comparar (postados como Reels de teste): 7 coisas rolagem (10/12) x animada (teste 14/12); três versões dos 5 sites (11/12, 21/12, 22/12).
- Verificar se os Reels de Elmira das 18h rendem menos que a média normal.
- Casa 4 e casa 11: já publicadas, perguntas encerradas.
- Ainda abertas: volume da música; música no teste dos zumbis.

---
## Resumo anterior (19/11/2026), para consulta

Leia primeiro: `CLAUDE.md` (raiz) e `marketing/discoveryremodeling/REGRAS-DISCOVERY.md`. Este arquivo só traz o ESTADO ATUAL e as PENDÊNCIAS. Sem valores em dinheiro aqui (regra: valores nunca vão para o GitHub).

## Links principais
- Painel de publicação (status de cada post): https://claude.ai/artifact/J39wU8iVxtmEvYAZ1XBHhW (coleção `status`; valores pronto/publicado/aguardando/segurado)
- Central do Alessandro: https://claude.ai/artifact/Q2SicM1p2Xzt9jtsHEt8kb (coleções agenda, mensagens, checks, comentarios)
- Casas Discovery (recibos): https://claude.ai/artifact/1CB2Mt6EgquY8mM5scNkMN
- Caixas: 953 Erie BMn8c1jTMV28aYoJbehiDt · 8 Rumsey A5iZcBTk4YQQ6Eh8ayt3UW · 348 Beckwith WRUsCNrDgeTsGvQFQzu7fn · 1104 Agnew U7mG9jMmkKEExoQcokrM8y · 6955 Rote Hwy MH4eA8GfetqaWz2wsdGmCU (todas em claude.ai/artifact/<id>)
- Instagram via Windsor: connector `instagram`, conta 17841475103023266. Publicar: `create_video_post` / `create_story`. Se der timeout, NÃO repetir: em 18/11 e 19/11 o timeout publicou mesmo assim.

## ROTINAS AGENDADAS (atenção)
Quase todas disparam DENTRO da conversa antiga (session_01GEqWFq3NTXN543RqEimKHj). Se ela for arquivada, essas rotinas param de funcionar. Na conversa nova, peça: "migrar as rotinas para esta conversa" (ou para "sessão nova a cada disparo", que gasta menos).
- Publicação Instagram (8h/14h/20h Brasília) trig_01NR1H8coPYEoYD3sm1SJQz3 — até 29/11
- Comentários 4x/dia trig_01MrGUGqVLY16mxCxUv7XLoR
- Leitura Central + recibos 3x/dia trig_011kLUKTzq6zNz79nswr3HWq
- Secretário e-mail 6h53 e 17h53 CT trig_01Gvutoo6EWFqJ2M58Xy7riF
- Analista de crescimento 10h23 CT trig_01JBmkJeBoA4buzqaqRYZHMW
- Pasta diária do Drive 5h47 CT trig_01SsAyvaoZXB2zbMEwcZJEZ9 (o link público passou a ser bloqueado; a pasta fica privada)
- Ouvidor (quarta) trig_013oFhugcCtxxkKSnAfWAjTb · Concorrentes (sexta) trig_01TNM1WnXWmGvJqNKXGge7Wj · Aplicativos (segunda) trig_01EdA1YV2LwYpqRjKUMtoWEq · Feedback gravações (domingo) trig_018TtF3x1rdnc5XHQMRJ6Lon · Limpeza Drive (sábado) trig_01P2iQ7m2EK85Ddt8VLhsbEM
- Lembretes únicos: leitura 24 h do Trial cap. 2 verde (19/11 14h50 CT) trig_01439KGL3fDuVoigCnatqJAk · deixar o repositório privado (30/11) trig_0117zeAhM5jQ2j7JfPEDQe4E
- Varredura de leilões (sexta) trig_016ckGbiwqVTc1rcdvAiCySf já roda em sessão nova (não depende da conversa).

## Instagram: estado em 19/11
- Agenda da semana: `agenda-publicacao-novembro-s3.md` (16 a 22/11) e `...-s4.md` (23 a 29/11). Foco crescimento, sem venda até 29/11.
- 19/11: story 8h saiu; Reel 14h Lago 4 "achados" enviado (timeout, confirmar no perfil).
- Novela cap. 1 verde: existem DUAS publicações com a mesma legenda (13h26 CT do Alessandro, media 17917501626509946; e 18h04 CT da rotina, media 17900683254405330). Falta ele dizer se as duas aparecem na grade (se sim, arquivar uma).
- Teste de cor (Trials às 14h30 CT): cap. 2 verde saiu 18/11 14h45 CT (leitura parcial 161 views, 34% pulam, 12 s; amarelo tinha 42% e 11,1 s). Cap. 2 vermelho na sexta 20/11. Arquivos em `novela-leilao/teste-cor/`.
- Trial do duplex antigo (Elmira): versão 3 aprovada, pessoas autorizadas (o rapaz é filho do Alessandro). Postar quinta 19/11 14h30 CT. Arquivo `semana-crescimento/duplex-recorte-trial.mp4`; legenda começa "Você compraria esta casa? 😳". Ler 24 h na sexta; se for bem, "Compartilhar com todos".
- Novela cap. 4 (final): esperando o clipe 1A novo do Gemini (guru ri, depois fica furioso; usar 1B inteiro com o carro saindo). Workspace no histórico: `novela-leilao/roteiro-4-capitulos-casa-5-mil.md`.
- Placar 18/11: alcance 658 (−27% da média), campeão = novela cap. 1 verde (41% pulam). Série Lago cansando. Repetir: pergunta no 1º segundo, formato novela, verde.
- Ouvidor 18/11: 3 ideias de Reel esperando ✅/❌ (`inteligencia-concorrentes/2026-11-18-ouvidor.md`).
- Duas ideias pedidas sem resposta: post com painéis de vidro "$5.000 / $7.000" na foto dele de óculos (falta: pergunta, qual casa, foto ou vídeo); explicação de "fixar" vídeo no perfil (sugestão: fixar novela cap. 1, "somos uma família brasileira" e o melhor de obra).

## Outras pendências do Alessandro
- Gravar: Reel 8 da 953 "3 erros que quase cometemos" (até 20/11); "Essa casa a gente NÃO compraria" (até 21/11); 3 roteiros de alerta (até 28/11).
- Contrato da Gabriela e do Leandro (versão nova com endereço novo e 15 meses está só no scratchpad da conversa antiga, fora do GitHub por ter dados pessoais): decidir se manda aos dois e se muda a cláusula 5.2 para 15 meses. Assinatura pelo DocuSeal exige ele subir o PDF e pôr 3 campos de assinatura no template 7002329.
- Caixa 1104 Agnew: aporte de 15/11 lançado; aba do investidor só atualiza quando ele digitar as senhas no formulário "Liberar o Claude" da página.
- Freeport (Armstrong County PA): esperando print do GovEase.
- Rodapé (baseboard colonial 5 1/2 → 4 1/2 sob o gabinete): desenho do retorno feito; atualização oferecida.
- 501 W. Hudson (Elmira): PDF de resumo de gastos feito em 19/11 a partir da planilha "501 ELMIRA DESPESAS COM REFORMA" (agrupamento dele: mão de obra total sem nomes; ferramentas na cozinha; alimentação no piso; gasolina na mão de obra; US$ 2.000 da mão de obra para "Eletrodomésticos"). O PDF não está no Drive nem no GitHub.
- 30/11: deixar o repositório privado.

## Arquivos salvos no Drive (19/11)
Pasta privada "Documentos salvos pelo Claude (privado)": https://drive.google.com/drive/folders/1FZRgdI1-mQAOICZuyl-PtVQ5FEO0tjMI
- Contrato da Gabriela e do Leandro (endereço novo, 15 meses; a cláusula 5.2 ainda diz 12 meses).
- 501 W Hudson - Resumo de gastos.pdf
Nunca tornar essa pasta pública (tem dados pessoais de clientes).
