document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("cadastroForm");
  const messageDiv = document.getElementById("message");

  if (!form || !messageDiv) return;

  const submitBtn = form.querySelector(".login-button");

  // 🔗 Sempre usar a URL pública do Railway
  const API_URL = "https://armazenar-production.up.railway.app/cadastro";

  // 👁️ Alternar visibilidade das senhas
  const toggles = document.querySelectorAll(".password-toggle");
  toggles.forEach(toggle => {
    toggle.addEventListener("click", () => {
      const input = toggle.previousElementSibling;
      input.type = input.type === "password" ? "text" : "password";
      toggle.innerHTML = input.type === "password"
        ? '<i class="fas fa-eye"></i>'
        : '<i class="fas fa-eye-slash"></i>';
    });
  });

  // 🧾 Envio do formulário
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = form.nome.value.trim();
    const empresa = form.empresa.value.trim();
    const funcao = form.funcao.value.trim();
    const login = form.login.value.trim();
    const senha = form.senha.value;
    const confirmSenha = form.confirmSenha.value;

    messageDiv.className = "message hidden";
    messageDiv.textContent = "";

    if (!nome || !empresa || !funcao || !login || !senha || !confirmSenha) {
      showMessage("Preencha todos os campos.", "error");
      return;
    }

    if (senha !== confirmSenha) {
      showMessage("As senhas não coincidem.", "error");
      return;
    }

    submitBtn.classList.add("loading");
    submitBtn.disabled = true;

    const payload = { nome, empresa, funcao, login, senha };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload),
        credentials: "include"
      });

      console.log("Status da resposta:", response.status);
      const data = await response.json();
      console.log("Resposta do backend:", data);

      if (response.ok) {
        showMessage("Cadastro realizado com sucesso!", "success");
        form.reset();
      } else {
        showMessage(data?.message || "Erro ao cadastrar usuário.", "error");
      }
    } catch (err) {
      console.error("Erro na requisição fetch:", err);
      showMessage("Erro ao conectar com o servidor.", "error");
    } finally {
      submitBtn.classList.remove("loading");
      submitBtn.disabled = false;
    }
  });

  function showMessage(msg, type) {
    messageDiv.textContent = msg;
    messageDiv.className = `message ${type}`;
    setTimeout(() => messageDiv.classList.add("hidden"), 4000);
  }
});
