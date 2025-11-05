document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('novaSenhaForm');
    const messageDiv = document.getElementById('message');
    const passwordToggles = document.querySelectorAll('.password-toggle');

    // Toggle para mostrar/ocultar senha
    passwordToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
            }
        });
    });

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const senha = document.getElementById('senha').value;
        const confirmSenha = document.getElementById('confirmSenha').value;

        // Validação básica
        if (senha !== confirmSenha) {
            showMessage('As senhas não coincidem!', 'error');
            return;
        }

        if (senha.length < 6) {
            showMessage('A senha deve ter pelo menos 6 caracteres!', 'error');
            return;
        }

        try {
            const response = await fetch('https://armazenar-production.up.railway.app/cadastro', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    senha: senha
                })
            });

            if (response.ok) {
                showMessage('Senha redefinida com sucesso!', 'success');
                form.reset();

                // Redirecionar após 2 segundos
                setTimeout(() => {
                    window.location.href = '/login.html';
                }, 2000);
            } else {
                const error = await response.text();
                showMessage(error || 'Erro ao redefinir senha', 'error');
            }
        } catch (error) {
            showMessage('Erro de conexão: ' + error.message, 'error');
        }
    });

    function showMessage(text, type) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        messageDiv.classList.remove('hidden');

        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 5000);
    }
});