---
description: Commit, push et fusion de la branche courante vers main, puis bascule sur main
---

Tu vas publier le travail en cours : commit, push de la branche courante, puis fusion dans `main`.
À la fin, tu restes sur `main` (pas de retour sur la branche de travail).

Message de commit souhaité (facultatif) : $ARGUMENTS

Déroule les étapes suivantes, dans l'ordre, en t'arrêtant à la première erreur :

1. **État du dépôt** — lance `git status --short` et `git branch --show-current`.
   - Note la branche courante (`BRANCHE`).
   - Si `BRANCHE` est déjà `main`, saute l'étape de fusion (étapes 5 et 6).
   - S'il n'y a aucun changement, passe directement à l'étape 4 (push) puis 5.

2. **Vérifications** — `git diff --stat` pour relire l'ampleur des changements.
   Ne commite jamais de secrets (fichiers `.env`, clés d'API, identifiants). Si tu en détectes, arrête-toi et signale-le.

3. **Commit** — `git add -A` puis commit.
   - Si `$ARGUMENTS` n'est pas vide, utilise-le comme message.
   - Sinon, rédige un message court et descriptif en français, au format conventionnel
     (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `chore:`), résumant les changements réels.
   - Termine le message par la ligne de signature du projet si elle existe déjà dans l'historique.

4. **Push de la branche courante** — `git push -u origin BRANCHE`.
   Ne fais jamais de `--force`. Si le push est rejeté, tente `git pull --rebase` puis repousse.

5. **Fusion dans `main`** — `git checkout main`, puis `git pull --ff-only origin main`,
   puis `git merge --no-ff BRANCHE`.

6. **Push de `main`** — `git push origin main`. Tu **restes sur `main`** : ne reviens pas
   sur la branche de travail.

7. **En cas de conflit** à l'étape 5 : annule la fusion (`git merge --abort`), reviens sur `BRANCHE`
   (`git checkout BRANCHE`) et explique précisément les fichiers en conflit. `main` reste inchangé.
   Ne force rien.

8. **Compte rendu final** — affiche : la branche d'origine, la branche finale (`main`), le hash
   et le message du commit créé, le résultat des push, et l'état de la fusion dans `main`
   (`git log --oneline -3 main`).
