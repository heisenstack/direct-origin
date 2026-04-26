package ma.coopmarket.domain.order;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);

    List<Order> findByCooperativeIdOrderByCreatedAtDesc(Long cooperativeId);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.cooperative.id = :coopId AND o.status = 'DELIVERED'")
    long countDeliveredByCooperativeId(@Param("coopId") Long coopId);

    long countByCooperativeId(Long cooperativeId);

    @Query(value = "SELECT TO_CHAR(o.created_at, 'Mon') AS month, " +
                   "EXTRACT(MONTH FROM o.created_at) AS month_num, " +
                   "SUM(o.total_price) AS revenue " +
                   "FROM orders o WHERE o.cooperative_id = :coopId " +
                   "AND o.created_at >= NOW() - INTERVAL '6 months' " +
                   "GROUP BY month, month_num ORDER BY month_num",
           nativeQuery = true)
    List<Object[]> getMonthlyRevenue(@Param("coopId") Long coopId);

    List<Order> findAllByOrderByCreatedAtDesc();
}
