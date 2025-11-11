package com.emails.armazenar.repository;

import com.emails.armazenar.model.Andradino;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AndradinoRepository extends JpaRepository<Andradino, Long> {

    // Buscar por pergunta similar
    List<Andradino> findByPerguntaContainingIgnoreCase(String pergunta);

    // Buscar por tema
    List<Andradino> findByTemaContainingIgnoreCase(String tema);

    // Busca mais avançada por palavras-chave
    @Query("SELECT a FROM Andradino a WHERE LOWER(a.pergunta) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(a.resposta) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Andradino> findByKeyword(@Param("keyword") String keyword);
}