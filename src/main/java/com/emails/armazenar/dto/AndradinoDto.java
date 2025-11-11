package com.emails.armazenar.dto;

import com.emails.armazenar.model.Andradino;
import java.time.LocalDateTime;

public record AndradinoDto(
        Long id,
        String pergunta,
        String resposta,
        String tema,
        String artigo_clt,
        Boolean revisado,
        Integer relevancia,
        LocalDateTime criado_em,
        LocalDateTime atualizado_em
) {

    public static AndradinoDto toDto(Andradino andradino) {
        return new AndradinoDto(
                andradino.getId(),
                andradino.getPergunta(),
                andradino.getResposta(),
                andradino.getTema(),
                andradino.getArtigo_clt(),
                andradino.getRevisado(),
                andradino.getRelevancia(),
                andradino.getCriado_em(),
                andradino.getAtualizado_em()
        );
    }

    public AndradinoDto(String pergunta, String resposta, String tema, String artigo_clt) {
        this(null, pergunta, resposta, tema, artigo_clt, false, 0, LocalDateTime.now(), LocalDateTime.now());
    }

    public Andradino toEntity() {
        Andradino andradino = new Andradino();
        andradino.setId(this.id);
        andradino.setPergunta(this.pergunta);
        andradino.setResposta(this.resposta);
        andradino.setTema(this.tema);
        andradino.setArtigo_clt(this.artigo_clt);
        andradino.setRevisado(this.revisado != null ? this.revisado : false);
        andradino.setRelevancia(this.relevancia != null ? this.relevancia : 0);
        andradino.setCriado_em(this.criado_em != null ? this.criado_em : LocalDateTime.now());
        andradino.setAtualizado_em(this.atualizado_em != null ? this.atualizado_em : LocalDateTime.now());
        return andradino;
    }
}
