package ma.coopmarket.domain.rfq;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RfqRepository extends JpaRepository<Rfq, Long> {

    List<Rfq> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);

    @Query("SELECT r FROM Rfq r JOIN r.product p WHERE p.cooperative.id = :coopId ORDER BY r.createdAt DESC")
    List<Rfq> findByCooperativeId(@Param("coopId") Long coopId);

    @Query("SELECT COUNT(r) FROM Rfq r JOIN r.product p WHERE p.cooperative.id = :coopId")
    long countByCooperativeId(@Param("coopId") Long coopId);

    @Query("SELECT COUNT(r) FROM Rfq r JOIN r.product p WHERE p.cooperative.id = :coopId AND r.status <> 'PENDING'")
    long countRespondedByCooperativeId(@Param("coopId") Long coopId);
}
