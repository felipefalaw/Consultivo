const BACKEND_URL = "https://armazenar-production.up.railway.app";

class EmailManager {
  constructor() {
    this.initializeElements();
    this.allEmails = [];
    this.currentFilter = "todos";
    this.searchHistory = JSON.parse(localStorage.getItem("searchHistory")) || [];
    this.searchTimeout = null;

    this.assinaturaBase64 = null;
    this.assinaturaNomeArquivo = null;

    // Arrays para múltiplos arquivos
    this.anexosSelecionados = [];
    this.replyAnexosSelecionados = [];

    // Variáveis para o editor de texto
    this.currentColor = "#2d3748";
    this.isBold = false;
    this.isItalic = false;
    this.isUnderline = false;

    // Array para múltiplos destinatários
    this.destinatarios = [];

    // Controle de emails não lidos
    this.emailsNaoLidos = new Set();

    // Handlers para pesquisa
    this.handleSearchSubmit = null;
    this.handleSearchInput = null;
  }

  initializeElements() {
    this.form = document.getElementById("emailForm");
    this.messageDiv = document.getElementById("message");
    this.submitBtn = this.form?.querySelector(".cta-button");

    this.anexoInput = document.getElementById("anexo");
    this.multipleFilesContainer = document.getElementById("multipleFilesContainer");
    this.multipleFilesList = document.getElementById("multipleFilesList");
    this.fileCounter = document.getElementById("fileCounter");

    this.replyAnexoInput = document.getElementById("replyAnexo");
    this.replyMultipleFilesContainer = document.getElementById("replyMultipleFilesContainer");
    this.replyMultipleFilesList = document.getElementById("replyMultipleFilesList");
    this.replyFileCounter = document.getElementById("replyFileCounter");

    this.cadastroTab = document.getElementById("cadastroTab");
    this.listarTab = document.getElementById("listarTab");
    this.cadastroContent = document.getElementById("cadastroContent");
    this.listarContent = document.getElementById("listarContent");
    this.refreshBtn = document.getElementById("refreshBtn");
    this.emailsList = document.getElementById("emailsList");
    this.replyModal = document.getElementById("replyModal");
    this.replyAssunto = document.getElementById("replyAssunto");
    this.replyCorpo = document.getElementById("replyCorpo");
    this.replyForm = document.getElementById("replyForm");
    this.replyMessage = document.getElementById("replyMessage");
    this.closeReplyModalBtn = document.getElementById("closeReplyModal");
    this.cancelReplyBtn = document.getElementById("cancelReply");
    this.userGreeting = document.getElementById("userGreeting");
    this.emailSearch = document.getElementById("emailSearch");

    this.foldersContainer = document.getElementById("foldersContainer");
    this.foldersToggle = document.getElementById("foldersToggle");

    this.assinaturaToggle = document.getElementById("assinaturaToggle");
    this.assinaturaContent = document.getElementById("assinaturaContent");
    this.assinaturaUploadArea = document.getElementById("assinaturaUploadArea");
    this.assinaturaUpload = document.getElementById("assinaturaUpload");
    this.assinaturaPreview = document.getElementById("assinaturaPreview");
    this.assinaturaPreviewImg = document.getElementById("assinaturaPreviewImg");
    this.aplicarAssinatura = document.getElementById("aplicarAssinatura");
    this.removerAssinatura = document.getElementById("removerAssinatura");
    this.salvarAssinatura = document.getElementById("salvarAssinatura");

    this.autoAssinatura = document.getElementById("autoAssinatura");
    this.assinaturaRespostas = document.getElementById("assinaturaRespostas");

    this.replyAssinaturaToggle = document.getElementById("replyAssinaturaToggle");
    this.replyAssinaturaContent = document.getElementById("replyAssinaturaContent");
    this.replyAssinaturaPreview = document.getElementById("replyAssinaturaPreview");
    this.replyAssinaturaPreviewImg = document.getElementById("replyAssinaturaPreviewImg");
    this.replyAplicarAssinatura = document.getElementById("replyAplicarAssinatura");
    this.replyRemoverAssinatura = document.getElementById("replyRemoverAssinatura");

    this.corpoEditor = document.getElementById("corpoEditor");
    this.replyCorpoEditor = document.getElementById("replyCorpoEditor");

    this.boldBtn = document.getElementById("boldBtn");
    this.italicBtn = document.getElementById("italicBtn");
    this.underlineBtn = document.getElementById("underlineBtn");
    this.colorBtn = document.getElementById("colorBtn");
    this.colorPalette = document.getElementById("colorPalette");

    this.replyBoldBtn = document.getElementById("replyBoldBtn");
    this.replyItalicBtn = document.getElementById("replyItalicBtn");
    this.replyUnderlineBtn = document.getElementById("replyUnderlineBtn");
    this.replyColorBtn = document.getElementById("replyColorBtn");
    this.replyColorPalette = document.getElementById("replyColorPalette");

    this.destinatarioInput = document.getElementById("destinatario");
    this.addRecipientBtn = document.getElementById("addRecipientBtn");
    this.recipientsTags = document.getElementById("recipientsTags");
    this.recipientCounter = document.getElementById("recipientCounter");
    this.clearRecipientsBtn = document.getElementById("clearRecipientsBtn");
  }

  async init() {
    console.log("🚀 Inicializando EmailManager...");

    // Testar conexão primeiro
    const conexaoOk = await this.testarConexaoBackend();
    if (!conexaoOk) {
      this.showMessage("❌ Não foi possível conectar ao servidor. Verifique a conexão.", "error");
    }

    this.displayUserGreeting();
    this.setupFolders();
    this.setupEventListeners();
    this.setupSearchSystem(); // Sistema de pesquisa atualizado
    this.setupFileInputs();
    this.setupAssinaturaSystem();
    this.setupRichTextEditors();
    this.setupMultipleRecipients();
    this.carregarConfiguracoes();

    // Carregar assinatura imediatamente
    this.carregarAssinaturaSalvaImediatamente();

    this.loadEmails();
    console.log("✅ EmailManager inicializado com sucesso");

    // Verificação adicional
    setTimeout(() => {
      this.verificarAssinaturaCarregada();
      this.testarAssinatura();
    }, 500);
  }

  // Método para testar a conexão com o backend
  async testarConexaoBackend() {
    try {
      console.log("🔍 Testando conexão com o backend...");
      const response = await fetch(`${BACKEND_URL}/emails`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      console.log("📡 Status da conexão:", response.status);
      return response.ok;
    } catch (error) {
      console.error("❌ Erro na conexão:", error);
      return false;
    }
  }

  // Método para testar a assinatura
  testarAssinatura() {
    console.log("🧪 Testando assinatura...");
    console.log("Assinatura Base64:", this.assinaturaBase64 ? "✅ Disponível" : "❌ Não disponível");
    console.log("Nome do arquivo:", this.assinaturaNomeArquivo);

    // Testar previews
    const previewMain = document.getElementById('assinaturaPreviewImg');
    const previewReply = document.getElementById('replyAssinaturaPreviewImg');

    console.log("Preview principal:", previewMain ? previewMain.src : "❌ Não encontrado");
    console.log("Preview resposta:", previewReply ? previewReply.src : "❌ Não encontrado");

    // Testar botões
    console.log("Botão aplicar principal:", this.aplicarAssinatura ? this.aplicarAssinatura.disabled ? "❌ Desabilitado" : "✅ Habilitado" : "❌ Não encontrado");
    console.log("Botão aplicar resposta:", this.replyAplicarAssinatura ? this.replyAplicarAssinatura.disabled ? "❌ Desabilitado" : "✅ Habilitado" : "❌ Não encontrado");
  }

  displayUserGreeting() {
    const userLogin = localStorage.getItem("loginUsuario") || localStorage.getItem("userEmail") || "Usuário";
    if (this.userGreeting) {
      const hora = new Date().getHours();
      let saudacao = "Bom dia";
      if (hora >= 12 && hora < 18) saudacao = "Boa tarde";
      else if (hora >= 18) saudacao = "Boa noite";

      this.userGreeting.textContent = `${saudacao}, ${userLogin}!`;
    }
  }

  setupFolders() {
    if (this.foldersToggle) {
      this.foldersToggle.addEventListener("click", () => {
        if (this.foldersContainer) {
          this.foldersContainer.classList.toggle("collapsed");
          this.foldersToggle.classList.toggle("active");
        }
      });
    }

    // Event listeners para os botões de pasta
    document.querySelectorAll(".folder-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        const status = e.currentTarget.dataset.status;
        const filter = e.currentTarget.dataset.filter;

        // Remover active de todos
        document.querySelectorAll(".folder-item").forEach((f) => f.classList.remove("active"));
        e.currentTarget.classList.add("active");

        if (status) {
          this.currentFilter = status;
        } else if (filter) {
          this.currentFilter = filter;
        }

        this.filterEmailsByFolder();
      });
    });
  }

  filterEmailsByFolder() {
    const emailItems = document.querySelectorAll(".email-item");
    const hoje = new Date().toDateString();

    emailItems.forEach((item) => {
      const emailStatus = (item.dataset.status || "").toLowerCase();
      const emailId = item.dataset.emailId;
      const emailDate = item.dataset.date ? new Date(item.dataset.date).toDateString() : "";

      let shouldShow = false;

      switch (this.currentFilter) {
        case "todos":
          shouldShow = true;
          break;
        case "recebido":
        case "lido":
        case "respondido":
        case "arquivado":
          shouldShow = emailStatus === this.currentFilter;
          break;
        case "unread":
          shouldShow = this.emailsNaoLidos.has(Number.parseInt(emailId));
          break;
        case "important":
          shouldShow = item.classList.contains("email-important");
          break;
        case "today":
          shouldShow = emailDate === hoje;
          break;
        default:
          shouldShow = true;
      }

      item.style.display = shouldShow ? "flex" : "none";
    });
  }

  updateFolderCounts(emails) {
    if (!emails || !Array.isArray(emails)) return;

    const counts = {
      todos: emails.length,
      recebido: 0,
      lido: 0,
      respondido: 0,
      arquivado: 0,
      unread: 0,
      important: 0,
      today: 0,
    };

    const hoje = new Date().toDateString();

    emails.forEach((email) => {
      const status = (email.status || "").toLowerCase();
      counts[status] = (counts[status] || 0) + 1;

      if (status === "recebido") counts.unread++;
      if (email.importante) counts.important++;

      const emailDate = email.dataRecebida ? new Date(email.dataRecebida).toDateString() : "";
      if (emailDate === hoje) counts.today++;
    });

    // Atualizar badges
    Object.keys(counts).forEach((key) => {
      const badge = document.getElementById(`count${key.charAt(0).toUpperCase() + key.slice(1)}`);
      if (badge) {
        badge.textContent = counts[key];
        if (counts[key] > 0) {
          badge.classList.add("highlight");
          setTimeout(() => badge.classList.remove("highlight"), 600);
        }
      }
    });
  }

  aplicarDestaqueEmailsNaoLidos() {
    document.querySelectorAll(".email-item").forEach((item) => {
      const emailId = Number.parseInt(item.dataset.emailId);
      if (this.emailsNaoLidos.has(emailId)) {
        item.classList.add("email-nao-lido");
      } else {
        item.classList.remove("email-nao-lido");
      }
    });
  }

  switchTab(tab) {
    if (tab === "cadastro") {
      this.cadastroTab?.classList.add("active");
      this.listarTab?.classList.remove("active");
      this.cadastroContent?.classList.add("active");
      this.listarContent?.classList.remove("active");
    } else {
      this.listarTab?.classList.add("active");
      this.cadastroTab?.classList.remove("active");
      this.listarContent?.classList.add("active");
      this.cadastroContent?.classList.remove("active");
      this.loadEmails();
    }
  }

  closeReplyModal() {
    if (this.replyModal) {
      this.replyModal.classList.add("hidden");
      this.replyForm?.reset();
      this.setEditorContent("", "reply");
      this.replyAnexosSelecionados = [];
      if (this.replyMultipleFilesList) {
        this.replyMultipleFilesList.innerHTML = "";
      }
      this.updateFileCounters();
      document.body.classList.remove("modal-open");
    }
  }

  // SISTEMA DE PESQUISA ATUALIZADO
  setupSearchSystem() {
    const searchForm = document.getElementById("searchForm");
    if (!this.emailSearch || !searchForm) return;

    // Prevenir múltiplas inicializações
    searchForm.removeEventListener("submit", this.handleSearchSubmit);
    this.emailSearch.removeEventListener("input", this.handleSearchInput);

    // Handler para submit (Enter ou clique na lupa)
    this.handleSearchSubmit = (e) => {
      e.preventDefault();
      const query = this.emailSearch.value.trim();
      console.log("🔍 Pesquisa por submit:", query);
      this.filterEmails(query);
    };

    // Handler para input em tempo real
    this.handleSearchInput = (e) => {
      const query = e.target.value.trim();

      // Debounce para não sobrecarregar com muitas requisições
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        console.log("🔍 Pesquisa em tempo real:", query);
        this.filterEmails(query);
      }, 300); // 300ms de delay
    };

    // Adicionar event listeners
    searchForm.addEventListener("submit", this.handleSearchSubmit);
    this.emailSearch.addEventListener("input", this.handleSearchInput);

    // Adicionar botão de limpar pesquisa
    this.setupClearSearchButton();
  }

  setupClearSearchButton() {
    // Criar botão de limpar se não existir
    if (!document.querySelector('.clear-search')) {
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'clear-search hidden';
      clearBtn.innerHTML = '<i class="fas fa-times"></i>';
      clearBtn.title = 'Limpar pesquisa';

      clearBtn.addEventListener('click', () => {
        this.emailSearch.value = '';
        this.filterEmails('');
        clearBtn.classList.add('hidden');
      });

      // Inserir após o input
      this.emailSearch.parentNode.appendChild(clearBtn);
    }

    // Mostrar/ocultar botão de limpar
    this.emailSearch.addEventListener('input', (e) => {
      const clearBtn = document.querySelector('.clear-search');
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', !e.target.value.trim());
      }
    });
  }

  filterEmails(query) {
    if (!query || query.trim() === "") {
      this.displayEmails(this.allEmails);
      return;
    }

    const searchTerm = query.toLowerCase().trim();
    const filtered = this.allEmails.filter((email) => {
      const assunto = (email.assunto || "").toLowerCase();
      const remetente = (email.remetente || "").toLowerCase();
      const corpo = (email.corpo || "").toLowerCase();

      return assunto.includes(searchTerm) || remetente.includes(searchTerm) || corpo.includes(searchTerm);
    });

    this.displayEmails(filtered);
  }

  clearFormatting(type) {
    const editor = type === "main" ? this.corpoEditor : this.replyCorpoEditor;
    if (!editor) return;

    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const selectedText = range.toString();

      if (selectedText) {
        document.execCommand("removeFormat", false, null);
        document.execCommand("foreColor", false, "#2d3748");
      }
    }

    this.updateFormatButtons(type);
  }

  carregarAssinaturaSalvaImediatamente() {
    const assinaturaSalva = localStorage.getItem("assinaturaBase64");
    const nomeArquivo = localStorage.getItem("assinaturaNomeArquivo");

    console.log("📥 Tentando carregar assinatura do localStorage:", {
      temBase64: !!assinaturaSalva,
      temNomeArquivo: !!nomeArquivo,
      tamanhoBase64: assinaturaSalva ? assinaturaSalva.length : 0
    });

    if (assinaturaSalva && nomeArquivo) {
      this.assinaturaBase64 = assinaturaSalva;
      this.assinaturaNomeArquivo = nomeArquivo;

      // CORREÇÃO: Remover 'data:image/png;base64,' se já estiver presente
      let base64Clean = assinaturaSalva;
      if (base64Clean.startsWith('data:image')) {
        base64Clean = base64Clean.split(',')[1];
      }

      const src = `data:image/png;base64,${base64Clean}`;

      // Atualizar preview principal
      if (this.assinaturaPreviewImg) {
        this.assinaturaPreviewImg.src = src;
        this.assinaturaPreviewImg.onload = () => {
          console.log("✅ Preview principal carregado com sucesso");
        };
        this.assinaturaPreviewImg.onerror = () => {
          console.error("❌ Erro ao carregar preview principal");
        };
      }

      if (this.assinaturaPreview) {
        this.assinaturaPreview.classList.remove("hidden");
      }

      // Atualizar preview do modal de resposta
      if (this.replyAssinaturaPreviewImg) {
        this.replyAssinaturaPreviewImg.src = src;
        this.replyAssinaturaPreviewImg.onload = () => {
          console.log("✅ Preview do modal carregado com sucesso");
        };
        this.replyAssinaturaPreviewImg.onerror = () => {
          console.error("❌ Erro ao carregar preview do modal");
        };
      }

      if (this.replyAssinaturaPreview) {
        this.replyAssinaturaPreview.classList.remove("hidden");
      }

      // Habilitar botões
      const buttons = [
        this.aplicarAssinatura,
        this.removerAssinatura,
        this.salvarAssinatura,
        this.replyAplicarAssinatura,
        this.replyRemoverAssinatura
      ];

      buttons.forEach(btn => {
        if (btn) btn.disabled = false;
      });

      console.log("✅ Assinatura carregada do localStorage com sucesso!");
    } else {
      console.log("ℹ️ Nenhuma assinatura salva encontrada no localStorage");
    }
  }

  carregarConfiguracoes() {
    const autoAssinatura = localStorage.getItem("autoAssinatura") === "true";
    const assinaturaRespostas = localStorage.getItem("assinaturaRespostas") === "true";

    if (this.autoAssinatura) {
      this.autoAssinatura.checked = autoAssinatura;
    }
    if (this.assinaturaRespostas) {
      this.assinaturaRespostas.checked = assinaturaRespostas;
    }
  }

  verificarAssinaturaCarregada() {
    if (this.assinaturaBase64) {
      console.log("✅ Assinatura verificada e disponível");
    } else {
      console.log("ℹ️ Nenhuma assinatura configurada");
    }
  }

  // CORREÇÃO: Função para aplicar assinatura automática
  aplicarAssinaturaAutomaticamente(corpo, isReply) {
    const autoAssinatura = this.autoAssinatura?.checked || false;
    const assinaturaRespostas = this.assinaturaRespostas?.checked || false;

    console.log("🔧 Aplicação automática de assinatura:", {
      autoAssinatura,
      assinaturaRespostas,
      isReply,
      temAssinatura: !!this.assinaturaBase64
    });

    if (!this.assinaturaBase64) {
      console.log("ℹ️ Nenhuma assinatura disponível para aplicação automática");
      return corpo;
    }

    const deveAplicar = isReply ? assinaturaRespostas : autoAssinatura;

    if (deveAplicar) {
      console.log("✅ Aplicando assinatura automaticamente");

      // CORREÇÃO: Garantir que o base64 está limpo
      let base64Clean = this.assinaturaBase64;
      if (base64Clean.startsWith('data:image')) {
        base64Clean = base64Clean.split(',')[1];
      }

      const assinaturaHTML = `
        <div class="assinatura-separator" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e2e8f0;"></div>
        <div class="email-signature-img" style="margin-top: 15px;">
          <img src="data:image/png;base64,${base64Clean}"
               alt="Assinatura Digital"
               style="max-width: 300px; height: auto; display: block;">
        </div>
      `;

      return corpo + assinaturaHTML;
    } else {
      console.log("ℹ️ Assinatura automática desativada para este tipo de email");
    }

    return corpo;
  }

  ordenarEmailsPorData(emails) {
    if (!emails || !Array.isArray(emails)) return [];

    return emails.sort((a, b) => {
      const dataA = new Date(a.dataRecebida || a.dataEnvio || 0);
      const dataB = new Date(b.dataRecebida || b.dataEnvio || 0);
      return dataB - dataA;
    });
  }

  identificarEmailsNaoLidos(emails) {
    this.emailsNaoLidos.clear();

    emails.forEach((email) => {
      const status = (email.status || "").toLowerCase();
      if (status === "recebido") {
        this.emailsNaoLidos.add(email.id);
      }
    });

    console.log(`📧 ${this.emailsNaoLidos.size} email(s) não lido(s) identificado(s)`);
  }

  setupMultipleRecipients() {
    console.log("Configurando sistema de múltiplos destinatários...");

    if (this.addRecipientBtn) {
      this.addRecipientBtn.addEventListener("click", () => this.addRecipient());
    }

    if (this.clearRecipientsBtn) {
      this.clearRecipientsBtn.addEventListener("click", () => this.clearRecipients());
    }

    if (this.destinatarioInput) {
      this.destinatarioInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this.addRecipient();
        }
      });

      this.destinatarioInput.addEventListener("input", () => {
        this.validateEmailInput();
      });

      this.destinatarioInput.addEventListener("keyup", (e) => {
        if (e.key === "," || e.key === ";") {
          e.preventDefault();
          this.addRecipient();
        }
      });
    }

    this.updateRecipientCounter();
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validateEmailInput() {
    const email = this.destinatarioInput.value.trim().replace(/[,;]$/, "");

    if (email === "") {
      this.destinatarioInput.classList.remove("valid", "invalid");
      this.addRecipientBtn.disabled = true;
      return;
    }

    const emails = email
      .split(/[,;]/)
      .map((e) => e.trim())
      .filter((e) => e);

    if (emails.length > 1) {
      const allValid = emails.every((e) => this.validateEmail(e));
      const anyDuplicate = emails.some((e) =>
        this.destinatarios.some((recipient) => recipient.email.toLowerCase() === e.toLowerCase()),
      );

      if (allValid && !anyDuplicate) {
        this.destinatarioInput.classList.add("valid");
        this.destinatarioInput.classList.remove("invalid");
        this.addRecipientBtn.disabled = false;
      } else {
        this.destinatarioInput.classList.add("invalid");
        this.destinatarioInput.classList.remove("valid");
        this.addRecipientBtn.disabled = true;
      }
    } else {
      const isValid = this.validateEmail(email);
      const isDuplicate = this.destinatarios.some((recipient) => recipient.email.toLowerCase() === email.toLowerCase());

      if (isValid && !isDuplicate) {
        this.destinatarioInput.classList.add("valid");
        this.destinatarioInput.classList.remove("invalid");
        this.addRecipientBtn.disabled = false;
      } else {
        this.destinatarioInput.classList.add("invalid");
        this.destinatarioInput.classList.remove("valid");
        this.addRecipientBtn.disabled = true;
      }
    }
  }

  addRecipient() {
    const emailInput = this.destinatarioInput.value.trim().replace(/[,;]$/, "");

    if (!emailInput) {
      this.showMessage("Por favor, digite um email", "error");
      return;
    }

    const emails = emailInput
      .split(/[,;]/)
      .map((e) => e.trim())
      .filter((e) => e);

    if (emails.length > 1) {
      let addedCount = 0;
      let errorCount = 0;

      emails.forEach((email) => {
        if (this.validateEmail(email)) {
          if (!this.destinatarios.some((recipient) => recipient.email.toLowerCase() === email.toLowerCase())) {
            const recipient = {
              id: Date.now() + Math.random(),
              email: email,
              addedAt: new Date().toISOString(),
            };

            this.destinatarios.push(recipient);
            this.addRecipientTag(recipient);
            addedCount++;
          } else {
            errorCount++;
          }
        } else {
          errorCount++;
        }
      });

      this.destinatarioInput.value = "";
      this.destinatarioInput.classList.remove("valid", "invalid");
      this.addRecipientBtn.disabled = true;

      this.updateRecipientCounter();

      let message = `${addedCount} destinatário(s) adicionado(s)`;
      if (errorCount > 0) {
        message += `, ${errorCount} email(s) ignorado(s) (inválidos ou duplicados)`;
      }
      this.showMessage(message, addedCount > 0 ? "success" : "warning");
    } else {
      const email = emails[0];

      if (!this.validateEmail(email)) {
        this.showMessage("Por favor, digite um email válido", "error");
        return;
      }

      if (this.destinatarios.some((recipient) => recipient.email.toLowerCase() === email.toLowerCase())) {
        this.showMessage("Este email já foi adicionado", "error");
        return;
      }

      const recipient = {
        id: Date.now() + Math.random(),
        email: email,
        addedAt: new Date().toISOString(),
      };

      this.destinatarios.push(recipient);
      this.addRecipientTag(recipient);
      this.destinatarioInput.value = "";
      this.destinatarioInput.classList.remove("valid", "invalid");
      this.addRecipientBtn.disabled = true;
      this.updateRecipientCounter();
      this.showMessage(`Destinatário adicionado: ${email}`, "success");
    }
  }

  addRecipientTag(recipient) {
    if (!this.recipientsTags) return;

    const tag = document.createElement("div");
    tag.className = "recipient-tag";
    tag.dataset.recipientId = recipient.id;

    tag.innerHTML = `
            <span>${this.escapeHtml(recipient.email)}</span>
            <button type="button" class="remove-recipient" onclick="emailManager.removeRecipient('${recipient.id}')">
                <i class="fas fa-times"></i>
            </button>
        `;

    this.recipientsTags.appendChild(tag);
  }

  removeRecipient(recipientId) {
    const recipientIndex = this.destinatarios.findIndex((r) => r.id == recipientId);

    if (recipientIndex !== -1) {
      const removedRecipient = this.destinatarios.splice(recipientIndex, 1)[0];

      const tag = this.recipientsTags.querySelector(`[data-recipient-id="${recipientId}"]`);
      if (tag) {
        tag.style.animation = "slideIn 0.2s ease reverse";
        setTimeout(() => tag.remove(), 200);
      }

      this.updateRecipientCounter();

      this.showMessage(`Destinatário removido: ${removedRecipient.email}`, "success");
    }
  }

  updateRecipientCounter() {
    if (this.recipientCounter) {
      this.recipientCounter.textContent = this.destinatarios.length;
      this.recipientCounter.style.display = this.destinatarios.length > 0 ? "inline-block" : "none";
    }

    if (this.clearRecipientsBtn) {
      this.clearRecipientsBtn.style.display = this.destinatarios.length > 0 ? "block" : "none";
    }
  }

  clearRecipients() {
    if (this.destinatarios.length === 0) {
      this.showMessage("Nenhum destinatário para remover", "info");
      return;
    }

    const count = this.destinatarios.length;
    this.destinatarios = [];

    if (this.recipientsTags) {
      this.recipientsTags.innerHTML = "";
    }

    this.updateRecipientCounter();

    if (this.destinatarioInput) {
      this.destinatarioInput.value = "";
      this.destinatarioInput.classList.remove("valid", "invalid");
    }

    this.showMessage(`${count} destinatário(s) removido(s)`, "success");
  }

  getDestinatariosParaEnvio() {
    return this.destinatarios.map((r) => r.email);
  }

  setupRichTextEditors() {
    console.log("Configurando editores de texto rico...");

    if (this.corpoEditor) {
      this.setupEditor(this.corpoEditor, "main");
    }

    if (this.replyCorpoEditor) {
      this.setupEditor(this.replyCorpoEditor, "reply");
    }

    this.setupColorPalettes();
  }

  setupEditor(editorElement, type) {
    editorElement.addEventListener("input", () => {
      this.updateFormatButtons(type);
    });

    editorElement.addEventListener("click", () => {
      this.updateFormatButtons(type);
    });

    editorElement.addEventListener("keyup", () => {
      this.updateFormatButtons(type);
    });

    editorElement.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        document.execCommand("insertText", false, "\t");
      }
    });
  }

  setupColorPalettes() {
    const colors = [
      "#2d3748",
      "#4a5568",
      "#718096",
      "#e53e3e",
      "#dd6b20",
      "#d69e2e",
      "#38a169",
      "#319795",
      "#3182ce",
      "#805ad5",
      "#d53f8c",
    ];

    if (this.colorPalette) {
      this.colorPalette.innerHTML = colors
        .map((color) => `<div class="color-option" data-color="${color}" style="background: ${color}"></div>`)
        .join("");
    }

    if (this.replyColorPalette) {
      this.replyColorPalette.innerHTML = colors
        .map((color) => `<div class="color-option" data-color="${color}" style="background: ${color}"></div>`)
        .join("");
    }

    this.setupColorEvents(this.colorPalette, "main");
    this.setupColorEvents(this.replyColorPalette, "reply");
  }

  setupColorEvents(paletteElement, type) {
    if (!paletteElement) return;

    paletteElement.addEventListener("click", (e) => {
      const colorOption = e.target.closest(".color-option");
      if (colorOption) {
        const color = colorOption.dataset.color;
        this.applyColor(color, type);

        const colorBtn = type === "main" ? this.colorBtn : this.replyColorBtn;
        if (colorBtn) {
          const preview = colorBtn.querySelector(".color-preview");
          if (preview) preview.style.background = color;
        }

        this.hideColorPalette(type);
      }
    });
  }

  applyFormat(command, value = null, type) {
    const editor = type === "main" ? this.corpoEditor : this.replyCorpoEditor;
    if (!editor) return;

    editor.focus();

    try {
      if (command === "styleWithCSS") {
        document.execCommand(command, false, true);
      } else if (value) {
        document.execCommand(command, false, value);
      } else {
        document.execCommand(command, false, null);
      }

      this.updateFormatButtons(type);
      editor.focus();
    } catch (error) {
      console.error("Erro ao aplicar formatação:", error);
    }
  }

  applyColor(color, type) {
    this.applyFormat("styleWithCSS", null, type);
    this.applyFormat("foreColor", color, type);
    this.currentColor = color;
  }

  updateFormatButtons(type) {
    const isReply = type === "reply";
    const editor = isReply ? this.replyCorpoEditor : this.corpoEditor;

    if (!editor) return;

    try {
      const isBold = document.queryCommandState("bold");
      const isItalic = document.queryCommandState("italic");
      const isUnderline = document.queryCommandState("underline");

      if (!isReply) {
        if (this.boldBtn) this.boldBtn.classList.toggle("active", isBold);
        if (this.italicBtn) this.italicBtn.classList.toggle("active", isItalic);
        if (this.underlineBtn) this.underlineBtn.classList.toggle("active", isUnderline);
      } else {
        if (this.replyBoldBtn) this.replyBoldBtn.classList.toggle("active", isBold);
        if (this.replyItalicBtn) this.replyItalicBtn.classList.toggle("active", isItalic);
        if (this.replyUnderlineBtn) this.replyUnderlineBtn.classList.toggle("active", isUnderline);
      }
    } catch (error) {
      console.error("Erro ao atualizar botões de formatação:", error);
    }
  }

  toggleColorPalette(type) {
    const palette = type === "main" ? this.colorPalette : this.replyColorPalette;
    if (palette) {
      palette.classList.toggle("active");

      if (type === "main" && this.replyColorPalette) {
        this.replyColorPalette.classList.remove("active");
      } else if (type === "reply" && this.colorPalette) {
        this.colorPalette.classList.remove("active");
      }
    }
  }

  hideColorPalette(type) {
    const palette = type === "main" ? this.colorPalette : this.replyColorPalette;
    if (palette) {
      palette.classList.remove("active");
    }
  }

  getEditorContent(type) {
    const editor = type === "main" ? this.corpoEditor : this.replyCorpoEditor;
    return editor ? editor.innerHTML : "";
  }

  setEditorContent(content, type) {
    const editor = type === "main" ? this.corpoEditor : this.replyCorpoEditor;
    if (editor) {
      editor.innerHTML = content;
    }
  }

  setupFileInputs() {
    console.log("Configurando inputs de múltiplos arquivos...");

    if (this.anexoInput) {
      this.anexoInput.addEventListener("change", (e) => this.handleMultipleFileSelect(e, "main"));
    }

    if (this.replyAnexoInput) {
      this.replyAnexoInput.addEventListener("change", (e) => this.handleMultipleFileSelect(e, "reply"));
    }

    this.updateFileCounters();
  }

  async handleMultipleFileSelect(event, type) {
    const files = Array.from(event.target.files);
    const isReply = type === "reply";

    console.log(
      `${files.length} arquivo(s) selecionado(s) para ${type}:`,
      files.map((f) => f.name),
    );

    if (files.length === 0) return;

    const totalSize = files.reduce((total, file) => total + file.size, 0);
    if (totalSize > 20 * 1024 * 1024) {
      this.showMessage("Tamanho total dos arquivos excede 20MB", "error");
      return;
    }

    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        this.showMessage(`Arquivo "${file.name}" muito grande. Tamanho máximo: 10MB`, "error");
        return;
      }
    }

    for (const file of files) {
      await this.processFile(file, type);
    }

    this.updateFileCounters();

    event.target.value = "";

    this.showMessage(`${files.length} arquivo(s) adicionado(s) com sucesso!`, "success");
  }

  async processFile(file, type) {
    const isReply = type === "reply";
    const fileList = isReply ? this.replyAnexosSelecionados : this.anexosSelecionados;
    const filesListElement = isReply ? this.replyMultipleFilesList : this.multipleFilesList;

    try {
      if (!filesListElement) {
        throw new Error(`Elemento da lista de arquivos não encontrado`);
      }

      const base64 = await this.fileToBase64(file);

      const fileData = {
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        base64: base64,
        uploadDate: new Date().toISOString(),
      };

      fileList.push(fileData);

      this.addFileToList(fileData, filesListElement, type);

      console.log(`Arquivo processado: ${file.name} (${file.size} bytes)`);
    } catch (error) {
      console.error(`Erro ao processar arquivo ${file.name}:`, error);
      this.showMessage(`Erro ao processar arquivo ${file.name}: ${error.message}`, "error");
    }
  }

  addFileToList(fileData, listElement, type) {
    const fileItem = document.createElement("div");
    fileItem.className = "file-item";
    fileItem.dataset.fileId = fileData.id;

    const iconClass = this.getFileIcon(fileData.type, fileData.name);

    fileItem.innerHTML = `
      <div class="file-item-icon">
        <i class="${iconClass}"></i>
      </div>
      <div class="file-item-info">
        <div class="file-item-name">${this.escapeHtml(fileData.name)}</div>
        <div class="file-item-size">${this.formatFileSize(fileData.size)}</div>
      </div>
      <div class="file-item-actions">
        <button type="button" class="remove-file-item" onclick="emailManager.removeFile('${fileData.id}', '${type}')">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;

    listElement.appendChild(fileItem);
  }

  removeFile(fileId, type) {
    const isReply = type === "reply";
    const fileList = isReply ? this.replyAnexosSelecionados : this.anexosSelecionados;
    const filesListElement = isReply ? this.replyMultipleFilesList : this.multipleFilesList;

    const fileIndex = fileList.findIndex((f) => f.id == fileId);

    if (fileIndex !== -1) {
      const removedFile = fileList.splice(fileIndex, 1)[0];

      const fileItem = filesListElement.querySelector(`[data-file-id="${fileId}"]`);
      if (fileItem) {
        fileItem.remove();
      }

      this.updateFileCounters();

      this.showMessage(`Arquivo removido: ${removedFile.name}`, "success");
    }
  }

  clearAllFiles(type) {
    const isReply = type === "reply";
    const fileList = isReply ? this.replyAnexosSelecionados : this.anexosSelecionados;
    const filesListElement = isReply ? this.replyMultipleFilesList : this.multipleFilesList;

    if (fileList.length === 0) {
      this.showMessage("Nenhum arquivo para remover", "info");
      return;
    }

    const count = fileList.length;

    if (isReply) {
      this.replyAnexosSelecionados = [];
    } else {
      this.anexosSelecionados = [];
    }

    if (filesListElement) {
      filesListElement.innerHTML = "";
    }

    this.updateFileCounters();

    this.showMessage(`${count} arquivo(s) removido(s)`, "success");
  }

  updateFileCounters() {
    if (this.fileCounter) {
      this.fileCounter.textContent = this.anexosSelecionados.length;
      this.fileCounter.classList.toggle("hidden", this.anexosSelecionados.length === 0);
    }

    if (this.replyFileCounter) {
      this.replyFileCounter.textContent = this.replyAnexosSelecionados.length;
      this.replyFileCounter.classList.toggle("hidden", this.replyAnexosSelecionados.length === 0);
    }

    if (this.multipleFilesContainer) {
      this.multipleFilesContainer.style.display = this.anexosSelecionados.length > 0 ? "block" : "none";
    }

    if (this.replyMultipleFilesContainer) {
      this.replyMultipleFilesContainer.style.display = this.replyAnexosSelecionados.length > 0 ? "block" : "none";
    }
  }

  // FUNÇÃO CORRIGIDA PARA ANEXOS - ENVIAR APENAS O PRIMEIRO ANEXO (conforme estrutura do backend)
  getAnexosData(fileList) {
    if (!fileList || fileList.length === 0) {
      return {
        anexoNome: null,
        anexoConteudo: null
      };
    }

    console.log("📎 Preparando anexos para envio:", fileList.length, "arquivo(s)");

    // CORREÇÃO: Pegar apenas o primeiro anexo (conforme estrutura do backend)
    const primeiroAnexo = fileList[0];

    // Garantir que o base64 está limpo
    let base64Clean = primeiroAnexo.base64;
    if (base64Clean.startsWith('data:')) {
      base64Clean = base64Clean.split(',')[1];
    }

    const anexoData = {
      anexoNome: primeiroAnexo.name,
      anexoConteudo: base64Clean // Usar base64 limpo
    };

    console.log("✅ Anexo preparado para salvar no banco:", {
      nome: primeiroAnexo.name,
      tamanho: this.formatFileSize(primeiroAnexo.size),
      base64Length: base64Clean ? base64Clean.length : 0,
      temConteudo: !!base64Clean
    });

    return anexoData;
  }

  // FUNÇÃO PARA DEBUG DE ANEXOS
  debugAnexos() {
    console.log("🔍 Debug de anexos:");
    console.log("Anexos selecionados:", this.anexosSelecionados);

    this.anexosSelecionados.forEach((anexo, index) => {
      console.log(`Anexo ${index + 1}:`, {
        nome: anexo.name,
        tamanho: anexo.size,
        tipo: anexo.type,
        base64: anexo.base64 ? `[BASE64: ${anexo.base64.length} caracteres]` : 'N/A',
        temConteudo: !!anexo.base64
      });
    });
  }

  setupAssinaturaSystem() {
    console.log("⚙️ Configurando sistema de assinatura...");

    if (this.assinaturaToggle) {
      this.assinaturaToggle.addEventListener("click", () => {
        this.assinaturaContent.classList.toggle("active");
        const isActive = this.assinaturaContent.classList.contains("active");
        this.assinaturaToggle.innerHTML = isActive
          ? '<i class="fas fa-chevron-up"></i><span>Ocultar</span>'
          : '<i class="fas fa-chevron-down"></i><span>Mostrar</span>';
      });
    }

    if (this.replyAssinaturaToggle) {
      this.replyAssinaturaToggle.addEventListener("click", () => {
        this.replyAssinaturaContent.classList.toggle("active");
        const isActive = this.replyAssinaturaContent.classList.contains("active");
        this.replyAssinaturaToggle.innerHTML = isActive
          ? '<i class="fas fa-chevron-up"></i><span>Ocultar</span>'
          : '<i class="fas fa-chevron-down"></i><span>Mostrar</span>';
      });
    }

    if (this.assinaturaUploadArea) {
      this.assinaturaUploadArea.addEventListener("click", () => {
        this.assinaturaUpload?.click();
      });
    }

    if (this.assinaturaUpload) {
      this.assinaturaUpload.addEventListener("change", (e) => this.handleAssinaturaUpload(e));
    }

    if (this.aplicarAssinatura) {
      this.aplicarAssinatura.addEventListener("click", () => this.aplicarAssinaturaNoEditor("main"));
    }

    if (this.removerAssinatura) {
      this.removerAssinatura.addEventListener("click", () => this.removerAssinaturaDoEditor("main"));
    }

    if (this.salvarAssinatura) {
      this.salvarAssinatura.addEventListener("click", () => this.salvarAssinaturaNoLocalStorage());
    }

    if (this.replyAplicarAssinatura) {
      this.replyAplicarAssinatura.addEventListener("click", () => this.aplicarAssinaturaNoEditor("reply"));
    }

    if (this.replyRemoverAssinatura) {
      this.replyRemoverAssinatura.addEventListener("click", () => this.removerAssinaturaDoEditor("reply"));
    }

    if (this.autoAssinatura) {
      this.autoAssinatura.addEventListener("change", () => {
        localStorage.setItem("autoAssinatura", this.autoAssinatura.checked);
      });
    }

    if (this.assinaturaRespostas) {
      this.assinaturaRespostas.addEventListener("change", () => {
        localStorage.setItem("assinaturaRespostas", this.assinaturaRespostas.checked);
      });
    }

    this.carregarAssinaturaSalvaImediatamente();
  }

  async handleAssinaturaUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      this.showMessage("Por favor, selecione uma imagem válida", "error");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      this.showMessage("Imagem muito grande. Tamanho máximo: 2MB", "error");
      return;
    }

    try {
      const base64 = await this.fileToBase64(file);
      this.assinaturaBase64 = base64;
      this.assinaturaNomeArquivo = file.name;

      // Atualizar previews
      if (this.assinaturaPreviewImg) {
        this.assinaturaPreviewImg.src = `data:image/png;base64,${base64}`;
      }
      if (this.assinaturaPreview) {
        this.assinaturaPreview.classList.remove("hidden");
      }

      if (this.replyAssinaturaPreviewImg) {
        this.replyAssinaturaPreviewImg.src = `data:image/png;base64,${base64}`;
      }
      if (this.replyAssinaturaPreview) {
        this.replyAssinaturaPreview.classList.remove("hidden");
      }

      // Habilitar botões
      if (this.aplicarAssinatura) this.aplicarAssinatura.disabled = false;
      if (this.removerAssinatura) this.removerAssinatura.disabled = false;
      if (this.salvarAssinatura) this.salvarAssinatura.disabled = false;
      if (this.replyAplicarAssinatura) this.replyAplicarAssinatura.disabled = false;
      if (this.replyRemoverAssinatura) this.replyRemoverAssinatura.disabled = false;

      this.showMessage("Assinatura carregada com sucesso!", "success");
      console.log("✅ Nova assinatura carregada:", file.name);
    } catch (error) {
      console.error("Erro ao carregar assinatura:", error);
      this.showMessage("Erro ao carregar assinatura", "error");
    }
  }

  aplicarAssinaturaNoEditor(type) {
    if (!this.assinaturaBase64) {
      this.showMessage("Nenhuma assinatura carregada", "error");
      return;
    }

    const editor = type === "main" ? this.corpoEditor : this.replyCorpoEditor;
    if (!editor) return;

    // Limpar assinatura existente primeiro
    this.removerAssinaturaDoEditor(type);

    // CORREÇÃO: Garantir que o base64 está limpo
    let base64Clean = this.assinaturaBase64;
    if (base64Clean.startsWith('data:image')) {
      base64Clean = base64Clean.split(',')[1];
    }

    const assinaturaHTML = `
      <div class="assinatura-separator" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e2e8f0;"></div>
      <div class="email-signature-img" style="margin-top: 15px;">
        <img src="data:image/png;base64,${base64Clean}"
             alt="Assinatura Digital"
             style="max-width: 300px; height: auto; display: block;">
      </div>
    `;

    // Inserir no final do editor
    editor.innerHTML += assinaturaHTML;

    // Focar no editor após inserir
    editor.focus();

    // Scroll para a assinatura
    const signatureElement = editor.querySelector('.email-signature-img');
    if (signatureElement) {
      signatureElement.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }

    this.showMessage("Assinatura aplicada com sucesso!", "success");
    console.log(`✅ Assinatura aplicada no editor: ${type}`);
  }

  removerAssinaturaDoEditor(type) {
    const editor = type === "main" ? this.corpoEditor : this.replyCorpoEditor;
    if (!editor) return;

    const separator = editor.querySelector(".assinatura-separator");
    const signature = editor.querySelector(".email-signature-img");

    if (separator) separator.remove();
    if (signature) signature.remove();

    this.showMessage("Assinatura removida!", "success");
    console.log(`✅ Assinatura removida do editor: ${type}`);
  }

  salvarAssinaturaNoLocalStorage() {
    if (!this.assinaturaBase64) {
      this.showMessage("Nenhuma assinatura para salvar", "error");
      return;
    }

    localStorage.setItem("assinaturaBase64", this.assinaturaBase64);
    localStorage.setItem("assinaturaNomeArquivo", this.assinaturaNomeArquivo);

    this.showMessage("Assinatura salva com sucesso!", "success");
    console.log("✅ Assinatura salva no localStorage");
  }

  setupEventListeners() {
    if (this.form) this.form.addEventListener("submit", (e) => this.handleFormSubmit(e));
    if (this.cadastroTab) this.cadastroTab.addEventListener("click", () => this.switchTab("cadastro"));
    if (this.listarTab) this.listarTab.addEventListener("click", () => this.switchTab("listar"));
    if (this.refreshBtn) this.refreshBtn.addEventListener("click", () => this.loadEmails());
    if (this.closeReplyModalBtn) this.closeReplyModalBtn.addEventListener("click", () => this.closeReplyModal());
    if (this.cancelReplyBtn) this.cancelReplyBtn.addEventListener("click", () => this.closeReplyModal());
    if (this.replyForm) this.replyForm.addEventListener("submit", (e) => this.handleReplySubmit(e));
  }

  // FUNÇÃO PRINCIPAL CORRIGIDA PARA ENVIO DE EMAILS COM ANEXOS
  async handleFormSubmit(e) {
    e.preventDefault();
    const userLogin = localStorage.getItem("loginUsuario") || localStorage.getItem("userEmail");

    if (!userLogin) {
      this.showMessage("Usuário não identificado. Faça login novamente.", "error");
      return;
    }

    // Validação de destinatários
    const destinatariosList = this.getDestinatariosParaEnvio();
    if (destinatariosList.length === 0) {
      this.showMessage("Por favor, adicione pelo menos um destinatário", "error");
      return;
    }

    // Validação de assunto
    const assunto = document.getElementById('assunto').value.trim();
    if (!assunto) {
      this.showMessage("Por favor, insira um assunto", "error");
      return;
    }

    // CORREÇÃO: Usar a nova função getAnexosData
    const anexoData = this.getAnexosData(this.anexosSelecionados);
    console.log(`📤 Enviando anexo:`, anexoData);

    let corpoComAssinatura = this.getEditorContent("main") || "";
    // CORREÇÃO: Chamar a função corrigida de assinatura automática
    corpoComAssinatura = this.aplicarAssinaturaAutomaticamente(corpoComAssinatura, false);

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    this.setSubmitButtonState(true);

    try {
      for (const destinatario of destinatariosList) {
        try {
          // CORREÇÃO: Enviar dados na estrutura que o backend espera
          const emailData = {
            assunto: assunto,
            remetente: userLogin,
            destinatario: destinatario,
            status: "RECEBIDO",
            corpo: corpoComAssinatura,
            dataRecebida: new Date().toISOString(),
            // CORREÇÃO: Enviar campos individuais conforme entidade JPA
            anexoNome: anexoData.anexoNome,
            anexoConteudo: anexoData.anexoConteudo,
            formato: "html",
          };

          console.log(`📨 Enviando email para: ${destinatario}`, {
            assunto: emailData.assunto,
            remetente: emailData.remetente,
            destinatario: emailData.destinatario,
            corpoLength: emailData.corpo.length,
            anexoNome: emailData.anexoNome,
            temAnexoConteudo: !!emailData.anexoConteudo
          });

          const response = await fetch(`${BACKEND_URL}/emails`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify(emailData),
          });

          console.log(`📊 Resposta do servidor para ${destinatario}:`, response.status);

          if (response.ok) {
            const responseData = await response.json();
            console.log(`✅ Email enviado com sucesso para: ${destinatario}`, responseData);

            // VERIFICAR SE O ANEXO FOI SALVO
            if (responseData.anexoNome) {
              console.log(`✅ Anexo salvo no banco: ${responseData.anexoNome}`);
            } else {
              console.log(`ℹ️ Email salvo sem anexo`);
            }

            successCount++;
          } else {
            const errorText = await response.text();
            console.error(`❌ Erro ao enviar para ${destinatario}:`, response.status, errorText);
            errors.push(`${destinatario}: ${errorText}`);
            errorCount++;
          }
        } catch (error) {
          console.error(`❌ Erro de rede para ${destinatario}:`, error);
          errors.push(`${destinatario}: ${error.message}`);
          errorCount++;
        }
      }

      // Exibir resultados
      if (successCount > 0) {
        let message = `✅ ${successCount} email(s) enviado(s) com sucesso!`;
        if (anexoData.anexoNome) {
          message += ` 📎 Anexo "${anexoData.anexoNome}" incluído.`;
        }
        if (errorCount > 0) {
          message += ` ❌ ${errorCount} falha(s).`;
          console.error("Erros detalhados:", errors);
        }
        this.showMessage(message, "success");

        // Limpar formulário apenas se algum email foi enviado com sucesso
        this.limparFormularioAposEnvio();

        // Recarregar lista de emails
        await this.loadEmails();
        this.switchTab("listar");
      } else {
        this.showMessage(`❌ Falha ao enviar todos os emails. Detalhes: ${errors.join('; ')}`, "error");
      }

    } catch (error) {
      console.error("❌ Erro geral no envio:", error);
      this.showMessage(`Erro geral: ${error.message}`, "error");
    } finally {
      this.setSubmitButtonState(false);
    }
  }

  // FUNÇÃO PARA LIMPAR FORMULÁRIO APÓS ENVIO BEM-SUCEDIDO
  limparFormularioAposEnvio() {
    // Limpar formulário
    if (this.form) {
      this.form.reset();
    }

    // Limpar editor
    this.setEditorContent("", "main");

    // Limpar anexos
    this.anexosSelecionados = [];
    if (this.multipleFilesList) {
      this.multipleFilesList.innerHTML = "";
    }

    // Limpar destinatários
    this.clearRecipients();

    // Atualizar contadores
    this.updateFileCounters();

    console.log("🧹 Formulário limpo após envio bem-sucedido");
  }

  async loadEmails() {
    if (!this.refreshBtn || !this.emailsList) {
      console.error("❌ Elementos necessários não encontrados!");
      return;
    }

    this.setLoadingState(true);
    console.log("🔄 Carregando emails...");

    try {
      const userLogin = localStorage.getItem("loginUsuario") || localStorage.getItem("userEmail");
      if (!userLogin) {
        throw new Error("Usuário não identificado. Faça login novamente.");
      }

      const response = await fetch(`${BACKEND_URL}/api/auth/emails/usuario?login=${encodeURIComponent(userLogin)}`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });

      console.log("📡 Resposta do servidor:", response.status);

      if (response.status === 204) {
        console.log("📭 Nenhum email encontrado (204)");
        this.displayEmails([]);
        return;
      }

      if (response.ok) {
        const emails = await response.json();
        console.log("✅ Emails recebidos:", emails.length);

        if (!Array.isArray(emails)) {
          console.warn("⚠️ Resposta não é um array:", emails);
          this.displayEmails([]);
          return;
        }

        // VERIFICAR SE OS EMAILS TEM ANEXOS SALVOS
        emails.forEach((email, index) => {
          if (email.anexoNome) {
            console.log(`📎 Email ${index + 1} tem anexo salvo no banco: ${email.anexoNome}`);
          }
        });

        const emailsOrdenados = this.ordenarEmailsPorData(emails);
        console.log("📊 Emails ordenados:", emailsOrdenados.length);

        this.identificarEmailsNaoLidos(emailsOrdenados);

        this.displayEmails(emailsOrdenados);
      } else {
        const errorText = await response.text();
        console.error("❌ Erro na resposta:", response.status, errorText);
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error("❌ Erro ao carregar emails:", error);
      this.showErrorInEmailList(error.message);
    } finally {
      this.setLoadingState(false);
    }
  }

  setLoadingState(loading) {
    if (!this.refreshBtn) return;

    this.refreshBtn.disabled = loading;
    this.refreshBtn.innerHTML = loading
      ? '<i class="fas fa-spinner fa-spin"></i><span>Carregando...</span>'
      : '<i class="fas fa-sync-alt"></i><span>Atualizar</span>';
  }

  displayEmails(emails) {
    this.allEmails = emails;

    if (!this.emailsList) {
      console.error("❌ Elemento emailsList não encontrado!");
      return;
    }

    console.log("📨 Exibindo", emails.length, "emails");

    if (!emails || emails.length === 0) {
      this.showNoEmailsMessage();
      this.updateFolderCounts([]);
      return;
    }

    try {
      this.emailsList.innerHTML = "";

      const emailsHTML = this.generateEmailsHTML(emails);
      console.log("✅ HTML gerado com sucesso, tamanho:", emailsHTML.length);

      this.emailsList.innerHTML = emailsHTML;
      this.updateFolderCounts(emails);
      this.attachEmailEventListeners();
      this.filterEmailsByFolder();

      this.aplicarDestaqueEmailsNaoLidos();

      console.log("✅ Emails exibidos com sucesso!");
    } catch (error) {
      console.error("❌ Erro ao exibir emails:", error);
      this.showErrorInEmailList("Erro ao carregar lista de emails: " + error.message);
    }
  }

  generateEmailsHTML(emails) {
    if (!emails || emails.length === 0) {
      return "";
    }

    const emailsHTML = emails
      .map((email) => {
        const dataFormatada = this.formatarData(email.dataRecebida);
        const hasAnexo = email.anexoNome && email.anexoConteudo;
        const anexoIcon = hasAnexo ? `<i class="fas fa-paperclip anexo-indicator"></i>` : "";

        const corpoPreview = email.corpo ? this.stripHtml(email.corpo).substring(0, 100) + "..." : "Sem conteúdo";

        const anexoHTML = hasAnexo
          ? `
                    <button class="download-btn"
                            data-filename="${this.escapeHtml(email.anexoNome)}"
                            data-conteudo="${email.anexoConteudo}">
                        <i class="fas fa-download"></i>
                        <span>${this.escapeHtml(email.anexoNome)}</span>
                    </button>
                `
          : "";

        return `
            <div class="email-item" data-email-id="${email.id}" data-status="${(email.status || "").toLowerCase()}" data-date="${email.dataRecebida || ""}">
                <div class="email-summary" onclick="emailManager.toggleEmailDetail(${email.id})">
                    <div class="email-summary-header">
                        <div class="email-summary-left">
                            <div class="email-sender">
                                <i class="fas fa-user"></i>
                                <strong>${this.escapeHtml(email.remetente || "Desconhecido")}</strong>
                            </div>
                            <div class="email-subject-container">
                                <h3 class="email-subject">${this.escapeHtml(email.assunto || "(Sem assunto)")}</h3>
                                ${anexoIcon}
                            </div>
                            <p class="email-preview">${this.escapeHtml(corpoPreview)}</p>
                        </div>
                        <div class="email-summary-right">
                            <span class="email-date">${dataFormatada}</span>
                            <i class="fas fa-chevron-down expand-icon"></i>
                        </div>
                    </div>
                </div>

                <div class="email-detail" style="display: none;">
                    <div class="email-meta">
                        <div class="meta-item">
                            <i class="fas fa-user"></i>
                            <strong>De:</strong>
                            <span>${this.escapeHtml(email.remetente || "Desconhecido")}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-envelope"></i>
                            <strong>Para:</strong>
                            <span>${this.escapeHtml(email.destinatario || "Desconhecido")}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-calendar"></i>
                            <strong>Data:</strong>
                            <span>${dataFormatada}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-info-circle"></i>
                            <strong>Status:</strong>
                            <span>${this.escapeHtml(email.status || "RECEBIDO")}</span>
                        </div>
                    </div>

                    <div class="email-body">${email.corpo || "Sem conteúdo"}</div>

                    ${hasAnexo ? `<div class="email-attachments">${anexoHTML}</div>` : ""}

                    <div class="email-actions">
                        <button class="reply-btn"
                                data-id="${email.id}"
                                data-assunto="${this.escapeHtml(email.assunto || "")}"
                                data-remetente="${this.escapeHtml(email.remetente || "")}"
                                data-destinatario="${this.escapeHtml(email.destinatario || "")}"
                                data-corpo="${this.escapeHtml(email.corpo || "")}">
                            <i class="fas fa-reply"></i>
                            <span>Responder</span>
                        </button>

                        <div class="email-status-section">
                            <div class="status-update-container">
                                <select class="status-dropdown" data-email-id="${email.id}">
                                    <option value="RECEBIDO" ${email.status === "RECEBIDO" ? "selected" : ""}>Recebido</option>
                                    <option value="LIDO" ${email.status === "LIDO" ? "selected" : ""}>Lido</option>
                                    <option value="RESPONDIDO" ${email.status === "RESPONDIDO" ? "selected" : ""}>Respondido</option>
                                    <option value="ARQUIVADO" ${email.status === "ARQUIVADO" ? "selected" : ""}>Arquivado</option>
                                </select>
                                <i class="fas fa-chevron-down dropdown-icon"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
      })
      .join("");

    return emailsHTML;
  }

  showNoEmailsMessage() {
    if (this.emailsList) {
      this.emailsList.innerHTML = `
                <div class="no-emails">
                    <i class="fas fa-inbox"></i>
                    <p>Nenhum email encontrado.</p>
                    <p style="font-size: 0.9rem; margin-top: 0.5rem;">Cadastre o primeiro email usando a aba "Novo Email".</p>
                </div>`;
    }
  }

  attachEmailEventListeners() {
    console.log("🔗 Anexando event listeners aos emails...");

    document.querySelectorAll(".reply-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.replyToEmail(e.currentTarget);
      });
    });

    document.querySelectorAll(".status-dropdown").forEach((dropdown) => {
      dropdown.addEventListener("change", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.updateEmailStatus(e.target.dataset.emailId, e.target.value);
      });
    });

    document.querySelectorAll(".download-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.downloadAnexo(e.currentTarget);
      });
    });

    console.log("✅ Event listeners anexados com sucesso!");
  }

  async downloadAnexo(btn) {
    const fileName = btn.dataset.filename;
    const fileContent = btn.dataset.conteudo;

    try {
      if (!fileContent) {
        throw new Error("Conteúdo do anexo não encontrado");
      }

      const binaryString = atob(fileContent);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "application/octet-stream" });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || "anexo";
      document.body.appendChild(a);
      a.click();

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);

      this.showMessage(`Download de "${fileName}" iniciado!`, "success");
    } catch (error) {
      console.error("Erro ao baixar anexo:", error);
      this.showMessage(`Erro ao baixar anexo: ${error.message}`, "error");
    }
  }

  replyToEmail(btn) {
    const emailData = {
      id: btn.dataset.id,
      assunto: btn.dataset.assunto,
      remetente: btn.dataset.remetente,
      destinatario: btn.dataset.destinatario,
      corpo: btn.dataset.corpo,
    };

    const assunto = emailData.assunto || "(Sem assunto)";
    this.replyAssunto.value = assunto.startsWith("Re: ") ? assunto : `Re: ${assunto}`;
    this.replyForm.dataset.destinatarioOriginal = emailData.remetente || "";
    this.replyForm.dataset.emailOriginalId = emailData.id;

    const originalEmailHTML = `
      <div class="original-email-container">
        <div class="original-email-header">
          <strong>Email Original:</strong>
          <p><strong>De:</strong> ${this.escapeHtml(emailData.remetente)}</p>
          <p><strong>Assunto:</strong> ${this.escapeHtml(emailData.assunto)}</p>
        </div>
        <div class="original-email-body">
          ${emailData.corpo || "Sem conteúdo"}
        </div>
      </div>
    `;

    this.setEditorContent(originalEmailHTML, "reply");

    if (this.replyModal) {
      this.replyModal.classList.remove("hidden");
      document.body.classList.add("modal-open");
    }
  }

  async handleReplySubmit(e) {
    e.preventDefault();
    const userLogin = localStorage.getItem("loginUsuario") || localStorage.getItem("userEmail");
    const emailOriginalId = this.replyForm.dataset.emailOriginalId;

    if (!userLogin) {
      this.showMessage("Usuário não identificado. Faça login novamente.", "error", this.replyMessage);
      return;
    }

    // CORREÇÃO: Usar a mesma estrutura para anexos nas respostas
    const anexoData = this.getAnexosData(this.replyAnexosSelecionados);
    console.log(`Enviando anexo na resposta:`, anexoData);

    let corpoComAssinatura = this.getEditorContent("reply") || "";
    // CORREÇÃO: Chamar a função corrigida de assinatura automática
    corpoComAssinatura = this.aplicarAssinaturaAutomaticamente(corpoComAssinatura, true);

    // CORREÇÃO: Usar mesma estrutura de dados
    const replyData = {
      assunto: this.replyAssunto.value,
      remetente: userLogin,
      destinatario: this.replyForm.dataset.destinatarioOriginal,
      corpo: corpoComAssinatura,
      status: "RESPONDIDO",
      dataRecebida: new Date().toISOString(),
      anexoNome: anexoData.anexoNome,
      anexoConteudo: anexoData.anexoConteudo,
      formato: "html",
    };

    console.log("Dados da resposta a serem enviados:", {
      assunto: replyData.assunto,
      remetente: replyData.remetente,
      destinatario: replyData.destinatario,
      corpoLength: replyData.corpo.length,
      anexoNome: replyData.anexoNome,
      temAnexoConteudo: !!replyData.anexoConteudo,
      formato: replyData.formato,
    });

    const submitBtnReply = this.replyForm.querySelector(".cta-button");
    this.setReplyButtonState(true, submitBtnReply);

    try {
      const response = await fetch(`${BACKEND_URL}/emails`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(replyData),
      });

      if (response.ok) {
        if (emailOriginalId) await this.updateEmailStatus(emailOriginalId, "RESPONDIDO");
        this.showMessage("Resposta enviada com sucesso! ✓", "success", this.replyMessage);

        this.replyAnexosSelecionados = [];
        if (this.replyMultipleFilesList) {
          this.replyMultipleFilesList.innerHTML = "";
        }
        this.updateFileCounters();

        this.setEditorContent("", "reply");

        setTimeout(() => {
          this.closeReplyModal();
          this.loadEmails();
        }, 1500);
      } else {
        const errorText = await response.text();
        console.error("Erro do servidor:", errorText);
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }
    } catch (error) {
      this.showMessage(error.message, "error", this.replyMessage);
    } finally {
      this.setReplyButtonState(false, submitBtnReply);
    }
  }

  setSubmitButtonState(loading) {
    if (!this.submitBtn) return;

    this.submitBtn.disabled = loading;
    this.submitBtn.innerHTML = loading
      ? '<i class="fas fa-spinner fa-spin"></i><span>Enviando...</span>'
      : '<span class="btn-text">Enviar Email</span><i class="fas fa-paper-plane"></i>';
  }

  setReplyButtonState(loading, button) {
    if (!button) return;

    button.disabled = loading;
    button.innerHTML = loading
      ? '<i class="fas fa-spinner fa-spin"></i><span>Enviando...</span>'
      : '<span class="btn-text">Enviar Resposta</span><i class="fas fa-paper-plane"></i>';
  }

  async updateEmailStatus(emailId, newStatus) {
    try {
      const dropdown = document.querySelector(`select[data-email-id="${emailId}"]`);
      if (dropdown) {
        dropdown.disabled = true;
        dropdown.style.opacity = "0.6";
      }

      const response = await fetch(`${BACKEND_URL}/api/auth/emails/${emailId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${await response.text()}`);
      }

      if (newStatus !== "RECEBIDO") {
        this.emailsNaoLidos.delete(Number.parseInt(emailId));
        this.aplicarDestaqueEmailsNaoLidos();
      }

      await this.loadEmails();
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      await this.loadEmails();
    }
  }

  escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  showErrorInEmailList(message) {
    if (!this.emailsList) return;

    console.error("❌ Exibindo erro na lista:", message);

    this.emailsList.innerHTML = `
            <div class="no-emails">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Erro ao carregar emails: ${this.escapeHtml(message)}</p>
                <button onclick="emailManager.loadEmails()" class="secondary-btn" style="margin-top: 1rem;">
                    <i class="fas fa-redo"></i><span>Tentar Novamente</span>
                </button>
            </div>`;
  }

  showMessage(message, type, element = this.messageDiv) {
    if (element) {
      element.textContent = message;
      element.className = `message ${type}`;
      element.classList.remove("hidden");

      if (type === "success") {
        setTimeout(() => {
          element.classList.add("hidden");
          element.textContent = "";
        }, 5000);
      }
    }
  }

  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const base64 = reader.result.split(",")[1];
          if (base64) {
            resolve(base64);
          } else {
            resolve(reader.result);
          }
        } else {
          reject(new Error("Não foi possível ler o arquivo"));
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  }

  getFileIcon(fileType, fileName) {
    const extension = fileName.split(".").pop()?.toLowerCase();

    if (fileType.startsWith("image/")) {
      return "fas fa-file-image";
    } else if (fileType === "application/pdf") {
      return "fas fa-file-pdf";
    } else if (fileType.includes("word") || extension === "doc" || extension === "docx") {
      return "fas fa-file-word";
    } else if (fileType.includes("excel") || extension === "xls" || extension === "xlsx") {
      return "fas fa-file-excel";
    } else if (fileType.includes("powerpoint") || extension === "ppt" || extension === "pptx") {
      return "fas fa-file-powerpoint";
    } else if (fileType.includes("zip") || extension === "rar" || extension === "7z") {
      return "fas fa-file-archive";
    } else if (fileType.includes("text/plain") || extension === "txt") {
      return "fas fa-file-alt";
    } else {
      return "fas fa-file";
    }
  }

  formatFileSize(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  formatarData(data) {
    if (!data) return "";
    const dataObj = new Date(data);
    const hoje = new Date();
    const ontem = new Date(hoje);
    ontem.setDate(hoje.getDate() - 1);

    const formatOptions = { hour: "2-digit", minute: "2-digit" };
    const dateOptions = { day: "2-digit", month: "2-digit" };

    if (dataObj.toDateString() === hoje.toDateString()) {
      return dataObj.toLocaleTimeString("pt-BR", formatOptions);
    } else if (dataObj.toDateString() === ontem.toDateString()) {
      return "Ontem, " + dataObj.toLocaleTimeString("pt-BR", formatOptions);
    } else {
      return dataObj.toLocaleDateString("pt-BR", dateOptions) + " " + dataObj.toLocaleTimeString("pt-BR", formatOptions);
    }
  }

  toggleEmailDetail(emailId) {
    const emailItem = document.querySelector(`.email-item[data-email-id="${emailId}"]`);
    if (!emailItem) return;

    const detailSection = emailItem.querySelector(".email-detail");
    const expandIcon = emailItem.querySelector(".expand-icon");
    const isExpanded = detailSection.style.display !== "none";

    document.querySelectorAll(".email-item").forEach((item) => {
      if (item !== emailItem) {
        item.querySelector(".email-detail").style.display = "none";
        item.querySelector(".expand-icon").style.transform = "rotate(0deg)";
        item.classList.remove("expanded");
      }
    });

    if (isExpanded) {
      detailSection.style.display = "none";
      expandIcon.style.transform = "rotate(0deg)";
      emailItem.classList.remove("expanded");
    } else {
      detailSection.style.display = "block";
      expandIcon.style.transform = "rotate(180deg)";
      emailItem.classList.add("expanded");

      const currentStatus = emailItem.dataset.status;
      if (currentStatus === "recebido") {
        this.updateEmailStatus(emailId, "LIDO");
      }
    }
  }

  stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Inicializando sistema de emails...");
  const emailManager = new EmailManager();
  window.emailManager = emailManager;
  emailManager.init();
});