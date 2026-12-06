import type { Module } from '../types'
export const m18: Module = {
  id: 'geo', part: 'Parte 5 · Estruturas avançadas', title: 'Índices geoespaciais: quadtree, geohash e vizinhança', icon: '📍', minutes: 55,
  summary: 'Procurar pontos perto de um local sem comparar com todos: quadtree, geohash, R-tree e H3.',
  blocks: [
    { t: 'p', text: "Dados dois conjuntos grandes (estafetas e pedidos), «quem está a menos de 2 km?» não se resolve com um ciclo duplo (O(n·m)). Índices espaciais particionam o plano para **podar** regiões que não podem conter resultados." },
    { t: 'h', text: 'Quadtree' },
    { t: 'p', text: "Cada nó cobre um rectângulo e guarda até `CAP` pontos; ao exceder, divide-se em 4 quadrantes. Uma consulta por região visita só os nós cujo rectângulo **intersecta** a região. Para dados bem distribuídos custa ~O(log n + k). Adapta-se à densidade: zonas cheias subdividem mais." },
    { t: 'src', ref: 'Quadtree.core', title: 'Quadtree: insert, subdivide e query por rectângulo' },
    { t: 'h', text: 'Quadtree por dentro: profundidade, pior caso e variantes' },
    { t: 'p', text: "A profundidade de uma quadtree de pontos **não depende só de n**, depende de quão próximos estão os pontos: dois pontos a 1 metro um do outro, num rectângulo que cobre Moçambique, obrigam a subdividir até que uma célula os separe, e cada subdivisão só reduz o lado para metade. Por isso o custo «O(log n + k)» da tabela é para dados razoavelmente espalhados; o pior caso é O(profundidade + k), e a profundidade pode ser muito maior que log n." },
    { t: 'callout', tone: 'trap', title: 'Pontos coincidentes e subdivisão infinita', text: "Sem protecção, se `CAP + 1` pontos tiverem **exactamente** as mesmas coordenadas (vários estafetas à porta do mesmo restaurante, ou posições arredondadas pelo GPS), nenhuma subdivisão os separa e a recursão nunca termina (`StackOverflowError`). Por isso o código do laboratório tem uma **profundidade máxima** (`MAX_DEPTH`), a partir da qual a folha aceita mais que `CAP` pontos; a alternativa é agrupar pontos iguais numa só entrada com lista de ids." },
    { t: 'list', items: [
      "**Remoção e movimento**: apagar um ponto pode deixar quatro folhas quase vazias, que devem voltar a fundir-se no pai. Para pontos que se movem sempre, remover e reinserir a cada actualização custa uma descida completa; é a razão de se preferir uma grelha para estafetas.",
      "**k-d tree**: árvore binária que divide alternadamente por x e por y, na mediana dos pontos. Equilibrada se construída de uma vez (O(n log n)); degrada com inserções incrementais. Boa para conjuntos estáticos e vizinho mais próximo.",
      "**R-tree**: agrupa objectos em rectângulos envolventes mínimos, com nós de muitas entradas, equilibrada como uma B-tree (módulo 17). Indexa **formas** (polígonos de zonas de entrega, ruas), não só pontos, e vive bem em disco. É o que o PostGIS usa via GiST.",
      "**Grelha uniforme**: `Map` de célula → conjunto de ids. Actualização O(1), sem estrutura para equilibrar; sofre quando a densidade é muito desigual (baixa de Maputo contra a periferia).",
    ] },
    { t: 'h', text: 'Geohash: transformar 2D numa chave de string' },
    { t: 'p', text: "Intercala bits de longitude e latitude por bisecção sucessiva e codifica em base 32. Prefixos longos = células pequenas, e células vizinhas partilham geralmente prefixo, o que permite usar um índice **ordenado normal** (B-tree, `ZRANGEBYLEX`) para consultas de proximidade. O Redis GEO usa geohash sobre um sorted set." },
    { t: 'src', ref: 'GeoHash.encode', title: 'Codificação geohash' },
    { t: 'callout', tone: 'trap', title: 'Efeito de fronteira', text: "Dois pontos muito próximos podem ter prefixos de geohash diferentes se estiverem em lados opostos de uma fronteira de célula. Por isso consulta-se sempre a célula do ponto **e as 8 vizinhas**, e depois filtra-se pela distância real." },
    { t: 'src', ref: 'GeoHash.haversine', title: 'Distância na esfera (fórmula de haversine)' },
    { t: 'h', text: 'Geohash por dentro: bits, precisão e a curva Z' },
    { t: 'p', text: "Cada carácter base 32 acrescenta **5 bits**, alternando longitude e latitude (a começar pela longitude, como no código). Cada bit divide o intervalo ao meio, por isso cada carácter a mais torna a célula 32 vezes menor em área. Como 5 é ímpar, as células alternam entre quadradas e rectangulares (em graus) consoante o comprimento." },
    { t: 'list', items: [
      "**5 caracteres**: célula de ~4,9 km × 4,9 km no equador. Bom para «restaurantes na zona».",
      "**6 caracteres**: ~1,2 km × 0,61 km. Bom para «estafetas perto».",
      "**7 caracteres**: ~153 m × 153 m. Quarteirão.",
      "**8 caracteres**: ~38 m × 19 m. Porta.",
      "A largura em quilómetros encolhe com o co-seno da latitude: em Maputo (~26° S) as células são ~10% mais estreitas do que no equador.",
    ] },
    { t: 'p', text: "Intercalar os bits das duas coordenadas equivale a percorrer o plano numa **curva de ordem Z** (código de Morton). Pontos com chaves próximas estão quase sempre próximos no mapa, mas a curva dá saltos: nas fronteiras entre grandes quadrantes, dois pontos vizinhos têm chaves muito distantes. É essa a origem do efeito de fronteira. Regra prática para uma pesquisa por raio `r`: escolhe o maior comprimento cuja célula tenha lado ≥ `r`, consulta a célula e as 8 vizinhas (9 intervalos de prefixo no índice ordenado) e filtra pela distância real." },
    { t: 'h', text: 'Distâncias: haversine, aproximação plana e caixa envolvente' },
    { t: 'p', text: "A haversine assume a Terra **esférica** (raio médio 6 371 km); face ao elipsóide WGS84 o erro pode chegar a cerca de 0,5%, irrelevante para decidir que estafeta está mais perto. Custa várias funções trigonométricas por par de pontos. Para pré-filtrar milhares de candidatos a poucos quilómetros usa-se a aproximação **equirectangular**, que trata a zona como plana corrigindo a longitude pelo co-seno da latitude:" },
    { t: 'code', title: 'Distância aproximada para pré-filtro', code: `// Boa para distâncias de poucos km; uma só chamada a cos() e uma raiz quadrada
static double approxMeters(double lat1, double lon1, double lat2, double lon2) {
    double x = Math.toRadians(lon2 - lon1) * Math.cos(Math.toRadians((lat1 + lat2) / 2));
    double y = Math.toRadians(lat2 - lat1);
    return 6_371_000 * Math.sqrt(x * x + y * y);
}` },
    { t: 'list', items: [
      "**Ordens de grandeza úteis**: 1° de latitude ≈ 111 km em qualquer lugar; 1° de longitude ≈ 111 km × cos(latitude), ou seja ~100 km em Maputo.",
      "**Caixa envolvente primeiro**: converte o raio em graus (`dLat = r / 111 km`, `dLon = dLat / cos(lat)`) e rejeita por comparação simples de coordenadas antes de calcular qualquer distância.",
      "**Comparar sem raiz**: para ordenar candidatos basta comparar `x² + y²`.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Latitude primeiro ou longitude primeiro?', text: "As pessoas dizem «latitude, longitude»; o GeoJSON e o PostGIS (`ST_MakePoint(x, y)`) usam **(longitude, latitude)**, e o `GEOADD` do Redis também recebe longitude primeiro. Trocar a ordem não dá erro: dá um ponto válido noutro sítio do planeta. Em Java, usa um `record Coordenada(double lat, double lon)` com nomes explícitos e valida os intervalos (lat em [-90, 90], lon em [-180, 180]) no construtor." },
    { t: 'h', text: 'H3 e S2: células hierárquicas à escala do planeta' },
    { t: 'list', items: [
      "**Porque hexágonos (H3)**: um hexágono tem 6 vizinhos, todos a tocar por uma aresta e todos à **mesma distância** centro a centro. Um quadrado tem 4 vizinhos de aresta e 4 de canto, a distâncias diferentes. «Todas as células a k passos» (`gridDisk`) aproxima bem um círculo, o que simplifica procura por anéis e agregações por zona (procura e oferta por célula).",
      "**O custo dos hexágonos**: um hexágono não se divide exactamente em hexágonos mais pequenos; a hierarquia do H3 é aproximada (cada célula tem 7 filhas que não cobrem exactamente a mãe).",
      "**S2**: projecta a esfera nas 6 faces de um cubo e numera as células com uma curva de **Hilbert**, que não dá os saltos da curva Z. A hierarquia é exacta (cada célula tem 4 filhas) e um id de 64 bits serve de chave num índice ordenado.",
      "**Quando bastam geohash ou PostGIS**: uma cidade, um serviço, uma base de dados. H3/S2 compensam quando há agregação por célula, várias resoluções e muitos sistemas a partilhar a mesma grelha.",
    ] },
    { t: 'complexity', title: 'Escolher', rows: [
      { op: 'Grelha uniforme', avg: 'O(1) para a célula', worst: 'densidade desigual', note: 'simples; células fixas' },
      { op: 'Quadtree / k-d tree', avg: 'O(log n + k)', worst: 'O(n)', note: 'em memória; adapta-se à densidade' },
      { op: 'Geohash + índice ordenado', avg: 'O(log n + k)', worst: '—', note: 'funciona em Redis/SQL; atenção a fronteiras' },
      { op: 'R-tree (PostGIS/GiST)', avg: 'O(log n + k)', worst: '—', note: 'formas e rectângulos; base de dados' },
      { op: 'S2 / H3 (hexágonos)', avg: 'O(1) para a célula', worst: '—', note: 'células uniformes, vizinhança por anéis; usado em ride-hailing' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "PostGIS usa R-tree (GiST) para `ST_DWithin`; Redis `GEOSEARCH`; Uber criou o H3 e a Google o S2 para dividir a Terra em células; jogos usam quadtrees para colisões; MongoDB usa índices `2dsphere`. Em Maputo, o mesmo problema: «que restaurantes e estafetas estão a menos de 3 km do cliente?»." },
    { t: 'usecase', title: 'Restaurantes e estafetas perto do cliente', context: 'O Pede Aqui precisa, a cada abertura da app, de restaurantes abertos a menos de 5 km, e a cada pedido, dos estafetas livres mais próximos.', problem: 'Calcular a distância ao cliente para os 40 000 restaurantes por pedido é O(N) e satura a CPU na hora de ponta.', solution: 'Duas camadas: (1) pré-filtro por índice espacial (PostGIS `ST_DWithin` com GiST para restaurantes, que mudam raramente; Redis GEO ou quadtree em memória para estafetas, que se movem sempre); (2) cálculo exacto de distância (haversine) apenas sobre os candidatos; (3) para ETA, routing sobre o grafo viário (módulo 11).', rejected: ['Distância euclidiana sobre graus: errada longe do equador e entre latitudes; usar haversine ou projecção.', 'Distância em linha recta como ETA: ignora rios e estradas em falta.'] },
    { t: 'interview', level: 'Difícil', title: 'Encontrar os k pontos mais próximos', statement: 'Tens `n` pontos 2D (estafetas) e um ponto de consulta (o cliente). Devolve os `k` mais próximos. Discute a escalabilidade para milhões de pontos com muitas consultas.', steps: [
      { title: 'Linha de base O(n log k)', text: "Percorrer todos com um max-heap de tamanho k pela distância ao quadrado (evita raiz quadrada). Simples, correcto, e é a referência para testar qualquer índice." },
      { title: 'Quando muda de escala', text: "Com 10 milhões de pontos e milhares de consultas por segundo, O(n) por consulta é inviável." },
      { title: 'Índice espacial', text: "Quadtree ou k-d tree em memória. A consulta de k vizinhos mantém uma heap dos melhores k encontrados e **poda** subárvores cujo rectângulo está mais longe do que o k-ésimo melhor actual." },
      { title: 'Alternativa por células', text: "Grelha/geohash com raio crescente: procurar a célula do cliente, depois anéis de vizinhas até haver ≥ k candidatos e o anel seguinte não poder trazer algo mais perto." },
      { title: 'Pontos móveis', text: "Se os pontos mudam a cada segundo, reconstruir uma quadtree é caro. Preferir uma grelha de células (actualização O(1)) ou Redis GEO. O custo de actualizar dita a escolha." },
      { title: 'Armadilhas', text: "Fronteiras de células, pontos a 180° de longitude, e distância esférica contra plana. Resolver com vizinhança de 8 células e haversine na verificação final." },
    ], complexity: 'Linha de base O(n log k); com índice, ~O(log n + k log k) por consulta em dados bem distribuídos.', followups: ['Como garantir que um estafeta não é atribuído a dois pedidos? (reserva atómica com TTL)', 'E zonas sem estafetas? (alargar raio, com limite máximo)'] },
    { t: 'interview', level: 'Médio', title: 'Índice de estafetas em movimento', statement: 'Desenha uma classe com `update(id, lat, lon)` (chamada a cada 5 segundos por estafeta) e `nearby(lat, lon, raio)`. As actualizações são muito mais frequentes do que as consultas.', steps: [
      { title: 'O que domina', text: "Com 3 000 estafetas a reportar de 5 em 5 segundos há ~600 actualizações por segundo. A estrutura tem de tornar `update` trivial; a consulta pode fazer um pouco mais de trabalho." },
      { title: 'Grelha de células', text: "Dividir o plano em células de lado ≥ raio máximo de consulta. `Map<célula, Set<id>>` mais `Map<id, posição>` para saber de onde tirar o estafeta quando muda de célula." },
      { title: 'Código do update', text: "A chave da célula junta os dois índices inteiros num `long`. Na maior parte das actualizações o estafeta fica na mesma célula e só a posição muda.", code: `record P(double lat, double lon) {}
final double cell;                                   // lado da célula, em graus
final Map<Long, Set<String>> grid = new HashMap<>();
final Map<String, P> pos = new HashMap<>();

long key(P p) {
    long cx = (long) Math.floor(p.lon() / cell), cy = (long) Math.floor(p.lat() / cell);
    return (cx << 32) ^ (cy & 0xffffffffL);
}
void update(String id, P p) {
    P old = pos.put(id, p);
    if (old != null && key(old) != key(p)) grid.get(key(old)).remove(id);
    grid.computeIfAbsent(key(p), k -> new HashSet<>()).add(id);
}` },
      { title: 'Consulta', text: "Visitar a célula do cliente e as 8 vizinhas (`cx ± 1`, `cy ± 1`), e filtrar os candidatos pela distância real (haversine). Como o lado da célula é ≥ raio, nenhum ponto dentro do raio fica de fora." },
      { title: 'Pormenores que contam', text: "`Math.floor` e não conversão directa para `long`: as coordenadas de Maputo são negativas em latitude, e a conversão trunca em direcção a zero. Um grau de longitude é mais curto que um de latitude, por isso dimensiona a célula pelo eixo mais curto. Estafetas que deixam de reportar precisam de expirar (TTL), senão ficam eternamente «disponíveis»." },
      { title: 'Concorrência e escala', text: "Num só processo: `ConcurrentHashMap` com `ConcurrentHashMap.newKeySet()` por célula (módulo 21). Em vários processos: Redis GEO, que é esta ideia com geohash sobre um sorted set." },
    ], complexity: 'update O(1) esperado; nearby O(pontos nas 9 células).', followups: ['E se o raio pedido for maior que a célula? (visitar mais anéis de células, ou manter duas grelhas de resoluções diferentes)', 'Como evitar células com milhares de estafetas? (células mais pequenas nas zonas densas: é reinventar a quadtree)'] },
    { t: 'quiz', questions: [
      { q: 'Porque consultar também as 8 células vizinhas numa pesquisa por geohash?', options: ['Para dar mais resultados', 'Pontos próximos podem estar em células diferentes junto às fronteiras', 'O geohash é circular', 'Por velocidade'], answer: 1, why: 'Proximidade geográfica não implica prefixo igual; sem vizinhas perdem-se candidatos.' },
      { q: 'Numa quadtree, uma região é ignorada quando…', options: ['está vazia', 'o rectângulo do nó não intersecta a região consultada', 'tem 4 filhos', 'excede CAP'], answer: 1, why: 'É a poda que dá o ganho face à varredura total.' },
      { q: 'Acrescentar um carácter a um geohash torna a célula…', options: ['2 vezes menor em área', '4 vezes menor em área', '32 vezes menor em área', '100 vezes menor em área'], answer: 2, why: 'Cada carácter base 32 codifica 5 bits e cada bit divide a célula ao meio: 2⁵ = 32.' },
      { q: 'Qual a vantagem geométrica das células hexagonais (H3) sobre as quadradas?', options: ['Dividem-se exactamente em células filhas', 'Todos os vizinhos partilham uma aresta e estão à mesma distância centro a centro', 'Ocupam menos memória', 'Não precisam de filtro por distância real'], answer: 1, why: 'Num quadrado, os vizinhos de canto estão mais longe que os de aresta; no hexágono os 6 vizinhos são equivalentes. A subdivisão exacta é precisamente o que os hexágonos não têm.' },
    ] },
    { t: 'sources', items: [
      { label: 'Finkel & Bentley (1974), Quad trees', url: 'https://link.springer.com/article/10.1007/BF00288933' },
      { label: 'Guttman (1984), R-trees', url: 'https://dl.acm.org/doi/10.1145/971697.602266' },
      { label: 'Redis: GEOSEARCH', url: 'https://redis.io/docs/latest/commands/geosearch/' },
      { label: 'PostGIS: índices espaciais (GiST)', url: 'https://postgis.net/documentation/' },
      { label: 'H3 (Uber): índice hexagonal', url: 'https://h3geo.org/' },
      { label: 'Google S2 Geometry', url: 'https://s2geometry.io/' },
      { label: 'Bentley (1975), Multidimensional binary search trees (k-d tree)', url: 'https://dl.acm.org/doi/10.1145/361002.361007' },
      { label: 'RFC 7946: The GeoJSON Format (ordem longitude, latitude)', url: 'https://www.rfc-editor.org/rfc/rfc7946' },
      { label: 'Redis: GEOADD', url: 'https://redis.io/docs/latest/commands/geoadd/' },
    ] },
  ],
}
