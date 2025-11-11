package com.emails.armazenar.controller;

import com.emails.armazenar.dto.AndradinoDto;
import com.emails.armazenar.model.Andradino;
import com.emails.armazenar.repository.AndradinoRepository;
import com.emails.armazenar.service.AndradinoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/andradino")
public class AndradinoController {

    @Autowired
    private AndradinoRepository repository;

    @Autowired
    private AndradinoService andradinoService;


    @GetMapping
    public List<AndradinoDto> listarTudo() {
        return repository.findAll().stream()
                .map(AndradinoDto::toDto)
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<AndradinoDto> buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
                .map(andradino -> ResponseEntity.ok(AndradinoDto.toDto(andradino)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<AndradinoDto> criar(@RequestBody AndradinoDto dto) {
        Andradino novo = dto.toEntity();
        repository.save(novo);
        return ResponseEntity.ok(AndradinoDto.toDto(novo));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AndradinoDto> atualizar(@PathVariable Long id, @RequestBody AndradinoDto dto) {
        return repository.findById(id)
                .map(registro -> {
                    registro.setPergunta(dto.pergunta());
                    registro.setResposta(dto.resposta());
                    registro.setTema(dto.tema());
                    registro.setArtigo_clt(dto.artigo_clt());
                    registro.setRevisado(dto.revisado());
                    registro.setRelevancia(dto.relevancia());
                    repository.save(registro);
                    return ResponseEntity.ok(AndradinoDto.toDto(registro));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/perguntar")
    public ResponseEntity<String> perguntarIA(@RequestBody Map<String, String> body) {
        String pergunta = body.get("pergunta");
        String resposta = andradinoService.gerarRespostaIA(pergunta);
        return ResponseEntity.ok(resposta);
    }
}
