package com.emails.armazenar.service;

import com.emails.armazenar.dto.OpenAIConfig;
import com.emails.armazenar.model.Andradino;
import com.emails.armazenar.repository.AndradinoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class AndradinoService {

    @Autowired
    private OpenAIConfig openAIConfig;

    @Autowired
    private AndradinoRepository andradinoRepository;

    public String gerarRespostaIA(String pergunta) {
        System.out.println("🎯 Nova pergunta recebida: " + pergunta);

        // 1️⃣ Verifica se já existe resposta no banco
        String respostaBanco = buscarRespostaSimilar(pergunta);
        if (respostaBanco != null) {
            System.out.println("✅ Resposta encontrada no banco");
            return respostaBanco;
        }

        // 2️⃣ Se não encontrar, busca na OpenAI
        System.out.println("❌ Nenhum resultado no banco, consultando OpenAI...");
        String respostaIA = consultarOpenAI(pergunta);

        if (respostaIA != null && !respostaIA.isEmpty()) {
            salvarPerguntaResposta(pergunta, respostaIA);
            return respostaIA;
        }

        // 3️⃣ Fallback em caso de erro
        return "Desculpe, não consegui processar sua pergunta no momento.";
    }

    private String buscarRespostaSimilar(String pergunta) {
        try {
            List<Andradino> resultados = andradinoRepository.findByPerguntaContainingIgnoreCase(pergunta);
            if (!resultados.isEmpty()) {
                return resultados.get(0).getResposta();
            }

            String[] palavras = pergunta.toLowerCase().split(" ");
            for (String palavra : palavras) {
                if (palavra.length() > 3) {
                    List<Andradino> porTema = andradinoRepository.findByTemaContainingIgnoreCase(palavra);
                    if (!porTema.isEmpty()) {
                        return porTema.get(0).getResposta();
                    }
                }
            }

            return null;
        } catch (Exception e) {
            System.err.println("💥 ERRO ao buscar no banco: " + e.getMessage());
            return null;
        }
    }

    private String consultarOpenAI(String pergunta) {
        try {
            String apiKey = openAIConfig.getApiKey();
            if (apiKey == null || apiKey.isBlank()) {
                throw new RuntimeException("Chave da OpenAI não configurada corretamente");
            }

            RestTemplate rest = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            // Corpo da requisição para a OpenAI
            Map<String, Object> body = Map.of(
                    "model", "gpt-4o-mini",
                    "messages", List.of(
                            Map.of("role", "system", "content",
                                    "Você é um assistente jurídico chamado Andradino, especializado em Direito do Trabalho. " +
                                            "Responda de forma clara, cite artigos da CLT quando aplicável e use uma linguagem simples."),
                            Map.of("role", "user", "content", pergunta)
                    ),
                    "max_tokens", 800
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = rest.postForEntity(
                    "https://api.openai.com/v1/chat/completions",
                    request,
                    Map.class
            );

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                return (String) message.get("content");
            }

            return null;
        } catch (Exception e) {
            System.err.println("💥 ERRO ao chamar OpenAI: " + e.getMessage());
            return null;
        }
    }

    private void salvarPerguntaResposta(String pergunta, String resposta) {
        try {
            Andradino novo = new Andradino();
            novo.setPergunta(pergunta);
            novo.setResposta(resposta);
            novo.setTema(extrairTema(pergunta));
            novo.setArtigo_clt(extrairArtigoCLT(resposta));
            novo.setRevisado(false);
            novo.setRelevancia(1);
            andradinoRepository.save(novo);

            System.out.println("💾 Nova resposta salva no banco com sucesso.");
        } catch (Exception e) {
            System.err.println("💥 ERRO ao salvar no banco: " + e.getMessage());
        }
    }

    private String extrairTema(String pergunta) {
        String lower = pergunta.toLowerCase();
        if (lower.contains("férias")) return "Férias";
        if (lower.contains("salário")) return "Salário";
        if (lower.contains("13º") || lower.contains("décimo")) return "13º Salário";
        if (lower.contains("jornada") || lower.contains("horas")) return "Jornada de Trabalho";
        if (lower.contains("demissão") || lower.contains("rescisão")) return "Rescisão";
        if (lower.contains("fgts")) return "FGTS";
        if (lower.contains("aviso prévio")) return "Aviso Prévio";
        return "Geral";
    }

    private String extrairArtigoCLT(String resposta) {
        if (resposta.toLowerCase().contains("art. ")) {
            return "CLT";
        }
        return null;
    }
}
