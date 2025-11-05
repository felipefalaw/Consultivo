package com.emails.armazenar.service;

import com.emails.armazenar.dto.EmailsDto;
import com.emails.armazenar.model.Cadastro;
import com.emails.armazenar.model.Emails;
import com.emails.armazenar.repository.CadastroRepository;
import com.emails.armazenar.repository.EmailsRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

@Service
public class EmailsService {

    @Autowired
    private EmailsRepository repository;

    @Autowired
    private CadastroRepository cadastroRepository;

    public ResponseEntity<Emails> cadastrar(@Valid EmailsDto dto) {
        Emails emails = dto.toEntity();

        // Ajuste para horário de Brasília
        emails.setDataRecebida(LocalDateTime.now(ZoneId.of("America/Sao_Paulo")));

        if (dto.destinatario() != null && !dto.destinatario().isEmpty()) {
            emails.setDestinatario(dto.destinatario());

            // Tenta encontrar por EMAIL
            Optional<Cadastro> destinatario = cadastroRepository.findByEmail(dto.destinatario());

            // Se não encontrou por email, tenta por LOGIN
            if (destinatario.isEmpty()) {
                destinatario = cadastroRepository.findByLogin(dto.destinatario());
            }

            // Se encontrou, associa o usuário
            emails.setUsuario(destinatario.orElse(null));

        } else {
            throw new RuntimeException("Destinatário não informado");
        }

        Emails salvo = repository.save(emails);
        return ResponseEntity.ok(salvo);
    }

    public ResponseEntity<List<EmailsDto>> listarTodos() {
        List<EmailsDto> lista = repository.findAll()
                .stream()
                .map(EmailsDto::toDto)
                .toList();
        return ResponseEntity.ok(lista);
    }

    public ResponseEntity<List<EmailsDto>> buscarNovosEmails(String destinatario) {
        List<EmailsDto> novos = repository.findByDestinatarioAndStatus(destinatario, "RECEBIDO")
                .stream()
                .map(EmailsDto::toDto)
                .toList();
        return ResponseEntity.ok(novos);
    }
}
