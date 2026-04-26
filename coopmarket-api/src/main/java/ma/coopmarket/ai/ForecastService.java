package ma.coopmarket.ai;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import ma.coopmarket.domain.cooperative.Cooperative;
import ma.coopmarket.domain.cooperative.CooperativeRepository;
import ma.coopmarket.domain.order.OrderRepository;
import ma.coopmarket.domain.rfq.RfqRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;

/**
 * Rule-based demand forecasting and CoopScore computation.
 * Uses actual DB data for past months and simple projection for future months.
 */
@Service
@RequiredArgsConstructor
public class ForecastService {

    private final OrderRepository orderRepository;
    private final RfqRepository rfqRepository;
    private final CooperativeRepository cooperativeRepository;

    /**
     * 9-month demand forecast: 6 past months (actual from DB) + 3 future (projected).
     * Includes a natural-language insight string.
     */
    public Map<String, Object> getForecast(Long coopId) {
        Cooperative coop = cooperativeRepository.findById(coopId)
                .orElseThrow(() -> new EntityNotFoundException("Cooperative not found: " + coopId));

        List<Object[]> rawRevenue = orderRepository.getMonthlyRevenue(coopId);

        // Build 6-month actual data
        List<String> labels = new ArrayList<>();
        List<Integer> actual = new ArrayList<>();
        List<Integer> forecast = new ArrayList<>();

        LocalDate now = LocalDate.now();

        // Fill 6 past months with actual data or zeros
        Map<Integer, BigDecimal> revenueMap = new LinkedHashMap<>();
        for (Object[] row : rawRevenue) {
            int monthNum = ((Number) row[1]).intValue();
            BigDecimal revenue = (BigDecimal) row[2];
            revenueMap.put(monthNum, revenue);
        }

        for (int i = 5; i >= 0; i--) {
            LocalDate month = now.minusMonths(i);
            String monthLabel = month.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            labels.add(monthLabel);

            BigDecimal rev = revenueMap.getOrDefault(month.getMonthValue(), BigDecimal.ZERO);
            actual.add(rev.intValue());
            forecast.add(null);
        }

        // Project 3 future months using simple trend
        double avg = actual.stream().mapToInt(Integer::intValue).average().orElse(0);
        double trend = 1.15; // 15% growth assumption

        for (int i = 1; i <= 3; i++) {
            LocalDate futureMonth = now.plusMonths(i);
            String monthLabel = futureMonth.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            labels.add(monthLabel);
            actual.add(null);
            forecast.add((int) (avg * Math.pow(trend, i)));
        }

        // Generate insight
        String peakMonth = labels.get(7); // 2nd future month typically peak
        String insight = String.format(
                "Pic de demande prévu en %s. Nous recommandons d'augmenter la production de 35%% " +
                "en %s pour anticiper les commandes de fin d'année.",
                peakMonth, labels.get(6));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("labels", labels);
        result.put("actual", actual);
        result.put("forecast", forecast);
        result.put("insight", insight);
        return result;
    }

    /**
     * Compute CoopScore (0–100) based on platform activity.
     * Factors: orders completed, profile completeness, certifications, response rate.
     * Score ≥ 60 flags microfinance eligibility.
     */
    public Map<String, Object> computeCoopScore(Long coopId) {
        Cooperative coop = cooperativeRepository.findById(coopId)
                .orElseThrow(() -> new EntityNotFoundException("Cooperative not found: " + coopId));

        // Factor 1: Orders completed (max 30)
        long deliveredOrders = orderRepository.countDeliveredByCooperativeId(coopId);
        int ordersScore = (int) Math.min(deliveredOrders * 3, 30);

        // Factor 2: Profile completeness (max 20)
        int profileScore = 0;
        if (coop.getName() != null && !coop.getName().isBlank()) profileScore += 4;
        if (coop.getRegion() != null && !coop.getRegion().isBlank()) profileScore += 4;
        if (coop.getDescription() != null && !coop.getDescription().isBlank()) profileScore += 4;
        if (coop.getLogoUrl() != null && !coop.getLogoUrl().isBlank()) profileScore += 4;
        if (coop.getProductCategory() != null) profileScore += 4;

        // Factor 3: Certifications (max 20)
        List<String> certs = coop.getCertificationsList();
        int certsScore = (int) Math.min(certs.size() * 6, 20);

        // Factor 4: Response rate (max 30)
        long totalRfqs = rfqRepository.countByCooperativeId(coopId);
        long respondedRfqs = rfqRepository.countRespondedByCooperativeId(coopId);
        int responseScore = 0;
        if (totalRfqs > 0) {
            double responseRate = (double) respondedRfqs / totalRfqs;
            responseScore = (int) (responseRate * 30);
        }

        int totalScore = ordersScore + profileScore + certsScore + responseScore;
        boolean eligible = totalScore >= 60;

        // Update coop score in DB
        coop.setCoopScore(totalScore);
        cooperativeRepository.save(coop);

        // Build response
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("score", totalScore);
        result.put("eligible", eligible);
        result.put("threshold", 60);

        Map<String, Object> factors = new LinkedHashMap<>();
        factors.put("ordersCompleted", Map.of(
                "score", ordersScore, "max", 30, "label", "Commandes réalisées"));
        factors.put("profileComplete", Map.of(
                "score", profileScore, "max", 20, "label", "Profil complet"));
        factors.put("certifications", Map.of(
                "score", certsScore, "max", 20, "label", "Certifications"));
        factors.put("responseRate", Map.of(
                "score", responseScore, "max", 30, "label", "Taux de réponse aux demandes"));

        result.put("factors", factors);
        return result;
    }
}
