package com.emails.armazenar.dto;

import jakarta.validation.constraints.NotBlank;

public record DadosParaAtualizar(
        @NotBlank(message = "Email é obrigatório")
        String email,
        String senha) {
}
