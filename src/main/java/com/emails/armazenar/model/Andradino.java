package com.emails.armazenar.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "andradino_memoria") // nome da tabela no banco
public class Andradino {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String pergunta;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String resposta;

    @Column(length = 100)
    private String tema;

    @Column(length = 50)
    private String artigo_clt;

    private Boolean revisado = false;

    private Integer relevancia = 0;

    private LocalDateTime criado_em = LocalDateTime.now();

    private LocalDateTime atualizado_em = LocalDateTime.now();


    public  Andradino(){}

    public Andradino(String pergunta, String resposta, String tema,
                     String artigo_clt, Boolean revisado, Integer relevancia, LocalDateTime criado_em,
                     LocalDateTime atualizado_em) {
        this.pergunta = pergunta;
        this.resposta = resposta;
        this.tema = tema;
        this.artigo_clt = artigo_clt;
        this.revisado = revisado;
        this.relevancia = relevancia;
        this.criado_em = criado_em;
        this.atualizado_em = atualizado_em;
    }




    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPergunta() {
        return pergunta;
    }

    public void setPergunta(String pergunta) {
        this.pergunta = pergunta;
    }

    public String getResposta() {
        return resposta;
    }

    public void setResposta(String resposta) {
        this.resposta = resposta;
    }

    public String getTema() {
        return tema;
    }

    public void setTema(String tema) {
        this.tema = tema;
    }

    public String getArtigo_clt() {
        return artigo_clt;
    }

    public void setArtigo_clt(String artigo_clt) {
        this.artigo_clt = artigo_clt;
    }

    public Boolean getRevisado() {
        return revisado;
    }

    public void setRevisado(Boolean revisado) {
        this.revisado = revisado;
    }

    public Integer getRelevancia() {
        return relevancia;
    }

    public void setRelevancia(Integer relevancia) {
        this.relevancia = relevancia;
    }

    public LocalDateTime getCriado_em() {
        return criado_em;
    }

    public void setCriado_em(LocalDateTime criado_em) {
        this.criado_em = criado_em;
    }

    public LocalDateTime getAtualizado_em() {
        return atualizado_em;
    }

    public void setAtualizado_em(LocalDateTime atualizado_em) {
        this.atualizado_em = atualizado_em;
    }

    @PrePersist
    protected void onCreate() {
        this.criado_em = LocalDateTime.now();
        this.atualizado_em = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.atualizado_em = LocalDateTime.now();
    }
}
