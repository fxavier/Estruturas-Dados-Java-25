import type { Module } from '../types'
export const m31: Module = {
  id: 'rate-limiting', part: 'Parte 5 · Estruturas avançadas', title: 'Rate limiting: token bucket e janela deslizante', icon: '🚦', minutes: 50,
  summary: 'Limitar pedidos por cliente com rajadas controladas, memória O(1) e relógio injectável para testes.',
  blocks: [
    { t: 'p', text: "Um *rate limiter* protege o serviço (e os vizinhos) de abusos, bugs de clientes e picos. A pergunta de design é: **que forma de tráfego queres permitir?** Rajadas curtas com média controlada, ou taxa estritamente suave?" },
    { t: 'h', text: 'Token bucket' },
    { t: 'p', text: "Um balde com capacidade `C` enche a `r` fichas por segundo. Cada pedido gasta uma ficha; sem ficha, é recusado. Permite **rajadas** até `C` e depois impõe a taxa média `r`. O reabastecimento calcula-se de forma *lazy* a partir do tempo decorrido, sem thread de fundo." },
    { t: 'src', ref: 'RateLimiters.tokenBucket', title: 'Token bucket com relógio injectado' },
    { t: 'callout', tone: 'tip', title: 'Relógio injectável', text: "Receber um `LongSupplier` em vez de chamar `System.nanoTime()` permite testar a lógica de tempo de forma determinística, sem `Thread.sleep`. Em produção passa-se `System::nanoTime`." },
    { t: 'h', text: 'Janela deslizante (contador ponderado)' },
    { t: 'p', text: "O contador de janela fixa tem o defeito da fronteira: 100 pedidos no fim de uma janela e 100 no início da seguinte deixam passar 200 em segundos. O contador deslizante **pondera a janela anterior** pela fracção que ainda se sobrepõe, com memória O(1): aproximação boa, sem guardar um registo por pedido." },
    { t: 'src', ref: 'RateLimiters.slidingWindow', title: 'Contador de janela deslizante' },
    { t: 'complexity', rows: [
      { op: 'Token bucket', avg: 'O(1)', worst: 'O(1)', note: 'memória: 2 números por chave' },
      { op: 'Janela fixa', avg: 'O(1)', worst: 'O(1)', note: 'defeito de fronteira: até 2× o limite' },
      { op: 'Janela deslizante (log)', avg: 'O(log n)', worst: 'O(n)', note: 'exacta; memória O(pedidos na janela)' },
      { op: 'Janela deslizante (contador)', avg: 'O(1)', worst: 'O(1)', note: 'aproximada; muito usada' },
    ] },
    { t: 'callout', tone: 'trap', title: 'Num cluster', text: "Estes limitadores vivem num processo. Com várias instâncias, ou o estado vai para Redis (script Lua atómico, `INCR` + `EXPIRE`) ou aceitas um limite aproximado (limite/N por instância). `synchronized` não ajuda entre máquinas." },
    { t: 'h', text: 'O que o token bucket garante, exactamente' },
    { t: 'p', text: "Com capacidade `C` e taxa `r`, em **qualquer** intervalo de duração `T` passam no máximo `C + r·T` pedidos: o balde pode estar cheio no início (C) e recebe `r·T` fichas durante o intervalo. É este limite que se usa para dimensionar o serviço protegido: tem de aguentar a rajada `C` e depois o regime `r`." },
    { t: 'list', items: [
      "**Reabastecimento lazy**: o estado são dois números (`tokens`, `last`). Um balde parado não custa CPU; o tempo decorrido converte-se em fichas na chamada seguinte. O `Math.min(capacity, …)` é o que impede acumular fichas sem limite durante a inactividade.",
      "**Fichas fraccionárias**: `tokens` é `double` para taxas como 0,5 pedidos por segundo. Com inteiros, o resto de cada reabastecimento perdia-se e a taxa efectiva ficava abaixo da configurada.",
      "**Custo por pedido variável**: gastar `n` fichas em vez de 1 limita por «peso» (bytes, linhas devolvidas, custo de uma consulta). A condição passa a ser `tokens < n`.",
      "**Relógio monótono**: `System.nanoTime()` nunca recua; `System.currentTimeMillis()` pode saltar para trás ou para a frente com acertos de NTP, o que daria fichas negativas ou um balde cheio de repente. Para medir **intervalos**, usar sempre o monótono.",
      "**Arranque**: o balde começa cheio. Depois de um reinício de todas as instâncias, todos os clientes têm rajada completa ao mesmo tempo; se o serviço a jusante não aguenta, começa com o balde vazio ou a meio.",
    ] },
    { t: 'h', text: 'Leaky bucket e GCRA' },
    { t: 'p', text: "O **leaky bucket** como fila aceita pedidos até uma profundidade e **escoa-os a ritmo constante**: a saída é suave, à custa de atrasar pedidos em vez de os recusar. É o comportamento do `limit_req` do NGINX (com `burst` a definir a fila). O token bucket deixa passar a rajada de imediato; o leaky bucket alisa-a." },
    { t: 'p', text: "O **GCRA** (*generic cell rate algorithm*) dá o mesmo comportamento do token bucket guardando **um único valor** por cliente: o instante teórico da próxima chegada permitida (TAT). Cada pedido aceite empurra o TAT um intervalo para a frente; um pedido é recusado se o TAT já estiver adiantado mais do que a tolerância de rajada. Um só `long` por chave e uma só comparação tornam-no cómodo para Redis e para actualização atómica sem lock." },
    { t: 'code', title: 'GCRA: um long por cliente', code: `// interval = 1e9 / taxa (ns entre pedidos); burstTolerance = (C - 1) * interval
synchronized boolean tryAcquire() {
    long now = nanos.getAsLong();
    long t = Math.max(tat, now);                 // cliente parado: o TAT não fica no passado
    if (t - now > burstTolerance) return false;  // adiantado de mais: recusar
    tat = t + interval;
    return true;
}` },
    { t: 'h', text: 'Concorrência no mesmo processo' },
    { t: 'list', items: [
      "**Um lock por balde**, não um lock global: clientes diferentes não competem. A secção crítica são poucas operações aritméticas, por isso `synchronized` chega.",
      "**Mapa de baldes**: `ConcurrentHashMap.computeIfAbsent(clientId, …)` cria o balde uma única vez mesmo com chamadas simultâneas. Não faças `get` seguido de `put`: duas threads criariam dois baldes e uma das contagens perdia-se.",
      "**Crescimento sem limite**: um balde por chave nunca vista é uma fuga de memória controlada pelo atacante (basta variar o identificador). Expirar baldes inactivos; um balde inactivo há mais de `C / r` segundos está cheio e pode ser recriado sem perda.",
      "**Threads virtuais**: desde o JDK 24 (JEP 491), bloquear dentro de `synchronized` deixou de fixar a thread virtual à thread de plataforma. Em Java 25 não é preciso trocar `synchronized` por `ReentrantLock` por esse motivo.",
      "**Sem lock**: o GCRA guarda um só `long`, por isso cabe num `AtomicLong` com ciclo de `compareAndSet` (módulo de concorrência).",
    ] },
    { t: 'h', text: 'Em vários nós: Redis e atomicidade' },
    { t: 'p', text: "O estado partilhado tem de ser lido e escrito **atomicamente**. O erro clássico é a sequência `INCR` e depois `EXPIRE` em dois comandos: se o processo falhar entre os dois, a chave fica sem expiração e o cliente bloqueado para sempre. Um script Lua corre como uma unidade no Redis." },
    { t: 'code', title: 'Janela fixa atómica em Redis (Lua)', code: `local n = redis.call('INCR', KEYS[1])
if n == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])   -- só na primeira contagem da janela
end
if n > tonumber(ARGV[2]) then return 0 end  -- 0 = recusar
return 1` },
    { t: 'list', items: [
      "**Latência**: uma ida ao Redis por pedido. Para reduzir, cada instância pode reservar lotes de fichas localmente e só voltar ao Redis quando o lote acaba, aceitando alguma imprecisão.",
      "**Redis em baixo**: decide de antemão. *Fail-open* (deixar passar) protege a disponibilidade; *fail-closed* (recusar) protege o recurso. Para o envio de SMS pago, fail-closed; para uma listagem de restaurantes, fail-open com um limite local de recurso.",
      "**Relógios**: usar o relógio do Redis (comando `TIME`) ou só expirações relativas, para não depender de relógios diferentes entre instâncias.",
      "**Limite local aproximado**: `limite / N` por instância não precisa de coordenação, mas falha quando o balanceador não distribui uniformemente ou quando N muda.",
    ] },
    { t: 'h', text: 'O contrato com o cliente' },
    { t: 'list', items: [
      "**Resposta** `429 Too Many Requests` com `Retry-After` (segundos). No token bucket, o tempo até à próxima ficha é `(1 − tokens) / r`.",
      "**Cabeçalhos** `RateLimit` (rascunho do IETF) ou os equivalentes `X-RateLimit-*` informam limite, restante e reposição, para que clientes bem comportados abrandem antes de serem recusados.",
      "**Do lado do cliente**: repetir com *backoff* exponencial **com jitter**. Sem aleatoriedade, todos os clientes recusados voltam no mesmo instante e recriam o pico.",
      "**Chave do limite**: por utilizador autenticado ou chave de API quando existe; por IP só como último recurso. Limites em camadas (por cliente, por rota cara, global) falham de forma independente.",
      "**Limitar não é escalonar**: recusar protege o serviço; uma fila com prioridades (módulo de heaps) decide **quem** é servido primeiro. Sistemas reais usam os dois.",
    ] },
    { t: 'complexity', title: 'Comparação de comportamento', rows: [
      { op: 'Token bucket', avg: 'O(1)', worst: 'O(1)', note: 'rajada até C, média r; 2 valores por chave' },
      { op: 'GCRA', avg: 'O(1)', worst: 'O(1)', note: 'equivalente ao token bucket; 1 valor por chave' },
      { op: 'Leaky bucket (fila)', avg: 'O(1)', worst: 'O(1)', note: 'saída suave; atrasa em vez de recusar; memória O(fila)' },
      { op: 'Janela fixa', avg: 'O(1)', worst: 'O(1)', note: 'até 2× o limite na fronteira' },
      { op: 'Contador deslizante', avg: 'O(1)', worst: 'O(1)', note: 'aproximação; assume janela anterior uniforme' },
      { op: 'Log deslizante', avg: 'O(1) amortizado', worst: 'O(limite)', note: 'exacto; memória O(limite) por chave' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "APIs públicas (Stripe, GitHub, Cloudflare) devolvem `429 Too Many Requests` com `Retry-After`; gateways (Envoy, NGINX `limit_req`, Spring Cloud Gateway com Redis) e Bucket4j em Java implementam estes algoritmos." },
    { t: 'usecase', title: 'Proteger o envio de OTP por SMS', context: "O login do Pede Aqui envia um código por SMS (custo por mensagem) ao número do utilizador.", problem: "Um bot pode disparar milhares de SMS, com custo real e abuso do número de terceiros.", solution: "Token bucket por número e por IP: capacidade 3 (rajada) e 1 ficha a cada 60 s. Resposta `429` com `Retry-After`. Limite global separado para o fornecedor de SMS. Estado em Redis para valer em todas as instâncias.", rejected: ["Janela fixa de 1 minuto: permite 2 rajadas à volta da fronteira.", "Limite só por IP: utilizadores atrás do mesmo CGNAT de operadora móvel seriam bloqueados em bloco."] },
    { t: 'interview', level: 'Médio', title: 'Desenhar um rate limiter', statement: "Implementa `allow(clientId)` que limita a 100 pedidos por minuto por cliente.", steps: [
      { title: 'Clarificar', text: "Rajadas permitidas? Um processo ou cluster? Precisão exacta ou aproximada? Respostas aos clientes (429, Retry-After)?" },
      { title: 'Opções', text: "Janela fixa (simples, defeito de fronteira), log deslizante (exacto, memória O(n)), contador deslizante (O(1), aproximado), token bucket (rajadas)." },
      { title: 'Escolha', text: "Contador deslizante ou token bucket: O(1) de memória por cliente. Token bucket se rajadas curtas são aceitáveis." },
      { title: 'Código', text: "Token bucket com reabastecimento lazy.", ref: 'RateLimiters.tokenBucket' },
      { title: 'Concorrência', text: "`synchronized` por balde é suficiente; contenção baixa porque cada cliente tem o seu. Num mapa de baldes, `ConcurrentHashMap.computeIfAbsent`; expirar baldes inactivos (Caffeine) para evitar fuga de memória." },
      { title: 'Testes', text: "Relógio injectado: avançar o tempo à mão e verificar recusas e reposição." },
    ], complexity: 'O(1) por pedido; O(clientes) de memória.', followups: ['E em vários nós? (Redis + Lua atómico)', 'Limite por plano (free vs pago)? (parametrizar capacidade e taxa)'] },
    { t: 'interview', level: 'Difícil', title: 'Porque a janela fixa deixa passar o dobro', statement: "Mostra com um exemplo o defeito de fronteira e como o contador deslizante o corrige.", steps: [
      { title: 'Cenário', text: "Limite 10 por segundo. 10 pedidos em t=0,9 s e 10 em t=1,1 s: duas janelas diferentes, ambas dentro do limite, mas 20 pedidos em 0,2 s." },
      { title: 'Correcção', text: "Na janela actual, contar `prev × fracção_sobreposta + cur`. Em t=1,1 s a janela anterior ainda pesa 90%, logo 9 + o actual excede 10 e os pedidos são recusados." },
      { title: 'Código', text: "O teste do módulo mostra 5 admitidos a meio da janela seguinte.", ref: 'RateLimiters.slidingWindow' },
      { title: 'Aproximação', text: "Assume que os pedidos da janela anterior estavam distribuídos uniformemente; o erro é pequeno na prática (a Cloudflare reportou ~0,003% de decisões erradas)." },
    ], complexity: 'O(1).', followups: ['Como evitar o erro da aproximação? (log de timestamps, com custo de memória)', 'Que cabeçalhos devolver? (`Retry-After`, `RateLimit-*`)'] },
    { t: 'interview', level: 'Médio', title: 'Limitador exacto com log deslizante', statement: "Implementa `tryAcquire(now)` que admite no máximo `limit` pedidos em **qualquer** janela de `windowMs` milissegundos, sem aproximações.", steps: [
      { title: 'O que «exacto» exige', text: "Para decidir em `now` é preciso saber quantos pedidos aceites caíram em `(now − windowMs, now]`. Um contador não chega: é preciso saber **quando** cada um expira." },
      { title: 'Estrutura', text: "Os instantes chegam por ordem crescente e expiram pela mesma ordem: é uma **fila** (FIFO). `ArrayDeque<Long>` com os instantes dos pedidos aceites." },
      { title: 'Operação', text: "Remover da frente os expirados; se o tamanho ainda for `≥ limit`, recusar; senão, acrescentar `now` ao fim. Só os pedidos **aceites** entram no log." },
      { title: 'Código', text: "Cada instante entra e sai uma vez: O(1) amortizado.", code: `final class SlidingLog {
    private final int limit;
    private final long windowMs;
    private final Deque<Long> times = new ArrayDeque<>();
    SlidingLog(int limit, long windowMs) { this.limit = limit; this.windowMs = windowMs; }

    synchronized boolean tryAcquire(long now) {
        while (!times.isEmpty() && times.peekFirst() <= now - windowMs) times.pollFirst();  // expirar
        if (times.size() >= limit) return false;
        times.addLast(now);
        return true;
    }
}` },
      { title: 'Custo', text: "Memória O(limit) por cliente: com limite de 10 000 por hora e um milhão de clientes activos, é incomportável. É por isso que o contador deslizante e o token bucket, com O(1), são os habituais." },
      { title: 'Em Redis', text: "Sorted set por cliente com o instante como score: `ZREMRANGEBYSCORE` para expirar, `ZCARD` para contar, `ZADD` para registar, tudo num script Lua." },
    ], complexity: 'O(1) amortizado por pedido; O(limit) de memória por cliente.', followups: ['Devolver o `Retry-After` exacto? (`times.peekFirst() + windowMs − now`)', 'Reduzir a memória mantendo boa precisão? (contador deslizante ou baldes de sub-janelas)'] },
    { t: 'quiz', questions: [
      { q: "O que permite o token bucket que a janela fixa não controla bem?", options: ["Rajadas limitadas com média controlada", "Ordenação", "Persistência", "Cache"], answer: 0, why: "A capacidade define a rajada máxima e a taxa de reposição a média." },
      { q: "Porque injectar o relógio?", options: ["Desempenho", "Testes determinísticos sem sleep", "Segurança", "Menos memória"], answer: 1, why: "Permite simular a passagem do tempo no teste." },
      { q: "Com capacidade C = 10 e taxa r = 2 por segundo, quantos pedidos podem passar, no máximo, em 5 segundos?", options: ["10", "12", "20", "50"], answer: 2, why: "O limite é C + r·T = 10 + 2×5 = 20: a rajada inicial mais o que é reposto durante o intervalo." },
      { q: "Porque `INCR` seguido de `EXPIRE` em dois comandos separados é perigoso?", options: ["É mais lento", "Se o processo falhar entre os dois, a chave fica sem expiração e o contador nunca volta a zero", "O Redis não permite", "O `EXPIRE` apaga o contador"], answer: 1, why: "A operação tem de ser atómica: script Lua ou um comando que faça as duas coisas." },
    ] },
    { t: 'sources', items: [
      { label: 'NGINX: ngx_http_limit_req_module (leaky bucket)', url: 'https://nginx.org/en/docs/http/ngx_http_limit_req_module.html' },
      { label: 'JEP 491: Synchronize Virtual Threads without Pinning', url: 'https://openjdk.org/jeps/491' },
      { label: 'AWS Architecture Blog: Exponential Backoff and Jitter', url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/' },
      { label: 'Redis Docs: Scripting with Lua', url: 'https://redis.io/docs/latest/develop/interact/programmability/eval-intro/' },
      { label: 'Cloudflare: How we built rate limiting capable of scaling to millions of domains', url: 'https://blog.cloudflare.com/counting-things-a-lot-of-different-things/' },
      { label: 'Stripe: Scaling your API with rate limiters', url: 'https://stripe.com/blog/rate-limiters' },
      { label: 'RFC 6585 §4: 429 Too Many Requests', url: 'https://www.rfc-editor.org/rfc/rfc6585#section-4' },
      { label: 'Bucket4j (Java)', url: 'https://github.com/bucket4j/bucket4j' },
    ] },
  ],
}
