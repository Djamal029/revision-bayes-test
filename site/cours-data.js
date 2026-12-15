/* Questions de cours, réponse attendue en 2 ou 3 phrases. Statistique bayésienne, séances 1 et 2 (MCMC sans HMC). */
(function () {
const r = String.raw;
window.COURS = {
  themes: [
    { id: "fond", label: "Fondements" },
    { id: "inf", label: "Estimation et intervalles" },
    { id: "asym", label: "Asymptotique" },
    { id: "prior", label: "Lois a priori" },
    { id: "mcmc", label: "Algorithmes MCMC" },
    { id: "diag", label: "Diagnostics MCMC" }
  ],
  items: [
/* ---------- FONDEMENTS ---------- */
{ id: "c01", theme: "fond",
  q: r`Quelle différence entre incertitude épistémique et incertitude stochastique (aléatoire) ? Donne un exemple de chacune.`,
  a: r`<p>L'incertitude <b>stochastique</b> vient de la variabilité naturelle du phénomène : elle est irréductible, même avec une connaissance parfaite du système. L'incertitude <b>épistémique</b> vient d'un manque de connaissance : elle diminue quand on apprend (données, expertise).</p><p><i>Exemples.</i> Stochastique : le résultat du prochain lancer d'une pièce équilibrée, ou le nombre de décès d'une année donnée sachant le taux $\lambda$. Épistémique : la valeur du taux $\lambda$ lui-même, ou « le Portugal fait-il moins de 80 000 km² ? ».</p>`,
  keys: ["irréductible / réductible", "un exemple concret pour chacune", "en bayésien, les deux sont décrites par des probabilités"] },

{ id: "c02", theme: "fond",
  q: r`Quels sont les avantages de l'inférence bayésienne ?`,
  a: r`<p>Elle donne une <b>loi complète</b> sur les inconnues, donc des énoncés probabilistes directs (« $P(\theta>0\mid y)=0{,}98$ ») et une propagation naturelle de l'incertitude jusqu'aux prédictions. Elle permet d'<b>intégrer de l'information extérieure</b> (expertise, études antérieures) via la loi a priori, ce qui aide quand les données sont peu nombreuses.</p><p>Elle traite de la même façon paramètres, données manquantes et valeurs futures, et s'adapte aux modèles complexes (hiérarchiques, variables latentes) grâce aux MCMC.</p>`,
  keys: ["loi a posteriori complète, interprétation directe", "information a priori, petits échantillons", "toutes les inconnues traitées pareil, modèles complexes"] },

{ id: "c03", theme: "fond",
  q: r`Quelles sont les étapes d'une analyse bayésienne ?`,
  a: r`<p>1) <b>Modéliser</b> : écrire la loi jointe $[y,\theta]=[y\mid\theta][\theta]$, souvent sous forme de graphe (DAG). 2) <b>Inférer</b> : obtenir la loi a posteriori $[\theta\mid y]\propto[y\mid\theta][\theta]$ (analytiquement si conjugaison, sinon par MCMC ou approximation) et en tirer estimations, intervalles et prédictions. 3) <b>Évaluer</b> : diagnostics de convergence, vérification prédictive, sensibilité aux lois a priori, comparaison de modèles.</p>`,
  keys: ["modélisation (vraisemblance + prior)", "inférence a posteriori", "évaluation / critique du modèle"] },

{ id: "c04", theme: "fond",
  q: r`Écris la formule de Bayes pour les paramètres et nomme chaque terme. Pourquoi peut-on souvent ignorer le dénominateur ?`,
  a: r`<p>$$[\theta\mid y]=\frac{[y\mid\theta]\,[\theta]}{[y]},\qquad [y]=\int[y\mid\theta][\theta]\,d\theta.$$ Loi a posteriori = vraisemblance × loi a priori / évidence (loi marginale des données).</p><p>$[y]$ ne dépend pas de $\theta$ : c'est une constante de normalisation. Le MAP, l'approximation de Laplace et les MCMC n'ont besoin de la loi a posteriori qu'à une constante près.</p>`,
  keys: ["les quatre termes nommés", "[y] constante en θ", "MCMC / MAP : connue à une constante près suffit"] },

/* ---------- ESTIMATION ET INTERVALLES ---------- */
{ id: "c05", theme: "inf",
  q: r`Quels estimateurs ponctuels tire-t-on de la loi a posteriori ?`,
  a: r`<p>La <b>moyenne</b> $E(\theta\mid y)$, la <b>médiane</b> (quantile 0,5) et le <b>mode</b> (MAP). Ils minimisent respectivement les pertes quadratique, absolue et 0-1. Le MAP n'égale le MLE que si la loi a priori est plate ; pour une loi asymétrique les trois diffèrent.</p>`,
  keys: ["moyenne, médiane, mode", "fonction de perte associée (bonus)", "MAP ≠ MLE en général"] },

{ id: "c06", theme: "inf",
  q: r`Différence entre intervalle de crédibilité central et région HPD ?`,
  a: r`<p>L'intervalle <b>central</b> à $1-\alpha$ prend les quantiles $\alpha/2$ et $1-\alpha/2$ : on laisse la même masse dans chaque queue. La région <b>HPD</b> (plus haute densité a posteriori) contient les valeurs de densité la plus élevée pour une masse $1-\alpha$ : c'est la région la plus courte.</p><p>Elles coïncident pour une loi symétrique unimodale ; pour une loi asymétrique la HPD est décalée vers le mode, et pour une loi multimodale elle peut être faite de plusieurs intervalles disjoints.</p>`,
  keys: ["quantiles α/2 et 1−α/2", "densité ≥ seuil, la plus courte", "identiques si symétrique ; HPD disjointe si multimodale"] },

{ id: "c07", theme: "inf",
  q: r`Comment interpréter un intervalle de crédibilité à 95 %, par opposition à un intervalle de confiance ?`,
  a: r`<p>Crédibilité : <b>sachant les données observées</b>, $P(\theta\in[a,b]\mid y)=0{,}95$ ; $\theta$ est aléatoire, les bornes sont fixées. Confiance : le paramètre est fixe, ce sont les bornes qui sont aléatoires ; 95 % des intervalles construits sur des échantillons répétés contiennent $\theta$, mais on ne peut rien dire de probabiliste sur l'intervalle calculé.</p>`,
  keys: ["probabilité conditionnelle aux données", "IC : propriété de la procédure sur échantillons répétés"] },

{ id: "c08", theme: "inf",
  q: r`Qu'est-ce que la loi prédictive a posteriori ? Pourquoi est-elle plus large qu'une prédiction « plug-in » ?`,
  a: r`<p>$[y_{new}\mid y]=\int[y_{new}\mid\theta]\,[\theta\mid y]\,d\theta$ : on moyenne la loi des données sur la loi a posteriori de $\theta$. Elle cumule le hasard de la nouvelle observation et l'incertitude sur $\theta$, alors que le plug-in $[y_{new}\mid\hat\theta]$ fait comme si $\theta$ était connu et sous-estime l'incertitude. Exemple Gamma-Poisson : la prédictive est une binomiale négative, de variance supérieure à sa moyenne.</p>`,
  keys: ["intégrale sur la loi a posteriori", "deux sources d'incertitude", "plug-in trop étroit"] },

/* ---------- ASYMPTOTIQUE ---------- */
{ id: "c09", theme: "asym",
  q: r`Que veut dire la consistance de la loi a posteriori (de l'estimateur bayésien) ?`,
  a: r`<p>Si les données sont générées par $\theta_0$, la loi a posteriori se <b>concentre autour de $\theta_0$</b> quand $n\to\infty$ : pour tout voisinage $U$ de $\theta_0$, $\Pi(U\mid y_{1:n})\to1$. Les estimateurs bayésiens (moyenne, MAP) convergent alors vers $\theta_0$.</p><p>Conditions : modèle régulier et identifiable, et loi a priori qui donne une masse <b>positive à tout voisinage de $\theta_0$</b> (une zone de prior nul reste nulle a posteriori). Si le modèle est faux, la loi a posteriori se concentre sur le $\theta^*$ qui minimise la divergence de Kullback-Leibler avec la vraie loi.</p>`,
  keys: ["concentration autour de θ0", "prior > 0 au voisinage de θ0", "modèle mal spécifié → minimiseur de KL"] },

{ id: "c10", theme: "asym",
  q: r`Énonce le théorème de Bernstein-von Mises et son intérêt.`,
  a: r`<p>Sous régularité, avec un modèle bien spécifié et un prior continu et positif en $\theta_0$ : $$[\theta\mid y_{1:n}]\approx\mathcal N\big(\hat\theta_{MLE},\ [nI(\theta_0)]^{-1}\big)$$ au sens de la variation totale. Le prior est oublié asymptotiquement.</p><p>Intérêt : pour $n$ grand, les intervalles de crédibilité ont une couverture fréquentiste correcte et coïncident numériquement avec les intervalles de Wald.</p>`,
  keys: ["normale centrée au MLE", "variance = inverse de l'information de Fisher totale", "prior négligeable, crédibilité ≈ Wald"] },

{ id: "c11", theme: "asym",
  q: r`Différence entre l'approximation de Laplace et Bernstein-von Mises ? Quand se rapprochent-elles ?`,
  a: r`<p><b>Laplace</b> est une approximation à $n$ fini : développement de Taylor d'ordre 2 de la log-densité a posteriori autour du <b>MAP</b>, d'où $\mathcal N\big(\hat\theta_{MAP},\ [nI(\hat\theta_{MAP})+R]^{-1}\big)$, où $R$ est la courbure de $-\log$ prior : le prior compte encore. <b>BvM</b> est un résultat asymptotique : normale centrée au <b>MLE</b>, de variance $[nI(\theta_0)]^{-1}$, sans le prior.</p><p>Elles se rapprochent quand $n$ est grand (ou le prior vague) : $R$ devient négligeable devant $nI$ et le MAP se confond avec le MLE. Atelier 1 : $R=10^{-4}$ contre $nI\approx997$.</p>`,
  keys: ["Laplace : MAP, Taylor ordre 2, garde le prior", "BvM : MLE, limite n→∞", "rapprochement : n grand / prior vague"] },

/* ---------- LOIS A PRIORI ---------- */
{ id: "c12", theme: "prior",
  q: r`Pourquoi choisir une loi Gamma comme prior quand $Y\sim\text{Poisson}(\lambda)$ ?`,
  a: r`<p>D'abord le <b>support</b> : $\lambda>0$, et la Gamma vit sur $]0,+\infty[$. Ensuite la <b>conjugaison</b> : avec $\lambda\sim\text{Gamma}(a,b)$ et $n$ observations de somme $S$, $\lambda\mid y\sim\text{Gamma}(a+S,\ b+n)$, une loi explicite, et la prédictive est une binomiale négative.</p><p>Lecture simple des hyperparamètres : $a$ ≈ nombre d'événements « déjà vus », $b$ ≈ exposition « déjà observée » ; la moyenne a posteriori $\frac{a+S}{b+n}$ est un compromis entre $a/b$ et $\bar y$.</p>`,
  keys: ["support positif", "conjuguée : Gamma(a+S, b+n)", "interprétation des hyperparamètres / compromis"] },

{ id: "c13", theme: "prior",
  q: r`Qu'est-ce qu'une loi a priori conjuguée ? Avantages et limites.`,
  a: r`<p>Une famille de lois est conjuguée pour une vraisemblance si la loi a posteriori reste dans la même famille : la mise à jour se réduit aux hyperparamètres (Bêta-binomiale, Gamma-Poisson, Normale-Normale, Gamma sur une précision). Avantages : formules exactes, interprétation en « données fictives », Gibbs exact. Limites : elle n'existe pas pour tous les modèles (régression logistique) et peut mal représenter la connaissance réelle.</p>`,
  keys: ["même famille a priori / a posteriori", "calcul exact, interprétable", "pas toujours disponible ni adaptée"] },

{ id: "c14", theme: "prior",
  q: r`Comment choisir une loi a priori ?`,
  a: r`<p>On identifie les inconnues, leur <b>support</b> (réel, positif, $[0,1]$), puis une famille compatible (normale, Gamma ou log-normale, Bêta), éventuellement conjuguée ou jointe si les paramètres sont liés. On fixe les hyperparamètres à partir de l'information disponible (études antérieures, élicitation d'experts sur une quantité observable), ou on prend une loi vague si l'on sait peu de choses.</p><p>On vérifie ensuite : <b>loi prédictive a priori</b> (les données simulées sont-elles plausibles ?) et <b>analyse de sensibilité</b> (les conclusions changent-elles avec un autre prior raisonnable ?).</p>`,
  keys: ["support → famille", "hyperparamètres : connaissances / experts / vague", "prédictive a priori + sensibilité"] },

{ id: "c15", theme: "prior",
  q: r`Qu'est-ce qu'un prior vague ? Quelle précaution prendre ?`,
  a: r`<p>Une loi de très grande variance (ou plate) qui apporte peu d'information par rapport aux données, par exemple $\mathcal N(0,10^6)$ sur un coefficient ou $U(0,100)$ sur un écart-type ; elle laisse les données dominer.</p><p>Précautions : « vague » dépend de l'<b>échelle</b> (plate sur $\theta$ n'est pas plate sur $e^\theta$ ou sur un logit) ; elle peut être impropre (vérifier que la loi a posteriori est propre) ; et sur une précision, Gamma(0,001 ; 0,001) peut être très informative sur l'écart-type quand les données renseignent mal la variance.</p>`,
  keys: ["grande variance, peu d'information", "non invariant par reparamétrisation", "impropre / Gamma(ε,ε) piège"] },

{ id: "c16", theme: "prior",
  q: r`Qu'est-ce qu'une loi a priori impropre ? Est-ce utilisable ?`,
  a: r`<p>Une « loi » dont l'intégrale est infinie, comme $\pi(\mu)\propto1$ sur $\mathbb R$. On peut l'utiliser si la loi a posteriori est <b>propre</b>, c'est-à-dire si $\int L(y\mid\theta)\pi(\theta)d\theta<\infty$ ; ce n'est pas automatique et il faut le vérifier (contre-exemple : $\pi(\sigma^2)\propto1/\sigma^2$ sur une variance d'effets aléatoires).</p>`,
  keys: ["intégrale infinie", "OK si posterior propre, à vérifier"] },

{ id: "c17", theme: "prior",
  q: r`Pourquoi la loi uniforme n'est-elle pas « non informative » ? Que propose Jeffreys ?`,
  a: r`<p>Une loi plate sur $\theta$ ne l'est plus après changement de variable : si $\theta\sim U(0,1)$, $\text{logit}(\theta)$ suit une loi logistique en cloche. L'ignorance dépend donc de la paramétrisation choisie.</p><p>Jeffreys propose $\pi(\theta)\propto\sqrt{I(\theta)}$ (en dimension $d$ : $\sqrt{\det I(\theta)}$), invariante par reparamétrisation car elle se transforme comme une densité. Exemple : binomiale → Beta(1/2, 1/2). Elle peut être impropre (Poisson : $\lambda^{-1/2}$).</p>`,
  keys: ["uniforme non invariante", "Jeffreys = √I(θ), invariante", "exemple binomial / peut être impropre"] },

{ id: "c18", theme: "prior",
  q: r`À quoi sert la loi prédictive a priori ?`,
  a: r`<p>On simule $\theta\sim\pi(\theta)$ puis $y\sim[y\mid\theta]$, avant de regarder les vraies données, pour vérifier que le prior produit des observations <b>plausibles</b>. Exemple : $\log\lambda\sim\mathcal N(0,100^2)$ pour un nombre annuel de décès donne $\lambda<10^{-10}$ ou $>10^{10}$ environ 8 fois sur 10 : vague sur $\log\lambda$, absurde sur les données.</p>`,
  keys: ["simulation prior puis données", "contrôle de plausibilité avant les données"] },

/* ---------- MCMC ---------- */
{ id: "c19", theme: "mcmc",
  q: r`Pourquoi a-t-on besoin des méthodes MCMC ?`,
  a: r`<p>Hors conjugaison, la loi a posteriori n'est connue qu'<b>à une constante près</b> (l'évidence est une intégrale incalculable en grande dimension). Les méthodes de Monte-Carlo classiques (acceptation-rejet, échantillonnage préférentiel) exigent une loi majorante ou d'importance bien choisie, difficile en dimension élevée. Les MCMC construisent une chaîne de Markov dont la loi stationnaire est $[\theta\mid y]$, en n'utilisant que des rapports de densités.</p>`,
  keys: ["posterior connue à une constante près", "limites acceptation-rejet / importance", "chaîne de loi stationnaire [θ|y]"] },

{ id: "c20", theme: "mcmc",
  q: r`Quelles propriétés doit avoir la chaîne de Markov ? Que dit le théorème ergodique ?`,
  a: r`<p>La chaîne doit admettre $[\theta\mid y]$ comme loi <b>stationnaire</b> (invariante par le noyau) et être <b>irréductible</b> (tout ensemble de masse non nulle est accessible), <b>apériodique</b> et (Harris-)<b>récurrente</b>. Une condition suffisante pour la stationnarité est l'<b>équilibre détaillé</b> : $\pi(\theta)Q(\theta,\theta')=\pi(\theta')Q(\theta',\theta)$.</p><p>Théorème ergodique : alors la loi stationnaire est unique et $\frac1M\sum_m g(\theta^{(m)})\to E(g(\theta)\mid y)$ presque sûrement, malgré la dépendance entre tirages.</p>`,
  keys: ["stationnaire, irréductible, apériodique, récurrente", "équilibre détaillé", "moyennes empiriques → espérances a posteriori"] },

{ id: "c21", theme: "mcmc",
  q: r`Décris l'algorithme de Metropolis-Hastings.`,
  a: r`<p>À l'itération $t$ : proposer $\theta^c\sim q(\cdot\mid\theta^{(t-1)})$, calculer $$r=\frac{[\theta^c\mid y]\;q(\theta^{(t-1)}\mid\theta^c)}{[\theta^{(t-1)}\mid y]\;q(\theta^c\mid\theta^{(t-1)})},$$ accepter $\theta^{(t)}=\theta^c$ avec probabilité $\min(1,r)$, sinon rester : $\theta^{(t)}=\theta^{(t-1)}$.</p><p>La constante de normalisation se simplifie dans $r$ : il suffit de savoir calculer vraisemblance × prior. Le mécanisme de rejet rend la chaîne apériodique et assure l'équilibre détaillé.</p>`,
  keys: ["proposition q", "ratio r avec correction de q", "accepte avec min(1,r) sinon reste", "constante simplifiée"] },

{ id: "c22", theme: "mcmc",
  q: r`Marche aléatoire ou MH indépendant : différences ? Comment régler la taille des sauts ?`,
  a: r`<p><b>Indépendant</b> : $q(\theta^c)$ ne dépend pas de l'état courant (ex. $U(0,1)$ pour une proportion) ; il marche bien si $q$ ressemble à la loi a posteriori. <b>Marche aléatoire</b> : $\theta^c\sim\mathcal N(\theta^{(t-1)},\sigma^2)$ ; $q$ est symétrique donc $r$ se réduit au rapport des densités a posteriori.</p><p>$\sigma$ trop petit : presque tout accepté mais la chaîne avance à petits pas (forte autocorrélation) ; trop grand : presque tout rejeté, la chaîne reste bloquée. Cible : 40-45 % d'acceptation en univarié, 20-25 % par bloc, ce que l'algorithme <b>adaptatif</b> obtient pendant une phase d'adaptation (puis $\sigma$ fixé).</p>`,
  keys: ["indépendant vs marche aléatoire, q symétrique", "compromis taille de saut", "40-45 % / 20-25 %, adaptation puis phase fixe"] },

{ id: "c23", theme: "mcmc",
  q: r`Décris l'échantillonneur de Gibbs. Lien avec Metropolis-Hastings ?`,
  a: r`<p>On met à jour chaque composante (ou bloc) en la tirant dans sa <b>loi conditionnelle complète</b> : $\theta_j^{(t)}\sim[\theta_j\mid\theta_{-j},y]$, en utilisant les valeurs les plus récentes des autres. C'est un cas particulier de MH où la proposition est la conditionnelle complète : le ratio vaut 1, tout est accepté et il n'y a rien à calibrer.</p><p>Limite : il faut savoir simuler les conditionnelles (souvent grâce à la conjugaison) ; sinon on fait du <b>Metropolis within Gibbs</b> (un pas de MH pour les composantes non conjuguées). Il peut mélanger lentement si les paramètres sont très corrélés (d'où les mises à jour par bloc).</p>`,
  keys: ["conditionnelles complètes, une composante à la fois", "MH avec ratio = 1", "Metropolis within Gibbs, corrélations"] },

{ id: "c24", theme: "mcmc",
  q: r`Qu'est-ce que le temps de chauffe ? Pourquoi lancer plusieurs chaînes ?`,
  a: r`<p>La chauffe (burn-in) est la période initiale pendant laquelle la chaîne quitte son point de départ et rejoint les zones de forte densité a posteriori ; elle ne suit pas encore la loi stationnaire, donc on la <b>supprime</b>. On lance 2 à 4 chaînes depuis des <b>valeurs initiales dispersées</b> : si elles se confondent après la chauffe, rien n'indique une non-convergence, et on peut calculer le $\hat R$ de Gelman-Rubin.</p>`,
  keys: ["chauffe supprimée", "chaînes à départs dispersés", "comparaison inter-chaînes"] },

/* ---------- DIAGNOSTICS ---------- */
{ id: "c25", theme: "diag",
  q: r`Peut-on prouver qu'une chaîne a convergé ? Quels diagnostics utilise-t-on ?`,
  a: r`<p>Non : on peut seulement <b>détecter des signes de non-convergence</b>, d'où une batterie de diagnostics. Convergence : traces des chaînes (bien mélangées, stables, superposées), $\hat R$ de Gelman-Rubin. Précision : autocorrélations, taille d'échantillon effective (ESS), erreur de Monte-Carlo. Enfin, comparer les lois a posteriori estimées par chaque chaîne.</p>`,
  keys: ["impossible de prouver, seulement détecter", "traces + R̂", "autocorrélation, ESS, MCSE"] },

{ id: "c26", theme: "diag",
  q: r`Explique le critère de Gelman-Rubin $\hat R$. Quelle règle ?`,
  a: r`<p>On compare la variance <b>intra-chaînes</b> moyenne $W$ à la variance <b>inter-chaînes</b> $B$ : $\widehat{Var}=\frac{N-1}{N}W+\frac1N B$ et $\hat R=\sqrt{\widehat{Var}/W}$. Si les chaînes explorent la même loi, $B$ est petit et $\hat R\approx1$ ; si elles sont encore séparées, $\hat R>1$.</p><p>Règle actuelle : $\hat R<1{,}01$ et stable (anciennement 1,05 ou 1,1). La version de Vehtari et al. (2021) coupe chaque chaîne en deux (dérive), normalise par les rangs (queues lourdes) et replie autour de la médiane (dispersion) : $\hat R=\max(\hat R_{bulk},\hat R_{tail})$, avec au moins 4 chaînes.</p>`,
  keys: ["W intra vs B inter", "R̂ ≈ 1, règle < 1,01", "split, rangs, folding"] },

{ id: "c27", theme: "diag",
  q: r`Pourquoi regarder l'autocorrélation ? Qu'est-ce que l'ESS ?`,
  a: r`<p>Des tirages successifs d'une chaîne sont corrélés ; plus l'autocorrélation est forte (mauvais mélange), moins chaque tirage apporte d'information et plus il faut d'itérations.</p><p>L'<b>ESS</b> est le nombre de tirages indépendants qui donneraient la même précision : $ESS=\dfrac{M}{1+2\sum_{k\ge1}\rho_k}$. Vehtari distingue l'ESS <b>bulk</b> (fiabilité du centre : moyenne, médiane) et l'ESS <b>tail</b> (fiabilité des quantiles 5 % et 95 %). Repère : au moins 100 par chaîne (400 avec 4 chaînes), et 3000 à 5000 pour bien estimer des quantiles à 2,5 % et 97,5 %.</p>`,
  keys: ["autocorrélation = mélange lent", "ESS = M / (1+2Σρk)", "bulk / tail, repères 400 et 3000-5000"] },

{ id: "c28", theme: "diag",
  q: r`Qu'est-ce que l'erreur de Monte-Carlo ? Naive SE ou Time-series SE ?`,
  a: r`<p>C'est l'écart-type de l'estimateur de Monte-Carlo de $E(\theta\mid y)$ : $MCSE=SD/\sqrt{ESS}$. Règle : elle doit être inférieure à 5 % de l'écart-type a posteriori (atteint avec ESS ≈ 400).</p><p>La <b>Naive SE</b> $=SD/\sqrt M$ suppose des tirages indépendants et sous-estime l'erreur ; la <b>Time-series SE</b> tient compte de l'autocorrélation : c'est elle qu'on compare au seuil de 5 %.</p>`,
  keys: ["MCSE = SD/√ESS", "< 5 % de SD", "Naive sous-estime, Time-series corrige"] },

{ id: "c29", theme: "diag",
  q: r`Faut-il « éclaircir » (thinning) les chaînes ?`,
  a: r`<p>Non pour la précision : le théorème ergodique s'applique malgré la dépendance, et jeter des itérations perd de l'information sans améliorer les estimations (Link et Eaton, 2012). Le thinning ne sert qu'à <b>limiter le stockage</b>. Pour gagner en précision, on allonge les chaînes ou on améliore l'échantillonneur (calibration des sauts, mise à jour par bloc, reparamétrisation).</p>`,
  keys: ["ne gagne pas en précision", "utile seulement pour la mémoire", "allonger / améliorer l'échantillonneur"] },

{ id: "c30", theme: "diag",
  q: r`Combien d'itérations faut-il ? De quoi cela dépend-il ?`,
  a: r`<p>Cela dépend de la complexité du modèle, de la durée de chauffe, de l'autocorrélation (plus elle est forte, plus il faut d'itérations pour un ESS donné), de la précision visée et de la mémoire disponible. Repères : ESS d'au moins 100 par chaîne pour la moyenne (MCSE ≤ 5 % de SD avec 400), et 3000 à 5000 pour les bornes d'un intervalle de crédibilité à 95 %. Il vaut mieux en faire trop que pas assez.</p>`,
  keys: ["facteurs : modèle, chauffe, autocorrélation, précision", "ESS ≥ 100/chaîne", "3000-5000 pour les quantiles extrêmes"] }
  ]
};
})();
