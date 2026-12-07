/* ==========================================================================
   Cliente da API do GitHub para o Painel GAZETA MINAS (100% no navegador).
   O token fica SÓ no localStorage do seu navegador. Nunca é versionado.
   ========================================================================== */
const GH = {
  API: "https://api.github.com",
  // Repositório alvo (pode ser ajustado na tela de acesso do painel):
  owner: localStorage.getItem("gm_owner") || "NicholasSaas309",
  repo:  localStorage.getItem("gm_repo")  || "gazetaminas-backup",
  branch: localStorage.getItem("gm_branch") || "main",
  workflow: "atualizar-noticias.yml",

  token() { return localStorage.getItem("gm_token") || ""; },
  temToken() { return !!this.token(); },
  salvarToken(t) { localStorage.setItem("gm_token", t.trim()); },
  salvarRepo(owner, repo, branch) {
    this.owner = owner.trim(); this.repo = repo.trim(); this.branch = (branch || "main").trim();
    localStorage.setItem("gm_owner", this.owner);
    localStorage.setItem("gm_repo", this.repo);
    localStorage.setItem("gm_branch", this.branch);
  },
  sair() { localStorage.removeItem("gm_token"); },

  headers() {
    return {
      "Authorization": "Bearer " + this.token(),
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    };
  },

  async req(metodo, caminho, corpo) {
    const r = await fetch(this.API + caminho, {
      method: metodo,
      headers: this.headers(),
      body: corpo ? JSON.stringify(corpo) : undefined
    });
    if (r.status === 204) return {};
    const dados = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = (dados && dados.message) ? dados.message : ("Erro HTTP " + r.status);
      throw new Error(msg);
    }
    return dados;
  },

  // --- base64 seguro para UTF-8 ---
  b64enc(str) { return btoa(unescape(encodeURIComponent(str))); },
  b64dec(b64) { return decodeURIComponent(escape(atob((b64 || "").replace(/\s/g, "")))); },

  // valida token + acesso ao repositório
  async validar() {
    const d = await this.req("GET", `/repos/${this.owner}/${this.repo}`);
    return d.full_name;
  },

  // lê um arquivo do repo -> { texto, sha }
  async lerArquivo(caminho) {
    const d = await this.req("GET",
      `/repos/${this.owner}/${this.repo}/contents/${caminho}?ref=${this.branch}`);
    return { texto: this.b64dec(d.content), sha: d.sha };
  },

  // grava (commit) um arquivo. sha = versão atual (ou null se for novo)
  async gravarArquivo(caminho, texto, mensagem, sha) {
    const corpo = {
      message: mensagem,
      content: this.b64enc(texto),
      branch: this.branch
    };
    if (sha) corpo.sha = sha;
    return this.req("PUT", `/repos/${this.owner}/${this.repo}/contents/${caminho}`, corpo);
  },

  // dispara o workflow de atualização (workflow_dispatch)
  async atualizarAgora() {
    return this.req("POST",
      `/repos/${this.owner}/${this.repo}/actions/workflows/${this.workflow}/dispatches`,
      { ref: this.branch });
  },

  // última execução do workflow
  async ultimaExecucao() {
    const d = await this.req("GET",
      `/repos/${this.owner}/${this.repo}/actions/workflows/${this.workflow}/runs?per_page=1`);
    return (d.workflow_runs && d.workflow_runs[0]) || null;
  }
};
window.GH = GH;
