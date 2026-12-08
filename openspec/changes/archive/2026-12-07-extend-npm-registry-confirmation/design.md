## Contexto e decisões

A execução 46660137843, tentativa 1, confirmou o aceite de highlighted-code às 13:53:42 UTC e falhou 150 s depois com 13 leituras. Não há evidência de cache; manter no-store.

- Deadline monotônico de 600 s por confirmação inicial; até 60 consultas. Backoff de 2,5 s multiplicado por 1,5 até 15 s; 60 leituras não antecipam o deadline em condições normais. Cada HTTP tem até 30 s ou o saldo restante. Não há garantia de consistência do npm nesse prazo.
- Manter reconciliação final de 60 s/12 leituras. Aumentar timeout do job de 30 para 60 min: teto agregado das janelas de 44 min, margem nominal de 16 min para publicação e demais etapas.
- Registrar tentativa, elapsed e categoria do resultado sem imprimir corpos de resposta, credenciais ou mensagens arbitrárias de transporte. Nome, versão e hash continuam obrigatórios. Erros permanentes falham imediatamente.
- Alternativas descartadas: republicação automática, espera ilimitada e atribuir a causa a cache. Recuperação continua manual com mesmo artifact, sem rebuild. Rollback por reversão da PR em develop; não alterar releases existentes.

Sem dependências, APIs públicas, bundle, CSS, Client/Server Components ou impacto visual/acessibilidade. Testes usam relógio e sleep injetados.
