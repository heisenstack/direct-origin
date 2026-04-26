package ma.coopmarket.domain.product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByCooperativeIdAndActiveTrue(Long cooperativeId);

    List<Product> findByActiveTrue();

    @Query("SELECT p FROM Product p")
    List<Product> findAllProducts();

    List<Product> findByCooperativeId(Long cooperativeId);
}
