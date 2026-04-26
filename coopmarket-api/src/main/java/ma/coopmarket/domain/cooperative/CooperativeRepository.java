package ma.coopmarket.domain.cooperative;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CooperativeRepository extends JpaRepository<Cooperative, Long> {

    Optional<Cooperative> findByUserId(Long userId);

    @Query("SELECT c FROM Cooperative c WHERE c.verified = true " +
           "AND (:region IS NULL OR c.region = :region) " +
           "AND (:category IS NULL OR c.productCategory = :category)")
    List<Cooperative> findAllVerifiedWithFilters(
            @Param("region") String region,
            @Param("category") String category
    );

    List<Cooperative> findByVerifiedTrue();
}
